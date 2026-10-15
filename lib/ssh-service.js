
export function parseProxyJump(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  const match = raw.match(/^(?:([^@\s]+)@)?([^:\s]+)(?::(\d+))?$/);
  if (!match || !match[2]) return null;
  const port = Number(match[3] || 22);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  return { username: match[1] || '', host: match[2], port };
}

import { wrapCommand } from './wrap-command.js';
import { Client } from 'ssh2';
import ssh2Pkg from 'ssh2';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const { utils } = ssh2Pkg;

export function stripAnsi(value) {
  if (!value) return '';
  return String(value).replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '');
}

export class SshService {
  constructor(ctx = null, vaultService = null, options = {}) {
    this.ctx = ctx;
    this.vaultService = vaultService;
    this.connections = new Map();
    this.connecting = new Map();
    this.idleTimers = new Map();
    this.idleTimeoutMs = options.idleTimeoutMs !== undefined ? Number(options.idleTimeoutMs) : 120_000;
    this.hostStatus = new Map();
  }

  recordHostStatus(profileId, patch) {
    const id = String(profileId || '');
    if (!id) return;
    const previous = this.hostStatus.get(id) || { latencyMs: null, lastError: '' };
    this.hostStatus.set(id, {
      latencyMs: patch.latencyMs ?? previous.latencyMs ?? null,
      lastError: patch.lastError == null ? previous.lastError || '' : String(patch.lastError),
      updatedAt: Date.now()
    });
  }

  getHostStatus(profileId) {
    return this.hostStatus.get(String(profileId || '')) || { latencyMs: null, lastError: '' };
  }

  clearHostStatus(profileId) {
    this.hostStatus.delete(String(profileId || ''));
  }

  /**
   * Generates a modern Ed25519 SSH keypair and saves the private key securely (0600)
   * in ~/.dsh/keys/<keyName>.
   *
   * @param {string} [keyName='id_ed25519_dsh']
   * @param {string} [customDir=null]
   * @returns {{ publicKey: string, privateKeyPath: string, installCommand: string }}
   */
  generateAndStoreKey(keyName = 'id_ed25519_dsh', customDir = null) {
    const keysDir = customDir || path.join(os.homedir(), '.dsh', 'keys');
    fs.mkdirSync(keysDir, { recursive: true, mode: 0o700 });
    try {
      fs.chmodSync(keysDir, 0o700);
    } catch { /* best effort directory permission */ }

    const keypair = utils.generateKeyPairSync('ed25519');
    const privateKeyPath = path.join(keysDir, keyName);
    const publicKeyPath = path.join(keysDir, `${keyName}.pub`);

    // Write private key with 0600 mode
    fs.writeFileSync(privateKeyPath, keypair.private, { encoding: 'utf8', mode: 0o600 });
    try {
      fs.chmodSync(privateKeyPath, 0o600);
      const mode = fs.statSync(privateKeyPath).mode & 0o777;
      if (mode !== 0o600) throw new Error('Unexpected private key permissions');
    } catch {
      throw new Error('Unable to secure private key file permissions (expected mode 0600)');
    }

    const publicKey = String(keypair.public).trim();
    fs.writeFileSync(publicKeyPath, `${publicKey} dsh-server-monitor@deepseek-harness\n`, { encoding: 'utf8', mode: 0o644 });

    const escapedKey = publicKey.replace(/'/g, "'\\''");
    const installCommand = `mkdir -p ~/.ssh && chmod 700 ~/.ssh && echo '${escapedKey}' >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys`;

    const displayKeyPath = customDir ? privateKeyPath : `~/.dsh/keys/${keyName}`;

    return {
      publicKey,
      privateKeyPath: displayKeyPath,
      installCommand
    };
  }

  resolvePrivateKey(profile) {
    if (profile.privateKey && String(profile.privateKey).trim()) return profile.privateKey;
    if (!profile.privateKeyPath) return undefined;
    let keyPath = String(profile.privateKeyPath).trim();
    if (keyPath.startsWith('~')) keyPath = path.join(os.homedir(), keyPath.slice(1));
    if (!fs.existsSync(keyPath)) throw new Error('Configured private key file was not found');
    try {
      return fs.readFileSync(keyPath, 'utf8');
    } catch {
      throw new Error('Unable to read configured private key file');
    }
  }

  bestEffort(label, action) {
    try {
      action();
    } catch (error) {
      this.ctx?.logger?.debug?.(`[dsh-server-monitor] ${label}`, error);
    }
  }

  clearIdleTimer(profileId) {
    const timer = this.idleTimers.get(profileId);
    if (timer) {
      clearTimeout(timer);
      this.idleTimers.delete(profileId);
    }
  }

  touchConnection(profileId) {
    if (this.idleTimeoutMs <= 0 || !profileId) return;
    this.clearIdleTimer(profileId);
    const timer = setTimeout(() => {
      this.idleTimers.delete(profileId);
      this.disconnect(profileId);
    }, this.idleTimeoutMs);
    if (typeof timer.unref === 'function') timer.unref();
    this.idleTimers.set(profileId, timer);
  }

  resolveBastion(jump, source) {
    const linked = this.resolveProfile?.(jump);
    if (linked?.host) return linked;
    const parsed = parseProxyJump(jump);
    if (!parsed?.host) throw new Error('Proxy jump host was not found');
    return {
      id: `jump:${parsed.username}@${parsed.host}:${parsed.port}`,
      host: parsed.host,
      port: parsed.port,
      username: parsed.username || source?.username || 'root',
      authType: 'key',
      proxyJump: ''
    };
  }

  openJumpStream(profile, stack) {
    const jump = String(profile?.proxyJump || '').trim();
    if (!jump) return Promise.resolve(null);
    const bastion = this.resolveBastion(jump, profile);
    if (bastion.id === profile.id || stack.has(bastion.id)) throw new Error('Proxy jump cycle');
    return this.getConnection(bastion, stack).then((client) => new Promise((resolve, reject) => {
      client.forwardOut('127.0.0.1', 0, profile.host, Number(profile.port) || 22, (error, stream) => {
        if (error) reject(error);
        else resolve(stream);
      });
    }));
  }

  async getConnection(rawProfile, stack = new Set()) {
    const profile = this.vaultService ? this.vaultService.hydrateProfile(rawProfile) : rawProfile;
    const id = profile.id;
    if (stack.has(id)) throw new Error('Proxy jump cycle');
    const next = new Set(stack);
    next.add(id);
    const existing = this.connections.get(id);
    if (existing && existing._sock && !existing._sock.destroyed) {
      this.touchConnection(id);
      return existing;
    }
    if (this.connecting.has(id)) return this.connecting.get(id);
    this.clearIdleTimer(id);
    this.connections.delete(id);

    const promise = (profile.proxyJump
      ? this.openJumpStream(profile, next)
      : Promise.resolve(null)).then((sock) => new Promise((resolve, reject) => {
      const client = new Client();
      const config = {
        host: profile.host,
        port: profile.port || 22,
        username: profile.username || 'root',
        keepaliveInterval: 15000,
        keepaliveCountMax: 3,
        readyTimeout: 20000
      };
      if (sock) config.sock = sock;
      if (profile.authType === 'password') {
        config.password = profile.password || '';
      } else {
        const privateKey = this.resolvePrivateKey(profile);
        if (privateKey) {
          config.privateKey = privateKey;
          if (profile.passphrase) config.passphrase = profile.passphrase;
        } else if (profile.password) {
          config.password = profile.password;
        } else if (process.env.SSH_AUTH_SOCK) {
          config.agent = process.env.SSH_AUTH_SOCK;
        }
      }
      client.once('ready', () => {
        this.connections.set(id, client);
        this.touchConnection(id);
        resolve(client);
      });
      client.once('error', (error) => {
        this.clearIdleTimer(id);
        this.connections.delete(id);
        reject(error);
      });
      client.once('close', () => {
        this.clearIdleTimer(id);
        this.connections.delete(id);
      });
      client.connect(config);
    }));
    const tracked = promise.finally(() => {
      this.connecting.delete(id);
    });

    this.connecting.set(id, tracked);
    return tracked;
  }

  async testConnection(profile) {
    const started = Date.now();
    this.disconnect(profile.id);
    try {
      const connection = await this.getConnection(profile);
      const wrapped = wrapCommand('uname -s -r -m || ver', profile?.shell);
      const result = await this.execWithConnection(connection, wrapped.command, { timeout: 10, stdin: wrapped.stdin });
      const latencyMs = Date.now() - started;
      const lastError = result.code === 0 ? '' : String(result.stderr || '').trim();
      this.recordHostStatus(profile.id, { latencyMs, lastError });
      return {
        success: result.code === 0,
        latencyMs,
        os: String(result.stdout || '').trim() || 'Unknown',
        error: lastError || undefined
      };
    } catch (error) {
      const latencyMs = Date.now() - started;
      const lastError = error instanceof Error ? error.message : String(error);
      this.recordHostStatus(profile.id, { latencyMs, lastError });
      throw error;
    }
  }

  openShell(profile, options = {}) {
    const cols = Math.min(500, Math.max(1, Math.round(Number(options.cols) || 80)));
    const rows = Math.min(200, Math.max(1, Math.round(Number(options.rows) || 24)));
    return this.getConnection(profile).then((connection) => new Promise((resolve, reject) => {
      connection.shell({ term: 'xterm-256color', cols, rows }, (error, stream) => {
        if (error) {
          reject(error);
        } else {
          if (options.tmux && profile?.shell !== 'powershell') {
            stream.write("command -v tmux >/dev/null 2>&1 && tmux new-session -A -s dsh-term || command -v screen >/dev/null 2>&1 && screen -d -R dsh-term || true\n");
          }
          resolve(stream);
        }
      });
    }));
  }

  async exec(profile, command, options = {}) {
    const connection = await this.getConnection(profile);
    const wrapped = options.raw ? { command, stdin: undefined } : wrapCommand(command, options.shell || profile?.shell);
    const result = await this.execWithConnection(connection, wrapped.command, { ...options, stdin: wrapped.stdin });
    this.touchConnection(profile.id);
    return result;
  }

  async diagnoseIncident(profile, type = 'general') {
    const isWindows = profile?.shell === 'powershell';
    let cmd = '';
    if (isWindows) {
      if (type === 'disk') {
        cmd = 'Get-PSDrive -PSProvider FileSystem | Select-Object Name,Free,Used,Root; Get-ChildItem C:\\ -Directory -ErrorAction SilentlyContinue | Sort-Object Length -Descending | Select-Object -First 5 Name';
      } else if (type === 'cpu' || type === 'load') {
        cmd = 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 6 Id,ProcessName,CPU,WS';
      } else if (type === 'memory' || type === 'ram') {
        cmd = 'Get-Process | Sort-Object WS -Descending | Select-Object -First 6 Id,ProcessName,WS';
      } else {
        cmd = 'Get-ComputerInfo | Select-Object CsName,OsName,WindowsVersion,CsTotalPhysicalMemory; Get-Process | Sort-Object CPU -Descending | Select-Object -First 3 Id,ProcessName,CPU; Get-PSDrive -PSProvider FileSystem | Select-Object Name,Free,Used';
      }
    } else {
      if (type === 'disk') {
        cmd = 'printf "=== DISK USAGE ===\n" && df -h && printf "\n=== TOP DISK CONSUMERS ===\n" && (du -xhd 1 /var /home /tmp 2>/dev/null | sort -rh | head -n 12 || true) && printf "\n=== INODES ===\n" && df -i';
      } else if (type === 'cpu' || type === 'load') {
        cmd = 'printf "=== UPTIME & LOAD ===\n" && uptime && printf "\n=== TOP CPU PROCESSES ===\n" && (ps -eo pid,user,%cpu,%mem,comm --sort=-%cpu 2>/dev/null | head -n 7 || top -b -n 1 | head -n 15)';
      } else if (type === 'memory' || type === 'ram') {
        cmd = 'printf "=== MEMORY ===\n" && free -m && printf "\n=== TOP MEMORY PROCESSES ===\n" && (ps -eo pid,user,%cpu,%mem,comm --sort=-%mem 2>/dev/null | head -n 7 || true) && printf "\n=== RECENT OOM MESSAGES ===\n" && (dmesg -T 2>/dev/null | grep -i -E "oom[- ]killer|out of memory" | tail -n 5 || true)';
      } else {
        cmd = 'printf "=== SUMMARY ===\n" && uptime && printf "\n=== MEMORY ===\n" && free -m && printf "\n=== DISK ===\n" && df -h / && printf "\n=== TOP CPU ===\n" && (ps -eo pid,user,%cpu,%mem,comm --sort=-%cpu 2>/dev/null | head -n 4 || true) && printf "\n=== FAILED SERVICES ===\n" && (systemctl list-units --type=service --state=failed --no-legend --no-pager 2>/dev/null || true)';
      }
    }
    const res = await this.exec(profile, cmd, { timeout: 25, cleanAnsi: true, maxOutputBytes: 8000 });
    return res.stdout || res.stderr || 'No diagnostic output';
  }

  async listServices(profile) {
    const isWindows = profile?.shell === 'powershell';
    if (isWindows) {
      const res = await this.exec(profile, 'Get-Service | Select-Object -First 30 Name,Status,DisplayName | ForEach-Object { "$($_.Name)|$($_.Status)|$($_.DisplayName)" }', { timeout: 15, cleanAnsi: true });
      const lines = String(res.stdout || '').split('\n').map((l) => l.trim()).filter(Boolean);
      const services = lines.map((l) => {
        const [name, status, ...rest] = l.split('|');
        return { unit: name, load: 'loaded', active: status === 'Running' ? 'active' : 'inactive', sub: status ? status.toLowerCase() : '', description: rest.join('|') };
      });
      return { ok: true, failed: [], services };
    }

    const failedCmd = 'systemctl list-units --type=service --state=failed --no-legend --no-pager --plain 2>/dev/null';
    const listCmd = 'systemctl list-units --type=service --no-legend --no-pager --plain 2>/dev/null | head -n 40';
    const [failedRes, listRes] = await Promise.all([
      this.exec(profile, failedCmd, { timeout: 10, cleanAnsi: true }).catch(() => ({ stdout: '' })),
      this.exec(profile, listCmd, { timeout: 10, cleanAnsi: true }).catch(() => ({ stdout: '' }))
    ]);

    const parseUnitLine = (line) => {
      const parts = line.trim().split(/\s+/);
      if (parts.length < 4) return null;
      return {
        unit: parts[0],
        load: parts[1],
        active: parts[2],
        sub: parts[3],
        description: parts.slice(4).join(' ')
      };
    };

    const failed = String(failedRes.stdout || '').split('\n').map(parseUnitLine).filter(Boolean);
    const services = String(listRes.stdout || '').split('\n').map(parseUnitLine).filter(Boolean);
    return { ok: true, failed, services };
  }

  async manageService(profile, serviceName, action = 'status') {
    const allowedActions = new Set(['status', 'start', 'stop', 'restart']);
    if (!allowedActions.has(action)) throw new Error(`Unsupported action: ${action}`);
    const safeName = String(serviceName || '').trim();
    if (!/^[A-Za-z0-9_@.-]+$/.test(safeName)) throw new Error('Invalid service name');

    const isWindows = profile?.shell === 'powershell';
    let cmd = '';
    if (isWindows) {
      if (action === 'status') cmd = `Get-Service -Name '${safeName}'`;
      else if (action === 'start') cmd = `Start-Service -Name '${safeName}'`;
      else if (action === 'stop') cmd = `Stop-Service -Name '${safeName}'`;
      else if (action === 'restart') cmd = `Restart-Service -Name '${safeName}'`;
    } else {
      cmd = `systemctl ${action} ${safeName} 2>&1`;
    }

    const res = await this.exec(profile, cmd, { timeout: 15, cleanAnsi: true });
    return {
      ok: res.code === 0,
      service: safeName,
      action,
      code: res.code,
      output: (res.stdout || res.stderr || '').trim()
    };
  }

    async listProcesses(profile, { limit = 50, sortBy = 'cpu' } = {}) {
    const lim = Math.min(100, Math.max(1, Number(limit) || 50));
    const isWindows = profile?.shell === 'powershell';
    if (isWindows) {
      const sortProp = sortBy === 'mem' ? 'WorkingSet64' : 'CPU';
      const script = `Get-Process | Sort-Object -Descending ${sortProp} | Select-Object -First ${lim} Id,ProcessName,CPU,WorkingSet64 | ForEach-Object { "$($_.Id)|$($_.ProcessName)|$($_.CPU)|$($_.WorkingSet64)" }`;
      const res = await this.exec(profile, script, { timeout: 15, cleanAnsi: true });
      const lines = String(res.stdout || '').split('\n').map((l) => l.trim()).filter(Boolean);
      return lines.map((l) => {
        const [pid, name, cpu, mem] = l.split('|');
        return {
          pid: Number.parseInt(pid, 10) || 0,
          command: name || '',
          cpuPercent: Math.round(Number(cpu) || 0),
          memoryPercent: Math.round(((Number(mem) || 0) / (1024 * 1024 * 1024)) * 10) / 10,
          user: '-'
        };
      }).filter((p) => p.pid > 0);
    }

    const sortFlag = sortBy === 'mem' ? '-nrk 4' : '-nrk 3';
    const cmd = `ps -axo pid=,comm=,pcpu=,pmem=,user= 2>/dev/null | sort ${sortFlag} | head -n ${lim}`;
    const res = await this.exec(profile, cmd, { timeout: 10, cleanAnsi: true });
    const lines = String(res.stdout || '').split('\n').map((l) => l.trim()).filter(Boolean);
    return lines.map((line) => {
      const parts = line.split(/\s+/);
      if (parts.length < 5) return null;
      return {
        pid: Number.parseInt(parts[0], 10) || 0,
        command: parts[1],
        cpuPercent: Number.parseFloat(parts[2]) || 0,
        memoryPercent: Number.parseFloat(parts[3]) || 0,
        user: parts[4]
      };
    }).filter((p) => p && p.pid > 0);
  }

  async killProcess(profile, pid, signal = 'TERM') {
    const numPid = Number.parseInt(pid, 10);
    if (!Number.isInteger(numPid) || numPid <= 1) {
      throw new Error('Invalid or protected PID');
    }
    const allowedSignals = new Set(['TERM', 'KILL', 'HUP', 'INT', 'QUIT', 'USR1', 'USR2', '15', '9', '1', '2']);
    const sig = String(signal || 'TERM').toUpperCase().replace(/^SIG/, '');
    if (!allowedSignals.has(sig)) {
      throw new Error(`Unsupported signal: ${signal}`);
    }

    const isWindows = profile?.shell === 'powershell';
    let cmd = '';
    if (isWindows) {
      cmd = `Stop-Process -Id ${numPid} -Force`;
    } else {
      cmd = `kill -${sig} ${numPid} 2>&1`;
    }

    const res = await this.exec(profile, cmd, { timeout: 10, cleanAnsi: true });
    return {
      ok: res.code === 0,
      pid: numPid,
      signal: sig,
      code: res.code,
      output: (res.stdout || res.stderr || '').trim()
    };
  }

  async manageContainer(profile, containerId, action = 'restart') {
    const allowedActions = new Set(['start', 'stop', 'restart']);
    if (!allowedActions.has(action)) throw new Error(`Unsupported container action: ${action}`);
    const safeId = String(containerId || '').trim();
    if (!/^[A-Za-z0-9_@.-]+$/.test(safeId)) throw new Error('Invalid container identifier');

    const isWindows = profile?.shell === 'powershell';
    let cmd = '';
    if (isWindows) {
      cmd = `if (Get-Command docker -ErrorAction SilentlyContinue) { docker ${action} '${safeId}' } elseif (Get-Command podman -ErrorAction SilentlyContinue) { podman ${action} '${safeId}' } else { Write-Error 'Neither docker nor podman found' }`;
    } else {
      cmd = `if command -v docker >/dev/null 2>&1; then docker ${action} ${safeId} 2>&1; elif command -v podman >/dev/null 2>&1; then podman ${action} ${safeId} 2>&1; else echo "Neither docker nor podman found" >&2; exit 127; fi`;
    }

    const res = await this.exec(profile, cmd, { timeout: 30, cleanAnsi: true });
    return {
      ok: res.code === 0,
      container: safeId,
      action,
      code: res.code,
      output: (res.stdout || res.stderr || '').trim()
    };
  }

  async getContainerLogs(profile, containerId, { tail = 100 } = {}) {
    const safeId = String(containerId || '').trim();
    if (!/^[A-Za-z0-9_@.-]+$/.test(safeId)) throw new Error('Invalid container identifier');
    const clampedTail = Math.min(1000, Math.max(10, Number.parseInt(tail, 10) || 100));

    const isWindows = profile?.shell === 'powershell';
    let cmd = '';
    if (isWindows) {
      cmd = `if (Get-Command docker -ErrorAction SilentlyContinue) { docker logs --tail ${clampedTail} '${safeId}' } elseif (Get-Command podman -ErrorAction SilentlyContinue) { podman logs --tail ${clampedTail} '${safeId}' } else { Write-Error 'Neither docker nor podman found' }`;
    } else {
      cmd = `if command -v docker >/dev/null 2>&1; then docker logs --tail ${clampedTail} ${safeId} 2>&1; elif command -v podman >/dev/null 2>&1; then podman logs --tail ${clampedTail} ${safeId} 2>&1; else echo "Neither docker nor podman found" >&2; exit 127; fi`;
    }

    const res = await this.exec(profile, cmd, { timeout: 20, cleanAnsi: true, maxOutputBytes: 65536 });
    return {
      ok: res.code === 0,
      container: safeId,
      tail: clampedTail,
      code: res.code,
      logs: (res.stdout || res.stderr || '').trim()
    };
  }

  async getSystemLogs(profile, { unit = '', priority = 'all', lines = 100 } = {}) {
    const clampedLines = Math.min(500, Math.max(10, Number.parseInt(lines, 10) || 100));
    const safeUnit = String(unit || '').trim();
    if (safeUnit && !/^[A-Za-z0-9_@.-]+$/.test(safeUnit)) throw new Error('Invalid systemd unit name');

    const allowedPriorities = new Set(['all', 'err', 'warn']);
    const prio = allowedPriorities.has(priority) ? priority : 'all';

    const isWindows = profile?.shell === 'powershell';
    let cmd = '';
    if (isWindows) {
      cmd = `Get-WinEvent -LogName System -MaxEvents ${clampedLines} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.TimeCreated.ToString('yyyy-MM-dd HH:mm:ss')) [$($_.LevelDisplayName)] $($_.Message)" }`;
    } else {
      let prioFlag = '';
      if (prio === 'err') prioFlag = '-p err..emerg';
      else if (prio === 'warn') prioFlag = '-p warning..emerg';

      const unitFlag = safeUnit ? `-u ${safeUnit}` : '';
      cmd = `journalctl -n ${clampedLines} --no-pager ${prioFlag} ${unitFlag} 2>&1 || tail -n ${clampedLines} /var/log/syslog 2>/dev/null || tail -n ${clampedLines} /var/log/messages 2>/dev/null || dmesg | tail -n ${clampedLines}`;
    }

    const res = await this.exec(profile, cmd, { timeout: 25, cleanAnsi: true, maxOutputBytes: 65536 });
    return {
      ok: res.code === 0,
      unit: safeUnit || null,
      priority: prio,
      lines: clampedLines,
      code: res.code,
      logs: (res.stdout || res.stderr || '').trim()
    };
  }

  async execWithConnection(connection, command, options = {}) {
    const timeoutMs = Number(options.timeout || 0) * 1000;
    const maxOutputBytes = Number(options.maxOutputBytes || 1024 * 1024);
    const cleanAnsi = Boolean(options.cleanAnsi);
    return new Promise((resolve, reject) => {
      let timer = null;

      const createSink = () => {
        const chunks = [];
        let totalBytes = 0;
        let isTruncated = false;
        return {
          write(chunk) {
            const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
            if (totalBytes >= maxOutputBytes) {
              isTruncated = true;
              return;
            }
            if (totalBytes + buf.length > maxOutputBytes) {
              const allowed = maxOutputBytes - totalBytes;
              chunks.push(buf.subarray(0, allowed));
              totalBytes = maxOutputBytes;
              isTruncated = true;
              return;
            }
            chunks.push(buf);
            totalBytes += buf.length;
          },
          read() {
            return Buffer.concat(chunks).toString('utf8');
          },
          get truncated() {
            return isTruncated;
          }
        };
      };

      const stdoutSink = createSink();
      const stderrSink = createSink();

      connection.exec(command, (error, stream) => {
        if (error) return reject(error);
        let settled = false;
        const onError = (streamErr) => {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          reject(streamErr);
        };
        stream.on('error', onError);
        if (stream.stderr) stream.stderr.on('error', onError);
        if (options.stdin) {
          stream.write(options.stdin);
          if (typeof stream.end === 'function') stream.end();
        }
        if (timeoutMs > 0) {
          timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            // The remote stream may already be closed when the timeout fires.
            this.bestEffort('signal timed-out SSH command', () => stream.signal('SIGTERM'));
            this.bestEffort('close timed-out SSH command', () => stream.close());
            const timeoutError = new Error('Command timed out');
            timeoutError.code = 'ETIMEDOUT';
            reject(timeoutError);
          }, timeoutMs);
        }
        stream.on('data', (chunk) => { stdoutSink.write(chunk); });
        if (stream.stderr) stream.stderr.on('data', (chunk) => { stderrSink.write(chunk); });
        stream.on('close', (code, signal) => {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          const rawStdout = stdoutSink.read();
          const rawStderr = stderrSink.read();
          resolve({
            code: code == null ? 0 : code,
            signal,
            stdout: cleanAnsi ? stripAnsi(rawStdout) : rawStdout,
            stderr: cleanAnsi ? stripAnsi(rawStderr) : rawStderr,
            truncated: stdoutSink.truncated || stderrSink.truncated
          });
        });
      });
    });
  }

  async readFile(profile, filePath, options = {}) {
    const cleanPath = String(filePath || '').trim();
    if (!cleanPath || !cleanPath.startsWith('/')) {
      throw new Error('Absolute file path required (must start with /)');
    }
    // Reject shell metacharacters and quote escapes: quotes, backslash, control chars, dollar, backticks, redirection, pipes, semicolons
    if (/[\x00-\x1f`$|&;<>"\'\r\n\t]/.test(cleanPath)) {
      throw new Error('Invalid characters in file path');
    }
    const maxBytes = Math.min(5 * 1024 * 1024, Math.max(1024, Number(options.maxBytes) || (1024 * 1024)));
    const safePath = "'" + cleanPath.replace(/'/g, "'\\''") + "'";
    const cmd = `head -c ${maxBytes + 1} ${safePath} 2>/dev/null`;
    const res = await this.exec(profile, cmd, { raw: false, cleanAnsi: false });
    if (res.code !== 0 && !res.stdout) {
      throw new Error(res.stderr || `Failed to read file ${cleanPath}`);
    }
    const rawOut = res.stdout || '';
    const byteLen = Buffer.byteLength(rawOut, 'utf8');
    const isTruncated = byteLen > maxBytes;
    return {
      path: cleanPath,
      content: isTruncated ? rawOut.slice(0, maxBytes) : rawOut,
      truncated: isTruncated,
      size: byteLen
    };
  }

  async writeFile(profile, filePath, content, options = {}) {
    const cleanPath = String(filePath || '').trim();
    if (!cleanPath || !cleanPath.startsWith('/')) {
      throw new Error('Absolute file path required (must start with /)');
    }
    if (/[\x00-\x1f`$|&;<>"\'\r\n\t]/.test(cleanPath)) {
      throw new Error('Invalid characters in file path');
    }
    const safePath = "'" + cleanPath.replace(/'/g, "'\\''") + "'";
    let backupPath = null;
    if (options.backup !== false) {
      const timestamp = Date.now();
      backupPath = `${cleanPath}.bak.${timestamp}`;
      const safeBackup = "'" + backupPath.replace(/'/g, "'\\''") + "'";
      const backupCmd = `[ -f ${safePath} ] && cp -p ${safePath} ${safeBackup} 2>/dev/null || true`;
      await this.exec(profile, backupCmd, { raw: false });
    }
    const b64 = Buffer.from(content || '', 'utf8').toString('base64');
    const tmpFile = `/tmp/.dsh_edit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const safeTmp = "'" + tmpFile + "'";
    const writeCmd = `printf '%s' "${b64}" | base64 -d > ${safeTmp} && mv -f ${safeTmp} ${safePath}`;
    const res = await this.exec(profile, writeCmd, { raw: false });
    if (res.code !== 0) {
      throw new Error(res.stderr || `Failed to write file ${cleanPath}`);
    }
    return {
      success: true,
      path: cleanPath,
      backupPath,
      bytesWritten: Buffer.byteLength(content || '', 'utf8')
    };
  }

  disconnect(profileId) {
    this.clearIdleTimer(profileId);
    this.connecting.delete(profileId);
    const connection = this.connections.get(profileId);
    if (!connection) return;
    // A broken SSH socket may throw while it is being closed.
    this.bestEffort('close SSH connection', () => connection.end());
    this.connections.delete(profileId);
  }

  closeConnection(profileId) {
    this.disconnect(profileId);
  }

  disconnectAll() {
    for (const timer of this.idleTimers.values()) clearTimeout(timer);
    this.idleTimers.clear();
    this.connecting.clear();
    for (const id of this.connections.keys()) this.disconnect(id);
  }
}

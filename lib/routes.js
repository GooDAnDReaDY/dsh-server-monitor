import { noteSuppressed } from './best-effort.js';
import { removeProfileMetrics } from './profile-metrics.js';
import { readSshConfig } from './ssh-config-parser.js';
function writeJson(res, statusCode, body) {
  if (typeof res.setHeader === 'function') res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.statusCode = statusCode;
  res.end(JSON.stringify(body));
}

export function isLoopbackAddress(address) {
  if (!address || typeof address !== 'string') return false;
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1' || address.startsWith('127.');
}

export function getClientIp(req) {
  return req?.socket?.remoteAddress || req?.connection?.remoteAddress || req?.info?.remoteAddress || '';
}

export function isTrustedRequest(req, options = {}) {
  if (!req || !req.headers) return false;

  // 1. DSH connection authentication session check (fail-closed)
  const conn = options.connection || req.connectionService || req.connection;
  if (conn && typeof conn.requestRejection === 'function') {
    try {
      if (conn.requestRejection(req) !== undefined) return false;
    } catch {
      return false;
    }
  }

  // 2. Loopback peer validation
  if (!isLoopbackAddress(getClientIp(req))) return false;
  const headers = req.headers;
  const host = headers.host || '';

  // 3. Origin & Host verification (CSRF protection)
  const origin = headers.origin;
  if (origin !== undefined) {
    if (origin === 'null' || !origin) return false;
    try {
      const parsed = new URL(origin);
      if (parsed.host && host && parsed.host !== host) return false;
    } catch {
      return false;
    }
  }

  const referer = headers.referer;
  if (referer !== undefined && referer) {
    try {
      const parsed = new URL(referer);
      if (parsed.host && host && parsed.host !== host) return false;
    } catch {
      return false;
    }
  }

  const site = headers['sec-fetch-site'];
  if (site !== undefined && site) {
    if (site !== 'same-origin' && site !== 'none') return false;
  }

  return true;
}

export function validateWebhookUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) throw new Error('Webhook URL is required');
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error('Invalid webhook URL format');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Webhook URL must use http or https protocol');
  }
  const rawHostname = parsed.hostname.toLowerCase();
  const hostname = rawHostname.replace(/^\[|\]$/g, '');
  if (
    hostname === '169.254.169.254' ||
    hostname === 'metadata.google.internal' ||
    hostname === 'instance-data' ||
    hostname.startsWith('169.254.') ||
    hostname.startsWith('fe80:') ||
    hostname.startsWith('fd00:') ||
    hostname === 'fe80::' ||
    hostname === 'fd00::'
  ) {
    throw new Error('Access to cloud metadata and link-local addresses is forbidden');
  }
  return parsed.toString();
}

export const trustedRequest = isTrustedRequest;

export const MAX_BODY_BYTES = 256 * 1024;

export function readBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    let value = '';
    let bytesReceived = 0;
    req.on('data', (chunk) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
      bytesReceived += buffer.length;
      if (bytesReceived > maxBytes) {
        if (typeof req.destroy === 'function') req.destroy();
        const error = new Error('Payload too large');
        error.statusCode = 413;
        return reject(error);
      }
      value += buffer.toString('utf8');
    });
    req.on('end', () => {
      try { resolve(value ? JSON.parse(value) : {}); } catch (error) { reject(error); }
    });
    req.on('error', reject);
  });
}

function queryValue(req, key) {
  const url = req.url || '';
  const query = url.includes('?') ? url.slice(url.indexOf('?') + 1) : '';
  return new URLSearchParams(query).get(key) || '';
}

export function createRouteHandlers(webServer, store, collector, sshService, recorder = null, metricStore = null, options = {}) {
  const routeOptions = { connection: options?.connection || options?.connectionService || null };
  const snapshotCache = new Map();
  const snapshotIntervalMs = 15000;

  async function getSnapshot(profile, force = false) {
    const now = Date.now();
    if (!force && recorder?.getFreshSnapshot) {
      const recorded = recorder.getFreshSnapshot(profile.id, now);
      if (recorded) return recorded;
    }
    const cached = snapshotCache.get(profile.id);
    if (cached?.inFlight) return cached.inFlight;
    if (!force && cached && now - cached.startedAt < snapshotIntervalMs) {
      if (cached.error) throw cached.error;
      return cached.snapshot;
    }

    const entry = { startedAt: now, snapshot: null, error: null, inFlight: null };
    snapshotCache.set(profile.id, entry);
    entry.inFlight = Promise.resolve()
      .then(() => collector.collect(profile))
      .then((snapshot) => { entry.snapshot = snapshot; recorder?.remember?.(profile.id, snapshot); return snapshot; }, (error) => { entry.error = error; throw error; })
      .finally(() => { entry.inFlight = null; });
    return entry.inFlight;
  }

  const disposers = [];
  const register = (path, method, handler) => {
    const unregister = webServer.register({
      kind: 'exact',
      path,
      handler: async (req, res) => {
        if (req.method !== method) return writeJson(res, 405, { ok: false, error: method + ' only' });
        try { return await handler(req, res); } catch (error) {
          const statusCode = error?.statusCode || 500;
          return writeJson(res, statusCode, { ok: false, error: error instanceof Error ? error.message : String(error) });
        }
      }
    });
    if (typeof unregister === 'function') disposers.push(unregister);
    return unregister;
  };

  register('/dsh-server-monitor/state', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const profiles = store.getProfiles().map((profile) => {
      const status = sshService?.getHostStatus?.(profile.id) || {};
      const month = metricStore?.readMonth?.(profile.id) || {};
      return { ...profile, latencyMs: status.latencyMs ?? null, lastError: status.lastError || '', monthRx: Number(month.rx) || 0, monthTx: Number(month.tx) || 0 };
    });
    writeJson(res, 200, { ok: true, profiles, activeId: store.getActiveId() || '' });
  });

  register('/dsh-server-monitor/history', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const id = queryValue(req, 'profileId') || store.getActiveId();
    if (!store.getProfile(id)) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    const from = Number(queryValue(req, 'from') || 0);
    const to = Number(queryValue(req, 'to') || Date.now());
    const field = queryValue(req, 'field') || 'cpu';
    const history = metricStore?.query?.(id, { from, to, field }) || { resolution: null, points: [] };
    writeJson(res, 200, { ok: true, profileId: id, field, ...history });
  });

  register('/dsh-server-monitor/snapshot', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const id = queryValue(req, 'profileId') || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    const force = queryValue(req, 'force') === '1' || queryValue(req, 'force') === 'true' || queryValue(req, 'fresh') === '1';
    const snapshot = await getSnapshot(profile, force);
    writeJson(res, 200, { ok: snapshot.status !== 'offline', profileId: id, snapshot });
  });

  register('/dsh-server-monitor/profiles/save', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const saved = await store.saveProfile(await readBody(req));
    snapshotCache.delete(saved.id);
    writeJson(res, 200, { ok: true, profile: saved });
  });

  register('/dsh-server-monitor/profiles/delete', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    if (!body.id) return writeJson(res, 400, { ok: false, error: 'Profile id is required' });
    await store.deleteProfile(body.id);
    snapshotCache.delete(body.id);
    sshService?.closeConnection?.(body.id);
    sshService?.clearHostStatus?.(body.id);
    removeProfileMetrics(body.id);
    writeJson(res, 200, { ok: true });
  });

  register('/dsh-server-monitor/profiles/import-ssh-config', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    writeJson(res, 200, { ok: true, candidates: readSshConfig() });
  });

  register('/dsh-server-monitor/profiles/active', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    await store.setActiveId(body.id || '');
    writeJson(res, 200, { ok: true, activeId: store.getActiveId() || '' });
  });

  register('/dsh-server-monitor/keys/generate', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    const keyName = body.keyName ? String(body.keyName).replace(/[^a-zA-Z0-9_-]/g, '') : 'id_ed25519_dsh';
    const keyData = sshService.generateAndStoreKey(keyName);
    writeJson(res, 200, { ok: true, ...keyData });
  });

  register('/dsh-server-monitor/test', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    const profile = body.id ? store.getProfile(body.id) : body.profile || body;
    if (!profile || !profile.host) return writeJson(res, 400, { ok: false, error: 'Invalid profile' });
    const result = await sshService.testConnection(profile);
    writeJson(res, result.success ? 200 : 502, { ok: result.success, ...result });
  });

  register('/dsh-server-monitor/services', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const id = queryValue(req, 'profileId') || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    const services = await sshService.listServices(profile);
    writeJson(res, 200, { ok: true, profileId: id, ...services });
  });

    register('/dsh-server-monitor/processes', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const id = queryValue(req, 'profileId') || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    const limit = Math.min(100, Math.max(1, Number.parseInt(queryValue(req, 'limit') || '50', 10) || 50));
    const sortBy = queryValue(req, 'sortBy') === 'mem' ? 'mem' : 'cpu';
    const processes = await sshService.listProcesses(profile, { limit, sortBy });
    writeJson(res, 200, { ok: true, profileId: id, processes });
  });

  register('/dsh-server-monitor/processes/kill', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    const id = body.profileId || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    if (!body.pid) return writeJson(res, 400, { ok: false, error: 'PID is required' });
    try {
      const result = await sshService.killProcess(profile, body.pid, body.signal);
      writeJson(res, 200, { ok: true, ...result });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/services/action', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    const id = body.profileId || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    if (!body.service) return writeJson(res, 400, { ok: false, error: 'Service name is required' });
    const result = await sshService.manageService(profile, body.service, body.action || 'status');
    writeJson(res, 200, { ok: true, ...result });
  });

  register('/dsh-server-monitor/containers/action', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    const id = body.profileId || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    if (!body.containerId) return writeJson(res, 400, { ok: false, error: 'Container ID is required' });
    try {
      const result = await sshService.manageContainer(profile, body.containerId, body.action || 'restart');
      writeJson(res, 200, { ok: true, profileId: id, ...result });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/containers/logs', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const id = queryValue(req, 'profileId') || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    const containerId = queryValue(req, 'containerId');
    if (!containerId) return writeJson(res, 400, { ok: false, error: 'Container ID is required' });
    const tail = queryValue(req, 'tail') || 100;
    try {
      const result = await sshService.getContainerLogs(profile, containerId, { tail });
      writeJson(res, 200, { ok: true, profileId: id, ...result });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/logs', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const id = queryValue(req, 'profileId') || store.getActiveId();
    const profile = store.getProfile(id);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Profile not found' });
    const unit = queryValue(req, 'unit') || '';
    const priority = queryValue(req, 'priority') || 'all';
    const lines = queryValue(req, 'lines') || 100;
    try {
      const result = await sshService.getSystemLogs(profile, { unit, priority, lines });
      writeJson(res, 200, { ok: true, profileId: id, ...result });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/runbooks', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    writeJson(res, 200, { ok: true, runbooks: store.getRunbooks() });
  });

  register('/dsh-server-monitor/runbooks/save', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    try {
      const saved = await store.saveRunbook(await readBody(req));
      writeJson(res, 200, { ok: true, runbook: saved });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/runbooks/delete', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    if (!body.id) return writeJson(res, 400, { ok: false, error: 'Runbook id is required' });
    await store.deleteRunbook(body.id);
    writeJson(res, 200, { ok: true });
  });

  register('/dsh-server-monitor/runbooks/exec', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const body = await readBody(req);
    let command = String(body.command || '').trim();
    if (!command && body.runbookId) {
      const runbook = store.getRunbooks().find((r) => r.id === body.runbookId);
      if (runbook) command = runbook.command;
    }
    if (!command) return writeJson(res, 400, { ok: false, error: 'Command or valid runbookId is required' });

    let targetProfiles = [];
    if (body.tag) {
      const tag = String(body.tag).replace(/^#/, '').trim();
      targetProfiles = store.getProfiles().filter((p) => Array.isArray(p.tags) && p.tags.includes(tag)).map((p) => store.getProfile(p.id)).filter(Boolean);
    } else {
      const profileId = body.profileId || store.getActiveId();
      const profile = store.getProfile(profileId);
      if (profile) targetProfiles.push(profile);
    }

    if (!targetProfiles.length) {
      return writeJson(res, 404, { ok: false, error: 'No matching target servers found' });
    }

    const results = await Promise.allSettled(targetProfiles.map(async (prof) => {
      const start = Date.now();
      try {
        const res = await sshService.exec(prof, command, { timeout: 60, cleanAnsi: true, maxOutputBytes: 65536 });
        return {
          profileId: prof.id,
          profileName: prof.name || prof.host,
          ok: res.code === 0,
          code: res.code,
          stdout: res.stdout || '',
          stderr: res.stderr || '',
          durationMs: Date.now() - start
        };
      } catch (err) {
        return {
          profileId: prof.id,
          profileName: prof.name || prof.host,
          ok: false,
          code: -1,
          stdout: '',
          stderr: err.message || String(err),
          durationMs: Date.now() - start
        };
      }
    }));

    writeJson(res, 200, {
      ok: true,
      command,
      results: results.map((r) => r.status === 'fulfilled' ? r.value : { ok: false, error: r.reason?.message || 'Execution error' })
    });
  });

  register('/dsh-server-monitor/alerts/config', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    writeJson(res, 200, { ok: true, config: store.getAlertsConfig?.() });
  });

  register('/dsh-server-monitor/alerts/save', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    try {
      const body = await readBody(req);
      if (body?.webhookUrl) {
        validateWebhookUrl(body.webhookUrl);
      }
      const saved = await store.saveAlertsConfig?.(body);
      writeJson(res, 200, { ok: true, config: saved });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/alerts/test', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    try {
      const body = await readBody(req);
      const rawTargetUrl = String(body.webhookUrl || store.getAlertsConfig?.()?.webhookUrl || '').trim();
      const targetUrl = validateWebhookUrl(rawTargetUrl);
      const testPayload = {
        event: 'incident_test',
        server: 'DSH Server Monitor',
        incidentType: 'test',
        message: 'Test incident notification from DSH Server Monitor webhook integration',
        timestamp: Date.now()
      };
      const result = await store.sendAlertWebhook?.(targetUrl, testPayload);
      writeJson(res, 200, { ok: true, delivered: Boolean(result?.ok), status: result?.status, error: result?.error });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/alerts/history', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    writeJson(res, 200, { ok: true, history: store.getAlertHistory?.() || [] });
  });

  register('/dsh-server-monitor/files/read', 'GET', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    const url = new URL(req.url, 'http://127.0.0.1');
    const profileId = url.searchParams.get('profileId') || store.getActiveId?.();
    const filePath = url.searchParams.get('path');
    if (!filePath) return writeJson(res, 400, { ok: false, error: 'File path is required' });
    const profile = store.getProfile?.(profileId);
    if (!profile) return writeJson(res, 404, { ok: false, error: 'Server profile not found' });
    try {
      const fileData = await sshService.readFile(profile, filePath);
      writeJson(res, 200, { ok: true, ...fileData });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  register('/dsh-server-monitor/files/write', 'POST', async (req, res) => {
    if (!trustedRequest(req, routeOptions)) return writeJson(res, 403, { ok: false, error: 'Forbidden' });
    try {
      const body = await readBody(req);
      const profileId = body.profileId || store.getActiveId?.();
      const filePath = body.path;
      if (!filePath) return writeJson(res, 400, { ok: false, error: 'File path is required' });
      const profile = store.getProfile?.(profileId);
      if (!profile) return writeJson(res, 404, { ok: false, error: 'Server profile not found' });
      const writeResult = await sshService.writeFile(profile, filePath, body.content || '', { backup: body.backup !== false });
      writeJson(res, 200, { ok: true, ...writeResult });
    } catch (err) {
      writeJson(res, 400, { ok: false, error: err.message });
    }
  });

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    while (disposers.length) {
      const dispose = disposers.pop();
      try {
        if (typeof dispose === 'function') dispose();
      } catch (error) {
        noteSuppressed('route cleanup', error);
      }
    }
    snapshotCache.clear();
  };
}

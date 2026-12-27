import { noteSuppressed } from './best-effort.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { WebSocketServer } from 'ws';
import { isTrustedRequest } from './routes.js';

const require = createRequire(import.meta.url);
const sockets = new WebSocketServer({ noServer: true });
const files = {
  '/dsh-server-monitor/vendor/xterm.mjs': ['@xterm/xterm/lib/xterm.mjs', 'text/javascript; charset=utf-8'],
  '/dsh-server-monitor/vendor/xterm.css': ['@xterm/xterm/css/xterm.css', 'text/css; charset=utf-8'],
  '/dsh-server-monitor/vendor/addon-fit.mjs': ['@xterm/addon-fit/lib/addon-fit.mjs', 'text/javascript; charset=utf-8']
};
const cached = new Map();

export function vendorFile(pathname) {
  if (cached.has(pathname)) return cached.get(pathname);
  const spec = files[pathname];
  if (!spec) return null;
  const file = { body: readFileSync(require.resolve(spec[0])), type: spec[1] };
  cached.set(pathname, file);
  return file;
}

export function parsePtyClientMessage(raw) {
  const text = Buffer.isBuffer(raw) ? raw.toString('utf8') : String(raw ?? '');
  if (text.startsWith('{')) {
    try {
      const value = JSON.parse(text);
      if (value?.type === 'resize') {
        const dimension = (raw, fallback, max) => {
          const number = Number(raw);
          if (!Number.isFinite(number)) return fallback;
          return Math.min(max, Math.max(1, Math.round(number)));
        };
        return { type: 'resize', cols: dimension(value.cols, 80, 500), rows: dimension(value.rows, 24, 200) };
      }
    } catch {
      return { type: 'input', data: text };
    }
  }
  return { type: 'input', data: text };
}

export async function bindShell(ws, profile, ssh, options = {}) {
  const stream = await ssh.openShell(profile, { cols: 80, rows: 24, tmux: options.tmux });
  const closeBoth = () => {
    try { ws.close(); } catch (err) { if (err) { /* best-effort */ } /* already closed */ }
    try { stream.end?.(); } catch (err) { if (err) { /* best-effort */ } /* already closed */ }
  };
  stream.on('data', (chunk) => {
    if (ws.readyState === 1) ws.send(chunk);
  });
  stream.on('close', () => {
    closeBoth();
  });
  stream.on('error', () => {
    closeBoth();
  });
  ws.on('message', (data) => {
    const message = parsePtyClientMessage(data);
    if (message.type === 'resize') stream.setWindow?.(message.rows, message.cols, 0, 0);
    else stream.write?.(message.data);
  });
  ws.on('close', () => {
    closeBoth();
  });
  ws.on('error', () => {
    closeBoth();
  });
  return stream;
}

export function attachPty(req, socket, head, { ssh, store, connection, upgrade = sockets }) {
  if (!isTrustedRequest(req, { connection })) {
    socket.destroy();
    return;
  }
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const profileId = url.searchParams.get('profileId') || '';
  const tmux = url.searchParams.get('tmux') === '1' || url.searchParams.get('tmux') === 'true';
  const profile = store.getProfile?.(profileId);
  if (!profile) {
    socket.destroy();
    return;
  }
  upgrade.handleUpgrade(req, socket, head, (ws) => {
    bindShell(ws, profile, ssh, { tmux }).catch(() => {
      try { ws.close(); } catch (err) { if (err) { /* best-effort */ } /* already closed */ }
    });
  });
}

export function registerPty(webServer, deps = {}) {
  const disposers = [];
  const upgradeServer = deps.upgrade || sockets;
  const connection = deps.connection || null;

  for (const pathname of Object.keys(files)) {
    const unregister = webServer.register({
      kind: 'exact',
      path: pathname,
      handler(req, res) {
        if (!isTrustedRequest(req, { connection })) {
          res.writeHead(403);
          res.end();
          return;
        }
        const file = vendorFile(pathname);
        res.writeHead(200, { 'content-type': file.type, 'cache-control': 'private, max-age=3600' });
        res.end(file.body);
      }
    });
    if (typeof unregister === 'function') disposers.push(unregister);
  }

  const unregisterUpgrade = webServer.registerUpgrade?.({
    path: '/dsh-server-monitor/pty',
    handler: (req, socket, head) => attachPty(req, socket, head, deps)
  });
  if (typeof unregisterUpgrade === 'function') disposers.push(unregisterUpgrade);

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    while (disposers.length) {
      const dispose = disposers.pop();
      try {
        if (typeof dispose === 'function') dispose();
      } catch (error) {
        noteSuppressed('pty cleanup', error);
      }
    }
    if (upgradeServer?.clients) {
      for (const client of upgradeServer.clients) {
        try {
          client.terminate?.();
        } catch (error) {
          noteSuppressed('pty cleanup', error);
          try {
            client.close?.(1001, 'plugin disposed');
          } catch (closeError) {
            void closeError;
          }
        }
      }
    }
  };
}


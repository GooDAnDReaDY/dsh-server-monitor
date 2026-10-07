import z from '@deepseek-ai/schemastery';
import { randomUUID } from 'node:crypto';
import { normalizeProfile, validateProfile } from './profile.js';
import { VaultService } from './vault-service.js';
import { SshService } from './ssh-service.js';
import { LinuxCollector } from './linux-collector.js';
import { createRouteHandlers } from './routes.js';
import { MetricRecorder, resolvePollIntervalMs } from './metric-recorder.js';
import { MetricStore, sampleFromSnapshot } from './metric-store.js';
import { backfillFromSar } from './sar-backfill.js';
import { registerPluginUpdater } from './plugin-updater.js';
import { createMonitorTools, MONITOR_PROMPT } from './agent-tools.js';
import { registerPty } from './pty-bridge.js';

export const name = '@goodandready/dsh-server-monitor';
const NS = 'dsh-server-monitor';

export const inject = ['tools', 'systemPrompt'];

// Unwrap Volatile boxes before any caller reads a value. A volatile field holds a box
// rather than its value, and the Loader mutates those boxes in place.
export function plainConfig(value) {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(plainConfig)
  if (typeof value.get === 'function') return plainConfig(value.get())
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, plainConfig(v)]))
}

export const DEFAULT_RUNBOOKS = [
  { id: 'disk-usage', name: 'Проверка дисков', command: 'df -h', description: 'Свободное место на всех подключенных файловых системах' },
  { id: 'memory-top', name: 'Топ процессов (RAM)', command: 'ps aux --sort=-%mem | head -n 15', description: '15 самых ресурсоёмких процессов по оперативной памяти' },
  { id: 'cpu-top', name: 'Топ процессов (CPU)', command: 'ps aux --sort=-%cpu | head -n 15', description: '15 самых нагруженных процессов по процессору' },
  { id: 'clean-cache', name: 'Очистка кэша и логов', command: 'sudo apt-get clean 2>/dev/null || true; sudo journalctl --vacuum-time=3d 2>/dev/null || true', description: 'Очистка локального кэша apt и сжатие логов journalctl' },
  { id: 'docker-prune', name: 'Docker очистка слоёв', command: 'docker system df && (docker image prune -f 2>/dev/null || podman image prune -f 2>/dev/null || true)', description: 'Анализ диска и удаление неиспользуемых dangling-образов' }
];

export const Config = z.object({
  profiles: z.array(z.object({
    id: z.string().default(''),
    name: z.string().default(''),
    host: z.string().default(''),
    port: z.number().default(22),
    username: z.string().default('root'),
    authType: z.string().default('key'),
    privateKeyPath: z.string().default(''),
    networkInterface: z.string().default(''),
    shell: z.string().default('posix'),
    tags: z.array(z.string()).default([]),
    proxyJump: z.string().default('')
  })).volatile().default([]),
  activeProfileId: z.string().volatile().default(''),
  pollIntervalSec: z.number().volatile().default(30),
  runbooks: z.array(z.object({
    id: z.string().default(''),
    name: z.string().default(''),
    command: z.string().default(''),
    description: z.string().default('')
  })).volatile().default([])
});

export function apply(ctx, config = {}) {
  const vault = new VaultService();
  const ssh = new SshService(ctx, vault);
  const collector = new LinuxCollector(ssh);
  let settingsApi = null;
  const plain = plainConfig(config) || {};
  let current = {
    profiles: Array.isArray(plain.profiles) ? plain.profiles.map(normalizeProfile) : [],
    activeProfileId: typeof plain.activeProfileId === 'string' ? plain.activeProfileId : (plain.activeProfileId || ''),
    pollIntervalSec: Number(plain.pollIntervalSec) || 30,
    runbooks: Array.isArray(plain.runbooks) ? plain.runbooks : []
  };

  const persist = async () => {
    if (settingsApi?.replace) {
      try {
        await settingsApi.replace(plainConfig(Config(current)));
      } catch (err) {
        ctx.logger?.warn?.('[' + NS + '] persist failed', err);
      }
    }
  };

  const store = {
    vault,
    getProfiles() {
      return current.profiles.map((profile) => vault.sanitizeProfile(profile));
    },
    getActiveId() {
      return current.activeProfileId;
    },
    getProfile(id) {
      const profile = current.profiles.find((item) => item.id === id);
      return profile ? vault.hydrateProfile(profile) : undefined;
    },
    async saveProfile(input) {
      const body = input && typeof input === 'object' ? input : {};
      const normalized = normalizeProfile({ ...body, id: body.id || randomUUID() });
      validateProfile(normalized);
      vault.setProfileSecrets(normalized.id, {
        password: body.password && body.password !== VaultService.mask ? body.password : undefined,
        privateKey: body.privateKey && body.privateKey !== VaultService.mask ? body.privateKey : undefined,
        passphrase: body.passphrase && body.passphrase !== VaultService.mask ? body.passphrase : undefined
      });
      const index = current.profiles.findIndex((item) => item.id === normalized.id);
      current.profiles = index >= 0
        ? current.profiles.map((item, itemIndex) => itemIndex === index ? normalized : item)
        : [...current.profiles, normalized];
      if (!current.activeProfileId) current.activeProfileId = normalized.id;
      ssh.disconnect(normalized.id);
      await persist();
      return vault.sanitizeProfile(normalized);
    },
    async deleteProfile(id) {
      current.profiles = current.profiles.filter((profile) => profile.id !== id);
      if (current.activeProfileId === id) current.activeProfileId = current.profiles[0]?.id || '';
      vault.deleteProfileSecrets(id);
      ssh.disconnect(id);
      await persist();
    },
    async setActiveId(id) {
      current.activeProfileId = current.profiles.some((profile) => profile.id === id) ? id : '';
      await persist();
    },
    getRunbooks() {
      return current.runbooks && current.runbooks.length > 0 ? current.runbooks : DEFAULT_RUNBOOKS;
    },
    async saveRunbook(input) {
      const item = input && typeof input === 'object' ? input : {};
      const id = String(item.id || randomUUID()).trim();
      const name = String(item.name || '').trim();
      const command = String(item.command || '').trim();
      const description = String(item.description || '').trim();
      if (!name) throw new Error('Runbook name is required');
      if (!command) throw new Error('Runbook command is required');
      const entry = { id, name, command, description };
      const list = current.runbooks && current.runbooks.length > 0 ? [...current.runbooks] : [...DEFAULT_RUNBOOKS];
      const idx = list.findIndex((r) => r.id === id);
      if (idx >= 0) list[idx] = entry;
      else list.push(entry);
      current.runbooks = list;
      await persist();
      return entry;
    },
    async deleteRunbook(id) {
      const list = current.runbooks && current.runbooks.length > 0 ? [...current.runbooks] : [...DEFAULT_RUNBOOKS];
      current.runbooks = list.filter((r) => r.id !== id);
      await persist();
    },
    getPollIntervalSec() {
      return current.pollIntervalSec || 30;
    },
    async setPollIntervalSec(sec) {
      current.pollIntervalSec = Number(sec) || 30;
      if (recorder) {
        const nextMs = resolvePollIntervalMs(current.pollIntervalSec);
        if (recorder.intervalMs !== nextMs) {
          recorder.intervalMs = nextMs;
          if (recorder.timer) {
            recorder.stop();
            recorder.start();
          }
        }
      }
      await persist();
    }
  };

  ssh.resolveProfile = (id) => store.getProfile(id);
  let toolsRegistered = false;
  const registerTools = async (tools) => {
    if (toolsRegistered || typeof tools?.register !== 'function') return;
    const { defineTool } = await import('@deepseek-ai/dsh-tools');
    for (const tool of createMonitorTools({ store, ssh, defineTool })) {
      try {
        tools.register(tool);
      } catch (error) {
        if (!/already registered/i.test(String(error?.message || error))) throw error;
        ctx.logger?.warn?.('[' + NS + '] tool already registered', tool.name);
      }
    }
    toolsRegistered = true;
  };
  if (ctx.tools) registerTools(ctx.tools).catch((error) => ctx.logger?.warn?.('[' + NS + '] tool registration failed', error));
  ctx.inject?.(['tools'], (sctx) => {
    const tools = sctx.tools || sctx.get?.('tools');
    registerTools(tools).catch((error) => ctx.logger?.warn?.('[' + NS + '] tool registration failed', error));
  });
  ctx.inject?.(['systemPrompt'], (sctx) => {
    sctx.systemPrompt?.section?.({ name: 'dsh-server-monitor', order: 80, text: MONITOR_PROMPT });
  });
  const metricStore = new MetricStore();
  const recorder = new MetricRecorder({ store, collector, intervalMs: resolvePollIntervalMs(current.pollIntervalSec) });
  const backfilled = new Set();
  recorder.onSample = (profile, snapshot) => {
    const sample = sampleFromSnapshot(snapshot, snapshot.timestamp);
    metricStore.append(profile.id, sample);
    metricStore.applyTraffic(profile.id, sample);
    if (!profile?.id || backfilled.has(profile.id) || snapshot?.status === 'offline') return;
    backfilled.add(profile.id);
    backfillFromSar(ssh, profile).then((points) => metricStore.insertHistorical(profile.id, points)).catch((error) => {
      ctx.logger?.warn?.('[' + NS + '] sar backfill failed', error);
    });
  };
  recorder.start();

  const syncFromConfig = () => {
    const raw = plainConfig(config) || {};
    if (Array.isArray(raw.profiles)) {
      current.profiles = raw.profiles.map(normalizeProfile);
    }
    if (raw.activeProfileId !== undefined) {
      current.activeProfileId = raw.activeProfileId;
    }
    if (Array.isArray(raw.runbooks)) {
      current.runbooks = raw.runbooks;
    }
    if (raw.pollIntervalSec !== undefined && recorder) {
      current.pollIntervalSec = Number(raw.pollIntervalSec) || 30;
      const nextMs = resolvePollIntervalMs(current.pollIntervalSec);
      if (recorder.intervalMs !== nextMs) {
        recorder.intervalMs = nextMs;
        if (recorder.timer) {
          recorder.stop();
          recorder.start();
        }
      }
    }
  };

  try {
    ctx.on?.('loader/volatile-update', syncFromConfig);
    ctx.on?.('settings/document-updated', (ns) => {
      if (ns === NS) syncFromConfig();
    });
  } catch (err) {
    ctx.logger?.warn?.('[' + NS + '] volatile update listener failed', err);
  }

  if (typeof ctx.inject === 'function') {
    ctx.inject(['settings'], (sctx) => {
      const settings = sctx.get ? (sctx.get('settings') ?? sctx.settings) : sctx.settings;
      if (!settings) return;
      if (typeof settings.configure === 'function') {
        try {
          settings.configure({ auto: false }, ctx.fiber);
        } catch (err) {
          ctx.logger?.warn?.('[' + NS + '] settings.configure failed', err);
        }
      }
      settingsApi = {
        replace: async (newConfig) => {
          if (typeof settings.replace === 'function') {
            await settings.replace(NS, newConfig);
          } else if (typeof settings.update === 'function') {
            await settings.update(NS, newConfig);
          }
        }
      };
      if (typeof sctx.effect === 'function') {
        sctx.effect(() => () => { settingsApi = null; });
      }
    });
    ctx.inject(['webServer'], (sctx) => {
      const server = sctx.get ? (sctx.get('webServer') ?? sctx.webServer) : sctx.webServer;
      if (!server?.register) return;

      const setup = () => {
        const unregisterRoutes = createRouteHandlers(server, store, collector, ssh, recorder, metricStore);
        const unregisterPty = registerPty(server, { ssh, store });
        const unregisterUpdater = registerPluginUpdater(sctx, {
          endpoint: '/dsh-server-monitor/update',
          packageName: name,
          manifestUrl: new URL('../package.json', import.meta.url),
        });
        return () => {
          try { unregisterUpdater?.(); } catch (error) { ctx.logger?.warn?.('[' + NS + '] updater unregister failed', error); }
          try { unregisterPty?.(); } catch (error) { ctx.logger?.warn?.('[' + NS + '] pty unregister failed', error); }
          try { unregisterRoutes?.(); } catch (error) { ctx.logger?.warn?.('[' + NS + '] routes unregister failed', error); }
        };
      };

      if (typeof sctx.effect === 'function') {
        sctx.effect(setup);
      } else {
        const teardown = setup();
        sctx.on?.('dispose', teardown);
      }
    });
  }

  for (const serviceName of ['serverMonitorSsh', 'serverMonitorCollector']) {
    try {
      ctx.provide?.(serviceName);
    } catch (error) {
      const message = `[${NS}] unable to provide ${serviceName}`;
      if (typeof ctx.logger?.warn === 'function') ctx.logger.warn(message, error);
      else throw new Error(message, { cause: error });
    }
  }
  ctx.serverMonitorSsh = ssh;
  ctx.serverMonitorCollector = collector;
  ctx.on?.('dispose', () => { recorder.stop(); ssh.disconnectAll(); });
}

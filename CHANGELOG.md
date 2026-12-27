# Changelog

## 0.1.24 (2026-12-27)

### Compatibility
- DSH `0.4.0-rc.1`: `engines.dsh` and DSH `@deepseek-ai/dsh-*` peer ranges extended with `>=0.4.0-rc.1 <0.5.0-0` while preserving 0.2/0.3 support (#130).
- Verified DSH 0.4 runtime/UI contracts and added semver regression coverage.

## 0.1.23 (2026-12-19)

- Compatibility (#125): host-webserver, settings and tools peers now include explicit bounded 0.3 arms.
- Hygiene (#126): replaced silent void/empty catch blocks with noteSuppressed/debug logging.

## 0.1.22 (2026-12-12)

- Fix:  теперь покрывает предрелизы 0.3 явно (`>=0.2.1-rc.2 <0.4.0-0 || >=0.3.0-alpha.1 <0.4.0-0`). Прежний диапазон не включал `0.3.0-rc.1` по правилам semver для prerelease, из-за чего загрузчик dsh 0.3.0-rc.1 отсекал бандл.

## 0.1.21

- Fix: Secret vault больше не игнорирует `DSH_HOME` и не читает чужой профиль — путь резолвится через общий `dshHome()`/`dshPath()` (Fixes: #122).

## [0.1.20] - 2026-10-21

### Fixed
- **Windows Credential Vault & Private Key Security (#120)**:
  - Fix crash on Windows boot where `VaultService` required POSIX mode `0600`.
  - On Windows (`win32`), replace POSIX mode bit enforcement with NTFS ACL owner-only protection via `icacls`, removing inheritance and restricting access to current user (`%USERNAME%`), `SYSTEM` (`*S-1-5-18`), and `Administrators` (`*S-1-5-32-544`).
  - Add graceful warning fallback without throwing if ACL application fails (e.g. non-NTFS volumes).
  - Apply cross-platform `secureFileOwnerOnly` to `VaultService` secrets vault and `SshService.generateAndStoreKey` generated private keys.
  - Maintain strict POSIX `0600` verification on Linux/macOS.


## [0.1.19] - 2026-10-18

### Fixed
- **Settings Slots Lifecycle & Idempotency (#118)**:
  - Return disposer functions from `registerPluginSlots` and `bindPluginSlots` to `configForms.whileServed`.
  - Fix duplicate slot registrations for keyed slot `plugins.row.config` and list slot `plugins.item` during single Web boot in DSH `0.2.1-rc.2`.
  - Ensure clean teardown when settings forms are unserved (page switch/navigation) and idempotent re-registration upon re-serving.
  - Wire direct `ctx.configForms.whileServed` attachment when `configForms` is already available on context.

## [0.1.18] - 2026-10-15

### Security
- **DSH Session Auth & Fail-Closed Request Rejection (#104)**:
  - Wire canonical DSH `connection.requestRejection(req)` in `isTrustedRequest` across all HTTP endpoints, WebSocket PTY bridge, and plugin updater.
  - Fail closed on missing, rejected, or invalid sessions, preventing unauthorized loopback curl attacks.
- **Strict Shell Path Escaping & Injection Rejection (#104)**:
  - Expand `readFile` and `writeFile` denylist in `lib/ssh-service.js` to reject quotes (`"`, `'`), backslashes (`\`), tabs, and newlines (`\r\n`).
  - Encapsulate interpolated file paths with safe single-quote escaping `'...'\''...'` preventing shell command breakout.
- **SSRF Validation for Webhook Alerts (#104)**:
  - Implement `validateWebhookUrl()` requiring `http:`/`https:` protocols.
  - Deny access to cloud metadata services (`169.254.169.254`, `metadata.google.internal`, `instance-data`) and link-local address ranges (`169.254.0.0/16`, `fe80::/10`, `fd00::/8`).
  - Validate webhook targets in both `/alerts/test` and `/alerts/save`.
- **Pre-Auth Version Metadata Protection (#104)**:
  - Guard `/dsh-server-monitor/update` endpoint with session-backed `isTrustedRequest(request, { connection })`.

## [0.1.17] - 2026-10-07

### Added
- **Multi-Tab Terminal & Persistent Sessions (#89)**:
  - Multi-tab terminal modal allowing simultaneous connections to multiple servers.
  - Automatic `tmux`/`screen` session preservation (`dsh-term`) across disconnects and tab switching.
  - Full output scrollback retention when switching between active tabs.
- **Hardware Sensors & S.M.A.R.T Drive Telemetry (#90)**:
  - Thermal zone and core temperature telemetry from `/sys/class/thermal` and `sensors`.
  - S.M.A.R.T drive health status inspection for NVMe and SATA disks via `smartctl`.
  - Interactive temperature badge with color-coded warning states (<65°C, 65-80°C, >80°C) and drive health indicators.
- **Incident Alerts & Webhook Notifications (#91)**:
  - Webhook integration with threshold monitoring for disk, memory, CPU, and host offline states.
  - Configurable cooldown window (default 15 minutes) to prevent alert storming.
  - Dedicated `/alerts/test` endpoint and in-memory incident history audit log.
- **Remote Configuration File Viewer & Safe Editor (#92)**:
  - Secure remote file browsing and editing via SSH subsystem with path sanitization and 1MB buffer bounds.
  - Automatic atomic backup `.bak.<timestamp>` generation prior to file writes.
  - Quick presets for common Linux configuration targets (`/etc/nginx/nginx.conf`, `/etc/hosts`, `docker-compose.yml`, etc.).

## [0.1.16] - 2026-10-07

### Added
- **Docker & Podman Container Management** (#86):
  - Added container cards with running/exited state, image, port bindings, and uptime.
  - Added quick container actions (start, stop, restart) with automatic docker/podman detection in `lib/ssh-service.js` and `POST /dsh-server-monitor/containers/action`.
  - Added container logs viewer modal (`--tail 100`) via `GET /dsh-server-monitor/containers/logs`.
  - Updated snapshot probe in `lib/snapshot-commands.js` to report both active and stopped containers (`docker ps -a` / `podman ps -a`).
- **System Logs Streaming & AI Diagnostics** (#87):
  - Added system log viewer via `GET /dsh-server-monitor/logs` querying `journalctl` (or syslog/eventlog) with unit and priority (`err..emerg`, `warning..emerg`, `all`) filtering.
  - Added one-click "Analyze with AI" context exporter that formats a complete diagnostic prompt with recent error logs and copies it to clipboard.
- **Maintenance Runbooks & Script Snippets** (#88):
  - Added runbook library schema and storage in `lib/index.js` with default recipes (disk space, RAM top, CPU top, cache cleanup, docker prune).
  - Added REST endpoints for runbook CRUD (`/dsh-server-monitor/runbooks`, `/runbooks/save`, `/runbooks/delete`) and execution (`/runbooks/exec`).
  - Added support for running maintenance scripts on the active server or concurrently across all servers matching a tag (`#prod`, `#staging`).
  - Added interactive Runbooks section in dashboard with real-time exit code, duration, and output preview.

## [0.1.15] - 2026-10-07

### Fixed
- **Unwrap Volatile Config Boxes at Startup** (#97): `apply()` now calls `plainConfig(config)` at the boundary, ensuring volatile boxes resolve to primitive values and preventing `current.profiles` from evaluating to an empty array.
- **Harden Self-Update Arguments** (#98): Removed `--config.minimumReleaseAge=0` from `installExact` in `lib/plugin-updater.js`, adhering to standard DSH supply-chain quarantine policies.
- **Canonical DSH Theme Tokens** (#99): Replaced 9 non-existent theme tokens with canonical DSH tokens (`--dsw-alias-state-business-primary`, `--dsw-alias-state-warn-primary`, and `color-mix(...)`), restoring visibility and contrast for status LEDs in both light and dark themes.
- **Diagnostic Logging on Active Profile Failure** (#100): Added warning logging to `scope.set('activeProfileId', ...)` in `lib/client.js` when setting active profile fails.

## [0.1.14] - 2026-09-30

### Fixed
- **DSH 0.2.0-rc.1 Settings Contract** (#72):
  - Added `.volatile()` flags to user-editable leaves: `profiles` array, `activeProfileId`, `pollIntervalSec` in `Config` schema, ensuring DSH `volatileForm()` discovers and serves the settings form live while keeping secrets out of the volatile schema.
  - Added `configForms` to client inject (`['slots', 'locale', 'configForms']`).
  - Wired `SettingsCard` to live snapshot and subscription via `ctx.configForms.get('dsh-server-monitor')` with fallback to `/state`.
  - Gated plugin slots inside `ctx.configForms.whileServed(['dsh-server-monitor'], ...)`.
  - Retired dead `settings.plugin.item` slot and replaced legacy `settings.register` with `settings.configure({ auto: false })` and `loader/volatile-update` / `settings/document-updated` event sync.

## [0.1.12] - 2026-09-30

### Added
- **AI Incident Doctor** (#83): Added `server_monitor_diagnose` agent tool and `diagnoseIncident(profile, type)` in `lib/ssh-service.js`. Provides targeted diagnostic recipes for `disk`, `cpu`/`load`, `memory`/`ram`, and system summary to investigate incidents in a single non-interactive step.
- **Systemd Services Management** (#84): Added `listServices(profile)` and `manageService(profile, service, action)` in `lib/ssh-service.js`, REST routes `/dsh-server-monitor/services` and `/dsh-server-monitor/services/action`, agent tools `server_monitor_services` and `server_monitor_service`, and interactive services section in dashboard displaying active/failed units with one-click restart.
- **Process Explorer & Safe Process Termination** (#85): Added `listProcesses(profile, { limit, sortBy })` and `killProcess(profile, pid, signal)` in `lib/ssh-service.js`, REST endpoints `/dsh-server-monitor/processes` and `/dsh-server-monitor/processes/kill`, agent tools `server_monitor_processes` and `server_monitor_kill`, and termination buttons in dashboard with PID <= 1 kernel protection.

## 0.1.10

### Fixed
- **Peer gate on DSH 0.2.0-rc.1** (#58): DSH skips a profile bundle whose `peerDependencies` exclude the running version, so this plugin was absent from the profile with no error in the UI. Every `@deepseek-ai/dsh-*` peer now names both the 0.1.7-rc.2 and 0.2.0-rc.1 lines, because semver does not admit a prerelease of the next minor into a range that does not name it.

All notable changes to `@goodandready/dsh-server-monitor` are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.9]

### Fixed
- **SSH Stream & WebSocket Error Handling**: Added explicit `'error'` event listeners on SSH channel streams and WebSockets in `bindShell` to prevent Node.js `uncaughtException` crashes when connections are interrupted or dropped (#73).
- **Corrupted Metric Store Resilience**: Wrapped JSON parsing of `.jsonl` points, aggregate files, and monthly bandwidth data in `try/catch` handlers to prevent persistent 500 errors and crash loops from corrupted or truncated metric files (#74).
- **Concurrent Polling & Disk Error Isolation**: `MetricRecorder.tick()` now polls remote servers concurrently using `Promise.allSettled()`, avoiding poll interval delays caused by unreachable servers, and separates local disk write errors from server online status (#75).
- **Agent Tool Exception Handling**: `server_monitor_exec` agent tool now catches SSH execution errors and returns structured error descriptions to LLM agents rather than causing unhandled promise rejections (#76).
- **Terminal UI Clean Lifecycle & Error Feedback**: Added `data-dsh-plugin` attributes to injected terminal styles/links and attached `onerror`/`onclose` handlers to the browser terminal WebSocket for clear visual feedback (#77).
- **Profile ID Character Sanitization**: Enforced alphanumeric and hyphen/underscore safe ID pattern (`/^[A-Za-z0-9_-]+$/`) across `profile.js` and `MetricStore`, automatically sanitizing imported hostnames containing dots or colons (#78).

## [0.1.8]

### Fixed
- **Plugin lifecycle route cleanup**: HTTP routes, PTY WebSocket upgrade handlers, and updater endpoints are now registered as effect-owned disposers (`sctx.effect(...)` and `sctx.on('dispose', ...)`). Disposing the plugin cleanly unregisters all endpoints from `webServer` and terminates active PTY WebSocket connections, preventing route and port collisions on plugin reload or configuration re-apply (#70).

## [0.1.7]

### Added
- SSH profiles for Linux, macOS, BSD, and Windows OpenSSH. A POSIX probe falls back to PowerShell once when the remote host has no usable `sh`.
- Tags and text search for the server list.
- A jump host: one saved profile can connect through another saved profile. A cycle is rejected.
- Import of concrete hosts from the local SSH config. Wildcard and git hosts are skipped.
- Sparklines for the last hour and stored history for CPU, memory, disk, and network. A one-time `sar` backfill runs when `sar` is installed.
- Month traffic from positive counter deltas. A reboot does not subtract.
- A Terminal button that opens one interactive SSH session in the browser. The session is accepted only from loopback.
- Agent tools that list saved hosts and run one bounded command. Host listings omit passwords and private keys.

### Fixed
- The plugin settings page keeps its own SSH-import state, so opening the plugin no longer throws a missing-state error.
- The terminal socket dependency is the patched `ws` release.

### Changed
- Background probes stay read-only. The terminal is an explicit interactive session.
- CPU history is a percent of the core count when the core count is known.

## [0.1.6]

### Fixed
- **UI profile selection retention**: use `useRef` to track active server profile across polling intervals, eliminating race conditions where background timer reset dropdown selection back to default (#30).
- **Redundant polling requests**: background 15s timer now polls only `/snapshot` instead of issuing sequential `/state` and `/snapshot` requests (#30).
- **Manual refresh cache bypass**: clicking "Refresh" in the monitor UI passes `force=1` to bypass the 15-second cache and trigger an immediate fresh metrics collection (#35).
- **Request body size enforcement**: `readBody` now strictly limits incoming payload size to `256 KB` (`MAX_BODY_BYTES`), returning HTTP 413 Payload Too Large on excess to prevent heap exhaustion and OOM DoS (#31).
- **SSH connection handshake race condition**: concurrent calls to `SshService.getConnection` for the same profile now coalesce onto a single in-flight connection promise, preventing duplicate TCP sockets and socket leaks (#33).

### Added
- **SSH connection idle reaper**: cached SSH connections now automatically disconnect after 2 minutes (`120_000 ms`) of inactivity, freeing remote sshd sessions and avoiding persistent background TCP keepalives when the monitor is closed (#34).

### Performance
- **Vault credential caching**: `VaultService.readAll` now caches parsed credentials in memory with write-through invalidation, eliminating redundant synchronous `chmodSync`, `statSync`, and `readFileSync` calls during profile listing (#32).
- **Linear SSH streaming**: `execWithConnection` streams remote command output using incremental byte counting and chunk subarrays, eliminating quadratic $\mathcal{O}(N^2)$ string re-allocations and UTF-8 byte recounting on every chunk (#36).

## [0.1.5]

### Fixed
- **Settings reachable again on the plugin's own page**: the current DSH core
  (0.1.6-alpha.2) renders a plugin's configuration page only for entries registered
  in the plugin-list seat `plugins.item` — that is how `dsh-agentrouter` and
  `dsh-agent-orchestrator` show their settings. The view-aware card is now registered
  there as well (`id: 'dsh-server-monitor'`, order 60, static label), with the row
  seat and the legacy card kept as fallbacks.
- The row-seat test file gained a case asserting the new registration (`id`, `order`,
  static `label`, component and `inject`).

## [0.1.4]

### Added

- Settings surface for the current DSH core: the plugin's settings form now opens
  on its own page under **Plugins** through the `plugins.row.config` slot, with the
  slot key `@goodandready/dsh-server-monitor#dsh-server-monitor` built from
  `package.json` and the row id in `cordis.patch.yml`.
- A `view`-aware entry: `summary` renders the one-line description under the plugin
  title, `page` renders the settings form bare (the page owns title, icon,
  breadcrumb and paddings, so no second card frame is drawn).
- Guard test `test/row-config.test.mjs`: pins the slot key to the package name and
  the `cordis.patch.yml` row id, checks that the row slot is wired first, that the
  legacy placement survives as a fallback, and that both views render as designed.

### Changed

- `settings.plugin.item` is no longer the only settings surface: it stays
  registered as a fallback for older cores, after the new row slot.

## [0.1.3]

- Previous public release.
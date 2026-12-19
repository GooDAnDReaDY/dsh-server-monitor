export function noteSuppressed(label, error) {
  if (process.env.DSH_SERVER_MONITOR_DEBUG !== '1') return
  process.stderr.write('[dsh-server-monitor] ' + label + ': ' + String(error?.message || error) + '\n')
}

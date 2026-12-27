window.__ModuleLoader__.load({
  id: '@goodandready/dsh-server-monitor',
  factory: (require) => {
    var module = { exports: {} };
    const React = require('react');
    const NS = 'dsh-server-monitor';
    const API = '/dsh-server-monitor';
    // Settings surface address for the current DSH core. The Plugins page opens a
    // per-plugin page via its "configure" control and resolves the entry by
    // `rowConfigKey(pkg, rowId)` = `<package name>#<id of the row in cordis.patch.yml>`.
    const PKG = '@goodandready/dsh-server-monitor';
    const ROW_ID = 'dsh-server-monitor';
    const ROW_CONFIG_KEY = PKG + '#' + ROW_ID;

    const en = {
      title: 'Server Monitor', subtitle: 'Read-only Linux server status',
      servers: 'Servers', guideDescription: 'Read-only Linux server status',
      add: 'Add server', importSsh: 'Import from SSH config', importSelected: 'Import selected', importEmpty: 'No hosts found in SSH config', save: 'Save server', delete: 'Delete', test: 'Test connection',
      refresh: 'Refresh', terminal: 'Terminal', terminalClose: 'Close', terminalFull: 'Full screen', terminalWindow: 'Window', active: 'Active', makeActive: 'Make active', connected: 'Online', offline: 'Offline', latency: 'Latency', lastError: 'Last error', monthTraffic: 'Month traffic', partial: 'Partial',
      noServers: 'No servers configured yet.', noSnapshot: 'No snapshot available.',
      name: 'Name', host: 'Host', proxyJump: 'Jump host', port: 'Port', username: 'Username', auth: 'Authentication', shellLabel: 'Remote shell', shellPosix: 'POSIX (sh)', shellPowerShell: 'PowerShell',
      key: 'Private key', password: 'Password', passphrase: 'Key passphrase', keyPath: 'Key path',
      keyHint: 'The key is stored only in this plugin vault.', keepSecret: 'Leave empty to keep stored value',
      system: 'System', resources: 'Resources', disks: 'Disks', diskPressure: 'A filesystem is over 85% full', processes: 'Top processes', containers: 'Containers',
      network: 'Network', ports: 'Listening ports', hostname: 'Hostname', os: 'OS', kernel: 'Kernel',
      architecture: 'Architecture', cpu: 'CPU', memoryShort: 'Memory', diskShort: 'Disk', noHistory: 'No history yet', uptime: 'Uptime', load: 'Load average', memory: 'Memory', swap: 'Swap',
      used: 'used', available: 'available', filesystem: 'Filesystem', mount: 'Mount', command: 'Command',
      state: 'State', image: 'Image', interface: 'Interface', networkInterface: 'Primary interface', tags: 'Tags', search: 'Search', allTags: 'All', rx: 'RX', tx: 'TX', protocol: 'Protocol',
      address: 'Address', error: 'Error', loading: 'Loading…', unavailable: 'Unavailable', saved: 'Saved', confirmDelete: 'Delete this server profile?', cancel: 'Cancel',
      saving: 'Saving…', testing: 'Testing…', select: 'Select server',
      keygenSection: 'SSH Key Setup', generateKey: 'Generate SSH key', generating: 'Generating…',
      copyInstallCmd: 'Copy server setup command', copied: 'Copied!',
      testAfterInstall: 'Command ran — test connection',
      shareWorkspaceHint: 'Saved to ~/.dsh/keys/id_ed25519_dsh (compatible with Remote Workspace)',
      version: 'Version', updateChecking: 'Checking updates…', updateAvailable: 'Update available: v{v}',
      upToDate: 'Up to date', updateNow: 'Update Now', updating: 'Updating…',
      updateSuccess: 'Updated to v{v}. Restart DSH service to apply changes.',
      updateFailed: 'Update failed: {msg}', checkUpdateFailed: 'Check failed', systemServices: 'System Services', failedServices: 'Failed Services', loadServices: 'Load services', restart: 'Restart', unit: 'Unit', kill: 'Kill', confirmKill: 'Terminate process {pid}?', killed: 'Process terminated'
    ,
      start: 'Start', stop: 'Stop', logs: 'Logs', containerLogs: 'Container Logs',
      tail: 'Lines', fetchLogs: 'Fetch logs', copyLogs: 'Copy logs', logsCopied: 'Logs copied to clipboard',
      systemLogs: 'System Logs', allLevels: 'All priorities', errorsOnly: 'Errors only (err..emerg)',
      warningsErrors: 'Warnings and errors', serviceUnit: 'Service unit (optional)',
      aiAnalysis: 'Analyze with AI', aiCopied: 'AI diagnostic prompt copied to clipboard!',
      runbooks: 'Runbooks', run: 'Run', addRunbook: 'Add runbook', runbookName: 'Name',
      runbookCmd: 'Command', runbookDesc: 'Description', targetServer: 'Target', currentServer: 'Current server',
      byTag: 'By tag', executing: 'Executing…', runSuccess: 'Executed successfully', runFailed: 'Execution failed',
      results: 'Results', duration: 'Duration',
      tabAdd: 'New Tab', tabClose: 'Close Tab', tmuxSession: 'tmux/screen persistence',
      sensors: 'Sensors & Health', cpuTemp: 'CPU Temperature', diskSmart: 'S.M.A.R.T Drive Health',
      passed: 'PASSED', failed: 'FAILED', sensorsUnavailable: 'No hardware thermal sensors or S.M.A.R.T telemetry reported',
      alerts: 'Incident Alerts', alertsWebhook: 'Webhook URL', alertsEnabled: 'Enable alerts',
      alertsDisk: 'Disk threshold (%)', alertsMem: 'Memory threshold (%)', alertsCpu: 'CPU threshold (%)',
      alertsCooldown: 'Cooldown (min)', alertsSave: 'Save Alert Settings', alertsTest: 'Send Test Webhook',
      alertsTestOk: 'Test webhook delivered successfully!', alertsTestFail: 'Webhook test failed: {msg}',
      alertsHistory: 'Recent Incidents', files: 'File Editor', filePath: 'Remote file path (e.g. /etc/nginx/nginx.conf)',
      fileLoad: 'Open File', fileSave: 'Save File', fileBackup: 'Create .bak backup on server',
      fileSaved: 'File saved successfully!', fileSavedBackup: 'File saved! Backup created at {path}',
      filePresets: 'Presets'};
    const zh = {
      title: '服务器监控', subtitle: '只读 Linux 服务器状态',
      servers: '服务器', guideDescription: '只读 Linux 服务器状态',
      add: '添加服务器', importSsh: '从 SSH 配置导入', importSelected: '导入所选', importEmpty: 'SSH 配置中没有主机', save: '保存服务器', delete: '删除', test: '测试连接',
      refresh: '刷新', terminal: '终端', terminalClose: '关闭', terminalFull: '全屏', terminalWindow: '窗口', active: '当前', makeActive: '设为当前', connected: '在线', offline: '离线', latency: '延迟', lastError: '最近错误', monthTraffic: '本月流量', partial: '部分可用',
      noServers: '尚未配置服务器。', noSnapshot: '暂无状态快照。',
      name: '名称', host: '主机', proxyJump: '跳板机', port: '端口', username: '用户名', auth: '认证方式', shellLabel: '远程 Shell', shellPosix: 'POSIX (sh)', shellPowerShell: 'PowerShell',
      key: '私钥', password: '密码', passphrase: '密钥口令', keyPath: '密钥路径',
      keyHint: '密钥只存储在此插件的保险库中。', keepSecret: '留空以保留已存储的值',
      system: '系统', resources: '资源', disks: '磁盘', diskPressure: '有文件系统使用率超过 85%', processes: '高负载进程', containers: '容器',
      network: '网络', ports: '监听端口', hostname: '主机名', os: '操作系统', kernel: '内核',
      architecture: '架构', cpu: 'CPU', memoryShort: '内存', diskShort: '磁盘', noHistory: '暂无历史', uptime: '运行时间', load: '平均负载', memory: '内存', swap: '交换分区',
      used: '已用', available: '可用', filesystem: '文件系统', mount: '挂载点', command: '命令',
      state: '状态', image: '镜像', interface: '接口', networkInterface: '主网卡', tags: '标签', search: '搜索', allTags: '全部', rx: '接收', tx: '发送', protocol: '协议',
      address: '地址', error: '错误', loading: '加载中…', unavailable: '不可用', saved: '已保存', confirmDelete: '删除此服务器配置？', cancel: '取消',
      saving: '保存中…', testing: '测试中…', select: '选择服务器',
      keygenSection: 'SSH 密钥配置', generateKey: '生成 SSH 密钥', generating: '生成中…',
      copyInstallCmd: '复制服务器配置命令', copied: '已复制！',
      testAfterInstall: '已执行命令 — 测试连接',
      shareWorkspaceHint: '已保存在 ~/.dsh/keys/id_ed25519_dsh（与 Remote Workspace 兼容）',
      version: '版本', updateChecking: '正在检查更新…', updateAvailable: '发现新版本: v{v}',
      upToDate: '已是最新版本', updateNow: '立即更新', updating: '正在更新…',
      updateSuccess: '已更新至 v{v}。请重启 DSH 服务以生效变更。',
      updateFailed: '更新失败: {msg}', checkUpdateFailed: '检查更新失败', systemServices: '系统服务', failedServices: '失败服务', loadServices: '加载服务', restart: '重启', unit: '服务单元', kill: '结束', confirmKill: '确定终止进程 {pid} 吗？', killed: '进程已终止'
    ,
      start: '启动', stop: '停止', logs: '日志', containerLogs: '容器日志',
      tail: '行数', fetchLogs: '获取日志', copyLogs: '复制日志', logsCopied: '日志已复制到剪贴板',
      systemLogs: '系统日志', allLevels: '所有级别', errorsOnly: '仅错误 (err..emerg)',
      warningsErrors: '警告与错误', serviceUnit: '服务单元（可选）',
      aiAnalysis: 'AI 诊断分析', aiCopied: 'AI 诊断提示词已复制到剪贴板！',
      runbooks: '运行手册', run: '执行', addRunbook: '添加手册', runbookName: '名称',
      runbookCmd: '命令', runbookDesc: '描述', targetServer: '目标主机', currentServer: '当前服务器',
      byTag: '按标签', executing: '执行中…', runSuccess: '执行成功', runFailed: '执行失败',
            results: '执行结果', duration: '耗时',
      tabAdd: '新建标签', tabClose: '关闭标签', tmuxSession: 'tmux/screen 会话保持',
      sensors: '传感器与健康', cpuTemp: 'CPU 温度', diskSmart: '磁盘 S.M.A.R.T 健康',
      passed: '正常', failed: '故障', sensorsUnavailable: '未检测到硬件温度传感器或 S.M.A.R.T 遥测数据',
      alerts: '告警通知', alertsWebhook: 'Webhook 地址', alertsEnabled: '启用告警',
      alertsDisk: '磁盘告警阈值 (%)', alertsMem: '内存告警阈值 (%)', alertsCpu: 'CPU 告警阈值 (%)',
      alertsCooldown: '冷却时间（分钟）', alertsSave: '保存告警配置', alertsTest: '发送测试告警',
      alertsTestOk: '测试告警发送成功！', alertsTestFail: '测试告警失败：{msg}',
      alertsHistory: '最近告警事件', files: '文件编辑器', filePath: '远程文件绝对路径（如 /etc/nginx/nginx.conf）',
      fileLoad: '打开文件', fileSave: '保存文件', fileBackup: '在服务器保留 .bak 备份',
      fileSaved: '文件保存成功！', fileSavedBackup: '文件已保存，备份路径：{path}',
      filePresets: '常用预设'};

    const ru = {
      title: 'Монитор серверов', subtitle: 'Статус Linux-серверов в реальном времени',
      servers: 'Серверы', guideDescription: 'Статус Linux-серверов в реальном времени',
      add: 'Добавить сервер', importSsh: 'Импорт из SSH config', importSelected: 'Импортировать', importEmpty: 'Хосты в SSH config не найдены', save: 'Сохранить', delete: 'Удалить', test: 'Проверить соединение',
      refresh: 'Обновить', terminal: 'Терминал', terminalClose: 'Закрыть', terminalFull: 'Во весь экран', terminalWindow: 'В окне', active: 'Активен', makeActive: 'Сделать активным', connected: 'Онлайн', offline: 'Офлайн', latency: 'Пинг', lastError: 'Последняя ошибка', monthTraffic: 'Трафик за месяц', partial: 'Частично',
      noServers: 'Серверы ещё не добавлены.', noSnapshot: 'Нет данных телеметрии.',
      name: 'Имя', host: 'Хост', proxyJump: 'Jump хост', port: 'Порт', username: 'Пользователь', auth: 'Авторизация', shellLabel: 'Оболочка', shellPosix: 'POSIX (sh)', shellPowerShell: 'PowerShell',
      key: 'Приватный ключ', password: 'Пароль', passphrase: 'Фраза ключа', keyPath: 'Путь к ключу',
      keyHint: 'Ключ хранится только в локальном защищённом хранилище плагина.', keepSecret: 'Оставьте пустым для сохранения текущего',
      system: 'Система', resources: 'Ресурсы', disks: 'Диски', diskPressure: 'Файловая система заполнена более чем на 85%', processes: 'Топ процессов', containers: 'Контейнеры',
      network: 'Сеть', ports: 'Открытые порты', hostname: 'Имя хоста', os: 'ОС', kernel: 'Ядро',
      architecture: 'Архитектура', cpu: 'CPU', memoryShort: 'ОЗУ', diskShort: 'Диск', noHistory: 'Нет истории', uptime: 'Аптайм', load: 'Load average', memory: 'Память', swap: 'Swap',
      used: 'занято', available: 'доступно', filesystem: 'Файловая система', mount: 'Точка', command: 'Команда',
      state: 'Состояние', image: 'Образ', interface: 'Интерфейс', networkInterface: 'Основной интерфейс', tags: 'Теги', search: 'Поиск', allTags: 'Все', rx: 'Входящий', tx: 'Исходящий', protocol: 'Протокол',
      address: 'Адрес', error: 'Ошибка', loading: 'Загрузка…', unavailable: 'Недоступно', saved: 'Сохранено', confirmDelete: 'Удалить этот сервер?', cancel: 'Отмена',
      saving: 'Сохранение…', testing: 'Проверка…', select: 'Выбрать сервер',
      keygenSection: 'Настройка SSH-ключа', generateKey: 'Сгенерировать ключ', generating: 'Генерация…',
      copyInstallCmd: 'Скопировать команду настройки', copied: 'Скопировано!',
      testAfterInstall: 'Команда выполнена — проверить',
      shareWorkspaceHint: 'Сохранено в ~/.dsh/keys/id_ed25519_dsh',
      version: 'Версия', updateChecking: 'Проверка обновлений…', updateAvailable: 'Доступно обновление: v{v}',
      upToDate: 'Актуальная версия', updateNow: 'Обновить сейчас', updating: 'Обновление…',
      updateSuccess: 'Обновлено до v{v}. Перезапустите сервис DSH.',
      updateFailed: 'Сбой обновления: {msg}', checkUpdateFailed: 'Сбой проверки', systemServices: 'Системные службы', failedServices: 'Службы с ошибкой', loadServices: 'Загрузить службы', restart: 'Перезапуск', unit: 'Служба', kill: 'Завершить', confirmKill: 'Завершить процесс {pid}?', killed: 'Процесс завершен',
      start: 'Запустить', stop: 'Остановить', logs: 'Логи', containerLogs: 'Логи контейнера',
      tail: 'Строк', fetchLogs: 'Загрузить логи', copyLogs: 'Копировать логи', logsCopied: 'Логи скопированы в буфер',
      systemLogs: 'Системные логи', allLevels: 'Все уровни', errorsOnly: 'Только ошибки (err..emerg)',
      warningsErrors: 'Предупреждения и ошибки', serviceUnit: 'Служба (необязательно)',
      aiAnalysis: 'Анализ с AI', aiCopied: 'Промпт с контекстом логов скопирован для отправки AI!',
      runbooks: 'Быстрые сценарии', run: 'Запустить', addRunbook: 'Добавить сценарий', runbookName: 'Название',
      runbookCmd: 'Команда', runbookDesc: 'Описание', targetServer: 'Цель', currentServer: 'Текущий сервер',
      byTag: 'По тегу', executing: 'Выполняется…', runSuccess: 'Успешно выполнено', runFailed: 'Ошибка выполнения',
            results: 'Результаты', duration: 'Время',
      tabAdd: 'Новая вкладка', tabClose: 'Закрыть вкладку', tmuxSession: 'Сессия tmux/screen',
      sensors: 'Датчики и здоровье', cpuTemp: 'Температура CPU', diskSmart: 'Здоровье дисков (S.M.A.R.T)',
      passed: 'В норме', failed: 'Ошибка', sensorsUnavailable: 'Датчики температуры или S.M.A.R.T не обнаружены',
      alerts: 'Оповещения об инцидентах', alertsWebhook: 'Webhook URL', alertsEnabled: 'Включить оповещения',
      alertsDisk: 'Порог диска (%)', alertsMem: 'Порог памяти (%)', alertsCpu: 'Порог CPU (%)',
      alertsCooldown: 'Кулдаун (мин)', alertsSave: 'Сохранить настройки', alertsTest: 'Тестовое оповещение',
      alertsTestOk: 'Тестовое оповещение успешно отправлено!', alertsTestFail: 'Сбой отправки теста: {msg}',
      alertsHistory: 'История инцидентов', files: 'Редактор файлов', filePath: 'Путь к файлу (/etc/nginx/nginx.conf)',
      fileLoad: 'Открыть файл', fileSave: 'Сохранить', fileBackup: 'Создавать .bak копию',
      fileSaved: 'Файл успешно сохранён!', fileSavedBackup: 'Файл сохранён! Резервная копия: {path}',
      filePresets: 'Шаблоны'};
    function labels(ctx) {
      const translate = ctx?.locale?.bind ? ctx.locale.bind(NS) : (key) => en[key] || key;
      return new Proxy({}, { get: (_target, key) => typeof key === 'symbol' ? undefined : translate(String(key)) });
    }
    function text(value, fallback = '—') { if (React.isValidElement(value)) return value; return value === undefined || value === null || value === '' ? fallback : String(value); }
    function pct(value) { return `${Math.round(Number(value) || 0)}%`; }
    function formatMb(value) { const mb = Number(value) || 0; return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`; }
    function formatBytes(value) { const n = Number(value) || 0; if (n >= 1073741824) return `${(n / 1073741824).toFixed(1)} GB`; if (n >= 1048576) return `${(n / 1048576).toFixed(1)} MB`; return `${Math.round(n)} B`; }
    function monthTraffic(profile, t) { return `${t.monthTraffic} ↓ ${formatBytes(profile?.monthRx)} / ↑ ${formatBytes(profile?.monthTx)}`; }
    async function request(path, options = {}) {
      const response = await fetch(API + path, { credentials: 'same-origin', ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.ok === false) throw new Error(body.error || `HTTP ${response.status}`);
      return body;
    }
    function ensureCss() {
      if (typeof document === 'undefined' || document.getElementById('dsh-server-monitor-css')) return;
      const style = document.createElement('style');
      style.id = 'dsh-server-monitor-css';
      style.setAttribute('data-dsh-plugin', NS);
      style.textContent = `
.dsm-page{display:block}
.dsm-page .dsm-root{padding:0}
.dsm-tabs-bar{display:flex;align-items:center;gap:6px;padding:6px 12px;background:var(--dsw-alias-bg-layer-1);border-bottom:1px solid var(--dsw-alias-border-l1);overflow-x:auto}
.dsm-tab-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;font-size:12px;border-radius:6px;cursor:pointer;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l2)}
.dsm-tab-chip-active{background:var(--dsw-alias-state-business-primary);color:#fff;border-color:transparent}
.dsm-sensor-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:12px;font-size:12px;font-weight:600}
.dsm-sensor-normal{background:rgba(46,125,50,0.15);color:#4caf50}
.dsm-sensor-warn{background:rgba(237,108,2,0.15);color:#ff9800}
.dsm-sensor-crit{background:rgba(211,47,47,0.15);color:#f44336}
.dsm-modal{position:fixed;inset:32px;z-index:50;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);overflow:hidden}
.dsm-modal-full{inset:0;border-radius:0}
.dsm-file-editor{display:flex;flex-direction:column;height:100%;padding:12px;gap:8px}
.dsm-file-textarea{flex:1;width:100%;font-family:ui-monospace,monospace;font-size:13px;line-height:1.5;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:10px;resize:none}

.dsm-root{display:flex;flex-direction:column;gap:12px;padding:8px;box-sizing:border-box;font-family:inherit;font-size:12px;color:var(--dsw-alias-label-primary)}
.dsm-card{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px}
.dsm-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
.dsm-title{font-size:14px;font-weight:600}
.dsm-sub{font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsm-section-title{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);text-transform:uppercase;letter-spacing:.05em}
.dsm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
.dsm-stat{background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:8px}
.dsm-val{font-size:13px;font-weight:600}
.dsm-label{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.dsm-badge{display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:600}
.dsm-ok{background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, transparent);color:var(--dsw-alias-state-success-primary)}
.dsm-warn{background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent);color:var(--dsw-alias-state-warn-primary)}
.dsm-err{background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 15%, transparent);color:var(--dsw-alias-state-error-primary)}
.dsm-muted{color:var(--dsw-alias-label-secondary);font-size:11px}
.dsm-table{width:100%;border-collapse:collapse;font-size:11px}
.dsm-table th{text-align:left;color:var(--dsw-alias-label-secondary);padding:4px 6px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.dsm-table td{padding:4px 6px;border-bottom:1px solid var(--dsw-alias-border-l3)}
.dsm-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:7px;padding:5px 9px;font:inherit;font-size:11px;cursor:pointer}.dsm-btn:disabled{opacity:.55;cursor:not-allowed}
.dsm-btn-primary{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-3);border-color:transparent}
.dsm-btn-success{background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, transparent);color:var(--dsw-alias-state-success-primary);border-color:var(--dsw-alias-state-success-primary)}
.dsm-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.dsm-field{display:flex;flex-direction:column;gap:4px;min-width:140px;flex:1}
.dsm-field label{font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsm-input{height:30px;box-sizing:border-box;width:100%;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:7px;padding:0 8px;font:inherit;font-size:12px}
.dsm-input:focus{outline:none;border-color:var(--dsw-alias-state-business-primary)}
.dsm-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:9px}
.dsm-error{padding:8px;border:1px solid var(--dsw-alias-state-error-primary);border-radius:7px;color:var(--dsw-alias-state-error-primary);font-size:11px}
.dsm-progress{height:5px;background:var(--dsw-alias-bg-layer-1);border-radius:4px;overflow:hidden;margin-top:5px}
.dsm-progress>span{display:block;height:100%;background:var(--dsw-alias-state-business-primary)}
.dsm-code-block{background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:8px;font-family:monospace;font-size:11px;word-break:break-all;user-select:all}
.dsm-trends{display:flex;gap:8px;flex-wrap:wrap}.dsm-trend{min-width:160px;flex:1}.dsm-spark{position:relative}.dsm-spark-svg{width:100%;height:36px;display:block}.dsm-spark-tip{position:absolute;right:0;top:0;font-size:10px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:2px 6px}
.dsm-drawer-host{position:fixed;right:12px;bottom:12px;z-index:20}
.dsm-drawer-panel{position:absolute;right:0;bottom:40px;width:min(420px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:8px}
`;
      document.head.appendChild(style);
    }
    function useMonitor(ctx) {
      const [state, setState] = React.useState({ profiles: [], activeId: '', snapshot: null, loading: true, error: '' });
      const activeIdRef = React.useRef('');
      activeIdRef.current = state.activeId;
      const refresh = React.useCallback(async (profileId, force = false) => {
        try {
          const targetId = profileId || activeIdRef.current;
          let profiles = state.profiles;
          let id = targetId;
          if (!profiles.length || !id) {
            const base = await request('/state');
            profiles = base.profiles || [];
            id = targetId || base.activeId || profiles[0]?.id || '';
          }
          activeIdRef.current = id;
          const snapshot = id ? (await request(`/snapshot?profileId=${encodeURIComponent(id)}${force ? '&force=1' : ''}`)).snapshot : null;
          setState({ profiles, activeId: id, snapshot, loading: false, error: '' });
        } catch (error) { setState((old) => ({ ...old, loading: false, error: error.message })); }
      }, [state.profiles]);
      React.useEffect(() => {
        const doc = typeof document === 'undefined' ? null : document;
        refresh();
        const tick = () => {
          if (!doc || !doc.hidden) {
            const currentId = activeIdRef.current;
            if (currentId) {
              request(`/snapshot?profileId=${encodeURIComponent(currentId)}`)
                .then((res) => {
                  if (activeIdRef.current === currentId) {
                    setState((old) => ({ ...old, snapshot: res.snapshot, error: '' }));
                  }
                })
                .catch((error) => {
                  setState((old) => ({ ...old, error: error.message }));
                });
            } else {
              refresh();
            }
          }
        };
        const timer = setInterval(tick, 15000);
        const onVisibility = () => { if (!doc?.hidden) tick(); };
        doc?.addEventListener?.('visibilitychange', onVisibility);
        return () => { clearInterval(timer); doc?.removeEventListener?.('visibilitychange', onVisibility); };
      }, [refresh]);
      const selectActive = React.useCallback(async (profileId) => {
        try {
          await request('/profiles/active', { method: 'POST', body: JSON.stringify({ id: profileId }) });
          await refresh(profileId, true);
        } catch (error) {
          setState((old) => ({ ...old, loading: false, error: error.message }));
        }
      }, [refresh]);
      return { state, refresh, selectActive };
    }
    function Badge({ status, t }) { const cls = status === 'ready' ? 'dsm-ok' : status === 'partial' ? 'dsm-warn' : 'dsm-err'; const label = status === 'ready' ? t.connected : status === 'partial' ? t.partial : t.offline; return React.createElement('span', { className: `dsm-badge ${cls}` }, label); }
    function Stat({ label, value }) { return React.createElement('div', { className: 'dsm-stat' }, React.createElement('div', { className: 'dsm-val' }, text(value)), React.createElement('div', { className: 'dsm-label' }, label)); }
    function ResourceBar({ label, resource }) { const percent = resource?.percent || 0; return React.createElement('div', { className: 'dsm-stat' }, React.createElement('div', { className: 'dsm-val' }, `${formatMb(resource?.usedMb)} / ${formatMb(resource?.totalMb)}`), React.createElement('div', { className: 'dsm-label' }, `${label} · ${pct(percent)}`), React.createElement('div', { className: 'dsm-progress' }, React.createElement('span', { style: { width: `${Math.min(100, Math.max(0, percent))}%` } })) ); }
    function SnapshotView({ snapshot, profile, t }) {
      if (!snapshot) return React.createElement('div', { className: 'dsm-muted' }, t.noSnapshot);
      const i = snapshot.identity || {}; const s = snapshot.system || {};
      return React.createElement(React.Fragment, null,
        React.createElement('div', { className: 'dsm-card' }, React.createElement('div', { className: 'dsm-head' }, React.createElement('div', null, React.createElement('div', { className: 'dsm-title' }, t.system), React.createElement('div', { className: 'dsm-sub' }, text(i.hostname), ' · ', snapshot.timestamp ? new Date(snapshot.timestamp).toLocaleTimeString() : '—')), React.createElement(Badge, { status: snapshot.status, t })), React.createElement('div', { className: 'dsm-grid' }, React.createElement(Stat, { label: t.os, value: i.os }), React.createElement(Stat, { label: t.kernel, value: i.kernel }), React.createElement(Stat, { label: t.architecture, value: i.architecture }), React.createElement(Stat, { label: t.cpu, value: `${text(i.cpuModel)} · ${i.cpuCores || 0}` }), React.createElement(Stat, { label: t.uptime, value: text(s.uptime) }), React.createElement(Stat, { label: t.load, value: (s.loadAverage || []).join(' · ') || '—' }))),
        React.createElement('div', { className: 'dsm-card' }, React.createElement('div', { className: 'dsm-section-title' }, t.resources), React.createElement('div', { className: 'dsm-grid' }, React.createElement(ResourceBar, { label: t.memory, resource: s.memory }), React.createElement(ResourceBar, { label: t.swap, resource: s.swap }))),
        React.createElement(ListSection, { title: t.disks, rows: snapshot.disks, warnAt: 85, warnText: t.diskPressure, columns: [t.filesystem, t.mount, t.used], render: (row) => [row.filesystem, row.mount, `${formatMb(row.usedMb)} / ${formatMb(row.totalMb)} (${pct(row.percent)})`] }),
        React.createElement(ListSection, {
          title: t.processes,
          rows: snapshot.processes,
          columns: ['PID', t.command, 'CPU', 'RAM', ''],
          render: (row) => [
            row.pid,
            row.command,
            pct(row.cpuPercent),
            pct(row.memoryPercent),
            profile ? React.createElement('button', {
              className: 'dsm-btn',
              type: 'button',
              style: { padding: '2px 5px', fontSize: '10px' },
              onClick: async () => {
                if (!confirm((t.confirmKill || 'Terminate process {pid}?').replace('{pid}', row.pid))) return;
                try {
                  await request('/processes/kill', { method: 'POST', body: JSON.stringify({ profileId: profile.id, pid: row.pid, signal: 'TERM' }) });
                  alert(t.killed || 'Process terminated');
                } catch (err) {
                  alert(err.message);
                }
              }
            }, t.kill) : null
          ]
        }),
        profile ? React.createElement(ContainersSection, { profile, containers: snapshot.containers, t }) : React.createElement(ListSection, { title: t.containers, rows: snapshot.containers, columns: [t.name, t.image, t.state], render: (row) => [row.name, row.image, row.state || row.status], empty: t.unavailable }),
        React.createElement(ListSection, { title: t.network, rows: snapshot.network?.interfaces, columns: [t.interface, t.rx, t.tx], render: (row) => [row.name, `${row.rxBytes} B · ${row.rxBytesPerSec || 0} B/s`, `${row.txBytes} B · ${row.txBytesPerSec || 0} B/s`] }),
        React.createElement(ListSection, { title: t.ports, rows: snapshot.ports, columns: [t.protocol, t.address, t.port], render: (row) => [row.protocol, row.address, row.port] }),
        profile ? React.createElement(ServicesSection, { profile, t }) : null,
        profile ? React.createElement(LogsSection, { profile, t }) : null,
        profile ? React.createElement(SensorsSection, { snapshot, t }) : null,
        profile ? React.createElement(RunbooksSection, { profile, t }) : null,
        profile ? React.createElement(AlertsSection, { t }) : null
      );
    }
    function ListSection({ title, rows = [], columns, render, empty = '—', warnAt = 0, warnText = '' }) { const hot = warnAt > 0 && rows.some((row) => Number(row.percent) >= warnAt); return React.createElement('div', { className: 'dsm-card dsm-section' }, React.createElement('div', { className: 'dsm-section-title' }, title), hot ? React.createElement('div', { className: 'dsm-error' }, warnText) : null, rows.length ? React.createElement('table', { className: 'dsm-table' }, React.createElement('thead', null, React.createElement('tr', null, columns.map((item) => React.createElement('th', { key: item }, item)))), React.createElement('tbody', null, rows.slice(0, 10).map((row, index) => React.createElement('tr', { key: row.id || row.pid || row.name || index }, render(row).map((item, itemIndex) => React.createElement('td', { key: itemIndex }, text(item))))))) : React.createElement('div', { className: 'dsm-muted' }, empty)); }

    function ServicesSection({ profile, t }) {
      const [data, setData] = React.useState(null);
      const [loading, setLoading] = React.useState(false);
      const [error, setError] = React.useState('');
      const [actionMsg, setActionMsg] = React.useState('');

      const load = async () => {
        if (!profile) return;
        setLoading(true);
        setError('');
        try {
          const res = await request('/services?profileId=' + encodeURIComponent(profile.id));
          setData(res);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      const handleRestart = async (unit) => {
        if (!profile) return;
        setActionMsg('Restarting ' + unit + '...');
        try {
          const res = await request('/services/action', {
            method: 'POST',
            body: JSON.stringify({ profileId: profile.id, service: unit, action: 'restart' })
          });
          if (!res.ok) {
            setActionMsg('Failed: ' + (res.output || 'error'));
          } else {
            setActionMsg('Restarted ' + unit);
            load();
          }
        } catch (err) {
          setActionMsg('Failed: ' + err.message);
        }
      };

      return React.createElement('div', { className: 'dsm-card dsm-section' },
        React.createElement('div', { className: 'dsm-head' },
          React.createElement('div', { className: 'dsm-section-title' }, t.systemServices),
          React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: load, disabled: loading }, loading ? t.loading : t.loadServices)
        ),
        error ? React.createElement('div', { className: 'dsm-error' }, error) : null,
        actionMsg ? React.createElement('div', { className: 'dsm-muted' }, actionMsg) : null,
        data?.failed?.length ? React.createElement('div', { className: 'dsm-error' },
          t.failedServices + ': ' + data.failed.map((f) => f.unit).join(', ')
        ) : null,
        data?.services?.length ? React.createElement('table', { className: 'dsm-table' },
          React.createElement('thead', null, React.createElement('tr', null,
            React.createElement('th', null, t.unit),
            React.createElement('th', null, t.state),
            React.createElement('th', null, t.command),
            React.createElement('th', null, '')
          )),
          React.createElement('tbody', null,
            data.services.slice(0, 15).map((row) => React.createElement('tr', { key: row.unit },
              React.createElement('td', null, row.unit),
              React.createElement('td', null, React.createElement('span', { className: 'dsm-badge ' + (row.active === 'active' ? 'dsm-ok' : 'dsm-err') }, row.active + '/' + row.sub)),
              React.createElement('td', null, row.description || '—'),
              React.createElement('td', null,
                React.createElement('button', { className: 'dsm-btn', type: 'button', style: { padding: '2px 6px', fontSize: '10px' }, onClick: () => handleRestart(row.unit) }, t.restart)
              )
            ))
          )
        ) : null
      );
    }

    
    function ContainerLogsModal({ profile, container, t, onClose }) {
      const [logs, setLogs] = React.useState('');
      const [loading, setLoading] = React.useState(false);
      const [error, setError] = React.useState('');
      const [copied, setCopied] = React.useState(false);

      const fetchLogs = async () => {
        if (!profile || !container) return;
        setLoading(true);
        setError('');
        try {
          const res = await request('/containers/logs?profileId=' + encodeURIComponent(profile.id) + '&containerId=' + encodeURIComponent(container.id || container.name) + '&tail=100');
          setLogs(res.logs || 'No logs available');
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      React.useEffect(() => { fetchLogs(); }, [container?.id]);

      const handleCopy = () => {
        if (logs) {
          navigator.clipboard.writeText(logs);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }
      };

      return React.createElement('div', {
        style: {
          position: 'fixed', inset: '24px', zIndex: 60,
          background: 'var(--dsw-alias-bg-layer-2)', border: '1px solid var(--dsw-alias-border-l1)',
          borderRadius: '12px', display: 'flex', flexDirection: 'column', overflow: 'hidden'
        }
      },
        React.createElement('div', {
          style: {
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 14px', borderBottom: '1px solid var(--dsw-alias-border-l2)'
          }
        },
          React.createElement('div', { style: { fontWeight: 600, fontSize: '13px' } }, `${t.containerLogs}: ${container.name || container.id}`),
          React.createElement('div', { style: { display: 'flex', gap: '8px' } },
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: fetchLogs, disabled: loading }, loading ? t.loading : t.refresh),
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: handleCopy }, copied ? t.copied : t.copyLogs),
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: onClose }, t.terminalClose)
          )
        ),
        error ? React.createElement('div', { className: 'dsm-error', style: { margin: '8px' } }, error) : null,
        React.createElement('pre', {
          style: {
            flex: 1, margin: 0, padding: '12px', overflow: 'auto',
            background: 'var(--dsw-alias-bg-layer-1)', fontFamily: 'ui-monospace, monospace',
            fontSize: '11px', lineHeight: '1.4', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
            color: 'var(--dsw-alias-label-primary)'
          }
        }, logs || (loading ? t.loading : 'No output'))
      );
    }

    function ContainersSection({ profile, containers = [], t }) {
      const [activeModal, setActiveModal] = React.useState(null);
      const [busyId, setBusyId] = React.useState(null);
      const [msg, setMsg] = React.useState('');

      const handleAction = async (container, action) => {
        const id = container.id || container.name;
        setBusyId(id);
        setMsg(`Executing ${action} on ${container.name || id}...`);
        try {
          const res = await request('/containers/action', {
            method: 'POST',
            body: JSON.stringify({ profileId: profile.id, containerId: id, action })
          });
          setMsg(res.ok ? `${action} completed on ${container.name || id}` : `Failed: ${res.output || 'error'}`);
        } catch (err) {
          setMsg(`Failed: ${err.message}`);
        } finally {
          setBusyId(null);
        }
      };

      return React.createElement('div', { className: 'dsm-card dsm-section' },
        React.createElement('div', { className: 'dsm-head' },
          React.createElement('div', { className: 'dsm-section-title' }, t.containers),
          React.createElement('span', { className: 'dsm-muted' }, `${containers.length} total`)
        ),
        msg ? React.createElement('div', { className: 'dsm-muted', style: { padding: '2px 0' } }, msg) : null,
        containers.length ? React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
          containers.map((c) => {
            const isRunning = String(c.state || '').toLowerCase() === 'running';
            const id = c.id || c.name;
            const isBusy = busyId === id;
            return React.createElement('div', {
              key: id,
              style: {
                background: 'var(--dsw-alias-bg-layer-3)', border: '1px solid var(--dsw-alias-border-l2)',
                borderRadius: '8px', padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '6px'
              }
            },
              React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
                  React.createElement('span', { className: 'dsm-badge ' + (isRunning ? 'dsm-ok' : 'dsm-warn') }, c.state || c.status || 'unknown'),
                  React.createElement('strong', { style: { fontSize: '12px' } }, c.name || id)
                ),
                React.createElement('div', { style: { display: 'flex', gap: '5px' } },
                  isRunning ? React.createElement('button', {
                    className: 'dsm-btn', type: 'button', style: { padding: '2px 6px', fontSize: '10px' },
                    disabled: isBusy, onClick: () => handleAction(c, 'restart')
                  }, t.restart) : null,
                  isRunning ? React.createElement('button', {
                    className: 'dsm-btn', type: 'button', style: { padding: '2px 6px', fontSize: '10px' },
                    disabled: isBusy, onClick: () => handleAction(c, 'stop')
                  }, t.stop) : React.createElement('button', {
                    className: 'dsm-btn dsm-btn-success', type: 'button', style: { padding: '2px 6px', fontSize: '10px' },
                    disabled: isBusy, onClick: () => handleAction(c, 'start')
                  }, t.start),
                  React.createElement('button', {
                    className: 'dsm-btn', type: 'button', style: { padding: '2px 6px', fontSize: '10px' },
                    onClick: () => setActiveModal(c)
                  }, t.logs)
                )
              ),
              React.createElement('div', { style: { fontSize: '11px', color: 'var(--dsw-alias-label-secondary)', display: 'flex', gap: '12px', flexWrap: 'wrap' } },
                React.createElement('span', null, `${t.image}: ${c.image || '—'}`),
                c.ports ? React.createElement('span', null, `${t.ports}: ${c.ports}`) : null,
                c.status ? React.createElement('span', null, `${t.uptime}: ${c.status}`) : null
              )
            );
          })
        ) : React.createElement('div', { className: 'dsm-muted' }, t.unavailable),
        activeModal ? React.createElement(ContainerLogsModal, { profile, container: activeModal, t, onClose: () => setActiveModal(null) }) : null
      );
    }

    function LogsSection({ profile, t }) {
      const [unit, setUnit] = React.useState('');
      const [priority, setPriority] = React.useState('all');
      const [lines, setLines] = React.useState(100);
      const [logs, setLogs] = React.useState('');
      const [loading, setLoading] = React.useState(false);
      const [error, setError] = React.useState('');
      const [aiMsg, setAiMsg] = React.useState('');

      const fetchLogs = async () => {
        if (!profile) return;
        setLoading(true);
        setError('');
        setAiMsg('');
        try {
          const q = new URLSearchParams({
            profileId: profile.id,
            unit: unit.trim(),
            priority,
            lines: String(lines)
          });
          const res = await request('/logs?' + q.toString());
          setLogs(res.logs || 'No logs returned.');
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      const handleAiAnalysis = () => {
        if (!logs) return;
        const promptText = `Пожалуйста, проанализируй логи сервера ${profile.name || profile.host} (${profile.host}):\n` +
          `Сервис: ${unit.trim() || 'Системный журнал'}\n` +
          `Приоритет: ${priority}\n\n` +
          `\`\`\`log\n${logs.slice(0, 15000)}\n\`\`\`\n\n` +
          `В чём заключается ошибка или аномалия, какова первопричина и как её устранить?`;
        navigator.clipboard.writeText(promptText);
        setAiMsg(t.aiCopied);
        setTimeout(() => setAiMsg(''), 3000);
      };

      return React.createElement('div', { className: 'dsm-card dsm-section' },
        React.createElement('div', { className: 'dsm-head' },
          React.createElement('div', { className: 'dsm-section-title' }, t.systemLogs),
          React.createElement('div', { style: { display: 'flex', gap: '6px' } },
            React.createElement('button', { className: 'dsm-btn dsm-btn-primary', type: 'button', onClick: fetchLogs, disabled: loading }, loading ? t.loading : t.fetchLogs),
            logs ? React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: handleAiAnalysis }, t.aiAnalysis) : null
          )
        ),
        React.createElement('div', { className: 'dsm-row' },
          React.createElement('div', { className: 'dsm-field' },
            React.createElement('label', null, t.serviceUnit),
            React.createElement('input', {
              className: 'dsm-input', placeholder: 'e.g. nginx, docker', value: unit,
              onChange: (e) => setUnit(e.target.value)
            })
          ),
          React.createElement('div', { className: 'dsm-field', style: { maxWidth: '160px' } },
            React.createElement('label', null, t.protocol),
            React.createElement('select', {
              className: 'dsm-input', value: priority,
              onChange: (e) => setPriority(e.target.value)
            },
              React.createElement('option', { value: 'all' }, t.allLevels),
              React.createElement('option', { value: 'err' }, t.errorsOnly),
              React.createElement('option', { value: 'warn' }, t.warningsErrors)
            )
          ),
          React.createElement('div', { className: 'dsm-field', style: { maxWidth: '80px' } },
            React.createElement('label', null, t.tail),
            React.createElement('input', {
              className: 'dsm-input', type: 'number', value: lines, min: 10, max: 500,
              onChange: (e) => setLines(Number(e.target.value) || 100)
            })
          )
        ),
        aiMsg ? React.createElement('div', { className: 'dsm-badge dsm-ok', style: { padding: '4px 8px' } }, aiMsg) : null,
        error ? React.createElement('div', { className: 'dsm-error' }, error) : null,
        logs ? React.createElement('pre', {
          style: {
            maxHeight: '220px', overflow: 'auto', margin: 0, padding: '8px',
            background: 'var(--dsw-alias-bg-layer-1)', borderRadius: '6px',
            fontFamily: 'ui-monospace, monospace', fontSize: '11px', lineHeight: '1.35',
            whiteSpace: 'pre-wrap', wordBreak: 'break-all', color: 'var(--dsw-alias-label-primary)'
          }
        }, logs) : null
      );
    }

    function RunbooksSection({ profile, t }) {
      const [runbooks, setRunbooks] = React.useState([]);
      const [loading, setLoading] = React.useState(false);
      const [targetMode, setTargetMode] = React.useState('current');
      const [tag, setTag] = React.useState('');
      const [executingId, setExecutingId] = React.useState(null);
      const [results, setResults] = React.useState(null);
      const [showAdd, setShowAdd] = React.useState(false);
      const [name, setName] = React.useState('');
      const [cmd, setCmd] = React.useState('');
      const [desc, setDesc] = React.useState('');
      const [error, setError] = React.useState('');

      const loadRunbooks = async () => {
        try {
          const res = await request('/runbooks');
          if (res.runbooks) setRunbooks(res.runbooks);
        } catch (err) {
          setError(err.message);
        }
      };

      React.useEffect(() => { loadRunbooks(); }, []);

      const handleRun = async (rb) => {
        setExecutingId(rb.id);
        setError('');
        setResults(null);
        try {
          const body = {
            runbookId: rb.id,
            profileId: targetMode === 'current' ? profile?.id : undefined,
            tag: targetMode === 'tag' ? tag.trim() : undefined
          };
          const res = await request('/runbooks/exec', { method: 'POST', body: JSON.stringify(body) });
          setResults(res.results || []);
        } catch (err) {
          setError(err.message);
        } finally {
          setExecutingId(null);
        }
      };

      const handleSave = async (e) => {
        e.preventDefault();
        if (!name.trim() || !cmd.trim()) return;
        try {
          await request('/runbooks/save', {
            method: 'POST',
            body: JSON.stringify({ name: name.trim(), command: cmd.trim(), description: desc.trim() })
          });
          setName(''); setCmd(''); setDesc(''); setShowAdd(false);
          loadRunbooks();
        } catch (err) {
          setError(err.message);
        }
      };

      return React.createElement('div', { className: 'dsm-card dsm-section' },
        React.createElement('div', { className: 'dsm-head' },
          React.createElement('div', { className: 'dsm-section-title' }, t.runbooks),
          React.createElement('button', {
            className: 'dsm-btn', type: 'button',
            onClick: () => setShowAdd(!showAdd)
          }, showAdd ? t.cancel : t.addRunbook)
        ),
        React.createElement('div', { className: 'dsm-row' },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            React.createElement('label', { style: { fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' } },
              React.createElement('input', {
                type: 'radio', name: 'targetMode', value: 'current',
                checked: targetMode === 'current', onChange: () => setTargetMode('current')
              }),
              t.currentServer
            ),
            React.createElement('label', { style: { fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' } },
              React.createElement('input', {
                type: 'radio', name: 'targetMode', value: 'tag',
                checked: targetMode === 'tag', onChange: () => setTargetMode('tag')
              }),
              t.byTag
            ),
            targetMode === 'tag' ? React.createElement('input', {
              className: 'dsm-input', style: { maxWidth: '120px', height: '26px' },
              placeholder: '#prod, #staging', value: tag, onChange: (e) => setTag(e.target.value)
            }) : null
          )
        ),
        showAdd ? React.createElement('form', { onSubmit: handleSave, style: { display: 'flex', flexDirection: 'column', gap: '6px', background: 'var(--dsw-alias-bg-layer-3)', padding: '8px', borderRadius: '8px' } },
          React.createElement('input', { className: 'dsm-input', placeholder: t.runbookName, value: name, onChange: (e) => setName(e.target.value), required: true }),
          React.createElement('input', { className: 'dsm-input', placeholder: t.runbookCmd, value: cmd, onChange: (e) => setCmd(e.target.value), required: true }),
          React.createElement('input', { className: 'dsm-input', placeholder: t.runbookDesc, value: desc, onChange: (e) => setDesc(e.target.value) }),
          React.createElement('button', { className: 'dsm-btn dsm-btn-primary', type: 'submit' }, t.save)
        ) : null,
        error ? React.createElement('div', { className: 'dsm-error' }, error) : null,
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
          runbooks.map((rb) => React.createElement('div', {
            key: rb.id,
            style: {
              background: 'var(--dsw-alias-bg-layer-3)', border: '1px solid var(--dsw-alias-border-l2)',
              borderRadius: '7px', padding: '6px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }
          },
            React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 0 } },
              React.createElement('div', { style: { fontWeight: 600, fontSize: '11px' } }, rb.name),
              React.createElement('div', { style: { fontSize: '10px', color: 'var(--dsw-alias-label-secondary)' } }, rb.description || rb.command)
            ),
            React.createElement('button', {
              className: 'dsm-btn dsm-btn-primary', type: 'button',
              style: { padding: '3px 8px', fontSize: '11px', flexShrink: 0 },
              disabled: executingId === rb.id,
              onClick: () => handleRun(rb)
            }, executingId === rb.id ? t.executing : t.run)
          ))
        ),
        results ? React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' } },
          React.createElement('div', { className: 'dsm-section-title' }, t.results),
          results.map((res, idx) => React.createElement('div', {
            key: idx,
            style: { background: 'var(--dsw-alias-bg-layer-1)', borderRadius: '6px', padding: '8px', border: '1px solid var(--dsw-alias-border-l3)' }
          },
            React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' } },
              React.createElement('strong', null, res.profileName || res.profileId),
              React.createElement('span', { className: 'dsm-badge ' + (res.ok ? 'dsm-ok' : 'dsm-err') },
                res.ok ? `${t.runSuccess} (${res.durationMs || 0}ms)` : `${t.runFailed} (code: ${res.code})`
              )
            ),
            React.createElement('pre', {
              style: {
                margin: 0, padding: 0, fontFamily: 'ui-monospace, monospace',
                fontSize: '11px', lineHeight: '1.3', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                color: res.ok ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-state-error-primary)'
              }
            }, (res.stdout || res.stderr || 'No output').trim())
          ))
        ) : null
      );
    }

    function SensorsSection({ snapshot, t }) {
      const sensors = snapshot?.sensors || {};
      const temps = sensors.temps || [];
      const smart = sensors.smart || [];
      const cpuTemp = sensors.cpuTempC;

      const tempClass = (c) => {
        if (c >= 80) return 'dsm-sensor-pill dsm-sensor-crit';
        if (c >= 65) return 'dsm-sensor-pill dsm-sensor-warn';
        return 'dsm-sensor-pill dsm-sensor-normal';
      };

      if (!temps.length && !smart.length && cpuTemp == null) {
        return React.createElement('div', { className: 'dsm-card dsm-section' },
          React.createElement('div', { className: 'dsm-section-title' }, t.sensors),
          React.createElement('div', { className: 'dsm-muted', style: { fontSize: '12px' } }, t.sensorsUnavailable)
        );
      }

      return React.createElement('div', { className: 'dsm-card dsm-section' },
        React.createElement('div', { className: 'dsm-section-title', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
          React.createElement('span', null, t.sensors),
          cpuTemp != null ? React.createElement('span', { className: tempClass(cpuTemp) }, `🌡️ CPU: ${cpuTemp}°C`) : null
        ),
        temps.length ? React.createElement('div', { style: { marginBottom: '12px' } },
          React.createElement('div', { className: 'dsm-sub', style: { marginBottom: '6px', fontSize: '11px' } }, t.cpuTemp),
          React.createElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } },
            temps.map((item, idx) => React.createElement('span', { key: idx, className: tempClass(item.tempC) }, `${item.label}: ${item.tempC}°C`))
          )
        ) : null,
        smart.length ? React.createElement('div', null,
          React.createElement('div', { className: 'dsm-sub', style: { marginBottom: '6px', fontSize: '11px' } }, t.diskSmart),
          React.createElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } },
            smart.map((d, idx) => React.createElement('span', {
              key: idx,
              className: d.passed ? 'dsm-sensor-pill dsm-sensor-normal' : 'dsm-sensor-pill dsm-sensor-crit'
            }, `💾 ${d.device}: ${d.passed ? t.passed : t.failed} (${d.status})`))
          )
        ) : null
      );
    }

    function AlertsSection({ t }) {
      const [config, setConfig] = React.useState(null);
      const [history, setHistory] = React.useState([]);
      const [loading, setLoading] = React.useState(false);
      const [status, setStatus] = React.useState('');

      const load = async () => {
        try {
          const [cfgRes, histRes] = await Promise.all([
            request('/alerts/config'),
            request('/alerts/history')
          ]);
          if (cfgRes?.config) setConfig(cfgRes.config);
          if (histRes?.history) setHistory(histRes.history);
        } catch (err) {
          setStatus(err.message);
        }
      };

      React.useEffect(() => { load(); }, []);

      const save = async () => {
        setLoading(true);
        setStatus('');
        try {
          const res = await request('/alerts/save', { method: 'POST', body: JSON.stringify(config) });
          if (res?.config) setConfig(res.config);
          setStatus(t.saved || 'Saved');
        } catch (err) {
          setStatus(err.message);
        } finally {
          setLoading(false);
        }
      };

      const testAlert = async () => {
        setLoading(true);
        setStatus('');
        try {
          const res = await request('/alerts/test', { method: 'POST', body: JSON.stringify({ webhookUrl: config?.webhookUrl }) });
          if (res?.delivered) setStatus(t.alertsTestOk);
          else setStatus((t.alertsTestFail || 'Failed: {msg}').replace('{msg}', res.error || 'delivery error'));
        } catch (err) {
          setStatus((t.alertsTestFail || 'Failed: {msg}').replace('{msg}', err.message));
        } finally {
          setLoading(false);
        }
      };

      if (!config) return null;

      return React.createElement('div', { className: 'dsm-card dsm-section' },
        React.createElement('div', { className: 'dsm-section-title' }, t.alerts),
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' } },
          React.createElement('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' } },
            React.createElement('input', {
              type: 'checkbox',
              checked: Boolean(config.enabled),
              onChange: (e) => setConfig({ ...config, enabled: e.target.checked })
            }),
            React.createElement('strong', null, t.alertsEnabled)
          ),
          React.createElement('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
            React.createElement('span', { style: { minWidth: '100px', fontSize: '12px' } }, t.alertsWebhook),
            React.createElement('input', {
              className: 'dsm-input',
              style: { flex: 1 },
              value: config.webhookUrl || '',
              placeholder: 'https://webhook.site/...',
              onChange: (e) => setConfig({ ...config, webhookUrl: e.target.value })
            })
          ),
          React.createElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '4px' } },
            React.createElement('label', { style: { display: 'flex', gap: '6px', alignItems: 'center', fontSize: '12px' } },
              t.alertsDisk,
              React.createElement('input', {
                className: 'dsm-input',
                type: 'number',
                style: { width: '60px' },
                value: config.diskThreshold || 90,
                onChange: (e) => setConfig({ ...config, diskThreshold: Number(e.target.value) })
              })
            ),
            React.createElement('label', { style: { display: 'flex', gap: '6px', alignItems: 'center', fontSize: '12px' } },
              t.alertsMem,
              React.createElement('input', {
                className: 'dsm-input',
                type: 'number',
                style: { width: '60px' },
                value: config.memoryThreshold || 95,
                onChange: (e) => setConfig({ ...config, memoryThreshold: Number(e.target.value) })
              })
            ),
            React.createElement('label', { style: { display: 'flex', gap: '6px', alignItems: 'center', fontSize: '12px' } },
              t.alertsCpu,
              React.createElement('input', {
                className: 'dsm-input',
                type: 'number',
                style: { width: '60px' },
                value: config.cpuThreshold || 95,
                onChange: (e) => setConfig({ ...config, cpuThreshold: Number(e.target.value) })
              })
            ),
            React.createElement('label', { style: { display: 'flex', gap: '6px', alignItems: 'center', fontSize: '12px' } },
              t.alertsCooldown,
              React.createElement('input', {
                className: 'dsm-input',
                type: 'number',
                style: { width: '60px' },
                value: config.cooldownMinutes || 15,
                onChange: (e) => setConfig({ ...config, cooldownMinutes: Number(e.target.value) })
              })
            )
          ),
          React.createElement('div', { style: { display: 'flex', gap: '8px', marginTop: '6px' } },
            React.createElement('button', { className: 'dsm-btn', type: 'button', disabled: loading, onClick: save }, t.alertsSave),
            React.createElement('button', { className: 'dsm-btn', type: 'button', disabled: loading || !config.webhookUrl, onClick: testAlert }, t.alertsTest),
            status ? React.createElement('span', { style: { fontSize: '12px', alignSelf: 'center', color: 'var(--dsw-alias-state-business-primary)' } }, status) : null
          )
        ),
        history.length ? React.createElement('div', { style: { marginTop: '12px' } },
          React.createElement('div', { className: 'dsm-sub', style: { marginBottom: '6px', fontSize: '11px' } }, t.alertsHistory),
          React.createElement('table', { className: 'dsm-table' },
            React.createElement('thead', null, React.createElement('tr', null,
              React.createElement('th', null, 'Time'),
              React.createElement('th', null, 'Server'),
              React.createElement('th', null, 'Type'),
              React.createElement('th', null, 'Message')
            )),
            React.createElement('tbody', null, history.slice(0, 5).map((h) => React.createElement('tr', { key: h.id },
              React.createElement('td', null, new Date(h.timestamp).toLocaleTimeString()),
              React.createElement('td', null, h.serverName),
              React.createElement('td', null, h.type),
              React.createElement('td', null, h.message)
            )))
          )
        ) : null
      );
    }

    function FileEditorModal({ profile, t, onClose }) {
      const presets = [
        '/etc/nginx/nginx.conf',
        '/etc/hosts',
        '/etc/resolv.conf',
        '/etc/ssh/sshd_config',
        'docker-compose.yml'
      ];
      const [filePath, setFilePath] = React.useState(presets[0]);
      const [content, setContent] = React.useState('');
      const [backup, setBackup] = React.useState(true);
      const [loading, setLoading] = React.useState(false);
      const [status, setStatus] = React.useState('');
      const [full, setFull] = React.useState(false);

      const loadFile = async (pathOverride) => {
        const target = pathOverride || filePath;
        setLoading(true);
        setStatus('');
        try {
          const res = await request(`/files/read?profileId=${encodeURIComponent(profile.id)}&path=${encodeURIComponent(target)}`);
          setContent(res.content || '');
          setStatus(res.truncated ? 'Loaded (truncated to 1MB limit)' : 'File loaded successfully');
        } catch (err) {
          setStatus(err.message);
        } finally {
          setLoading(false);
        }
      };

      const saveFile = async () => {
        if (!confirm((t.fileSave || 'Save File') + ' -> ' + filePath + '?')) return;
        setLoading(true);
        setStatus('');
        try {
          const res = await request('/files/write', {
            method: 'POST',
            body: JSON.stringify({ profileId: profile.id, path: filePath, content, backup })
          });
          if (res.backupPath) {
            setStatus((t.fileSavedBackup || 'Saved! Backup: {path}').replace('{path}', res.backupPath));
          } else {
            setStatus(t.fileSaved || 'File saved successfully!');
          }
        } catch (err) {
          setStatus(err.message);
        } finally {
          setLoading(false);
        }
      };

      return React.createElement('div', { className: full ? 'dsm-modal dsm-modal-full' : 'dsm-modal' },
        React.createElement('div', { className: 'dsm-term-bar' },
          React.createElement('strong', null, `${t.files}: ${profile.name || profile.host}`),
          React.createElement('div', { style: { display: 'flex', gap: '8px' } },
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => setFull(!full) }, full ? t.terminalWindow : t.terminalFull),
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: onClose }, t.terminalClose)
          )
        ),
        React.createElement('div', { className: 'dsm-file-editor' },
          React.createElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' } },
            React.createElement('span', { style: { fontSize: '11px', color: 'var(--dsw-alias-label-secondary)' } }, t.filePresets + ':'),
            presets.map((p) => React.createElement('button', {
              key: p,
              className: 'dsm-btn',
              style: { padding: '2px 6px', fontSize: '11px' },
              type: 'button',
              onClick: () => { setFilePath(p); loadFile(p); }
            }, p.split('/').pop()))
          ),
          React.createElement('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
            React.createElement('input', {
              className: 'dsm-input',
              style: { flex: 1, fontFamily: 'monospace' },
              value: filePath,
              placeholder: t.filePath,
              onChange: (e) => setFilePath(e.target.value)
            }),
            React.createElement('button', { className: 'dsm-btn', type: 'button', disabled: loading, onClick: () => loadFile() }, t.fileLoad),
            React.createElement('button', { className: 'dsm-btn', type: 'button', disabled: loading || !content, onClick: saveFile }, t.fileSave),
            React.createElement('label', { style: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' } },
              React.createElement('input', {
                type: 'checkbox',
                checked: backup,
                onChange: (e) => setBackup(e.target.checked)
              }),
              t.fileBackup
            )
          ),
          status ? React.createElement('div', { style: { fontSize: '12px', color: 'var(--dsw-alias-state-business-primary)' } }, status) : null,
          React.createElement('textarea', {
            className: 'dsm-file-textarea',
            value: content,
            placeholder: 'File contents will appear here...',
            onChange: (e) => setContent(e.target.value)
          })
        )
      );
    }

    function TerminalTab({ profile, tmux, active, t }) {
      const host = React.useRef(null);
      React.useEffect(() => {
        let term;
        let socket;
        let observer;
        let closed = false;
        const styleId = 'dsm-term-css';
        if (!document.getElementById(styleId)) {
          const style = document.createElement('style');
          style.id = styleId;
          style.setAttribute('data-dsh-plugin', NS);
          style.textContent = '.dsm-term{position:fixed;inset:16px;z-index:50;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;overflow:hidden}.dsm-term-full{inset:0;border-radius:0}.dsm-term-bar{display:flex;justify-content:space-between;gap:8px;padding:8px 12px}.dsm-term-host{flex:1;min-height:240px;padding:8px}';
          document.head.appendChild(style);
        }
        if (!document.getElementById('dsm-xterm-css')) {
          const link = document.createElement('link');
          link.id = 'dsm-xterm-css';
          link.setAttribute('data-dsh-plugin', NS);
          link.rel = 'stylesheet';
          link.href = API + '/vendor/xterm.css';
          document.head.appendChild(link);
        }


        (async () => {
          try {
            const [{ Terminal }, { FitAddon }] = await Promise.all([
              import(API + '/vendor/xterm.mjs'),
              import(API + '/vendor/addon-fit.mjs')
            ]);
            if (closed || !host.current) return;
            term = new Terminal({ scrollback: 5000, cursorBlink: true, fontFamily: 'ui-monospace, monospace' });
            const fit = new FitAddon();
            term.loadAddon(fit);
            term.open(host.current);
            fit.fit();
            const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
            const tmuxParam = tmux ? '&tmux=1' : '';
            socket = new WebSocket(protocol + '//' + location.host + API + '/pty?profileId=' + encodeURIComponent(profile.id) + tmuxParam);
            socket.binaryType = 'arraybuffer';
            socket.onmessage = (event) => term.write(typeof event.data === 'string' ? event.data : new Uint8Array(event.data));
            socket.onerror = () => {
              if (!closed) term.write('\r\n\x1b[31m[WebSocket connection error]\x1b[0m\r\n');
            };
            socket.onclose = () => {
              if (!closed) term.write('\r\n\x1b[33m[Terminal session closed]\x1b[0m\r\n');
            };
            term.onData((data) => { if (socket.readyState === 1) socket.send(data); });
            const sendSize = () => {
              fit.fit();
              if (socket.readyState === 1) socket.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }));
            };
            socket.onopen = sendSize;
            observer = new ResizeObserver(sendSize);
            observer.observe(host.current);
          } catch (error) { if (error) { /* best-effort */ }
            // failed to init
          }
        })();

        return () => {
          closed = true;
          observer?.disconnect();
          socket?.close();
          term?.dispose();
        };
      }, [profile.id]);

      return React.createElement('div', {
        ref: host,
        className: 'dsm-term-host',
        style: { display: active ? 'block' : 'none', height: '100%' }
      });
    }

    function TerminalModal({ profile, profiles = [], t, onClose }) {
      const [tabs, setTabs] = React.useState([
        { id: 'tab-1', profileId: profile.id, tmux: true }
      ]);
      const [activeTabId, setActiveTabId] = React.useState('tab-1');
      const [full, setFull] = React.useState(false);

      const addTab = (profileId) => {
        const newId = 'tab-' + Date.now();
        setTabs([...tabs, { id: newId, profileId, tmux: true }]);
        setActiveTabId(newId);
      };

      const closeTab = (tabId) => {
        if (tabs.length <= 1) {
          onClose();
          return;
        }
        const filtered = tabs.filter((t) => t.id !== tabId);
        setTabs(filtered);
        if (activeTabId === tabId) {
          setActiveTabId(filtered[0]?.id || '');
        }
      };

      const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
      const activeProfile = profiles.find((p) => p.id === activeTab?.profileId) || profile;

      return React.createElement('div', { className: full ? 'dsm-term dsm-term-full' : 'dsm-term' },
        React.createElement('div', { className: 'dsm-term-bar' },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            React.createElement('strong', null, t.terminal),
            React.createElement('label', { style: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' } },
              React.createElement('input', {
                type: 'checkbox',
                checked: Boolean(activeTab?.tmux),
                onChange: (e) => {
                  setTabs(tabs.map((tab) => tab.id === activeTabId ? { ...tab, tmux: e.target.checked } : tab));
                }
              }),
              t.tmuxSession
            )
          ),
          React.createElement('div', { style: { display: 'flex', gap: '8px' } },
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => setFull(!full) }, full ? t.terminalWindow : t.terminalFull),
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: onClose }, t.terminalClose)
          )
        ),
        React.createElement('div', { className: 'dsm-tabs-bar' },
          tabs.map((tab) => {
            const p = profiles.find((prof) => prof.id === tab.profileId) || profile;
            const isActive = tab.id === activeTabId;
            return React.createElement('div', {
              key: tab.id,
              className: isActive ? 'dsm-tab-chip dsm-tab-chip-active' : 'dsm-tab-chip',
              onClick: () => setActiveTabId(tab.id)
            },
              React.createElement('span', null, p.name || p.host),
              tabs.length > 1 ? React.createElement('span', {
                style: { marginLeft: '4px', fontWeight: 'bold' },
                onClick: (e) => { e.stopPropagation(); closeTab(tab.id); }
              }, '×') : null
            );
          }),
          profiles.length > 0 ? React.createElement('select', {
            className: 'dsm-btn',
            style: { padding: '2px 8px', fontSize: '11px' },
            value: '',
            onChange: (e) => {
              if (e.target.value) {
                addTab(e.target.value);
                e.target.value = '';
              }
            }
          },
            React.createElement('option', { value: '' }, '+ ' + t.tabAdd),
            profiles.map((p) => React.createElement('option', { key: p.id, value: p.id }, p.name || p.host))
          ) : null
        ),
        React.createElement('div', { style: { flex: 1, position: 'relative', overflow: 'hidden' } },
          tabs.map((tab) => {
            const p = profiles.find((prof) => prof.id === tab.profileId) || profile;
            return React.createElement(TerminalTab, {
              key: tab.id,
              profile: p,
              tmux: tab.tmux,
              active: tab.id === activeTabId,
              t
            });
          })
        )
      );
    }

function MonitorPane({ ctx }) {
      ensureCss();
      const t = labels(ctx);
      const { state, refresh, selectActive } = useMonitor(ctx);
      const [query, setQuery] = React.useState('');
      const [tag, setTag] = React.useState('');
      const [importList, setImportList] = React.useState(null);
      const [picked, setPicked] = React.useState({});
      const [termOpen, setTermOpen] = React.useState(false);
      const [fileOpen, setFileOpen] = React.useState(false);
      const id = state.activeId;
      const profile = state.profiles.find((item) => item.id === id);
      const header = React.createElement('div', { className: 'dsm-card' },
        React.createElement('div', { className: 'dsm-head' },
          React.createElement('div', null,
            React.createElement('div', { className: 'dsm-title' }, t.title),
            React.createElement('div', { className: 'dsm-sub' }, profile ? `${profile.name} · ${profile.username}@${profile.host}${profile.latencyMs == null ? '' : ` · ${t.latency} ${profile.latencyMs} ms`}` : t.noServers), profile?.lastError ? React.createElement('div', { className: 'dsm-error' }, `${t.lastError}: ${profile.lastError}`) : null, profile ? React.createElement('div', { className: 'dsm-muted' }, monthTraffic(profile, t)) : null, profile ? React.createElement(Trends, { profile, t }) : null
          ),
          React.createElement('div', null,
            profile ? React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => setTermOpen(true) }, t.terminal) : null,
            profile ? React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => setFileOpen(true) }, t.files) : null,
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => refresh(id, true) }, t.refresh)
          )
        ),
        state.profiles.length ? React.createElement(React.Fragment, null, React.createElement(HostFilter, { profiles: state.profiles, query, tag, onQuery: setQuery, onTag: setTag, t }), React.createElement('select', {
          className: 'dsm-input', value: id,
          onChange: (event) => selectActive(event.target.value)
        }, state.profiles.filter((item) => item.id === id || matchesProfile(item, query, tag)).map((item) => React.createElement('option', { key: item.id, value: item.id }, `${item.name} (${item.username}@${item.host})`)))) : null
      );
      const body = state.loading ? React.createElement('div', { className: 'dsm-muted' }, t.loading)
        : state.error ? React.createElement('div', { className: 'dsm-error' }, state.error)
          : React.createElement(SnapshotView, { snapshot: state.snapshot, profile, t });
      const modal = termOpen && profile ? React.createElement(TerminalModal, { profile, profiles: state.profiles, t, onClose: () => setTermOpen(false) }) : null;
      const fileModal = fileOpen && profile ? React.createElement(FileEditorModal, { profile, t, onClose: () => setFileOpen(false) }) : null;
      return React.createElement('div', { className: 'dsm-root' }, header, body, modal, fileModal);
    }
    let ChevronIcon = null;
    try {
      if (typeof require === 'function') {
        const primitives = require('@deepseek-ai/dsh-client-ui-primitives');
        ChevronIcon = primitives?.IconChevronDownOutline14 || null;
      }
    } catch {
      ChevronIcon = null;
    }

    function profileTags(profile) { return Array.isArray(profile?.tags) ? profile.tags : String(profile?.tags || '').split(',').map((item) => item.trim()).filter(Boolean); }
    function matchesProfile(profile, query, tag) {
      const haystack = `${profile?.name || ''} ${profile?.username || ''} ${profile?.host || ''} ${profileTags(profile).join(' ')}`.toLowerCase();
      if (query && !haystack.includes(String(query).trim().toLowerCase())) return false;
      return !tag || profileTags(profile).includes(tag);
    }
    function HostFilter({ profiles, query, tag, onQuery, onTag, t }) {
      const tags = [...new Set(profiles.flatMap(profileTags))];
      return React.createElement('div', { className: 'dsm-row' },
        React.createElement('input', { className: 'dsm-input', placeholder: t.search, value: query, onChange: (event) => onQuery(event.target.value) }),
        React.createElement('button', { className: 'dsm-btn', type: 'button', disabled: !tag, onClick: () => onTag('') }, t.allTags),
        ...tags.map((item) => React.createElement('button', { className: 'dsm-btn', type: 'button', key: item, disabled: tag === item, onClick: () => onTag(item) }, item))
      );
    }

    const historyCache = new Map();
    function loadSeries(profileId, field) {
      const key = `${profileId}:${field}`;
      const cached = historyCache.get(key);
      if (cached && Date.now() - cached.at < 30000) return Promise.resolve(cached.points);
      const from = Date.now() - 60 * 60 * 1000;
      return request(`/history?profileId=${encodeURIComponent(profileId)}&field=${field}&from=${from}&to=${Date.now()}`).then((body) => {
        const points = body.points || [];
        historyCache.set(key, { at: Date.now(), points });
        return points;
      });
    }
    function sparkColor(value) {
      if (value >= 85) return 'var(--dsw-alias-state-error-primary)';
      if (value >= 60) return 'var(--dsw-alias-state-warn-primary)';
      return 'var(--dsw-alias-state-success-primary)';
    }
    function Sparkline({ points = [] }) {
      const [hover, setHover] = React.useState(null);
      const width = 160;
      const height = 36;
      if (!points.length) return React.createElement('div', { className: 'dsm-muted' }, '—');
      const minT = points[0].t;
      const span = Math.max(1, points[points.length - 1].t - minT);
      let path = '';
      points.forEach((point, index) => {
        const x = ((point.t - minT) / span) * width;
        const y = height - (Math.max(0, Math.min(100, Number(point.value) || 0)) / 100) * height;
        const gap = index > 0 && point.t - points[index - 1].t > 90000;
        path += `${index === 0 || gap ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const last = Number(points[points.length - 1].value) || 0;
      const onMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = rect.width ? (event.clientX - rect.left) / rect.width : 0;
        const target = minT + ratio * span;
        const nearest = points.reduce((best, point) => Math.abs(point.t - target) < Math.abs(best.t - target) ? point : best, points[0]);
        setHover({ ...nearest, x: ((nearest.t - minT) / span) * width });
      };
      return React.createElement('div', { className: 'dsm-spark' },
        React.createElement('svg', { viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'none', className: 'dsm-spark-svg', onMouseMove: onMove, onMouseLeave: () => setHover(null) },
          [0, 50, 100].map((level) => React.createElement('line', { key: level, x1: 0, x2: width, y1: height - (level / 100) * height, y2: height - (level / 100) * height, stroke: 'var(--dsw-alias-border-l2)', strokeDasharray: '2 3' })),
          React.createElement('path', { d: path, fill: 'none', stroke: sparkColor(last), strokeWidth: 1.5 }),
          hover ? React.createElement('line', { x1: hover.x, x2: hover.x, y1: 0, y2: height, stroke: 'var(--dsw-alias-label-secondary)' }) : null
        ),
        hover ? React.createElement('div', { className: 'dsm-spark-tip' }, `${new Date(hover.t).toLocaleTimeString()} · ${hover.value}`) : null
      );
    }
    function Trend({ profileId, field, label, empty }) {
      const [points, setPoints] = React.useState(null);
      React.useEffect(() => {
        let alive = true;
        loadSeries(profileId, field).then((next) => { if (alive) setPoints(next); }).catch(() => { if (alive) setPoints([]); });
        return () => { alive = false; };
      }, [profileId, field]);
      return React.createElement('div', { className: 'dsm-trend' },
        React.createElement('div', { className: 'dsm-label' }, label),
        points === null ? React.createElement('div', { className: 'dsm-muted' }, '…') : points.length ? React.createElement(Sparkline, { points }) : React.createElement('div', { className: 'dsm-muted' }, empty)
      );
    }
    function Trends({ profile, t }) {
      if (!profile?.id) return null;
      return React.createElement('div', { className: 'dsm-trends' },
        React.createElement(Trend, { profileId: profile.id, field: 'cpu', label: t.cpu, empty: t.noHistory }),
        React.createElement(Trend, { profileId: profile.id, field: 'ram', label: t.memoryShort, empty: t.noHistory }),
        React.createElement(Trend, { profileId: profile.id, field: 'disk', label: t.diskShort, empty: t.noHistory })
      );
    }
    function SettingsCard({ ctx }) {
      ensureCss();
      const t = labels(ctx);
      const [state, setState] = React.useState({ profiles: [], activeId: '', loading: true });
      const [importList, setImportList] = React.useState(null);
      const [picked, setPicked] = React.useState({});
      const [draft, setDraft] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [keyBusy, setKeyBusy] = React.useState(false);
      const [generatedKeyInfo, setGeneratedKeyInfo] = React.useState(null);
      const [copied, setCopied] = React.useState(false);
      const [error, setError] = React.useState('');
      const [query, setQuery] = React.useState('');
      const [tag, setTag] = React.useState('');
      const [testResult, setTestResult] = React.useState('');
      const [updateState, setUpdateState] = React.useState({
        checking: false,
        updateAvailable: false,
        currentVersion: '',
        latestVersion: '',
        updating: false,
        notice: '',
        error: ''
      });
      const load = React.useCallback(() => request('/state').then((next) => setState({ profiles: next.profiles || [], activeId: next.activeId || '', loading: false })).catch((e) => { setError(e.message); setState((old) => ({ ...old, loading: false })); }), []);
      React.useEffect(() => {
        const scope = ctx?.configForms?.get ? ctx.configForms.get(NS) : null;
        if (!scope) {
          load();
          return;
        }

        const applySnapshot = (snap) => {
          if (snap && snap.status === 'ready' && snap.value) {
            const val = snap.value;
            setState((prev) => ({
              ...prev,
              profiles: Array.isArray(val.profiles) ? val.profiles : prev.profiles,
              activeId: val.activeProfileId !== undefined ? val.activeProfileId : prev.activeId,
              loading: false
            }));
            return true;
          }
          return false;
        };

        let applied = false;
        try {
          if (typeof scope.getSnapshot === 'function') {
            applied = applySnapshot(scope.getSnapshot());
          }
        } catch (err) { console.debug('[dsh-server-monitor] ignored failure', err) }

        if (!applied) {
          load();
        }

        let unsubscribe = null;
        if (typeof scope.subscribe === 'function') {
          try {
            unsubscribe = scope.subscribe(() => {
              if (typeof scope.getSnapshot === 'function') {
                applySnapshot(scope.getSnapshot());
              }
            });
          } catch (err) { console.debug('[dsh-server-monitor] ignored failure', err) }
        }
        return () => {
          try { if (typeof unsubscribe === 'function') unsubscribe(); } catch (err) { console.debug('[dsh-server-monitor] ignored failure', err) }
        };
      }, [ctx, load]);
      React.useEffect(() => {
        let cancelled = false;
        (async () => {
          setUpdateState((s) => ({ ...s, checking: true, error: '', notice: '' }));
          try {
            const data = await request('/update');
            if (cancelled) return;
            setUpdateState((s) => ({
              ...s,
              checking: false,
              currentVersion: data.currentVersion || '',
              latestVersion: data.latestVersion || '',
              updateAvailable: Boolean(data.updateAvailable)
            }));
          } catch {
            if (cancelled) return;
            setUpdateState((s) => ({ ...s, checking: false, error: t.checkUpdateFailed }));
          }
        })();
        return () => { cancelled = true; };
      }, []);
      const onTriggerUpdate = async () => {
        if (updateState.updating) return;
        setUpdateState((s) => ({ ...s, updating: true, error: '', notice: '' }));
        try {
          const data = await request('/update', { method: 'POST', headers: { 'x-dsh-plugin-update': '1' } });
          const newVer = data.updatedVersion || updateState.latestVersion;
          setUpdateState((s) => ({
            ...s,
            updating: false,
            updateAvailable: false,
            currentVersion: newVer,
            notice: (t.updateSuccess || '').replace('{v}', newVer)
          }));
        } catch (err) {
          setUpdateState((s) => ({
            ...s,
            updating: false,
            error: (t.updateFailed || '').replace('{msg}', err.message || String(err))
          }));
        }
      };
      const edit = (profile) => {
        setDraft({ ...(profile || { id: '', name: '', host: '', port: 22, username: 'root', authType: 'key', privateKeyPath: '' }), password: '', privateKey: '', passphrase: '' });
        setGeneratedKeyInfo(null);
        setCopied(false);
        setTestResult('');
      };
      const field = (key, label, type = 'text') => React.createElement('div', { className: 'dsm-field' },
        React.createElement('label', null, label),
        React.createElement('input', { className: 'dsm-input', type, value: key === 'tags' ? (Array.isArray(draft?.[key]) ? draft[key].join(', ') : (draft?.[key] ?? '')) : (draft?.[key] ?? ''), onChange: (event) => setDraft((old) => ({ ...old, [key]: type === 'number' ? Number(event.target.value) : event.target.value })) })
      );
      const save = async () => {
        setBusy(true); setError('');
        try { await request('/profiles/save', { method: 'POST', body: JSON.stringify(draft) }); setDraft(null); await load(); }
        catch (e) { setError(e.message); } finally { setBusy(false); }
      };
      const testConnection = async () => {
        setBusy(true); setError(''); setTestResult('');
        try { const result = await request('/test', { method: 'POST', body: JSON.stringify({ profile: draft }) }); setTestResult(`${t.connected}: ${result.os || ''} · ${result.latencyMs || 0} ms`); }
        catch (e) { setError(e.message); } finally { setBusy(false); }
      };
      const generateSshKey = async () => {
        setKeyBusy(true); setError('');
        try {
          const res = await request('/keys/generate', { method: 'POST', body: JSON.stringify({ keyName: 'id_ed25519_dsh' }) });
          setGeneratedKeyInfo(res);
          setDraft((old) => ({ ...old, authType: 'key', privateKeyPath: res.privateKeyPath }));
        } catch (e) { setError(e.message); } finally { setKeyBusy(false); }
      };
      const copyCommand = () => {
        if (!generatedKeyInfo?.installCommand || typeof navigator === 'undefined') return;
        navigator.clipboard?.writeText?.(generatedKeyInfo.installCommand);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      };
      const visibleProfiles = state.profiles.filter((profile) => matchesProfile(profile, query, tag));
      const profileRows = visibleProfiles.map((profile) => React.createElement('div', { className: 'dsm-row', key: profile.id },
        React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => edit(profile) },
          profile.name,
          ChevronIcon
            ? React.createElement(ChevronIcon, { style: { width: 14, height: 14, verticalAlign: 'middle', marginLeft: 4 } })
            : React.createElement('span', { style: { fontSize: 10, marginLeft: 4 } }, '▾')
        ),
        React.createElement('span', { className: 'dsm-muted' }, `${profile.username}@${profile.host}:${profile.port}`),
        profile.latencyMs == null ? null : React.createElement('span', { className: 'dsm-muted' }, `${t.latency} ${profile.latencyMs} ms`),
        profile.lastError ? React.createElement('span', { className: 'dsm-error' }, profile.lastError) : null,
        React.createElement('span', { className: 'dsm-muted' }, monthTraffic(profile, t)), React.createElement(Trends, { profile, t }),
        React.createElement('button', {
          className: 'dsm-btn',
          type: 'button',
          disabled: state.activeId === profile.id,
          onClick: async () => {
            try {
              const scope = ctx?.configForms?.get ? ctx.configForms.get(NS) : null;
              if (scope && typeof scope.set === 'function') {
                try {
                  await scope.set('activeProfileId', profile.id);
                } catch (err) {
                  const warn = ctx?.logger?.warn || console.warn;
                  warn('[dsh-server-monitor] failed to write activeProfileId to scope:', err?.message || err);
                }
              }
              await request('/profiles/active', { method: 'POST', body: JSON.stringify({ id: profile.id }) });
              await load();
            } catch (e) { setError(e.message); }
          }
        }, state.activeId === profile.id ? t.active : t.makeActive),
        React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: async () => { if (typeof window !== 'undefined' && !window.confirm(`${t.confirmDelete} ${profile.name}`)) return; await request('/profiles/delete', { method: 'POST', body: JSON.stringify({ id: profile.id }) }); load(); } }, t.delete)
      ));
      const keygenBlock = React.createElement('div', { className: 'dsm-card', style: { marginTop: 8, background: 'var(--dsw-alias-bg-layer-1)' } },
        React.createElement('div', { className: 'dsm-head' },
          React.createElement('div', { className: 'dsm-section-title' }, t.keygenSection),
          React.createElement('button', { className: 'dsm-btn', type: 'button', disabled: keyBusy, onClick: generateSshKey }, keyBusy ? t.generating : t.generateKey)
        ),
        generatedKeyInfo ? React.createElement(React.Fragment, null,
          React.createElement('div', { className: 'dsm-muted' }, t.shareWorkspaceHint),
          React.createElement('div', { className: 'dsm-code-block' }, generatedKeyInfo.installCommand),
          React.createElement('div', { className: 'dsm-row' },
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: copyCommand }, copied ? t.copied : t.copyInstallCmd),
            React.createElement('button', { className: 'dsm-btn dsm-btn-success', type: 'button', disabled: busy, onClick: testConnection }, busy ? t.testing : t.testAfterInstall)
          )
        ) : null
      );
      const updaterBlock = React.createElement('div', {
        className: 'dsm-card',
        style: {
          marginTop: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          background: 'var(--dsw-alias-bg-layer-1)'
        }
      },
        React.createElement('div', { style: { fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 } },
          React.createElement('span', { className: 'dsm-muted' }, `${t.version}: ${updateState.currentVersion || (updateState.checking ? '…' : '—')}`),
          updateState.checking && React.createElement('span', { className: 'dsm-muted' }, t.updateChecking),
          !updateState.checking && updateState.updateAvailable && React.createElement('span', { className: 'dsm-badge dsm-warn' }, (t.updateAvailable || '').replace('{v}', updateState.latestVersion)),
          !updateState.checking && !updateState.updateAvailable && !updateState.error && React.createElement('span', { className: 'dsm-badge dsm-ok' }, `✓ ${t.upToDate}`),
          updateState.error && React.createElement('span', { className: 'dsm-badge dsm-err' }, updateState.error)
        ),
        updateState.updateAvailable && React.createElement('button', {
          className: 'dsm-btn dsm-btn-primary',
          type: 'button',
          onClick: onTriggerUpdate,
          disabled: updateState.updating
        }, updateState.updating ? t.updating : t.updateNow)
      );
      const noticeBlock = updateState.notice ? React.createElement('div', {
        className: 'dsm-muted',
        style: { marginTop: 6, color: 'var(--dsw-alias-state-success-primary)' }
      }, updateState.notice) : null;
      const form = draft ? React.createElement('div', { className: 'dsm-card' },
        React.createElement('div', { className: 'dsm-section-title' }, t.add),
        React.createElement('div', { className: 'dsm-form-grid' },
          field('name', t.name), field('host', t.host), field('proxyJump', t.proxyJump), field('port', t.port, 'number'), field('username', t.username),
          field('networkInterface', t.networkInterface), field('tags', t.tags), field('privateKeyPath', t.keyPath), field('privateKey', t.key, 'password'), field('passphrase', t.passphrase, 'password'), field('password', t.password, 'password'), React.createElement('div', { className: 'dsm-field' }, React.createElement('label', null, t.auth), React.createElement('select', { className: 'dsm-input', value: draft?.authType || 'key', onChange: (event) => setDraft((old) => ({ ...old, authType: event.target.value })) }, React.createElement('option', { value: 'key' }, t.key), React.createElement('option', { value: 'password' }, t.password))), React.createElement('div', { className: 'dsm-field' }, React.createElement('label', null, t.shellLabel), React.createElement('select', { className: 'dsm-input', value: draft?.shell === 'powershell' ? 'powershell' : 'posix', onChange: (event) => setDraft((old) => ({ ...old, shell: event.target.value })) }, React.createElement('option', { value: 'posix' }, t.shellPosix), React.createElement('option', { value: 'powershell' }, t.shellPowerShell)))
        ),
        keygenBlock,
        React.createElement('div', { className: 'dsm-muted' }, t.keyHint, ' · ', t.keepSecret),
        React.createElement('div', { className: 'dsm-row' },
          React.createElement('button', { className: 'dsm-btn', type: 'button', disabled: busy, onClick: testConnection }, busy ? t.testing : t.test),
          React.createElement('button', { className: 'dsm-btn dsm-btn-primary', type: 'button', disabled: busy, onClick: save }, busy ? t.saving : t.save),
          React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => setDraft(null) }, t.cancel)
        ),
        testResult ? React.createElement('div', { className: 'dsm-muted' }, testResult) : null
      ) : null;
      return React.createElement('div', { className: 'dsm-root' },
        React.createElement('div', { className: 'dsm-card' },
          React.createElement('div', { className: 'dsm-head' },
            React.createElement('div', null, React.createElement('div', { className: 'dsm-title' }, t.title), React.createElement('div', { className: 'dsm-sub' }, t.subtitle)),
            React.createElement('div', { className: 'dsm-row' },
              React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: async () => { const body = await request('/profiles/import-ssh-config'); const candidates = body.candidates || []; setImportList(candidates); setPicked(Object.fromEntries(candidates.map((item) => [item.name, true]))); } }, t.importSsh),
              React.createElement('button', { className: 'dsm-btn dsm-btn-primary', type: 'button', onClick: () => edit(null) }, t.add)
            )
          ),
          state.loading ? React.createElement('div', { className: 'dsm-muted' }, t.loading) : state.profiles.length ? React.createElement(React.Fragment, null, React.createElement(HostFilter, { profiles: state.profiles, query, tag, onQuery: setQuery, onTag: setTag, t }), profileRows.length ? profileRows : React.createElement('div', { className: 'dsm-muted' }, t.noServers)) : error ? null : React.createElement('div', { className: 'dsm-muted' }, t.noServers)
        ),
        updaterBlock,
        noticeBlock,
        importList ? React.createElement('div', { className: 'dsm-card' },
          React.createElement('div', { className: 'dsm-section-title' }, t.importSsh),
          importList.length ? importList.map((item) => React.createElement('label', { key: item.name, className: 'dsm-row' },
            React.createElement('input', { type: 'checkbox', checked: Boolean(picked[item.name]), onChange: (event) => setPicked((old) => ({ ...old, [item.name]: event.target.checked })) }),
            React.createElement('span', null, `${item.name} · ${item.username || 'root'}@${item.host}:${item.port}`)
          )) : React.createElement('div', { className: 'dsm-muted' }, t.importEmpty),
          React.createElement('div', { className: 'dsm-row' },
            React.createElement('button', { className: 'dsm-btn dsm-btn-primary', type: 'button', onClick: async () => {
              for (const item of importList) {
                if (!picked[item.name]) continue;
                const id = item.name.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-|-$/g, '').slice(0, 64) || 'host';
                await request('/profiles/save', { method: 'POST', body: JSON.stringify({ id, name: item.name, host: item.host, port: item.port, username: item.username || 'root', privateKeyPath: item.privateKeyPath || '', proxyJump: item.proxyJump || '', authType: 'key' }) });
              }
              setImportList(null);
              await load();
            } }, t.importSelected),
            React.createElement('button', { className: 'dsm-btn', type: 'button', onClick: () => setImportList(null) }, t.cancel)
          )
        ) : null,
        form,
        error ? React.createElement('div', { className: 'dsm-error' }, error) : null
      );
    }
    // Settings surface for the current DSH core (#25). The page owns title, icon,
    // breadcrumb and paddings, so the form is rendered bare: no second card frame
    // around the existing SettingsCard. `view:'summary'` is the one-liner shown
    // under the plugin title, `view:'page'` is the settings form itself.
    function PluginConfigView(props) {
      React.useEffect(() => { ensureCss(); }, []);
      const ctx = (props && props.ctx) || null;
      if (props && props.view === 'summary') {
        return React.createElement('div', { className: 'dsm-sub' }, labels(ctx).subtitle);
      }
      return React.createElement('div', { className: 'dsm-page' }, React.createElement(SettingsCard, { ctx }));
    }

    function mountDrawer(ctx) {
      if (typeof document === 'undefined' || !document.body) return () => {};
      ensureCss();
      let ReactDOM = null;
      try { ReactDOM = require('react-dom/client'); } catch { try { ReactDOM = require('react-dom'); } catch { ReactDOM = null; } }
      if (!ReactDOM) return () => {};
      const host = document.createElement('div');
      host.className = 'dsm-drawer-host';
      host.setAttribute('data-dsh-plugin', NS);
      document.body.appendChild(host);
      function Drawer() {
        const [open, setOpen] = React.useState(false);
        return React.createElement('div', { className: 'dsm-drawer' },
          React.createElement('button', { className: 'dsm-btn dsm-drawer-toggle', type: 'button', onClick: () => setOpen((value) => !value) }, labels(ctx).servers),
          open ? React.createElement('div', { className: 'dsm-drawer-panel' }, React.createElement(MonitorPane, { ctx })) : null
        );
      }
      if (typeof ReactDOM.createRoot === 'function') {
        const root = ReactDOM.createRoot(host);
        root.render(React.createElement(Drawer));
        return () => { root.unmount(); host.remove(); };
      }
      if (typeof ReactDOM.render === 'function') {
        ReactDOM.render(React.createElement(Drawer), host);
        return () => { ReactDOM.unmountComponentAtNode?.(host); host.remove(); };
      }
      host.remove();
      return () => {};
    }
    function register(ctx) {
      const registerLocale = () => ctx.locale?.register?.(NS, { en, zh });
      if (ctx.effect) ctx.effect(registerLocale, 'dsh-server-monitor: dictionaries');
      else registerLocale();

      const registerPluginSlots = (c) => {
        if (!c?.slots || typeof c.slots.register !== 'function') return () => {};

        let unregisterRow = null;
        let unregisterItem = null;

        try {
          const registerRowConfig = () => c.slots.register({ name: 'plugins.row.config', key: ROW_CONFIG_KEY, locale: NS, inject: () => ({ ctx: c }) }, PluginConfigView);
          if (typeof c.slots.inject === 'function') {
            unregisterRow = c.slots.inject('plugins.row.config', registerRowConfig);
          } else {
            unregisterRow = registerRowConfig();
          }
        } catch (error) {
          console.warn('[dsh-server-monitor] row config slot registration failed', error);
        }

        try {
          const registerPluginItem = () => c.slots.register({ name: 'plugins.item', id: ROW_ID, order: 60, label: () => 'Server Monitor', locale: NS, inject: () => ({ ctx: c }) }, PluginConfigView);
          if (typeof c.slots.inject === 'function') {
            unregisterItem = c.slots.inject('plugins.item', registerPluginItem);
          } else {
            unregisterItem = registerPluginItem();
          }
        } catch (error) {
          console.warn('[dsh-server-monitor] plugins.item slot registration failed', error);
        }

        return () => {
          if (typeof unregisterRow === 'function') {
            try { unregisterRow(); } catch (err) { console.debug('[dsh-server-monitor] ignored failure', err) }
          } else if (unregisterRow && typeof unregisterRow.dispose === 'function') {
            try { unregisterRow.dispose(); } catch (err) { console.debug('[dsh-server-monitor] ignored failure', err) }
          }
          unregisterRow = null;

          if (typeof unregisterItem === 'function') {
            try { unregisterItem(); } catch (err) { console.debug('[dsh-server-monitor] ignored failure', err) }
          } else if (unregisterItem && typeof unregisterItem.dispose === 'function') {
            try { unregisterItem.dispose(); } catch (err) { console.debug('[dsh-server-monitor] ignored failure', err) }
          }
          unregisterItem = null;
        };
      };

      let activeSlotsCleanup = null;
      const bindPluginSlots = (c) => {
        if (activeSlotsCleanup) {
          activeSlotsCleanup();
          activeSlotsCleanup = null;
        }
        const unregister = registerPluginSlots(c);
        activeSlotsCleanup = unregister;
        return () => {
          if (activeSlotsCleanup) {
            activeSlotsCleanup();
            activeSlotsCleanup = null;
          }
        };
      };

      if (ctx.configForms && typeof ctx.configForms.whileServed === 'function') {
        const gate = () => ctx.configForms.whileServed([ROW_ID], () => bindPluginSlots(ctx));
        if (typeof ctx.effect === 'function') {
          ctx.effect(gate, 'dsh-server-monitor: plugins card');
        } else {
          gate();
        }
      } else if (ctx.inject && typeof ctx.inject === 'function') {
        ctx.inject(['configForms'], (c) => {
          const forms = c.configForms;
          if (forms && typeof forms.whileServed === 'function') {
            const gate = () => forms.whileServed([ROW_ID], () => bindPluginSlots(c));
            if (typeof c.effect === 'function') {
              c.effect(gate, 'dsh-server-monitor: plugins card');
            } else {
              gate();
            }
          } else {
            bindPluginSlots(c);
          }
        });
      } else {
        bindPluginSlots(ctx);
      }
      let sidebarPlaced = false; let removeDrawer = null; const markSidebarPlaced = () => { sidebarPlaced = true; if (removeDrawer) { removeDrawer(); removeDrawer = null; } }; try { ctx.inject?.(['sidebarRightTabs'], (sctx) => { const tabs = sctx?.sidebarRightTabs; if (!tabs?.register) return; markSidebarPlaced(); const t = labels(ctx); const definition = { id: '@goodandready/dsh-server-monitor', kind: 'server-monitor', priority: 'extension', title: () => t.servers, guide: [{ order: 40, title: () => t.title, description: () => t.guideDescription, icon: () => React.createElement('span', null, '◫') }] }; const registerTab = () => tabs.register(definition); if (sctx.effect) sctx.effect(registerTab); else registerTab(); const registerPane = () => ctx.slots?.register?.({ name: 'sidebar.right.pane.tab', key: '@goodandready/dsh-server-monitor', locale: NS, inject: () => ({ ctx }) }, MonitorPane); if (ctx.slots?.inject) ctx.slots.inject('sidebar.right.pane.tab', registerPane); else registerPane(); }); } catch (error) { console.warn('[dsh-server-monitor] native sidebar registration failed', error); }
      try { ctx.inject?.(['betterSidebar'], (sctx) => { const service = sctx?.betterSidebar; if (!service?.registerTab) return; markSidebarPlaced(); const registerTab = () => service.registerTab({ id: 'dsh-server-monitor:tab', title: () => labels(ctx).servers, icon: () => React.createElement('span', null, '◫'), order: 40, component: ({ scope }) => React.createElement(MonitorPane, { ctx, scope }) }); if (sctx.effect) sctx.effect(registerTab); else registerTab(); }); } catch (error) { console.warn('[dsh-server-monitor] legacy sidebar registration failed', error); }
      if (typeof setTimeout === 'function') setTimeout(() => { if (!sidebarPlaced) removeDrawer = mountDrawer(ctx); }, 0);
    }
    module.exports.inject = ['slots', 'locale', 'configForms'];
    module.exports.apply = register;
    module.exports._test = { en, zh, ru, labels, register, PKG, ROW_ID, ROW_CONFIG_KEY, PluginConfigView };
    return module.exports;
  }
});

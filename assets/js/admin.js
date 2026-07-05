/* =====================================================
   Platform Administration Center - Admin Page JS
   AI Capability Open Platform
   ===================================================== */

// Inline Mock Data - no fetch needed
const MOCK_DATA = {
  overview: {
    totalUsers: 156,
    totalRoles: 5,
    onlineUsers: 42,
    systemVersion: "V1.0.0",
    todayLogins: 38,
    errorLogs: 3
  },
  users: [
    { id: "user-001", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ZhangWei", name: "张伟", account: "zhangwei@aiplatform.com", organization: "技术研发部", role: "平台管理员", status: "active", lastLogin: "2026-06-28 10:25" },
    { id: "user-002", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=LiNa", name: "李娜", account: "lina@aiplatform.com", organization: "数据运营部", role: "AI运营管理员", status: "active", lastLogin: "2026-06-28 09:48" },
    { id: "user-003", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=WangQiang", name: "王强", account: "wangqiang@aiplatform.com", organization: "算法研发部", role: "AI开发人员", status: "active", lastLogin: "2026-06-28 08:30" },
    { id: "user-004", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=LiuWei", name: "刘伟", account: "liuwei@aiplatform.com", organization: "技术研发部", role: "AI开发人员", status: "active", lastLogin: "2026-06-27 17:20" },
    { id: "user-005", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ZhaoXue", name: "赵雪", account: "zhaoxue@aiplatform.com", organization: "数据安全部", role: "业务管理员", status: "active", lastLogin: "2026-06-27 16:45" },
    { id: "user-006", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ChenXiaoyan", name: "陈晓燕", account: "chenxiaoyan@aiplatform.com", organization: "数据运营部", role: "普通用户", status: "active", lastLogin: "2026-06-27 15:10" },
    { id: "user-007", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SunJie", name: "孙洁", account: "sunjie@aiplatform.com", organization: "产品部", role: "普通用户", status: "inactive", lastLogin: "2026-06-20 11:30" },
    { id: "user-008", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ZhouLin", name: "周林", account: "zhoulin@aiplatform.com", organization: "技术研发部", role: "AI开发人员", status: "active", lastLogin: "2026-06-28 07:50" }
  ],
  roles: [
    { id: "role-001", name: "平台管理员", code: "platform_admin", description: "拥有平台全部权限，可管理所有模块和用户", permissionCount: 128, memberCount: 2, isSystem: true },
    { id: "role-002", name: "AI运营管理员", code: "ai_ops_admin", description: "负责AI能力的运营、监控和分析管理", permissionCount: 64, memberCount: 3, isSystem: true },
    { id: "role-003", name: "AI开发人员", code: "ai_developer", description: "负责AI能力的开发、测试和发布", permissionCount: 48, memberCount: 5, isSystem: true },
    { id: "role-004", name: "业务管理员", code: "biz_admin", description: "负责业务相关的配置和审批", permissionCount: 32, memberCount: 4, isSystem: true },
    { id: "role-005", name: "普通用户", code: "user", description: "基础用户角色，可使用已授权的AI能力", permissionCount: 16, memberCount: 142, isSystem: true }
  ],
  configs: {
    basic: [
      { key: "platform_name", label: "平台名称", value: "AI能力开放平台", type: "text" },
      { key: "platform_version", label: "平台版本", value: "V1.0.0", type: "text" },
      { key: "default_language", label: "默认语言", value: "zh-CN", type: "select", options: ["zh-CN", "en-US"] }
    ],
    ai: [
      { key: "default_model", label: "默认模型", value: "GPT-4o", type: "select", options: ["GPT-4o", "Claude-3.5-Sonnet", "Qwen-Max", "ERNIE-4"] },
      { key: "max_tokens", label: "最大Token数", value: "128000", type: "number" },
      { key: "temperature", label: "默认温度参数", value: "0.7", type: "number" },
      { key: "enable_streaming", label: "启用流式输出", value: "true", type: "boolean" }
    ],
    modelDefaults: [
      { key: "model_timeout", label: "模型调用超时(秒)", value: "60", type: "number" },
      { key: "model_retry", label: "模型重试次数", value: "3", type: "number" }
    ],
    mcpDefaults: [
      { key: "mcp_timeout", label: "MCP调用超时(秒)", value: "30", type: "number" },
      { key: "mcp_max_connections", label: "最大连接数", value: "100", type: "number" }
    ],
    notification: [
      { key: "enable_email_notify", label: "启用邮件通知", value: "true", type: "boolean" },
      { key: "smtp_host", label: "SMTP服务器", value: "smtp.aiplatform.com", type: "text" },
      { key: "enable_webhook", label: "启用Webhook", value: "false", type: "boolean" }
    ],
    security: [
      { key: "password_min_length", label: "密码最小长度", value: "8", type: "number" },
      { key: "enable_2fa", label: "启用双因素认证", value: "false", type: "boolean" },
      { key: "session_timeout", label: "会话超时(分钟)", value: "30", type: "number" }
    ],
    fileUpload: [
      { key: "max_file_size", label: "最大文件大小(MB)", value: "50", type: "number" },
      { key: "enable_preview", label: "启用文件预览", value: "true", type: "boolean" }
    ]
  },
  logs: {
    operation: [
      { id: "log-001", time: "2026-06-28 10:25:38", user: "张伟", module: "用户管理", action: "编辑用户", detail: "修改用户 李娜 的角色为AI运营管理员", result: "成功", ip: "192.168.1.100" },
      { id: "log-002", time: "2026-06-28 10:18:22", user: "张伟", module: "系统配置", action: "修改配置", detail: "修改平台名称为 AI能力开放平台", result: "成功", ip: "192.168.1.100" },
      { id: "log-003", time: "2026-06-28 09:45:11", user: "李娜", module: "能力发布", action: "发布能力", detail: "发布能力 智能编目 v2.1", result: "成功", ip: "192.168.1.105" },
      { id: "log-004", time: "2026-06-28 09:30:05", user: "刘伟", module: "MCP管理", action: "添加服务", detail: "添加MCP服务 文件系统-MCP", result: "成功", ip: "192.168.1.108" },
      { id: "log-005", time: "2026-06-28 09:15:33", user: "王强", module: "知识库", action: "更新知识库", detail: "更新知识库 政企数据标准库", result: "成功", ip: "192.168.1.103" }
    ],
    login: [
      { id: "login-001", time: "2026-06-28 10:25:10", user: "张伟", account: "zhangwei@aiplatform.com", result: "成功", ip: "192.168.1.100", browser: "Chrome 125.0" },
      { id: "login-002", time: "2026-06-28 09:47:30", user: "李娜", account: "lina@aiplatform.com", result: "成功", ip: "192.168.1.105", browser: "Edge 125.0" },
      { id: "login-003", time: "2026-06-28 08:29:55", user: "王强", account: "wangqiang@aiplatform.com", result: "成功", ip: "192.168.1.103", browser: "Firefox 127.0" },
      { id: "login-004", time: "2026-06-28 07:49:20", user: "周林", account: "zhoulin@aiplatform.com", result: "成功", ip: "192.168.1.120", browser: "Chrome 125.0" },
      { id: "login-008", time: "2026-06-27 14:30:15", user: "孙洁", account: "sunjie@aiplatform.com", result: "失败", ip: "10.0.0.50", browser: "Unknown", reason: "密码错误" }
    ],
    publish: [
      { id: "pub-001", time: "2026-06-28 09:45:11", user: "李娜", capability: "智能编目", version: "v2.1.0", result: "成功", duration: "2分30秒" },
      { id: "pub-002", time: "2026-06-27 14:30:22", user: "刘伟", capability: "开发助手", version: "v2.0.0", result: "成功", duration: "3分15秒" },
      { id: "pub-003", time: "2026-06-26 11:20:05", user: "王强", capability: "运营助手", version: "v1.5.0", result: "成功", duration: "1分45秒" },
      { id: "pub-004", time: "2026-06-25 16:00:30", user: "赵雪", capability: "数据脱敏", version: "v1.2.0", result: "失败", reason: "测试用例未通过" }
    ],
    invocation: [
      { id: "inv-001", time: "2026-06-28 10:25:30", user: "陈晓燕", capability: "智能编目", tokens: 2840, latency: "185ms", result: "success" },
      { id: "inv-002", time: "2026-06-28 10:24:18", user: "刘伟", capability: "找数寻源", tokens: 1920, latency: "320ms", result: "success" },
      { id: "inv-003", time: "2026-06-28 10:22:45", user: "王强", capability: "运营助手", tokens: 1560, latency: "210ms", result: "success" },
      { id: "inv-004", time: "2026-06-28 10:20:12", user: "李娜", capability: "数据脱敏", tokens: 890, latency: "150ms", result: "failed", error: "数据格式不支持" },
      { id: "inv-005", time: "2026-06-28 10:18:30", user: "张伟", capability: "开发助手", tokens: 2100, latency: "195ms", result: "success" }
    ],
    system: [
      { id: "sys-001", time: "2026-06-28 10:00:00", level: "info", module: "系统", message: "系统健康检查完成", detail: "所有服务运行正常" },
      { id: "sys-002", time: "2026-06-28 09:00:00", level: "info", module: "调度", message: "定时任务执行完成", detail: "清理过期会话 123 条" },
      { id: "sys-003", time: "2026-06-28 08:30:15", level: "warning", module: "监控", message: "API调用量接近阈值", detail: "当前调用量 8500/分钟，阈值 10000/分钟" },
      { id: "sys-004", time: "2026-06-28 02:00:00", level: "info", module: "备份", message: "数据库备份完成", detail: "备份文件大小 2.3GB，耗时 15分钟" },
      { id: "sys-005", time: "2026-06-27 23:45:00", level: "error", module: "监控", message: "模型服务响应超时", detail: "GPT-4o 服务响应超过 60秒，已自动重试" }
    ]
  },
  platformInfo: {
    name: "AI能力开放平台",
    version: "V1.0.0",
    releaseDate: "2026-06-01",
    license: "专有软件许可证",
    runtime: { nodejs: "v20.14.0", python: "3.11.8" },
    database: "PostgreSQL 16.2",
    cache: "Redis 7.2.4"
  }
};

const Admin = {
  data: null,
  currentTab: 'users',
  currentLogTab: 'operation',

  init() {
    this.data = MOCK_DATA;
    this.render();
    this.bindEvents();
    // Hide loading and show content
    document.getElementById('admin-loading').style.display = 'none';
    document.getElementById('admin-container').style.display = 'block';
  },

  render() {
    this.renderKPIs();
    this.renderPlatformInfo();
    this.renderUsers();
  },

  renderKPIs() {
    const overview = this.data?.overview || {};
    const kpiData = [
      { value: overview.totalUsers || 0, label: '用户数', icon: 'fa-users', iconClass: 'admin-kpi-icon-blue' },
      { value: overview.totalRoles || 0, label: '角色数', icon: 'fa-shield-halved', iconClass: 'admin-kpi-icon-purple' },
      { value: overview.onlineUsers || 0, label: '在线用户', icon: 'fa-circle', iconClass: 'admin-kpi-icon-green' },
      { value: overview.systemVersion || 'V1.0.0', label: '系统版本', icon: 'fa-code', iconClass: 'admin-kpi-icon-cyan', isText: true },
      { value: overview.todayLogins || 0, label: '今日登录', icon: 'fa-right-to-bracket', iconClass: 'admin-kpi-icon-orange' },
      { value: overview.errorLogs || 0, label: '异常日志', icon: 'fa-triangle-exclamation', iconClass: 'admin-kpi-icon-red' }
    ];

    const container = document.getElementById('admin-kpi-grid');
    if (!container) return;

    container.innerHTML = kpiData.map(kpi => `
      <div class="admin-kpi-card">
        <div class="admin-kpi-icon ${kpi.iconClass}">
          <i class="fa-solid ${kpi.icon}"></i>
        </div>
        <div class="admin-kpi-info">
          <div class="admin-kpi-value">${kpi.isText ? kpi.value : this.formatNumber(kpi.value)}</div>
          <div class="admin-kpi-label">${kpi.label}</div>
        </div>
      </div>
    `).join('');
  },

  renderPlatformInfo() {
    const info = this.data?.platformInfo || {};
    const container = document.getElementById('admin-platform-info');
    if (!container) return;

    container.innerHTML = `
      <div class="admin-platform-header">
        <div class="admin-platform-logo">
          <i class="fa-solid fa-brain"></i>
        </div>
        <div class="admin-platform-name">${info.name || 'AI能力开放平台'}</div>
        <div class="admin-platform-version">${info.version || 'V1.0.0'}</div>
      </div>
      <div class="admin-platform-body">
        <div class="admin-platform-item">
          <span class="admin-platform-item-label">发布日期</span>
          <span class="admin-platform-item-value">${info.releaseDate || '2026-06-01'}</span>
        </div>
        <div class="admin-platform-item">
          <span class="admin-platform-item-label">许可证</span>
          <span class="admin-platform-item-value">${info.license || '专有软件许可证'}</span>
        </div>
        <div class="admin-platform-item">
          <span class="admin-platform-item-label">运行时环境</span>
          <span class="admin-platform-item-value">${info.runtime?.nodejs || 'v20.14.0'}</span>
        </div>
        <div class="admin-platform-item">
          <span class="admin-platform-item-label">数据库</span>
          <span class="admin-platform-item-value">${info.database || 'PostgreSQL 16.2'}</span>
        </div>
        <div class="admin-platform-item">
          <span class="admin-platform-item-label">缓存</span>
          <span class="admin-platform-item-value">${info.cache || 'Redis 7.2.4'}</span>
        </div>
      </div>
    `;
  },

  bindEvents() {
    const self = this;

    // Tab switching
    document.querySelectorAll('.admin-tab-item').forEach(function(tab) {
      tab.addEventListener('click', function() {
        self.switchTab(this.dataset.tab);
      });
    });

    // Log sub-tabs
    document.querySelectorAll('.admin-log-tab').forEach(function(tab) {
      tab.addEventListener('click', function() {
        self.switchLogTab(this.dataset.logtab);
      });
    });

    // Config category collapse
    document.querySelectorAll('.admin-config-category-header').forEach(function(header) {
      header.addEventListener('click', function() {
        this.parentElement.classList.toggle('collapsed');
      });
    });

    // Modal close buttons
    document.querySelectorAll('.admin-modal-close, .admin-modal-cancel').forEach(function(btn) {
      btn.addEventListener('click', function() {
        self.closeModal();
      });
    });

    // Modal overlay click to close
    document.querySelectorAll('.admin-modal-overlay').forEach(function(overlay) {
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) self.closeModal();
      });
    });
  },

  switchTab(tab) {
    this.currentTab = tab;

    // Update tab buttons
    document.querySelectorAll('.admin-tab-item').forEach(function(t) {
      t.classList.toggle('active', t.dataset.tab === tab);
    });

    // Update tab panels
    document.querySelectorAll('.admin-tab-panel').forEach(function(panel) {
      panel.classList.toggle('active', panel.id === 'tab-' + tab);
    });

    // Render content
    if (tab === 'users') this.renderUsers();
    else if (tab === 'roles') this.renderRoles();
    else if (tab === 'configs') this.renderConfigs();
    else if (tab === 'logs') this.renderLogs();
  },

  switchLogTab(logTab) {
    this.currentLogTab = logTab;

    // Update log tab buttons
    document.querySelectorAll('.admin-log-tab').forEach(function(t) {
      t.classList.toggle('active', t.dataset.logtab === logTab);
    });

    // Update log panels
    document.querySelectorAll('.admin-log-panel').forEach(function(panel) {
      panel.classList.toggle('active', panel.id === 'log-' + logTab);
    });
  },

  renderUsers() {
    const container = document.getElementById('users-table-body');
    if (!container || !this.data?.users) return;

    const self = this;
    container.innerHTML = this.data.users.map(function(user) {
      return '<tr>' +
        '<td>' +
          '<div class="admin-user-cell">' +
            '<img src="' + user.avatar + '" alt="' + user.name + '" class="admin-user-avatar" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';">' +
            '<div class="admin-user-avatar-placeholder" style="display:none;">' + user.name.charAt(0) + '</div>' +
            '<div>' +
              '<div class="admin-user-name">' + user.name + '</div>' +
              '<div class="admin-user-account">' + user.account + '</div>' +
            '</div>' +
          '</div>' +
        '</td>' +
        '<td>' + user.organization + '</td>' +
        '<td><span class="tag tag-primary">' + user.role + '</span></td>' +
        '<td>' +
          '<span class="admin-status ' + (user.status === 'active' ? 'admin-status-active' : 'admin-status-inactive') + '">' +
            '<span class="admin-status-dot"></span>' +
            (user.status === 'active' ? '启用' : '禁用') +
          '</span>' +
        '</td>' +
        '<td>' + user.lastLogin + '</td>' +
        '<td>' +
          '<div class="admin-actions">' +
            '<button class="admin-action-btn" onclick="Admin.handleUserAction(\'edit\', \'' + user.id + '\')" title="编辑"><i class="fa-solid fa-pen"></i></button>' +
            '<button class="admin-action-btn" onclick="Admin.handleUserAction(\'' + (user.status === 'active' ? 'disable' : 'enable') + '\', \'' + user.id + '\')" title="' + (user.status === 'active' ? '禁用' : '启用') + '"><i class="fa-solid ' + (user.status === 'active' ? 'fa-ban' : 'fa-check') + '"></i></button>' +
            '<button class="admin-action-btn" onclick="Admin.handleUserAction(\'reset\', \'' + user.id + '\')" title="重置密码"><i class="fa-solid fa-key"></i></button>' +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join('');
  },

  renderRoles() {
    const container = document.getElementById('roles-grid');
    if (!container || !this.data?.roles) return;

    const roleIcons = ['admin-role-icon-purple', 'admin-role-icon-blue', 'admin-role-icon-green', 'admin-role-icon-orange', 'admin-role-icon-cyan'];

    container.innerHTML = this.data.roles.map(function(role, index) {
      return '<div class="admin-role-card">' +
        '<div class="admin-role-header">' +
          '<div class="admin-role-icon ' + roleIcons[index % roleIcons.length] + '">' +
            '<i class="fa-solid fa-shield-halved"></i>' +
          '</div>' +
          (role.isSystem ? '<span class="admin-role-system-badge">系统角色</span>' : '') +
        '</div>' +
        '<div class="admin-role-name">' + role.name + '</div>' +
        '<div class="admin-role-desc">' + role.description + '</div>' +
        '<div class="admin-role-stats">' +
          '<div class="admin-role-stat">' +
            '<span class="admin-role-stat-value">' + role.permissionCount + '</span>' +
            '<span class="admin-role-stat-label">权限数</span>' +
          '</div>' +
          '<div class="admin-role-stat">' +
            '<span class="admin-role-stat-value">' + role.memberCount + '</span>' +
            '<span class="admin-role-stat-label">成员数</span>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  },

  renderConfigs() {
    const container = document.getElementById('configs-container');
    if (!container || !this.data?.configs) return;

    const configCategories = [
      { key: 'basic', label: '基础配置', icon: 'fa-gear' },
      { key: 'ai', label: 'AI配置', icon: 'fa-robot' },
      { key: 'modelDefaults', label: '模型默认配置', icon: 'fa-microchip' },
      { key: 'mcpDefaults', label: 'MCP默认配置', icon: 'fa-plug' },
      { key: 'notification', label: '通知配置', icon: 'fa-bell' },
      { key: 'security', label: '安全配置', icon: 'fa-lock' },
      { key: 'fileUpload', label: '文件上传配置', icon: 'fa-file-arrow-up' }
    ];

    const self = this;
    container.innerHTML = configCategories.map(function(cat) {
      const items = self.data.configs[cat.key] || [];
      return '<div class="admin-config-category">' +
        '<div class="admin-config-category-header">' +
          '<div class="admin-config-category-title">' +
            '<i class="fa-solid ' + cat.icon + '"></i>' +
            cat.label +
          '</div>' +
          '<i class="fa-solid fa-chevron-down admin-config-category-toggle"></i>' +
        '</div>' +
        '<div class="admin-config-category-body">' +
          items.map(function(item) { return self.renderConfigItem(item); }).join('') +
        '</div>' +
      '</div>';
    }).join('');
  },

  renderConfigItem(item) {
    let input = '';

    switch (item.type) {
      case 'boolean':
        input = '<label class="admin-config-toggle">' +
          '<input type="checkbox" ' + (item.value === 'true' || item.value === true ? 'checked' : '') + ' data-key="' + item.key + '">' +
          '<span class="admin-config-toggle-slider"></span></label>';
        break;
      case 'select':
        input = '<select class="admin-config-select" data-key="' + item.key + '">' +
          (item.options || []).map(function(opt) {
            return '<option value="' + opt + '" ' + (item.value === opt ? 'selected' : '') + '>' + opt + '</option>';
          }).join('') + '</select>';
        break;
      case 'number':
        input = '<input type="number" class="admin-config-input" value="' + item.value + '" data-key="' + item.key + '">';
        break;
      default:
        input = '<input type="text" class="admin-config-input" value="' + item.value + '" data-key="' + item.key + '">';
    }

    return '<div class="admin-config-item">' +
      '<span class="admin-config-label">' + item.label + '</span>' +
      '<div class="admin-config-value">' + input + '</div>' +
    '</div>';
  },

  renderLogs() {
    this.renderOperationLogs();
    this.renderLoginLogs();
    this.renderPublishLogs();
    this.renderInvocationLogs();
    this.renderSystemLogs();
  },

  renderOperationLogs() {
    const container = document.getElementById('log-operation-body');
    if (!container || !this.data?.logs?.operation) return;

    container.innerHTML = this.data.logs.operation.map(function(log) {
      return '<div class="admin-log-item">' +
        '<div class="admin-log-time">' + log.time + '</div>' +
        '<div class="admin-log-info">' +
          '<div class="admin-log-user">' + log.user + '</div>' +
          '<div class="admin-log-action">' + log.module + ' - ' + log.action + '</div>' +
          '<div class="admin-log-detail">' + log.detail + '</div>' +
        '</div>' +
        '<div class="admin-log-result">' +
          '<span class="tag ' + (log.result === '成功' ? 'tag-success' : 'tag-danger') + '">' + log.result + '</span>' +
          '<div class="admin-log-ip">' + log.ip + '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  },

  renderLoginLogs() {
    const container = document.getElementById('log-login-body');
    if (!container || !this.data?.logs?.login) return;

    container.innerHTML = this.data.logs.login.map(function(log) {
      return '<div class="admin-log-item">' +
        '<div class="admin-log-time">' + log.time + '</div>' +
        '<div class="admin-log-info">' +
          '<div class="admin-log-user">' + log.user + '</div>' +
          '<div class="admin-log-action">' + log.account + '</div>' +
          '<div class="admin-log-detail">' + log.browser + (log.reason ? ' - ' + log.reason : '') + '</div>' +
        '</div>' +
        '<div class="admin-log-result">' +
          '<span class="tag ' + (log.result === '成功' ? 'tag-success' : 'tag-danger') + '">' + log.result + '</span>' +
          '<div class="admin-log-ip">' + log.ip + '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  },

  renderPublishLogs() {
    const container = document.getElementById('log-publish-body');
    if (!container || !this.data?.logs?.publish) return;

    container.innerHTML = this.data.logs.publish.map(function(log) {
      return '<div class="admin-log-item">' +
        '<div class="admin-log-time">' + log.time + '</div>' +
        '<div class="admin-log-info">' +
          '<div class="admin-log-user">' + log.user + '</div>' +
          '<div class="admin-log-action">' + log.capability + ' ' + log.version + '</div>' +
          '<div class="admin-log-detail">' + (log.duration ? '耗时: ' + log.duration : log.reason) + '</div>' +
        '</div>' +
        '<div class="admin-log-result">' +
          '<span class="tag ' + (log.result === '成功' ? 'tag-success' : 'tag-danger') + '">' + log.result + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  },

  renderInvocationLogs() {
    const container = document.getElementById('log-invocation-body');
    if (!container || !this.data?.logs?.invocation) return;

    container.innerHTML = this.data.logs.invocation.map(function(log) {
      return '<div class="admin-log-item">' +
        '<div class="admin-log-time">' + log.time + '</div>' +
        '<div class="admin-log-info">' +
          '<div class="admin-log-user">' + log.user + '</div>' +
          '<div class="admin-log-action">' + log.capability + '</div>' +
          '<div class="admin-log-detail">Token: ' + log.tokens + ' | 延迟: ' + log.latency + (log.error ? ' - ' + log.error : '') + '</div>' +
        '</div>' +
        '<div class="admin-log-result">' +
          '<span class="tag ' + (log.result === 'success' ? 'tag-success' : 'tag-danger') + '">' + (log.result === 'success' ? '成功' : '失败') + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  },

  renderSystemLogs() {
    const container = document.getElementById('log-system-body');
    if (!container || !this.data?.logs?.system) return;

    container.innerHTML = this.data.logs.system.map(function(log) {
      const tagClass = log.level === 'error' ? 'tag-danger' : (log.level === 'warning' ? 'tag-warning' : 'tag-info');
      return '<div class="admin-log-item">' +
        '<div class="admin-log-time">' + log.time + '</div>' +
        '<div class="admin-log-info">' +
          '<div class="admin-log-user">' + log.module + '</div>' +
          '<div class="admin-log-action">' + log.message + '</div>' +
          '<div class="admin-log-detail">' + log.detail + '</div>' +
        '</div>' +
        '<div class="admin-log-result">' +
          '<span class="tag ' + tagClass + '">' + log.level.toUpperCase() + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  },

  handleUserAction(action, userId) {
    const user = this.data?.users?.find(function(u) { return u.id === userId; });
    if (!user) return;

    switch (action) {
      case 'edit':
        this.showEditUserModal(user);
        break;
      case 'disable':
        user.status = 'inactive';
        this.renderUsers();
        this.showToast('用户 ' + user.name + ' 已禁用');
        break;
      case 'enable':
        user.status = 'active';
        this.renderUsers();
        this.showToast('用户 ' + user.name + ' 已启用');
        break;
      case 'reset':
        this.showToast('密码重置链接已发送到 ' + user.account, 'success');
        break;
    }
  },

  showEditUserModal(user) {
    const modal = document.getElementById('user-modal');
    if (!modal) return;

    document.getElementById('modal-user-title').textContent = '编辑用户';
    document.getElementById('modal-user-name').value = user.name;
    document.getElementById('modal-user-account').value = user.account;
    document.getElementById('modal-user-org').value = user.organization;
    document.getElementById('modal-user-role').value = user.role;

    modal.classList.add('active');
  },

  closeModal() {
    document.querySelectorAll('.admin-modal-overlay').forEach(function(modal) {
      modal.classList.remove('active');
    });
  },

  showToast(message, type) {
    type = type || 'success';
    const container = document.getElementById('admin-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'admin-toast admin-toast-' + type;
    toast.innerHTML = '<i class="fa-solid ' + (type === 'success' ? 'fa-check-circle' : 'fa-circle-exclamation') + '"></i><span>' + message + '</span>';

    container.appendChild(toast);

    requestAnimationFrame(function() {
      toast.classList.add('active');
    });

    setTimeout(function() {
      toast.classList.remove('active');
      setTimeout(function() { toast.remove(); }, 300);
    }, 3000);
  },

  formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  Admin.init();
});

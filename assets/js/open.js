/* =====================================================
   Open Gateway - Page Logic
   AI Capability Open Platform - Sprint 10
   ===================================================== */

(async function() {
  'use strict';

  // ---- Mock Data ----
  const data = await fetchMockData();

  // ---- State ----
  let currentTab = 'mcp';
  let playgroundType = 'mcp';

  // ---- Init ----
  function init() {
    // Detect tab from URL param
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['mcp', 'api', 'sdk'].includes(tabParam)) {
      currentTab = tabParam;
    }

    renderGatewayOverview();
    renderOpenFlow();
    renderMCPTab();
    renderAPITab();
    renderSDKTab();
    renderPlayground();
    setupTabNavigation();
    setupPlayground();

    // Switch to correct tab on load
    switchTab(currentTab);
  }

  // ---- Fetch Mock Data ----
  async function fetchMockData() {
    try {
      const res = await fetch('../../mock/open.json');
      return await res.json();
    } catch (e) {
      console.error('Failed to load mock data:', e);
      return {};
    }
  }

  // ---- Render: Gateway Overview ----
  function renderGatewayOverview() {
    const kpis = data.overview?.kpis;
    if (!kpis) return;

    const kpiItems = [
      { key: 'openCapabilities', icon: 'fa-brain', color: 'kpi-blue' },
      { key: 'mcpServices', icon: 'fa-server', color: 'kpi-green' },
      { key: 'apiCount', icon: 'fa-code', color: 'kpi-cyan' },
      { key: 'sdkCount', icon: 'fa-box', color: 'kpi-purple' },
      { key: 'totalCalls', icon: 'fa-chart-line', color: 'kpi-orange' },
      { key: 'appCount', icon: 'fa-building', color: 'kpi-indigo' }
    ];

    const grid = document.getElementById('gatewayKpiGrid');
    if (!grid) return;

    grid.innerHTML = kpiItems.map(item => {
      const kpi = kpis[item.key];
      const trendClass = kpi.trend === 'up' ? 'up' : kpi.trend === 'down' ? 'down' : 'neutral';
      const trendIcon = kpi.trend === 'up' ? 'fa-arrow-up' : kpi.trend === 'down' ? 'fa-arrow-down' : 'fa-minus';
      const trendSign = kpi.trend === 'up' ? '+' : '';
      const displayValue = formatNumber(kpi.value);

      return `
        <div class="gateway-kpi-card ${item.color}">
          <div class="gateway-kpi-icon">
            <i class="fa-solid ${item.icon}"></i>
          </div>
          <div class="gateway-kpi-info">
            <div class="gateway-kpi-label">${kpi.label}</div>
            <div class="gateway-kpi-value">${displayValue}</div>
            <div class="gateway-kpi-trend ${trendClass}">
              <i class="fa-solid ${trendIcon}"></i>
              ${trendSign}${kpi.change}%
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // ---- Render: Open Flow ----
  function renderOpenFlow() {
    const flow = data.flow?.steps;
    const container = document.getElementById('openFlowContainer');
    if (!container || !flow) return;

    container.innerHTML = `
      <div class="open-flow">
        ${flow.map((step, i) => `
          <div class="flow-node ${i === 2 ? 'active' : ''}">
            <div class="flow-node-icon">
              <i class="fa-solid ${step.icon}"></i>
            </div>
            <div class="flow-node-stage">${step.stage}</div>
            <div class="flow-node-label">${step.label}</div>
            <div class="flow-node-desc">${step.desc}</div>
          </div>
          ${i < flow.length - 1 ? '<div class="flow-arrow"><i class="fa-solid fa-chevron-right"></i></div>' : ''}
        `).join('')}
      </div>
    `;
  }

  // ---- Render: MCP Tab ----
  function renderMCPTab() {
    const servers = data.mcp?.servers || [];
    const container = document.getElementById('mcpTableBody');
    if (!container) return;

    container.innerHTML = servers.length === 0 ? `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-state-icon"><i class="fa-solid fa-server"></i></div>
            <div class="empty-state-title">暂无 MCP 服务</div>
            <div class="empty-state-desc">请在 MCP 管理中配置并发布服务</div>
          </div>
        </td>
      </tr>
    ` : servers.map(server => `
      <tr>
        <td>
          <div class="mcp-server-name">${server.name}</div>
          <div class="mcp-server-desc">${server.description}</div>
        </td>
        <td>
          <div class="mcp-stats">
            <div class="mcp-stat">
              <div class="mcp-stat-value">${server.tools}</div>
              <div class="mcp-stat-label">Tools</div>
            </div>
            <div class="mcp-stat">
              <div class="mcp-stat-value">${server.resources}</div>
              <div class="mcp-stat-label">Resources</div>
            </div>
            <div class="mcp-stat">
              <div class="mcp-stat-value">${server.prompts}</div>
              <div class="mcp-stat-label">Prompts</div>
            </div>
          </div>
        </td>
        <td><div class="mcp-endpoint">${server.endpoint}</div></td>
        <td>
          <span class="health-indicator ${server.status}">
            <span class="health-dot"></span>
            ${server.status === 'healthy' ? '健康' : server.status === 'degraded' ? '降级' : '离线'}
          </span>
        </td>
        <td>${formatNumber(server.calls)}</td>
        <td>${server.healthScore}%</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-sm btn-ghost" onclick="showMCPDetail('${server.id}')" title="查看详情">
              <i class="fa-solid fa-eye"></i>
            </button>
            <button class="btn btn-sm btn-ghost" onclick="openPlayground('mcp', '${server.id}')" title="在线调试">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // ---- Render: API Tab ----
  function renderAPITab() {
    const apis = data.api?.apis || [];
    const container = document.getElementById('apiTableBody');
    if (!container) return;

    container.innerHTML = apis.length === 0 ? `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-state-icon"><i class="fa-solid fa-code"></i></div>
            <div class="empty-state-title">暂无 API</div>
            <div class="empty-state-desc">请先发布 AI 能力以生成 API</div>
          </div>
        </td>
      </tr>
    ` : apis.map(api => `
      <tr>
        <td>
          <div class="api-name">${api.name}</div>
          <div style="font-size: var(--font-size-xs); color: var(--color-text-muted); margin-top: 2px;">${api.description}</div>
        </td>
        <td><div class="api-url">${api.url}</div></td>
        <td><span class="method-tag ${api.method.toLowerCase()}">${api.method}</span></td>
        <td><span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">${api.auth}</span></td>
        <td><span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">${api.version}</span></td>
        <td><span class="status-tag ${api.status}">${statusLabel(api.status)}</span></td>
        <td>
          <div class="table-actions">
            <button class="btn btn-sm btn-ghost" onclick="copyAPIUrl('${api.id}')" title="复制URL">
              <i class="fa-solid fa-copy"></i>
            </button>
            <button class="btn btn-sm btn-ghost" onclick="showAPIDoc('${api.id}')" title="查看文档">
              <i class="fa-solid fa-book"></i>
            </button>
            <button class="btn btn-sm btn-ghost" onclick="openPlayground('api', '${api.id}')" title="在线调试">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // ---- Render: SDK Tab ----
  function renderSDKTab() {
    const sdks = data.sdk?.sdks || [];
    const container = document.getElementById('sdkGrid');
    if (!container) return;

    const langIcons = {
      'Java': 'fa-java',
      'Python': 'fa-python',
      'Go': 'fa-golang',
      'Node.js': 'fa-node-js',
      'C#': 'fa-csharp'
    };

    const langClasses = {
      'Java': 'java',
      'Python': 'python',
      'Go': 'go',
      'Node.js': 'nodejs',
      'C#': 'csharp'
    };

    container.innerHTML = sdks.length === 0 ? `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="empty-state-icon"><i class="fa-solid fa-box"></i></div>
        <div class="empty-state-title">暂无 SDK</div>
        <div class="empty-state-desc">SDK 正在开发中</div>
      </div>
    ` : sdks.map(sdk => `
      <div class="sdk-card">
        <div class="sdk-card-header">
          <div class="sdk-lang-icon ${langClasses[sdk.language] || 'python'}">
            <i class="fa-brands ${langIcons[sdk.language] || 'fa-code'}"></i>
          </div>
          <div>
            <div class="sdk-lang-name">${sdk.language}</div>
            <div class="sdk-lang-version">${sdk.version}</div>
          </div>
        </div>
        <div class="sdk-meta">
          <div class="sdk-meta-item">
            <i class="fa-solid fa-download"></i>
            <span>${formatNumber(sdk.downloads)} 下载</span>
          </div>
          <div class="sdk-meta-item">
            <i class="fa-solid fa-clock"></i>
            <span>更新于 ${sdk.updatedAt}</span>
          </div>
          <div class="sdk-meta-item">
            <i class="fa-solid fa-box"></i>
            <span style="font-family: var(--font-family-mono); font-size: 10px;">${sdk.package}</span>
          </div>
        </div>
        <div class="sdk-code">${sdk.exampleCode}</div>
        <div class="sdk-actions">
          <button class="btn btn-primary btn-sm" onclick="downloadSDK('${sdk.language}')">
            <i class="fa-solid fa-download"></i> 下载
          </button>
          <button class="btn btn-secondary btn-sm" onclick="showSDKDoc('${sdk.language}')">
            <i class="fa-solid fa-book"></i> 文档
          </button>
        </div>
      </div>
    `).join('');
  }

  // ---- Render: Playground ----
  function renderPlayground() {
    const servers = data.playground?.mcpServers || [];
    const serverSelect = document.getElementById('playgroundServer');
    if (serverSelect) {
      serverSelect.innerHTML = servers.map(s => `
        <option value="${s.id}">${s.name}</option>
      `).join('');
    }
    updatePlaygroundOutput();
  }

  function setupPlayground() {
    const runBtn = document.getElementById('playgroundRun');
    if (runBtn) {
      runBtn.addEventListener('click', runPlayground);
    }
  }

  function runPlayground() {
    const output = document.getElementById('playgroundOutput');
    if (!output) return;

    // Show loading state
    output.innerHTML = '<span style="color: var(--color-text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> 执行中...</span>';

    // Simulate execution
    setTimeout(() => {
      const sample = data.playground?.sampleResponse;
      if (sample) {
        output.innerHTML = JSON.stringify(sample.data, null, 2);

        // Update metrics
        const latencyEl = document.getElementById('playgroundLatency');
        const tokensEl = document.getElementById('playgroundTokens');
        if (latencyEl) latencyEl.textContent = sample.latency + 'ms';
        if (tokensEl) tokensEl.textContent = (sample.tokens?.inputTokens || 0) + (sample.tokens?.outputTokens || 0);

        showToast('请求成功', 'success');
      } else {
        output.innerHTML = '{ "error": "No data" }';
        showToast('执行失败', 'error');
      }
    }, 800);
  }

  function updatePlaygroundOutput() {
    const output = document.getElementById('playgroundOutput');
    if (!output) return;

    const sample = data.playground?.sampleResponse;
    if (sample) {
      output.innerHTML = JSON.stringify(sample.data, null, 2);
      const latencyEl = document.getElementById('playgroundLatency');
      const tokensEl = document.getElementById('playgroundTokens');
      if (latencyEl) latencyEl.textContent = sample.latency + 'ms';
      if (tokensEl) tokensEl.textContent = (sample.tokens?.inputTokens || 0) + (sample.tokens?.outputTokens || 0);
    }
  }

  // ---- Tab Navigation ----
  function setupTabNavigation() {
    document.querySelectorAll('.gateway-tab[data-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        if (tabName === 'a2a') return; // Reserved
        switchTab(tabName);
      });
    });
  }

  function switchTab(tabName) {
    currentTab = tabName;

    // Update tab buttons
    document.querySelectorAll('.gateway-tab[data-tab]').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    // Update panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `panel-${tabName}`);
    });

    // Update URL without reload
    const url = new URL(window.location);
    url.searchParams.set('tab', tabName);
    window.history.replaceState({}, '', url);
  }

  // ---- Actions ----
  window.showMCPDetail = function(id) {
    const server = data.mcp?.servers?.find(s => s.id === id);
    if (!server) return;

    showToast(`查看 MCP 服务详情：${server.name}`, 'info');
    // In a real app, this would open a detail drawer
  };

  window.copyAPIUrl = function(id) {
    const api = data.api?.apis?.find(a => a.id === id);
    if (!api) return;
    navigator.clipboard?.writeText(api.url).then(() => {
      showToast('API URL 已复制到剪贴板', 'success');
    }).catch(() => {
      showToast('复制失败', 'error');
    });
  };

  window.showAPIDoc = function(id) {
    const api = data.api?.apis?.find(a => a.id === id);
    if (!api) return;
    showToast(`查看 ${api.name} API 文档`, 'info');
  };

  window.openPlayground = function(type, id) {
    // Switch to API tab and open playground
    switchTab('api');
    const playgroundSection = document.getElementById('playgroundSection');
    if (playgroundSection) {
      playgroundSection.scrollIntoView({ behavior: 'smooth' });
    }
    showToast('API Playground 已准备就绪', 'info');
  };

  window.downloadSDK = function(language) {
    showToast(`${language} SDK 下载已开始`, 'success');
  };

  window.showSDKDoc = function(language) {
    showToast(`查看 ${language} SDK 文档`, 'info');
  };

  // ---- Utilities ----
  function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return String(num);
  }

  function statusLabel(status) {
    const labels = {
      published: '已发布',
      testing: '测试中',
      draft: '草稿',
      deprecated: '已废弃'
    };
    return labels[status] || status;
  }

  function showToast(message, type = 'info') {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="fa-solid fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'x-circle' : 'info-circle'}"></i>${message}`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  // ---- Start ----
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

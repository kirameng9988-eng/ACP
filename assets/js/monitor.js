/* =====================================================
   Monitor Center Page Script
   AI Capability Open Platform
   ===================================================== */

let trendChart = null;
let topologyChart = null;
let trendDataGlobal = null;
let currentTrendRange = '7d';
let currentTrendMetric = 'calls';

// 告警中心子页签与分页状态
let alarmSubtab = 'incidents';
let alarmIncidentPage = 1;
let alarmRulePage = 1;
const ALARM_PAGE_SIZE = 5;

// 运行监控 / 异常事件 / 运行日志 分页状态
let runningPage = 1;
let eventsPage = 1;
let logsPage = 1;
const MONITOR_PAGE_SIZE = 5;

/**
 * Initialize the monitor page
 */
document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  initModal();
  await renderMonitor();
});

/**
 * Highlight active menu item
 */
function highlightActiveMenu() {
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.sidebar-item').forEach(item => {
    if (item.getAttribute('href') === currentPage ||
        item.getAttribute('href') === `../pages/ai-operate/${currentPage}`) {
      item.classList.add('active');
    }
  });
}

/**
 * Initialize header dropdown
 */
function initHeaderDropdown() {
  const userEl = document.querySelector('.header-user');
  if (!userEl) return;
  userEl.addEventListener('click', () => {
    userEl.classList.toggle('show');
  });
  document.addEventListener('click', (e) => {
    if (!userEl.contains(e.target)) {
      userEl.classList.remove('show');
    }
  });
}

/**
 * Initialize time range selector (trend-card segmented control)
 */
function initTimeSelector() {
  document.querySelectorAll('.trend-time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.trend-time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTrendRange = btn.dataset.range;
      updateTrendChart(getTrendSeries(currentTrendRange), currentTrendMetric);
      showToast(`已切换至${btn.textContent}数据`, 'info');
    });
  });
}

/**
 * Build a trend series for the given range.
 * 7d uses the real mock data; 30d / 3m are derived series for demo.
 */
function getTrendSeries(range) {
  const base = trendDataGlobal;
  if (range === '7d' || !base) return base;

  if (range === '30d') {
    const timePoints = [];
    const calls = [];
    const responseTime = [];
    const successRate = [];
    const startCalls = 3000;
    for (let i = 29; i >= 0; i--) {
      const day = 30 - i;
      timePoints.push(`${String(day).padStart(2, '0')}日`);
      const wave = Math.sin(i / 2) * 280 + Math.cos(i / 3) * 160;
      calls.push(Math.round(startCalls + (i * 12) + wave + 400));
      responseTime.push(Math.round(225 + Math.sin(i / 1.7) * 22 + (i % 5) * 3));
      successRate.push(+(99.7 + Math.sin(i / 2.1) * 0.18).toFixed(2));
    }
    return { timePoints, calls, responseTime, successRate };
  }

  // 3m — weekly aggregation (12 points)
  const timePoints = [];
  const calls = [];
  const responseTime = [];
  const successRate = [];
  const months = ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周', '第9周', '第10周', '第11周', '第12周'];
  months.forEach((m, i) => {
    timePoints.push(m);
    calls.push(Math.round(22000 + Math.sin(i / 1.5) * 2600 + i * 380));
    responseTime.push(Math.round(232 + Math.sin(i / 1.3) * 26 + (i % 4) * 4));
    successRate.push(+(99.65 + Math.cos(i / 1.6) * 0.2).toFixed(2));
  });
  return { timePoints, calls, responseTime, successRate };
}

/**
 * Initialize modal functionality
 */
function initModal() {
  const modalOverlay = document.getElementById('modal-overlay');
  const modalClose = document.getElementById('modal-close');
  const modalCancel = document.getElementById('modal-cancel');

  if (modalClose) {
    modalClose.addEventListener('click', hideModal);
  }
  if (modalCancel) {
    modalCancel.addEventListener('click', hideModal);
  }
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) hideModal();
    });
  }
}

/**
 * Render the entire monitor dashboard
 */
async function renderMonitor() {
  const data = await loadMockData('monitor');
  if (!data) {
    document.getElementById('app-content').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div class="empty-state-title">数据加载失败</div>
        <div class="empty-state-desc">请检查网络连接后重试</div>
      </div>
    `;
    return;
  }

  const lastUpdate = (data.events[0] && data.events[0].time) || '2026-07-25 10:25';

  const html = `
    <!-- 状态条（更新时间 + 调用链路入口） -->
    <div class="monitor-status-bar" style="margin-bottom: var(--space-5);">
      <div class="monitor-status-time"><span class="live-dot"></span> 更新时间：${lastUpdate}</div>
      <button class="btn btn-secondary btn-sm" onclick="showTopologyGraph()"><i class="fa-solid fa-diagram-project"></i> 查看完整调用链路</button>
    </div>

    <!-- ① 概览指标（3 业务指标 + 4 健康状态，一排自适应） -->
    <section class="section-gap">
      <div class="overview-grid">
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-orange"><i class="fa-solid fa-phone-volume"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">今日调用次数</div>
            <div class="kpi-value">${formatNumber(data.overview.todayCalls)}</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-purple"><i class="fa-solid fa-bolt"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">调用成功率</div>
            <div class="kpi-value">${data.overview.successRate}<span class="kpi-unit">%</span></div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-cyan"><i class="fa-solid fa-clock"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">平均响应时间</div>
            <div class="kpi-value">${data.overview.avgResponseTime}<span class="kpi-unit">ms</span></div>
          </div>
        </div>
        ${renderHealthCard('healthy', '健康', 'fa-circle-check', data.health.healthy)}
        ${renderHealthCard('warning', '告警', 'fa-triangle-exclamation', data.health.warning)}
        ${renderHealthCard('abnormal', '异常', 'fa-circle-xmark', data.health.abnormal)}
        ${renderHealthCard('stopped', '停用', 'fa-stop', data.health.stopped)}
      </div>
    </section>

    <!-- ③ 实时调用趋势（全宽） -->
    <section class="section-gap">
      <div class="trend-card">
        <div class="trend-header">
          <div class="trend-header-left">
            <h3 class="section-title" style="margin:0"><i class="fa-solid fa-chart-line"></i> 调用趋势</h3>
            <div class="trend-tabs">
              <button class="trend-tab active" data-metric="calls">调用次数</button>
              <button class="trend-tab" data-metric="responseTime">响应时间</button>
              <button class="trend-tab" data-metric="successRate">成功率</button>
            </div>
          </div>
          <div class="trend-time-seg">
            <button class="trend-time-btn active" data-range="7d">最近7天</button>
            <button class="trend-time-btn" data-range="30d">最近30天</button>
            <button class="trend-time-btn" data-range="3m">近3个月</button>
          </div>
        </div>
        <div class="trend-chart-container" id="trend-chart"></div>
      </div>
    </section>

    <!-- ④ 运营详情：能力运行监控 / 异常事件 / 告警中心 / 运行日志（页签切换） -->
    <section class="section-gap">
      <div class="monitor-tabs-card">
        <div class="monitor-tabs">
          <button class="monitor-tab active" data-tab="running"><i class="fa-solid fa-desktop"></i> 能力运行监控</button>
          <button class="monitor-tab" data-tab="events"><i class="fa-solid fa-triangle-exclamation"></i> 异常事件</button>
          <button class="monitor-tab" data-tab="alarm"><i class="fa-solid fa-bell"></i> 告警中心</button>
          <button class="monitor-tab" data-tab="logs"><i class="fa-solid fa-file-lines"></i> 运行日志</button>
        </div>

        <!-- 能力运行监控 -->
        <div class="monitor-tab-pane active" data-pane="running">
          <div class="monitor-pane-header">
            <span class="monitor-pane-hint">实时监控所有 AI 能力的运行状态（QPS、平均耗时、错误率）</span>
          </div>
          <div id="running-box"></div>
        </div>

        <!-- 异常事件 -->
        <div class="monitor-tab-pane" data-pane="events">
          <div class="monitor-pane-header">
            <span class="monitor-pane-hint">平台实时捕获的异常事件记录</span>
            <button class="btn btn-secondary btn-sm" onclick="showAllEvents()"><i class="fa-solid fa-list"></i> 查看全部</button>
          </div>
          <div id="events-box"></div>
        </div>

        <!-- 告警中心 -->
        <div class="monitor-tab-pane" data-pane="alarm">
          <div class="monitor-pane-header">
            <span class="monitor-pane-hint">告警事件与告警规则管理</span>
            <div style="display:flex; gap: var(--space-2);">
              <button class="btn btn-secondary btn-sm" onclick="showChannelsModal()"><i class="fa-solid fa-paper-plane"></i> 通知渠道</button>
              <button class="btn btn-primary btn-sm" onclick="openRuleForm()"><i class="fa-solid fa-plus"></i> 新建规则</button>
            </div>
          </div>

          <!-- 告警子页签：事件 / 规则 -->
          <div class="alarm-subtabs">
            <button class="alarm-subtab active" data-atab="incidents" onclick="setAlarmSubtab('incidents')">
              <i class="fa-solid fa-fire"></i> 告警事件
            </button>
            <button class="alarm-subtab" data-atab="rules" onclick="setAlarmSubtab('rules')">
              <i class="fa-solid fa-sliders"></i> 告警规则
            </button>
          </div>

          <div class="alarm-subpane active" data-asub="incidents">
            <div id="alarm-incidents-box"></div>
          </div>

          <div class="alarm-subpane" data-asub="rules">
            <div id="alarm-rules-box"></div>
          </div>
        </div>

        <!-- 运行日志 -->
        <div class="monitor-tab-pane" data-pane="logs">
          <div class="monitor-pane-header">
            <span class="monitor-pane-hint">能力调用日志记录</span>
            <button class="btn btn-secondary btn-sm" onclick="showAllLogs()"><i class="fa-solid fa-list"></i> 查看全部日志</button>
          </div>
          <div id="logs-box"></div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('app-content').innerHTML = html;

  trendDataGlobal = data.trend;

  // Initialize charts after DOM is rendered
  setTimeout(() => {
    initTrendChart(getTrendSeries(currentTrendRange));
    initTrendTabs();
    initTimeSelector();
    initMonitorTabs();
    setAlarmSubtab(alarmSubtab);
    renderRunningTable();
    renderEventsList();
    renderLogsList();
    renderAlarmIncidents();
    renderAlarmRules();
  }, 100);

  const loadingEl = document.getElementById('dashboard-loading') || document.getElementById('monitor-loading') || document.getElementById('analytics-loading');
  if (loadingEl) loadingEl.style.display = 'none';
}

/**
 * Initialize the trend chart with ECharts
 */
function initTrendChart(trendData) {
  const chartDom = document.getElementById('trend-chart');
  if (!chartDom) return;

  if (trendChart) {
    trendChart.dispose();
  }

  trendChart = echarts.init(chartDom);
  updateTrendChart(trendData);
}

/**
 * Update trend chart with data
 */
function updateTrendChart(trendData, metric = currentTrendMetric) {
  if (!trendChart) return;
  currentTrendMetric = metric;

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      textStyle: { color: '#E2E8F0' },
      axisPointer: { type: 'cross' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10px',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trendData.timePoints,
      axisLine: { lineStyle: { color: '#E2E8F0' } },
      axisLabel: { color: '#64748B', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: 'rgba(226, 232, 240, 0.1)' } },
      axisLabel: { color: '#64748B', fontSize: 11 }
    },
    series: [{
      name: metric === 'calls' ? '调用次数' : metric === 'responseTime' ? '响应时间(ms)' : '成功率(%)',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: trendData[metric],
      lineStyle: { width: 2, color: metric === 'calls' ? '#4F46E5' : metric === 'responseTime' ? '#F59E0B' : '#10B981' },
      itemStyle: { color: metric === 'calls' ? '#4F46E5' : metric === 'responseTime' ? '#F59E0B' : '#10B981' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: metric === 'calls' ? 'rgba(79, 70, 229, 0.3)' : metric === 'responseTime' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)' },
            { offset: 1, color: 'rgba(0, 0, 0, 0)' }
          ]
        }
      }
    }]
  };

  trendChart.setOption(option, true);
}

/**
 * Initialize trend tab switching
 */
function initTrendTabs() {
  document.querySelectorAll('.trend-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.trend-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const metric = tab.dataset.metric;
      updateTrendChart(getTrendSeries(currentTrendRange), metric);
    });
  });
}

/**
 * Show the call-chain topology as an HTML flow of circular icons inside a modal.
 */
function showTopologyGraph() {
  const data = getMockDataSync('monitor');
  if (!data || !data.topology) return;

  showModal('调用链路', `
    <p style="color: var(--color-text-muted); font-size: 13px; margin: 0 0 12px;">
      <i class="fa-solid fa-circle-info"></i> 完整的 AI 能力调用链路：业务系统 → AI能力 → 工作流 → Prompt/知识库 → 模型 → MCP。点击节点查看上下游关系。
    </p>
    <div class="topology-flow">${renderTopologyFlow(data.topology)}</div>
  `, false);

  const modalEl = document.querySelector('.modal');
  if (modalEl) modalEl.classList.add('modal-lg');
}

/**
 * Render the topology as a left-to-right flow of circular icon nodes,
 * grouping nodes by level (branches like Prompt/知识库 stack vertically).
 */
function renderTopologyFlow(topologyData) {
  const typeMeta = {
    'app':        { color: '#4F46E5', label: '业务系统' },
    'capability': { color: '#8B5CF6', label: 'AI能力' },
    'workflow':   { color: '#06B6D4', label: '工作流编排' },
    'prompt':     { color: '#F97316', label: 'Prompt' },
    'knowledge':  { color: '#10B981', label: '知识库' },
    'model':      { color: '#D946EF', label: '模型' },
    'mcp':        { color: '#64748B', label: 'MCP服务' }
  };
  const levels = { 'app': 0, 'capability': 1, 'workflow': 2, 'prompt': 3, 'knowledge': 3, 'model': 4, 'mcp': 5 };

  const byLevel = {};
  topologyData.nodes.forEach(n => {
    const lv = levels[n.type] ?? 0;
    (byLevel[lv] = byLevel[lv] || []).push(n);
  });
  const sortedLevels = Object.keys(byLevel).map(Number).sort((a, b) => a - b);

  let html = '';
  sortedLevels.forEach((lv, idx) => {
    if (idx > 0) {
      html += `<div class="topology-arrow"><i class="fa-solid fa-arrow-right-long"></i></div>`;
    }
    const nodes = byLevel[lv];
    const stacked = nodes.length > 1;
    html += `<div class="topology-col${stacked ? ' topology-col-stack' : ''}">`;
    nodes.forEach(n => {
      html += `
        <div class="topology-strip-node ${n.type}" onclick="showTopologyNodeDetail('${n.id}')" title="点击查看上下游">
          <div class="topology-strip-icon"><i class="fa-solid ${n.icon}"></i></div>
          <div class="topology-strip-label">${n.name}</div>
        </div>
      `;
    });
    html += `</div>`;
  });
  return html;
}

/**
 * Show upstream/downstream detail for a topology node.
 */
function showTopologyNodeDetail(id) {
  const data = getMockDataSync('monitor');
  if (!data || !data.topology) return;
  const node = data.topology.nodes.find(n => n.id === id);
  if (!node) return;

  const typeMeta = {
    'app': '业务系统', 'capability': 'AI能力', 'workflow': '工作流编排',
    'prompt': 'Prompt', 'knowledge': '知识库', 'model': '模型', 'mcp': 'MCP服务'
  };
  const meta = typeMeta[node.type] || node.type;
  const downstream = data.topology.links
    .filter(l => l.source === id)
    .map(l => data.topology.nodes.find(n => n.id === l.target))
    .filter(Boolean);
  const upstream = data.topology.links
    .filter(l => l.target === id)
    .map(l => data.topology.nodes.find(n => n.id === l.source))
    .filter(Boolean);

  showModal('链路节点详情', `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">节点名称</span>
        <span class="detail-value">${node.name}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">节点类型</span>
        <span class="detail-value">${meta}</span>
      </div>
      <div class="detail-item" style="grid-column: 1 / -1;">
        <span class="detail-label">上游节点</span>
        <span class="detail-value">${upstream.length ? upstream.map(n => n.name).join('、') : '无（链路起点）'}</span>
      </div>
      <div class="detail-item" style="grid-column: 1 / -1;">
        <span class="detail-label">下游节点</span>
        <span class="detail-value">${downstream.length ? downstream.map(n => n.name).join(' → ') : '无（链路末端）'}</span>
      </div>
    </div>
    <div style="margin-top: 16px; text-align: right;">
      <button class="btn btn-secondary btn-sm" onclick="showTopologyGraph()"><i class="fa-solid fa-arrow-left"></i> 返回链路图</button>
    </div>
  `, false);
}

/**
 * Initialize monitor tab switching
 */
function initMonitorTabs() {
  const tabs = document.querySelectorAll('.monitor-tab');
  const panes = document.querySelectorAll('.monitor-tab-pane');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const pane = document.querySelector(`.monitor-tab-pane[data-pane="${target}"]`);
      if (pane) pane.classList.add('active');
    });
  });
}

/**
 * Get status label
 */
function getStatusLabel(status) {
  const labels = {
    'healthy': '健康',
    'warning': '告警',
    'abnormal': '异常',
    'stopped': '停用'
  };
  return labels[status] || status;
}

/**
 * Get error rate class
 */
function getErrorRateClass(rate) {
  if (rate >= 1) return 'high';
  if (rate >= 0.2) return 'medium';
  return 'low';
}

/**
 * Get event icon
 */
function getEventIcon(level) {
  const icons = {
    'critical': 'fa-circle-exclamation',
    'warning': 'fa-triangle-exclamation',
    'info': 'fa-circle-info'
  };
  return icons[level] || 'fa-circle-info';
}

/**
 * Get log status label
 */
function getLogStatusLabel(status) {
  const labels = {
    'success': '成功',
    'warning': '缓慢',
    'error': '失败',
    'stopped': '停用'
  };
  return labels[status] || status;
}

/**
 * Format number with commas
 */
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Render a health card with count + label
 */
function renderHealthCard(status, label, icon, d) {
  return `
    <div class="health-card ${status}">
      <div class="health-icon"><i class="fa-solid ${icon}"></i></div>
      <div class="health-info">
        <div class="health-count">${d.count}</div>
        <div class="health-label">${label}</div>
      </div>
    </div>
  `;
}

/* ---- Modal Functions ---- */

function showModal(title, bodyHtml, showFooter = true) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-footer').style.display = showFooter ? 'flex' : 'none';
  document.getElementById('modal-overlay').classList.add('show');
}

function hideModal() {
  document.getElementById('modal-overlay').classList.remove('show');
  const modalEl = document.querySelector('.modal');
  if (modalEl) modalEl.classList.remove('modal-lg');
  if (topologyChart) {
    topologyChart.dispose();
    topologyChart = null;
  }
}

function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-times-circle' : 'fa-info-circle'}"></i><span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

/* ---- Detail Functions ---- */

function showCapabilityDetail(id) {
  const data = getMockDataSync('monitor');
  const cap = data.running.find(c => c.id === id);
  if (!cap) return;

  showModal('能力详情', `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">能力名称</span>
        <span class="detail-value">${cap.name}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">当前状态</span>
        <span class="detail-value">
          <span class="status-badge ${cap.status}">
            <span class="status-dot ${cap.status}"></span>
            ${getStatusLabel(cap.status)}
          </span>
        </span>
      </div>
      <div class="detail-item">
        <span class="detail-label">QPS</span>
        <span class="detail-value">${cap.qps}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">平均耗时</span>
        <span class="detail-value">${cap.avgTime > 0 ? cap.avgTime + 'ms' : '-'}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">错误率</span>
        <span class="detail-value">${cap.errorRate.toFixed(2)}%</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">负责人</span>
        <span class="detail-value">${cap.owner}</span>
      </div>
    </div>
  `, false);
}

function showEventDetail(id) {
  const data = getMockDataSync('monitor');
  const event = data.events.find(e => e.id === id);
  if (!event) return;

  showModal('异常事件详情', `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">事件标题</span>
        <span class="detail-value">${event.title}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">事件级别</span>
        <span class="detail-value">
          <span class="event-level ${event.level}" style="display: inline-flex; width: 24px; height: 24px; font-size: 12px; align-items: center; justify-content: center; border-radius: 6px;">
            <i class="fa-solid ${getEventIcon(event.level)}"></i>
          </span>
          ${event.level === 'critical' ? '严重' : event.level === 'warning' ? '警告' : '通知'}
        </span>
      </div>
      <div class="detail-item">
        <span class="detail-label">发生时间</span>
        <span class="detail-value">${event.time}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">处理状态</span>
        <span class="detail-value">
          <span class="event-status ${event.status === '处理中' ? 'pending' : 'resolved'}">${event.status}</span>
        </span>
      </div>
      <div class="detail-item" style="grid-column: 1 / -1;">
        <span class="detail-label">事件描述</span>
        <span class="detail-value">${event.desc}</span>
      </div>
    </div>
  `, false);
}

function showAlarmDetail(id) {
  const data = getMockDataSync('monitor');
  const rule = data.alarm.rules.find(r => r.id === id);
  if (!rule) return;

  showModal('告警规则详情', `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">规则名称</span>
        <span class="detail-value">${rule.name}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">告警级别</span>
        <span class="detail-value">
          <span class="alarm-level ${rule.level}" style="display: inline-block; width: 10px; height: 10px; border-radius: 50%;"></span>
          ${rule.level === 'critical' ? '严重' : rule.level === 'warning' ? '警告' : '通知'}
        </span>
      </div>
      <div class="detail-item">
        <span class="detail-label">指标类型</span>
        <span class="detail-value">${rule.type}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">告警阈值</span>
        <span class="detail-value">${rule.threshold}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">当前值</span>
        <span class="detail-value">${rule.current}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">规则状态</span>
        <span class="detail-value">${rule.status === 'active' ? '启用' : '停用'}</span>
      </div>
    </div>
  `, false);
}

function showLogDetail(time) {
  const data = getMockDataSync('monitor');
  const log = data.logs.find(l => l.time === time);
  if (!log) return;

  showModal('日志详情', `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">日志时间</span>
        <span class="detail-value">${log.time}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">能力名称</span>
        <span class="detail-value">${log.capability}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">执行状态</span>
        <span class="detail-value">
          <span class="log-status ${log.status}">${getLogStatusLabel(log.status)}</span>
        </span>
      </div>
      <div class="detail-item">
        <span class="detail-label">耗时</span>
        <span class="detail-value">${log.duration > 0 ? log.duration + 'ms' : '-'}</span>
      </div>
      <div class="detail-item" style="grid-column: 1 / -1;">
        <span class="detail-label">日志摘要</span>
        <span class="detail-value" style="font-family: monospace; font-size: 12px;">${log.summary}</span>
      </div>
    </div>
  `, false);
}

function showRunningDetail() {
  const data = getMockDataSync('monitor');
  showModal('能力运行监控详情', `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">监控能力数</span>
        <span class="detail-value">${data.running.length} 个</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">健康能力</span>
        <span class="detail-value">${data.running.filter(c => c.status === 'healthy').length} 个</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">告警能力</span>
        <span class="detail-value">${data.running.filter(c => c.status === 'warning').length} 个</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">异常能力</span>
        <span class="detail-value">${data.running.filter(c => c.status === 'abnormal').length} 个</span>
      </div>
    </div>
    <p style="margin-top: 16px; color: var(--color-text-muted); font-size: 14px;">
      <i class="fa-solid fa-info-circle"></i> 实时监控所有 AI 能力的运行状态，包括 QPS、平均耗时、错误率等指标。
    </p>
  `, false);
}

function showAllEvents() {
  const data = getMockDataSync('monitor');
  showModal('全部异常事件', `
    <p style="color: var(--color-text-muted); font-size: 14px; margin-bottom: 16px;">
      共 ${data.events.length} 条异常事件记录
    </p>
    ${data.events.map(event => `
      <div style="padding: 12px 0; border-bottom: 1px solid var(--color-border-light);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
          <span class="event-level ${event.level}" style="display: inline-flex; width: 24px; height: 24px; font-size: 12px; align-items: center; justify-content: center; border-radius: 6px;">
            <i class="fa-solid ${getEventIcon(event.level)}"></i>
          </span>
          <strong>${event.title}</strong>
        </div>
        <div style="font-size: 12px; color: var(--color-text-muted);">${event.time} · ${event.status}</div>
      </div>
    `).join('')}
  `, false);
}

function getIncidentStatusLabel(status) {
  const labels = { 'active': '活跃', 'acknowledged': '已确认', 'resolved': '已解决' };
  return labels[status] || status;
}

function getAlarmCurrentClass(rule) {
  // crude heuristic: warning if current approaches/exceeds threshold
  const cur = parseFloat(String(rule.current).replace(/[^0-9.]/g, ''));
  const thr = parseFloat(String(rule.threshold).replace(/[^0-9.]/g, ''));
  if (isFinite(cur) && isFinite(thr) && thr > 0) {
    if (cur >= thr) return 'high';
    if (cur >= thr * 0.6) return 'medium';
  }
  return 'low';
}

function showIncidentDetail(id) {
  const data = getMockDataSync('monitor');
  const inc = data.alarm.incidents.find(i => i.id === id);
  if (!inc) return;
  const levelLabel = inc.level === 'critical' ? '严重' : inc.level === 'warning' ? '警告' : '通知';
  showModal('告警事件详情', `
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">触发规则</span>
        <span class="detail-value">${inc.ruleName}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">告警级别</span>
        <span class="detail-value"><span class="alarm-incident-level ${inc.level}">${levelLabel}</span></span>
      </div>
      <div class="detail-item">
        <span class="detail-label">关联能力</span>
        <span class="detail-value">${inc.capability}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">触发时间</span>
        <span class="detail-value">${inc.triggerTime}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">当前值 / 阈值</span>
        <span class="detail-value">${inc.value} / ${inc.threshold}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">处理状态</span>
        <span class="detail-value"><span class="alarm-incident-status ${inc.status}">${getIncidentStatusLabel(inc.status)}</span></span>
      </div>
      <div class="detail-item" style="grid-column: 1 / -1;">
        <span class="detail-label">事件描述</span>
        <span class="detail-value">${inc.desc}</span>
      </div>
    </div>
  `, false);
}

/* ---- 告警中心子页签 + 分页 ---- */

function setAlarmSubtab(key) {
  alarmSubtab = key;
  document.querySelectorAll('.alarm-subtab').forEach(t => {
    t.classList.toggle('active', t.dataset.atab === key);
  });
  document.querySelectorAll('.alarm-subpane').forEach(p => {
    p.classList.toggle('active', p.dataset.asub === key);
  });
}

function renderPagination(total, page, pageSize, onGoto) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (page > pages) page = pages;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  let buttons = '';
  buttons += `<button class="pager-btn" ${page <= 1 ? 'disabled' : ''} onclick="${onGoto}(${page - 1})"><i class="fa-solid fa-angle-left"></i></button>`;
  // page number window
  let start = Math.max(1, page - 2);
  let end = Math.min(pages, start + 4);
  start = Math.max(1, end - 4);
  if (start > 1) {
    buttons += `<button class="pager-btn" onclick="${onGoto}(1)">1</button>`;
    if (start > 2) buttons += `<span class="pager-ellipsis">…</span>`;
  }
  for (let i = start; i <= end; i++) {
    buttons += `<button class="pager-btn ${i === page ? 'active' : ''}" onclick="${onGoto}(${i})">${i}</button>`;
  }
  if (end < pages) {
    if (end < pages - 1) buttons += `<span class="pager-ellipsis">…</span>`;
    buttons += `<button class="pager-btn" onclick="${onGoto}(${pages})">${pages}</button>`;
  }
  buttons += `<button class="pager-btn" ${page >= pages ? 'disabled' : ''} onclick="${onGoto}(${page + 1})"><i class="fa-solid fa-angle-right"></i></button>`;

  return `
    <div class="pager">
      <span class="pager-info">共 ${total} 条，第 ${from}-${to} 条</span>
      <div class="pager-btns">${buttons}</div>
    </div>
  `;
}

function renderAlarmIncidents() {
  const data = getMockDataSync('monitor');
  const box = document.getElementById('alarm-incidents-box');
  if (!box) return;
  const all = data.alarm.incidents;
  const pages = Math.max(1, Math.ceil(all.length / ALARM_PAGE_SIZE));
  if (alarmIncidentPage > pages) alarmIncidentPage = pages;
  const slice = all.slice((alarmIncidentPage - 1) * ALARM_PAGE_SIZE, alarmIncidentPage * ALARM_PAGE_SIZE);

  const listHtml = slice.length ? slice.map(inc => `
    <div class="alarm-incident ${inc.level}" onclick="showIncidentDetail('${inc.id}')">
      <span class="alarm-incident-level ${inc.level}">${inc.level === 'critical' ? '严重' : inc.level === 'warning' ? '警告' : '通知'}</span>
      <div class="alarm-incident-main">
        <div class="alarm-incident-title">${inc.ruleName} · <span class="alarm-incident-cap">${inc.capability}</span></div>
        <div class="alarm-incident-desc">${inc.desc}</div>
      </div>
      <div class="alarm-incident-meta">
        <div class="alarm-incident-value">当前 ${inc.value} <span class="alarm-incident-thresh">/ 阈值 ${inc.threshold}</span></div>
        <div class="alarm-incident-time"><i class="fa-regular fa-clock"></i> ${inc.triggerTime}</div>
      </div>
      <span class="alarm-incident-status ${inc.status}">${getIncidentStatusLabel(inc.status)}</span>
    </div>
  `).join('') : `
    <div class="empty-state" style="padding: 32px;">
      <div class="empty-state-icon"><i class="fa-solid fa-check"></i></div>
      <div class="empty-state-title">暂无告警事件</div>
    </div>
  `;

  box.innerHTML = `
    <div class="alarm-subsection" style="padding-top: var(--space-4);">
      <div class="alarm-incident-list">${listHtml}</div>
    </div>
    ${renderPagination(all.length, alarmIncidentPage, ALARM_PAGE_SIZE, 'gotoIncidentPage')}
  `;
}

function renderAlarmRules() {
  const data = getMockDataSync('monitor');
  const box = document.getElementById('alarm-rules-box');
  if (!box) return;
  const all = data.alarm.rules;
  const pages = Math.max(1, Math.ceil(all.length / ALARM_PAGE_SIZE));
  if (alarmRulePage > pages) alarmRulePage = pages;
  const slice = all.slice((alarmRulePage - 1) * ALARM_PAGE_SIZE, alarmRulePage * ALARM_PAGE_SIZE);

  const rows = slice.map(rule => `
    <tr>
      <td>
        <span class="alarm-level ${rule.level}"></span>
        <span class="alarm-rule-name">${rule.name}</span>
      </td>
      <td>${rule.metric}</td>
      <td><span class="alarm-cond">${rule.operator} ${rule.threshold}</span></td>
      <td><span class="alarm-current ${getAlarmCurrentClass(rule)}">${rule.current}</span></td>
      <td>${rule.channels.map(ch => `<span class="alarm-channel-tag">${ch}</span>`).join('')}</td>
      <td>
        <label class="alarm-switch" title="${rule.enabled ? '点击停用' : '点击启用'}">
          <input type="checkbox" ${rule.enabled ? 'checked' : ''} onchange="toggleRule('${rule.id}')">
          <span class="alarm-switch-track"></span>
        </label>
      </td>
      <td>
        <div class="table-actions">
          <button class="btn btn-ghost btn-sm" onclick="openRuleForm('${rule.id}')" title="编辑"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-ghost btn-sm" onclick="deleteRule('${rule.id}')" title="删除"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  const tableHtml = `
    <div class="table-wrapper">
      <table class="monitor-table alarm-rule-table">
        <thead>
          <tr>
            <th>规则名称</th>
            <th>监控指标</th>
            <th>触发条件</th>
            <th>当前值</th>
            <th>通知渠道</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="7"><div class="empty-state" style="padding:24px;"><div class="empty-state-title">暂无告警规则</div></div></td></tr>`}
        </tbody>
      </table>
    </div>
  `;

  box.innerHTML = `
    <div class="alarm-subsection" style="padding-top: var(--space-4);">
      ${tableHtml}
    </div>
    ${renderPagination(all.length, alarmRulePage, ALARM_PAGE_SIZE, 'gotoRulePage')}
  `;
}

function gotoIncidentPage(n) {
  const data = getMockDataSync('monitor');
  const pages = Math.max(1, Math.ceil(data.alarm.incidents.length / ALARM_PAGE_SIZE));
  alarmIncidentPage = Math.min(Math.max(1, n), pages);
  renderAlarmIncidents();
}

function gotoRulePage(n) {
  const data = getMockDataSync('monitor');
  const pages = Math.max(1, Math.ceil(data.alarm.rules.length / ALARM_PAGE_SIZE));
  alarmRulePage = Math.min(Math.max(1, n), pages);
  renderAlarmRules();
}

/* ---- 能力运行监控 / 异常事件 / 运行日志 分页 ---- */

function renderRunningTable() {
  const data = getMockDataSync('monitor');
  const box = document.getElementById('running-box');
  if (!box) return;
  const all = data.running;
  const pages = Math.max(1, Math.ceil(all.length / MONITOR_PAGE_SIZE));
  if (runningPage > pages) runningPage = pages;
  const slice = all.slice((runningPage - 1) * MONITOR_PAGE_SIZE, runningPage * MONITOR_PAGE_SIZE);

  const rows = slice.map(item => `
    <tr>
      <td><span class="font-medium text-primary">${item.name}</span></td>
      <td>
        <span class="status-badge ${item.status}">
          <span class="status-dot ${item.status}"></span>
          ${getStatusLabel(item.status)}
        </span>
      </td>
      <td>${item.qps}</td>
      <td>${item.avgTime > 0 ? item.avgTime + 'ms' : '-'}</td>
      <td><span class="error-rate ${getErrorRateClass(item.errorRate)}">${item.errorRate.toFixed(2)}%</span></td>
      <td>${item.owner}</td>
      <td>
        <div class="table-actions">
          <button class="btn btn-ghost btn-sm" onclick="showCapabilityDetail('${item.id}')" title="查看详情"><i class="fa-solid fa-eye"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  box.innerHTML = `
    <div class="table-wrapper">
      <table class="monitor-table">
        <thead>
          <tr>
            <th>能力名称</th>
            <th>当前状态</th>
            <th>QPS</th>
            <th>平均耗时</th>
            <th>错误率</th>
            <th>负责人</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="7"><div class="empty-state" style="padding:24px;"><div class="empty-state-title">暂无运行中的能力</div></div></td></tr>`}
        </tbody>
      </table>
    </div>
    ${renderPagination(all.length, runningPage, MONITOR_PAGE_SIZE, 'gotoRunningPage')}
  `;
}

function gotoRunningPage(n) {
  const data = getMockDataSync('monitor');
  const pages = Math.max(1, Math.ceil(data.running.length / MONITOR_PAGE_SIZE));
  runningPage = Math.min(Math.max(1, n), pages);
  renderRunningTable();
}

function renderEventsList() {
  const data = getMockDataSync('monitor');
  const box = document.getElementById('events-box');
  if (!box) return;
  const all = data.events;
  const pages = Math.max(1, Math.ceil(all.length / MONITOR_PAGE_SIZE));
  if (eventsPage > pages) eventsPage = pages;
  const slice = all.slice((eventsPage - 1) * MONITOR_PAGE_SIZE, eventsPage * MONITOR_PAGE_SIZE);

  const listHtml = slice.length ? slice.map(event => `
    <div class="event-item" onclick="showEventDetail('${event.id}')">
      <div class="event-level ${event.level}">
        <i class="fa-solid ${getEventIcon(event.level)}"></i>
      </div>
      <div class="event-content">
        <div class="event-title">${event.title}</div>
        <div class="event-desc">${event.desc}</div>
        <div class="event-meta">
          <span class="event-time"><i class="fa-regular fa-clock"></i> ${event.time}</span>
          <span class="event-status ${event.status === '处理中' ? 'pending' : 'resolved'}">${event.status}</span>
        </div>
      </div>
    </div>
  `).join('') : `
    <div class="empty-state" style="padding: 32px;">
      <div class="empty-state-icon"><i class="fa-solid fa-check"></i></div>
      <div class="empty-state-title">暂无异常事件</div>
    </div>
  `;

  box.innerHTML = `
    <div class="events-list">${listHtml}</div>
    ${renderPagination(all.length, eventsPage, MONITOR_PAGE_SIZE, 'gotoEventsPage')}
  `;
}

function gotoEventsPage(n) {
  const data = getMockDataSync('monitor');
  const pages = Math.max(1, Math.ceil(data.events.length / MONITOR_PAGE_SIZE));
  eventsPage = Math.min(Math.max(1, n), pages);
  renderEventsList();
}

function renderLogsList() {
  const data = getMockDataSync('monitor');
  const box = document.getElementById('logs-box');
  if (!box) return;
  const all = data.logs;
  const pages = Math.max(1, Math.ceil(all.length / MONITOR_PAGE_SIZE));
  if (logsPage > pages) logsPage = pages;
  const slice = all.slice((logsPage - 1) * MONITOR_PAGE_SIZE, logsPage * MONITOR_PAGE_SIZE);

  const listHtml = slice.length ? slice.map(log => `
    <div class="log-item" onclick="showLogDetail('${log.time}')">
      <span class="log-time">${log.time}</span>
      <span class="log-capability">${log.capability}</span>
      <span class="log-status ${log.status}">${getLogStatusLabel(log.status)}</span>
      <span class="log-duration">${log.duration > 0 ? log.duration + 'ms' : '-'}</span>
      <span class="log-summary">${log.summary}</span>
    </div>
  `).join('') : `
    <div class="empty-state" style="padding: 32px;">
      <div class="empty-state-icon"><i class="fa-solid fa-file-lines"></i></div>
      <div class="empty-state-title">暂无运行日志</div>
    </div>
  `;

  box.innerHTML = `
    <div class="logs-list">${listHtml}</div>
    ${renderPagination(all.length, logsPage, MONITOR_PAGE_SIZE, 'gotoLogsPage')}
  `;
}

function gotoLogsPage(n) {
  const data = getMockDataSync('monitor');
  const pages = Math.max(1, Math.ceil(data.logs.length / MONITOR_PAGE_SIZE));
  logsPage = Math.min(Math.max(1, n), pages);
  renderLogsList();
}

/* ---- 告警规则 CRUD ---- */

function toggleRule(id) {
  const data = getMockDataSync('monitor');
  const rule = data.alarm.rules.find(r => r.id === id);
  if (!rule) return;
  rule.enabled = !rule.enabled;
  rule.status = rule.enabled ? 'active' : 'inactive';
  showToast(`规则「${rule.name}」已${rule.enabled ? '启用' : '停用'}`, 'success');
}

function deleteRule(id) {
  const data = getMockDataSync('monitor');
  const idx = data.alarm.rules.findIndex(r => r.id === id);
  if (idx < 0) return;
  const name = data.alarm.rules[idx].name;
  showConfirmModal(`确认删除规则「${name}」？`, () => {
    data.alarm.rules.splice(idx, 1);
    renderMonitor();
    showToast('规则已删除', 'success');
  });
}

const ALARM_RULE_FORM_DEFAULTS = {
  name: '', type: 'error-rate', metric: '错误率', operator: '>=',
  threshold: '', level: 'warning', enabled: true,
  channels: ['邮件'], notifyGroup: '平台运维组'
};

const ALARM_METRIC_OPTIONS = [
  { type: 'error-rate', metric: '错误率' },
  { type: 'latency', metric: 'P99响应时间' },
  { type: 'qps', metric: 'QPS' },
  { type: 'token', metric: 'Token消耗' },
  { type: 'mcp', metric: 'MCP失败次数' }
];

function openRuleForm(id) {
  const data = getMockDataSync('monitor');
  const editing = id ? data.alarm.rules.find(r => r.id === id) : null;
  const r = editing ? { ...editing } : { ...ALARM_RULE_FORM_DEFAULTS };
  const channelOpts = ['邮件', '短信', '钉钉', '企业微信'];

  const body = `
    <div class="form-group">
      <label class="form-label form-label-required">规则名称</label>
      <input class="form-input" id="rf-name" value="${r.name}" placeholder="如：调用失败率告警">
    </div>
    <div class="form-row">
      <div class="form-group" style="flex:1; min-width:200px;">
        <label class="form-label form-label-required">监控指标</label>
        <select class="form-select" id="rf-metric">
          ${ALARM_METRIC_OPTIONS.map(o => `<option value="${o.type}" data-metric="${o.metric}" ${o.type === r.type ? 'selected' : ''}>${o.metric}</option>`).join('')}
        </select>
      </div>
      <div class="form-group" style="flex:1; min-width:120px;">
        <label class="form-label">比较运算符</label>
        <select class="form-select" id="rf-operator">
          ${['>=', '>', '<=', '<', '=='].map(op => `<option value="${op}" ${op === r.operator ? 'selected' : ''}>${op}</option>`).join('')}
        </select>
      </div>
      <div class="form-group" style="flex:1; min-width:140px;">
        <label class="form-label form-label-required">阈值</label>
        <input class="form-input" id="rf-threshold" value="${r.threshold}" placeholder="如 5% / 1000ms">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group" style="flex:1; min-width:140px;">
        <label class="form-label">告警级别</label>
        <select class="form-select" id="rf-level">
          <option value="critical" ${r.level === 'critical' ? 'selected' : ''}>严重</option>
          <option value="warning" ${r.level === 'warning' ? 'selected' : ''}>警告</option>
          <option value="info" ${r.level === 'info' ? 'selected' : ''}>通知</option>
        </select>
      </div>
      <div class="form-group" style="flex:1; min-width:160px;">
        <label class="form-label">通知对象</label>
        <input class="form-input" id="rf-notifyGroup" value="${r.notifyGroup}">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">通知渠道</label>
      <div class="alarm-channel-checks">
        ${channelOpts.map(ch => `
          <label class="form-checkbox-wrapper">
            <input type="checkbox" class="form-checkbox rf-channel" value="${ch}" ${r.channels.includes(ch) ? 'checked' : ''}>
            <span class="form-checkbox-label">${ch}</span>
          </label>
        `).join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-switch-wrapper">
        <input type="checkbox" class="form-switch" id="rf-enabled" ${r.enabled ? 'checked' : ''}>
        <span class="form-switch-label">启用该规则</span>
      </label>
    </div>
  `;

  showModal(editing ? '编辑告警规则' : '新建告警规则', body, true);
  const confirmBtn = document.getElementById('modal-confirm');
  confirmBtn.onclick = () => saveRuleForm(id);
}

function saveRuleForm(id) {
  const data = getMockDataSync('monitor');
  const name = document.getElementById('rf-name').value.trim();
  const metricSel = document.getElementById('rf-metric');
  const type = metricSel.value;
  const metric = metricSel.options[metricSel.selectedIndex].dataset.metric;
  const operator = document.getElementById('rf-operator').value;
  const threshold = document.getElementById('rf-threshold').value.trim();
  const level = document.getElementById('rf-level').value;
  const notifyGroup = document.getElementById('rf-notifyGroup').value.trim() || '平台运维组';
  const channels = Array.from(document.querySelectorAll('.rf-channel:checked')).map(c => c.value);
  const enabled = document.getElementById('rf-enabled').checked;

  if (!name) { showToast('请填写规则名称', 'error'); return; }
  if (!threshold) { showToast('请填写阈值', 'error'); return; }
  if (!channels.length) { showToast('请至少选择一个通知渠道', 'error'); return; }

  if (id) {
    const rule = data.alarm.rules.find(r => r.id === id);
    Object.assign(rule, { name, type, metric, operator, threshold, level, notifyGroup, channels, enabled, status: enabled ? 'active' : 'inactive' });
  } else {
    const newId = 'rule-' + String(data.alarm.rules.length + 1).padStart(3, '0');
    data.alarm.rules.push({
      id: newId, name, type, metric, operator, threshold,
      current: '0', status: enabled ? 'active' : 'inactive', level,
      enabled, channels, notifyGroup
    });
  }
  hideModal();
  alarmSubtab = 'rules';
  if (!id) {
    const pages = Math.max(1, Math.ceil(data.alarm.rules.length / ALARM_PAGE_SIZE));
    alarmRulePage = pages;
  }
  renderMonitor();
  showToast(id ? '规则已更新' : '规则已创建', 'success');
}

/* ---- 通知渠道管理 ---- */

function showChannelsModal() {
  const data = getMockDataSync('monitor');
  const typeLabels = { 'email': '邮件', 'sms': '短信', 'dingtalk': '钉钉', 'wecom': '企业微信' };
  const typeIcons = { 'email': 'fa-envelope', 'sms': 'fa-comment-sms', 'dingtalk': 'fa-bell', 'wecom': 'fa-comments' };

  const body = `
    <p style="color: var(--color-text-muted); font-size: 13px; margin-bottom: 12px;">
      <i class="fa-solid fa-info-circle"></i> 管理告警通知的发送渠道，启用后告警将自动通过所选渠道推送。
    </p>
    <div class="channels-list">
      ${data.alarm.channels.map(ch => `
        <div class="channel-item">
          <div class="channel-icon ${ch.type}"><i class="fa-solid ${typeIcons[ch.type] || 'fa-bell'}"></i></div>
          <div class="channel-main">
            <div class="channel-name">${ch.name} <span class="channel-type">（${typeLabels[ch.type] || ch.type}）</span></div>
            <div class="channel-target">${ch.target}</div>
          </div>
          <label class="alarm-switch" title="${ch.enabled ? '点击停用' : '点击启用'}">
            <input type="checkbox" ${ch.enabled ? 'checked' : ''} onchange="toggleChannel('${ch.id}')">
            <span class="alarm-switch-track"></span>
          </label>
        </div>
      `).join('')}
    </div>
  `;
  showModal('通知渠道', body, false);
}

function toggleChannel(id) {
  const data = getMockDataSync('monitor');
  const ch = data.alarm.channels.find(c => c.id === id);
  if (!ch) return;
  ch.enabled = !ch.enabled;
  showToast(`渠道「${ch.name}」已${ch.enabled ? '启用' : '停用'}`, 'success');
}

/* ---- 通用确认弹窗 ---- */
function showConfirmModal(message, onConfirm) {
  showModal('请确认', `<p style="font-size:14px; color: var(--color-text-secondary); margin:0;">${message}</p>`, true);
  const confirmBtn = document.getElementById('modal-confirm');
  confirmBtn.onclick = () => {
    hideModal();
    if (onConfirm) onConfirm();
  };
}

function showAllLogs() {
  const data = getMockDataSync('monitor');
  showModal('运行日志', `
    <p style="color: var(--color-text-muted); font-size: 14px; margin-bottom: 16px;">
      共 ${data.logs.length} 条日志记录
    </p>
    ${data.logs.map(log => `
      <div style="padding: 12px 0; border-bottom: 1px solid var(--color-border-light); font-family: monospace; font-size: 12px;">
        <div style="display: flex; align-items: center; gap: 16px;">
          <span style="color: var(--color-text-muted); min-width: 140px;">${log.time}</span>
          <span style="font-weight: 500;">${log.capability}</span>
          <span class="log-status ${log.status}">${getLogStatusLabel(log.status)}</span>
        </div>
        <div style="margin-top: 4px; color: var(--color-text-secondary);">${log.summary}</div>
      </div>
    `).join('')}
  `, false);
}

function ignoreAlarm(id) {
  showToast('已忽略该告警规则', 'success');
}

// Window resize handler for charts
window.addEventListener('resize', () => {
  if (trendChart) {
    trendChart.resize();
  }
  if (topologyChart) {
    topologyChart.resize();
  }
});
/* =====================================================
   Monitor Center Page Script
   AI Capability Open Platform
   ===================================================== */

let trendChart = null;
let topologyChart = null;

/**
 * Initialize the monitor page
 */
document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  initTimeSelector();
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
 * Initialize time range selector
 */
function initTimeSelector() {
  document.querySelectorAll('.monitor-time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.monitor-time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // Re-render trend chart with new time range
      const data = getMockDataSync('monitor');
      if (data && trendChart) {
        updateTrendChart(data.trend);
      }
    });
  });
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

  const html = `
    <!-- Time Selector -->
    <div class="monitor-time-selector" style="margin-bottom: var(--space-5);">
      <button class="monitor-time-btn">最近1小时</button>
      <button class="monitor-time-btn active">最近24小时</button>
      <button class="monitor-time-btn">最近7天</button>
      <button class="monitor-time-btn">最近30天</button>
    </div>

    <!-- KPI Overview -->
    <section class="section-gap">
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-blue"><i class="fa-solid fa-cube"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">在线能力数</div>
            <div class="kpi-value">${data.overview.totalCapabilities}<span class="kpi-unit"> 个</span></div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-green"><i class="fa-solid fa-play"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">运行中能力</div>
            <div class="kpi-value">${data.overview.runningCapabilities}<span class="kpi-unit"> 个</span></div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-red"><i class="fa-solid fa-circle-exclamation"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">异常能力</div>
            <div class="kpi-value">${data.overview.abnormalCapabilities}<span class="kpi-unit"> 个</span></div>
          </div>
        </div>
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
      </div>
    </section>

    <!-- ② AI能力健康状态 -->
    <section class="section-gap">
      <div class="section-header">
        <h2 class="section-title"><i class="fa-solid fa-heart-pulse"></i> AI能力健康状态</h2>
      </div>
      <div class="health-grid">
        <div class="health-card healthy">
          <div class="health-header">
            <div class="health-icon"><i class="fa-solid fa-circle-check"></i></div>
          </div>
          <div class="health-count">${data.health.healthy.count}</div>
          <div class="health-label">健康</div>
          <div class="health-trend ${data.health.healthy.trend.startsWith('+') ? 'up' : data.health.healthy.trend === '0' ? 'neutral' : 'down'}">
            <i class="fa-solid fa-arrow-${data.health.healthy.trend.startsWith('+') ? 'up' : data.health.healthy.trend === '0' ? 'minus' : 'down'}"></i>
            ${data.health.healthy.trend} 较昨日
          </div>
          <div class="health-bar"><div class="health-bar-fill" style="width: ${data.health.healthy.percentage}%"></div></div>
          <div class="health-percentage">${data.health.healthy.percentage}%</div>
        </div>
        <div class="health-card warning">
          <div class="health-header">
            <div class="health-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
          </div>
          <div class="health-count">${data.health.warning.count}</div>
          <div class="health-label">告警</div>
          <div class="health-trend ${data.health.warning.trend.startsWith('+') ? 'up' : data.health.warning.trend === '0' ? 'neutral' : 'down'}">
            <i class="fa-solid fa-arrow-${data.health.warning.trend.startsWith('+') ? 'up' : data.health.warning.trend === '0' ? 'minus' : 'down'}"></i>
            ${data.health.warning.trend} 较昨日
          </div>
          <div class="health-bar"><div class="health-bar-fill" style="width: ${data.health.warning.percentage}%"></div></div>
          <div class="health-percentage">${data.health.warning.percentage}%</div>
        </div>
        <div class="health-card abnormal">
          <div class="health-header">
            <div class="health-icon"><i class="fa-solid fa-circle-xmark"></i></div>
          </div>
          <div class="health-count">${data.health.abnormal.count}</div>
          <div class="health-label">异常</div>
          <div class="health-trend ${data.health.abnormal.trend.startsWith('+') ? 'up' : data.health.abnormal.trend === '0' ? 'neutral' : 'down'}">
            <i class="fa-solid fa-arrow-${data.health.abnormal.trend.startsWith('+') ? 'up' : data.health.abnormal.trend === '0' ? 'minus' : 'down'}"></i>
            ${data.health.abnormal.trend} 较昨日
          </div>
          <div class="health-bar"><div class="health-bar-fill" style="width: ${data.health.abnormal.percentage}%"></div></div>
          <div class="health-percentage">${data.health.abnormal.percentage}%</div>
        </div>
        <div class="health-card stopped">
          <div class="health-header">
            <div class="health-icon"><i class="fa-solid fa-stop"></i></div>
          </div>
          <div class="health-count">${data.health.stopped.count}</div>
          <div class="health-label">停用</div>
          <div class="health-trend neutral">
            <i class="fa-solid fa-minus"></i>
            ${data.health.stopped.trend} 较昨日
          </div>
          <div class="health-bar"><div class="health-bar-fill" style="width: ${data.health.stopped.percentage}%"></div></div>
          <div class="health-percentage">${data.health.stopped.percentage}%</div>
        </div>
      </div>
    </section>

    <!-- ③ 实时调用趋势 + ⑦ 调用链路 (side by side) -->
    <section class="section-gap">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
        <!-- Trend Chart -->
        <div class="trend-card">
          <div class="trend-header">
            <h3 class="section-title" style="margin:0"><i class="fa-solid fa-chart-line"></i> 实时调用趋势</h3>
            <div class="trend-tabs">
              <button class="trend-tab active" data-metric="calls">调用次数</button>
              <button class="trend-tab" data-metric="responseTime">响应时间</button>
              <button class="trend-tab" data-metric="successRate">成功率</button>
            </div>
          </div>
          <div class="trend-chart-container" id="trend-chart"></div>
        </div>

        <!-- ⑦ 调用链路拓扑 -->
        <div class="topology-card">
          <div class="topology-header">
            <h3 class="section-title" style="margin:0"><i class="fa-solid fa-project-diagram"></i> 调用链路</h3>
            <button class="btn btn-secondary btn-sm" onclick="showTopologyDetail()"><i class="fa-solid fa-expand"></i> 查看大图</button>
          </div>
          <div class="topology-container" id="topology-container"></div>
        </div>
      </div>
    </section>

    <!-- ④ 能力运行监控 -->
    <section class="section-gap">
      <div class="monitor-table-card">
        <div class="monitor-table-header">
          <h3 class="section-title" style="margin:0"><i class="fa-solid fa-desktop"></i> 能力运行监控</h3>
          <button class="btn btn-secondary btn-sm" onclick="showRunningDetail()"><i class="fa-solid fa-eye"></i> 查看详情</button>
        </div>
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
              ${data.running.map(item => `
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
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ⑤ 异常事件 + ⑥ 告警中心 (side by side) -->
    <section class="section-gap">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
        <!-- ⑤ 异常事件 -->
        <div class="events-card">
          <div class="events-header">
            <h3 class="section-title" style="margin:0"><i class="fa-solid fa-triangle-exclamation"></i> 异常事件</h3>
            <button class="btn btn-secondary btn-sm" onclick="showAllEvents()"><i class="fa-solid fa-list"></i> 查看全部</button>
          </div>
          <div class="events-list">
            ${data.events.map(event => `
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
            `).join('')}
          </div>
        </div>

        <!-- ⑥ 告警中心 -->
        <div class="alarm-card">
          <div class="alarm-header">
            <h3 class="section-title" style="margin:0"><i class="fa-solid fa-bell"></i> 告警中心</h3>
            <button class="btn btn-secondary btn-sm" onclick="showAllAlarms()"><i class="fa-solid fa-cog"></i> 规则配置</button>
          </div>
          <div class="alarm-rules">
            ${data.alarm.rules.map(rule => `
              <div class="alarm-rule">
                <div class="alarm-rule-info">
                  <span class="alarm-level ${rule.level}"></span>
                  <div>
                    <div class="alarm-rule-name">${rule.name}</div>
                    <div class="alarm-rule-type">${rule.type}</div>
                  </div>
                </div>
                <div class="alarm-rule-values">
                  <div class="alarm-threshold">阈值: ${rule.threshold}</div>
                  <div class="alarm-current">当前: ${rule.current}</div>
                </div>
                <div class="alarm-actions">
                  <button class="btn btn-ghost btn-sm" onclick="showAlarmDetail('${rule.id}')" title="查看"><i class="fa-solid fa-eye"></i></button>
                  <button class="btn btn-ghost btn-sm" onclick="ignoreAlarm('${rule.id}')" title="忽略"><i class="fa-solid fa-ban"></i></button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- ⑧ 运行日志 -->
    <section class="section-gap">
      <div class="logs-card">
        <div class="logs-header">
          <h3 class="section-title" style="margin:0"><i class="fa-solid fa-file-lines"></i> 运行日志</h3>
          <button class="btn btn-secondary btn-sm" onclick="showAllLogs()"><i class="fa-solid fa-list"></i> 查看全部日志</button>
        </div>
        <div class="logs-list">
          ${data.logs.map(log => `
            <div class="log-item" onclick="showLogDetail('${log.time}')">
              <span class="log-time">${log.time}</span>
              <span class="log-capability">${log.capability}</span>
              <span class="log-status ${log.status}">${getLogStatusLabel(log.status)}</span>
              <span class="log-duration">${log.duration > 0 ? log.duration + 'ms' : '-'}</span>
              <span class="log-summary">${log.summary}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  document.getElementById('app-content').innerHTML = html;

  // Initialize charts after DOM is rendered
  setTimeout(() => {
    initTrendChart(data.trend);
    initTopologyChart(data.topology);
    initTrendTabs(data.trend);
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
function updateTrendChart(trendData, metric = 'calls') {
  if (!trendChart) return;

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
function initTrendTabs(trendData) {
  document.querySelectorAll('.trend-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.trend-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const metric = tab.dataset.metric;
      updateTrendChart(trendData, metric);
    });
  });
}

/**
 * Initialize topology chart with SVG
 */
function initTopologyChart(topologyData) {
  const container = document.getElementById('topology-container');
  if (!container) return;

  // Calculate node positions in a flow layout
  const containerRect = container.getBoundingClientRect();
  const width = containerRect.width || 560;
  const height = containerRect.height || 320;

  // Define horizontal positions for each level
  const levels = {
    'app': 0,
    'capability': 1,
    'workflow': 2,
    'prompt': 3,
    'knowledge': 3,
    'model': 4,
    'mcp': 5
  };

  const nodePositions = {};
  const nodesByLevel = {};

  topologyData.nodes.forEach(node => {
    const level = levels[node.type] || 0;
    if (!nodesByLevel[level]) nodesByLevel[level] = [];
    nodesByLevel[level].push(node);
  });

  // Position nodes
  Object.keys(nodesByLevel).forEach(level => {
    const nodes = nodesByLevel[level];
    const levelWidth = width / (Object.keys(nodesByLevel).length + 1);
    const startY = 60;
    const endY = height - 60;
    const step = (endY - startY) / (nodes.length + 1);

    nodes.forEach((node, idx) => {
      const x = levelWidth * (parseInt(level) + 1) - 28;
      const y = startY + step * (idx + 1) - 28;
      nodePositions[node.id] = { x, y };
    });
  });

  // Build SVG
  let svg = `<svg class="topology-canvas" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;

  // Draw links
  topologyData.links.forEach(link => {
    const source = nodePositions[link.source];
    const target = nodePositions[link.target];
    if (source && target) {
      const startX = source.x + 28;
      const startY = source.y + 28;
      const endX = target.x + 28;
      const endY = target.y + 28;
      const midX = (startX + endX) / 2;

      svg += `<path d="M${startX},${startY} C${midX},${startY} ${midX},${endY} ${endX},${endY}"
                stroke="url(#gradient)" stroke-width="2" fill="none" stroke-dasharray="4,2"/>`;
    }
  });

  // Add gradient definition
  svg += `
    <defs>
      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style="stop-color:#4F46E5"/>
        <stop offset="100%" style="stop-color:#06B6D4"/>
      </linearGradient>
    </defs>
  `;

  svg += '</svg>';

  // Build HTML nodes
  let nodesHtml = '';
  topologyData.nodes.forEach(node => {
    const pos = nodePositions[node.id];
    if (pos) {
      nodesHtml += `
        <div class="topology-node ${node.type}" style="left: ${pos.x}px; top: ${pos.y}px;">
          <div class="topology-node-icon"><i class="fa-solid ${node.icon}"></i></div>
          <div class="topology-node-label">${node.name}</div>
        </div>
      `;
    }
  });

  container.innerHTML = svg + nodesHtml;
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

/* ---- Modal Functions ---- */

function showModal(title, bodyHtml, showFooter = true) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-footer').style.display = showFooter ? 'flex' : 'none';
  document.getElementById('modal-overlay').classList.add('show');
}

function hideModal() {
  document.getElementById('modal-overlay').classList.remove('show');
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

function showAllAlarms() {
  showModal('告警规则配置', `
    <p style="color: var(--color-text-muted); font-size: 14px; margin-bottom: 16px;">
      <i class="fa-solid fa-info-circle"></i> 告警规则用于监控 AI 能力的运行状态，当指标超过阈值时触发告警通知。
    </p>
    <div style="background: var(--color-bg); padding: 16px; border-radius: 8px; text-align: center;">
      <i class="fa-solid fa-cog" style="font-size: 32px; color: var(--color-text-muted); margin-bottom: 8px;"></i>
      <p style="color: var(--color-text-secondary); font-size: 14px;">告警规则配置功能开发中</p>
    </div>
  `, false);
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

function showTopologyDetail() {
  showModal('调用链路大图', `
    <div style="text-align: center; padding: 40px 0;">
      <i class="fa-solid fa-project-diagram" style="font-size: 64px; color: var(--color-primary); margin-bottom: 16px;"></i>
      <h3 style="margin-bottom: 8px;">AI 能力调用链路</h3>
      <p style="color: var(--color-text-muted); font-size: 14px; margin-bottom: 24px;">
        业务系统 → AI能力 → Workflow → Prompt → Knowledge → Model → MCP
      </p>
      <div style="display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; background: #EEF2FF; color: #4F46E5; border-radius: 8px; font-size: 12px;">
          <i class="fa-solid fa-server"></i> 业务系统
        </span>
        <i class="fa-solid fa-arrow-right" style="color: var(--color-text-muted); align-self: center;"></i>
        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; background: #F5F3FF; color: #8B5CF6; border-radius: 8px; font-size: 12px;">
          <i class="fa-solid fa-brain"></i> AI能力
        </span>
        <i class="fa-solid fa-arrow-right" style="color: var(--color-text-muted); align-self: center;"></i>
        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; background: #ECFEFF; color: #06B6D4; border-radius: 8px; font-size: 12px;">
          <i class="fa-solid fa-diagram-project"></i> Workflow
        </span>
        <i class="fa-solid fa-arrow-right" style="color: var(--color-text-muted); align-self: center;"></i>
        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; background: #FFF7ED; color: #F97316; border-radius: 8px; font-size: 12px;">
          <i class="fa-solid fa-terminal"></i> Prompt
        </span>
        <i class="fa-solid fa-arrow-right" style="color: var(--color-text-muted); align-self: center;"></i>
        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; background: #ECFDF5; color: #10B981; border-radius: 8px; font-size: 12px;">
          <i class="fa-solid fa-book"></i> Knowledge
        </span>
        <i class="fa-solid fa-arrow-right" style="color: var(--color-text-muted); align-self: center;"></i>
        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; background: #FDF4FF; color: #D946EF; border-radius: 8px; font-size: 12px;">
          <i class="fa-solid fa-microchip"></i> Model
        </span>
        <i class="fa-solid fa-arrow-right" style="color: var(--color-text-muted); align-self: center;"></i>
        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; background: #F3F4F6; color: #64748B; border-radius: 8px; font-size: 12px;">
          <i class="fa-solid fa-plug"></i> MCP
        </span>
      </div>
    </div>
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
});
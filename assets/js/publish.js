/* =====================================================
   Capability Publish Center JavaScript
   AI Capability Open Platform
   Sprint 08
   ===================================================== */

// Mock Data (loaded from mock/publish.json)
let publishData = null;

// Initialize page
document.addEventListener('DOMContentLoaded', async function() {
  await loadMockData();
  renderOverview();
  renderPendingList();
  renderPublishFlow();
  renderValidation();
  renderHistory();
  renderLifecycle();
  initEventListeners();
});

// Load mock data
async function loadMockData() {
  try {
    const response = await fetch('../../mock/publish.json');
    publishData = await response.json();
  } catch (error) {
    console.warn('Failed to load mock data, using embedded data');
    publishData = getEmbeddedMockData();
  }
}

// Embedded mock data fallback
function getEmbeddedMockData() {
  return {
    overview: {
      pendingCount: 8,
      publishedCount: 24,
      approvingCount: 3,
      successRate: 94.2,
      recentPublish: [
        { id: 'cap-004', name: '开发助手', version: '2.0.0', publishedAt: '2026-06-22 14:30' },
        { id: 'cap-001', name: '智能编目', version: '2.1.0', publishedAt: '2026-06-20 10:15' },
        { id: 'cap-005', name: '数据脱敏', version: '1.2.0', publishedAt: '2026-06-19 16:45' }
      ]
    },
    pendingList: [
      { id: 'pend-001', name: '智能问答', type: 'Prompt', version: '1.0.0', owner: '李明', publishTime: '2026-06-28', status: '待发布' },
      { id: 'pend-002', name: '数据清洗', type: 'Workflow', version: '1.1.0', owner: '王芳', publishTime: '2026-06-28', status: '待发布' },
      { id: 'pend-003', name: '报表生成', type: 'Knowledge', version: '2.0.0', owner: '张强', publishTime: '2026-06-27', status: '待发布' },
      { id: 'pend-004', name: '图像识别', type: 'Model', version: '1.5.0', owner: '陈静', publishTime: '2026-06-27', status: '待发布' },
      { id: 'pend-005', name: '文件解析', type: 'MCP', version: '1.2.0', owner: '刘洋', publishTime: '2026-06-26', status: '待发布' },
      { id: 'pend-006', name: '情感分析', type: 'Prompt', version: '1.0.0', owner: '赵雷', publishTime: '2026-06-26', status: '待发布' },
      { id: 'pend-007', name: '数据抽取', type: 'Workflow', version: '1.3.0', owner: '孙燕', publishTime: '2026-06-25', status: '待发布' },
      { id: 'pend-008', name: '知识图谱', type: 'Knowledge', version: '1.0.0', owner: '周杰', publishTime: '2026-06-25', status: '待发布' }
    ],
    publishFlow: {
      steps: [
        { id: 1, name: '能力创建', icon: 'fa-plus-circle', desc: '创建并配置能力' },
        { id: 2, name: '测试验证', icon: 'fa-vial', desc: '功能与性能测试' },
        { id: 3, name: '配置策略', icon: 'fa-sliders', desc: '开放策略与权限' },
        { id: 4, name: '发布审批', icon: 'fa-clipboard-check', desc: '审批流程确认' },
        { id: 5, name: '能力上线', icon: 'fa-rocket', desc: '正式发布上线' },
        { id: 6, name: '市场上架', icon: 'fa-store', desc: '同步至能力市场' }
      ],
      currentStep: 3
    },
    validation: {
      promptComplete: true,
      modelBound: true,
      knowledgeBound: true,
      mcpBound: true,
      permissionConfigured: true,
      documentationComplete: true
    },
    history: [
      { id: 'hist-001', publishTime: '2026-06-22 14:30:00', publisher: '张明', capabilityName: '开发助手', version: '2.0.0', result: '成功', duration: '4分32秒', approvalStatus: '已通过' },
      { id: 'hist-002', publishTime: '2026-06-20 10:15:00', publisher: '张明', capabilityName: '智能编目', version: '2.1.0', result: '成功', duration: '3分18秒', approvalStatus: '已通过' },
      { id: 'hist-003', publishTime: '2026-06-19 16:45:00', publisher: '王芳', capabilityName: '数据脱敏', version: '1.2.0', result: '成功', duration: '5分02秒', approvalStatus: '已通过' },
      { id: 'hist-004', publishTime: '2026-06-18 09:20:00', publisher: '李明', capabilityName: '找数寻源', version: '1.8.0', result: '成功', duration: '4分45秒', approvalStatus: '已通过' },
      { id: 'hist-005', publishTime: '2026-06-15 11:30:00', publisher: '张强', capabilityName: '运营助手', version: '1.5.0', result: '失败', duration: '2分10秒', approvalStatus: '已拒绝', failReason: '测试用例未通过' }
    ],
    lifecycle: [
      { id: 'draft', name: 'Draft', label: '草稿', icon: 'fa-file-lines', desc: '能力设计阶段' },
      { id: 'testing', name: 'Testing', label: '测试中', icon: 'fa-vial', desc: '功能验证阶段' },
      { id: 'published', name: 'Published', label: '已发布', icon: 'fa-check-circle', desc: '平台可用' },
      { id: 'online', name: 'Online', label: '已上线', icon: 'fa-globe', desc: '市场可见' },
      { id: 'deprecated', name: 'Deprecated', label: '已废弃', icon: 'fa-clock', desc: '维护支持' }
    ]
  };
}

// Render Overview Section
function renderOverview() {
  const { overview } = publishData;

  // Update KPI values
  document.querySelector('[data-kpi="pending"]').textContent = overview.pendingCount;
  document.querySelector('[data-kpi="published"]').textContent = overview.publishedCount;
  document.querySelector('[data-kpi="approving"]').textContent = overview.approvingCount;
  document.querySelector('[data-kpi="rate"]').textContent = overview.successRate + '%';

  // Render recent publish list
  const recentList = document.getElementById('recent-publish-list');
  recentList.innerHTML = overview.recentPublish.map(item => `
    <div class="recent-publish-item">
      <div class="recent-publish-icon">
        <i class="fa-solid fa-rocket"></i>
      </div>
      <div class="recent-publish-info">
        <div class="recent-publish-name">${item.name}</div>
        <div class="recent-publish-meta">v${item.version} · ${item.publishedAt}</div>
      </div>
    </div>
  `).join('');
}

// Render Pending List
function renderPendingList(filter = 'all', search = '') {
  const { pendingList } = publishData;

  let filtered = pendingList;
  if (filter !== 'all') {
    filtered = filtered.filter(item => item.type.toLowerCase() === filter.toLowerCase());
  }
  if (search) {
    filtered = filtered.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.owner.toLowerCase().includes(search.toLowerCase())
    );
  }

  const tbody = document.getElementById('pending-table-body');
  tbody.innerHTML = filtered.map(item => `
    <tr>
      <td><strong>${item.name}</strong></td>
      <td><span class="capability-type-badge type-${item.type.toLowerCase()}">${item.type}</span></td>
      <td>v${item.version}</td>
      <td>${item.owner}</td>
      <td>${item.publishTime}</td>
      <td><span class="status-badge status-pending"><i class="fa-solid fa-clock"></i> ${item.status}</span></td>
      <td>
        <div class="table-actions">
          <button class="btn btn-sm btn-primary" onclick="openPublishDrawer('${item.id}')">
            <i class="fa-solid fa-rocket"></i> 发布
          </button>
          <button class="btn-icon" onclick="viewPendingDetail('${item.id}')" title="查看详情">
            <i class="fa-solid fa-eye"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  // Update filter active state
  document.querySelectorAll('.filter-menu-item').forEach(item => {
    item.classList.toggle('active', item.dataset.filter === filter);
  });
}

// Render Publish Flow
function renderPublishFlow() {
  const { publishFlow } = publishData;
  const container = document.getElementById('publish-flow');

  container.innerHTML = publishFlow.steps.map((step, index) => {
    let state = 'pending';
    if (step.id < publishFlow.currentStep) state = 'completed';
    if (step.id === publishFlow.currentStep) state = 'current';

    const showArrow = index < publishFlow.steps.length - 1;
    const arrowState = step.id < publishFlow.currentStep ? 'completed' : '';

    return `
      <div class="flow-step ${state}">
        <div class="flow-step-icon-wrap">
          <i class="fa-solid ${step.icon}"></i>
        </div>
        <div class="flow-step-name">${step.name}</div>
        <div class="flow-step-desc">${step.desc}</div>
      </div>
      ${showArrow ? `<div class="flow-arrow ${arrowState}"><i class="fa-solid fa-chevron-right"></i></div>` : ''}
    `;
  }).join('');
}

// Render Validation
function renderValidation() {
  const { validation } = publishData;
  const container = document.getElementById('validation-list');

  const items = [
    { key: 'promptComplete', label: 'Prompt完成', icon: 'fa-terminal' },
    { key: 'modelBound', label: '模型绑定', icon: 'fa-microchip' },
    { key: 'knowledgeBound', label: '知识库绑定', icon: 'fa-book' },
    { key: 'mcpBound', label: 'MCP绑定', icon: 'fa-plug' },
    { key: 'permissionConfigured', label: '权限配置', icon: 'fa-shield-halved' },
    { key: 'documentationComplete', label: '文档完成', icon: 'fa-file-lines' }
  ];

  container.innerHTML = items.map(item => `
    <div class="validation-item ${validation[item.key] ? 'passed' : ''}">
      <div class="validation-icon">
        <i class="fa-solid ${validation[item.key] ? 'fa-check' : 'fa-minus'}"></i>
      </div>
      <span class="validation-text">${item.label}</span>
    </div>
  `).join('');
}

// Render History
function renderHistory() {
  const { history } = publishData;
  const tbody = document.getElementById('history-table-body');

  tbody.innerHTML = history.map(item => `
    <tr>
      <td>${item.publishTime}</td>
      <td>${item.publisher}</td>
      <td><strong>${item.capabilityName}</strong></td>
      <td>v${item.version}</td>
      <td><span class="result-badge result-${item.result === '成功' ? 'success' : 'failed'}">${item.result}</span></td>
      <td>${item.duration}</td>
      <td><span class="status-badge ${item.approvalStatus === '已通过' ? 'status-published' : 'status-failed'}">${item.approvalStatus}</span></td>
      <td>
        <button class="btn-icon" onclick="viewHistoryDetail('${item.id}')" title="查看详情">
          <i class="fa-solid fa-eye"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// Render Lifecycle
function renderLifecycle() {
  const { lifecycle } = publishData;
  const container = document.getElementById('lifecycle-flow');

  // Mock current lifecycle stage (published)
  const currentStage = 'published';
  const stages = ['draft', 'testing', 'published', 'online', 'deprecated'];
  const currentIndex = stages.indexOf(currentStage);

  container.innerHTML = lifecycle.map((stage, index) => {
    let state = 'pending';
    if (index < currentIndex) state = 'completed';
    if (stage.id === currentStage) state = 'active';

    const showArrow = index < lifecycle.length - 1;
    const arrowState = index < currentIndex ? 'completed' : '';

    return `
      <div class="lifecycle-node-pub ${state}">
        <div class="lifecycle-icon-pub">
          <i class="fa-solid ${stage.icon}"></i>
        </div>
        <div class="lifecycle-stage-pub">${stage.name}</div>
        <div class="lifecycle-label-pub">${stage.label}</div>
      </div>
      ${showArrow ? `<div class="lifecycle-arrow-pub ${arrowState}"><i class="fa-solid fa-chevron-right"></i></div>` : ''}
    `;
  }).join('');
}

// Initialize Event Listeners
function initEventListeners() {
  // Search input
  const searchInput = document.querySelector('.search-box input');
  searchInput.addEventListener('input', debounce(function() {
    const filter = document.querySelector('.filter-menu-item.active')?.dataset.filter || 'all';
    renderPendingList(filter, this.value);
  }, 300));

  // Filter dropdown
  const filterBtn = document.querySelector('.filter-btn');
  const filterMenu = document.querySelector('.filter-menu');

  filterBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    filterMenu.classList.toggle('show');
  });

  document.addEventListener('click', function() {
    filterMenu.classList.remove('show');
  });

  // Filter menu items
  document.querySelectorAll('.filter-menu-item').forEach(item => {
    item.addEventListener('click', function() {
      renderPendingList(this.dataset.filter, searchInput.value);
      filterMenu.classList.remove('show');
    });
  });

  // Drawer close
  document.querySelectorAll('.drawer-close, .drawer-overlay').forEach(el => {
    el.addEventListener('click', closeDrawers);
  });

  // Environment selection
  document.querySelectorAll('.env-option').forEach(option => {
    option.addEventListener('click', function() {
      this.classList.toggle('selected');
    });
  });

  // Protocol selection
  document.querySelectorAll('.protocol-option').forEach(option => {
    option.addEventListener('click', function() {
      this.classList.toggle('selected');
    });
  });
}

// Open Publish Drawer
function openPublishDrawer(id) {
  const drawer = document.getElementById('publish-drawer');
  const overlay = document.getElementById('drawer-overlay');

  // Find the pending item
  const item = publishData.pendingList.find(p => p.id === id);
  if (item) {
    // Pre-fill form with item data
    document.getElementById('publish-name').value = item.name;
    document.getElementById('publish-version').value = item.version;
  }

  drawer.classList.add('show');
  overlay.classList.add('show');
}

// View Pending Detail
function viewPendingDetail(id) {
  const item = publishData.pendingList.find(p => p.id === id);
  if (!item) return;

  const content = `
    <div class="detail-section">
      <div class="detail-section-title">基本信息</div>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">能力名称</span>
          <span class="detail-value">${item.name}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">能力类型</span>
          <span class="detail-value"><span class="capability-type-badge type-${item.type.toLowerCase()}">${item.type}</span></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">版本</span>
          <span class="detail-value">v${item.version}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">负责人</span>
          <span class="detail-value">${item.owner}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">计划发布时间</span>
          <span class="detail-value">${item.publishTime}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">状态</span>
          <span class="detail-value"><span class="status-badge status-pending">${item.status}</span></span>
        </div>
      </div>
    </div>
  `;

  showDetailDrawer('待发布详情', content);
}

// View History Detail
function viewHistoryDetail(id) {
  const item = publishData.history.find(h => h.id === id);
  if (!item) return;

  const content = `
    <div class="detail-section">
      <div class="detail-section-title">发布信息</div>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">发布时间</span>
          <span class="detail-value">${item.publishTime}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">发布人</span>
          <span class="detail-value">${item.publisher}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">能力名称</span>
          <span class="detail-value">${item.capabilityName}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">版本</span>
          <span class="detail-value">v${item.version}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">发布结果</span>
          <span class="detail-value"><span class="result-badge result-${item.result === '成功' ? 'success' : 'failed'}">${item.result}</span></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">发布耗时</span>
          <span class="detail-value">${item.duration}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">审批状态</span>
          <span class="detail-value"><span class="status-badge ${item.approvalStatus === '已通过' ? 'status-published' : 'status-failed'}">${item.approvalStatus}</span></span>
        </div>
        ${item.failReason ? `
        <div class="detail-item" style="grid-column: 1 / -1;">
          <span class="detail-label">失败原因</span>
          <span class="detail-value" style="color: var(--color-danger);">${item.failReason}</span>
        </div>
        ` : ''}
      </div>
    </div>
  `;

  showDetailDrawer('发布记录详情', content);
}

// Show Detail Drawer
function showDetailDrawer(title, content) {
  const drawer = document.getElementById('detail-drawer');
  const overlay = document.getElementById('drawer-overlay');

  document.getElementById('detail-drawer-title').textContent = title;
  document.getElementById('detail-drawer-body').innerHTML = content;

  drawer.classList.add('show');
  overlay.classList.add('show');
}

// Close All Drawers
function closeDrawers() {
  document.querySelectorAll('.drawer').forEach(drawer => drawer.classList.remove('show'));
  document.querySelectorAll('.drawer-overlay').forEach(overlay => overlay.classList.remove('show'));
}

// Confirm Publish
function confirmPublish() {
  // Validate form
  const name = document.getElementById('publish-name').value;
  const version = document.getElementById('publish-version').value;
  const note = document.getElementById('publish-note').value;
  const selectedEnvs = document.querySelectorAll('.env-option.selected').length;
  const selectedProtocols = document.querySelectorAll('.protocol-option.selected').length;

  if (!name || !version) {
    showToast('请填写必填项', 'error');
    return;
  }

  if (selectedEnvs === 0) {
    showToast('请选择发布环境', 'error');
    return;
  }

  if (selectedProtocols === 0) {
    showToast('请选择开放协议', 'error');
    return;
  }

  // Simulate publish
  closeDrawers();
  showToast('发布配置已保存', 'success');
}

// Show Toast
function showToast(message, type = 'info') {
  // Remove existing toast
  const existingToast = document.querySelector('.toast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa-solid fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>${message}`;
  document.body.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Auto remove
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Utility: Debounce
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func.apply(this, args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

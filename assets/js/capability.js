/* =====================================================
   AI Capability Center - Page Script
   AI Capability Open Platform - Sprint 02
   ===================================================== */

let currentView = 'table'; // 'table' or 'card'
let currentPage = 1;
const pageSize = 10;
let filteredData = [];
let currentFilters = {
  keyword: '',
  type: '',
  status: '',
  owner: ''
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  await loadCapabilityPage();
});

/**
 * Load and render the capability page
 */
async function loadCapabilityPage() {
  const data = await loadMockData('capability');
  if (!data) {
    document.getElementById('app-content').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div class="empty-state-title">数据加载失败</div>
        <div class="empty-state-desc">请检查Mock数据是否正确</div>
      </div>
    `;
    return;
  }

  // Store data globally for access
  window.capabilityData = data;

  // Initialize filtered data
  filteredData = [...data.tableData];

  // Render all sections
  renderPageHeader(data);
  renderOverview(data.overview);
  renderCategoryStats(data.categoryStats);
  renderCapabilityList();
  renderPagination();
}

/**
 * Render page header with actions
 */
function renderPageHeader(data) {
  // Header is already in HTML, just add action handlers
  document.getElementById('btn-create-capability')?.addEventListener('click', () => openCreateModal());
  document.getElementById('btn-import-capability')?.addEventListener('click', () => showToast('导入功能开发中', 'info'));
  document.getElementById('btn-batch-manage')?.addEventListener('click', () => showToast('批量管理功能开发中', 'info'));
}

/**
 * Render overview statistics cards
 */
function renderOverview(overview) {
  const container = document.getElementById('overview-container');
  if (!container) return;

  container.innerHTML = `
    <div class="overview-card total">
      <div class="overview-icon total"><i class="fa-solid fa-cube"></i></div>
      <div class="overview-content">
        <div class="overview-label">AI能力总数</div>
        <div class="overview-value">${formatNumber(overview.totalCapabilities)}</div>
        <div class="overview-trend up">
          <i class="fa-solid fa-arrow-up"></i> 12% 较上月
        </div>
      </div>
    </div>
    <div class="overview-card published">
      <div class="overview-icon published"><i class="fa-solid fa-check-circle"></i></div>
      <div class="overview-content">
        <div class="overview-label">已发布能力</div>
        <div class="overview-value">${formatNumber(overview.publishedCapabilities)}</div>
        <div class="overview-trend up">
          <i class="fa-solid fa-arrow-up"></i> 8% 较上月
        </div>
      </div>
    </div>
    <div class="overview-card draft">
      <div class="overview-icon draft"><i class="fa-solid fa-file-lines"></i></div>
      <div class="overview-content">
        <div class="overview-label">草稿能力</div>
        <div class="overview-value">${formatNumber(overview.draftCapabilities)}</div>
        <div class="overview-trend neutral">
          <i class="fa-solid fa-minus"></i> 无变化
        </div>
      </div>
    </div>
    <div class="overview-card deprecated">
      <div class="overview-icon deprecated"><i class="fa-solid fa-pause-circle"></i></div>
      <div class="overview-content">
        <div class="overview-label">停用能力</div>
        <div class="overview-value">${formatNumber(overview.deprecatedCapabilities)}</div>
        <div class="overview-trend down">
          <i class="fa-solid fa-arrow-down"></i> 2 个已优化
        </div>
      </div>
    </div>
  `;
}

/**
 * Render category statistics cards
 */
function renderCategoryStats(categories) {
  const container = document.getElementById('category-container');
  if (!container) return;

  container.innerHTML = categories.map(cat => `
    <div class="category-stat-card ${cat.color}" data-type="${cat.type}" onclick="filterByType('${cat.type}')">
      <div class="category-stat-icon"><i class="fa-solid ${cat.icon}"></i></div>
      <div class="category-stat-label">${cat.label}</div>
      <div class="category-stat-count">${cat.count}</div>
      <div class="category-stat-percentage">${cat.percentage}%</div>
      <div class="category-stat-trend ${cat.trend > 0 ? 'up' : cat.trend < 0 ? 'down' : 'neutral'}">
        ${cat.trend > 0 ? '<i class="fa-solid fa-arrow-up"></i>' : cat.trend < 0 ? '<i class="fa-solid fa-arrow-down"></i>' : '<i class="fa-solid fa-minus"></i>'}
        ${cat.trend > 0 ? '+' : ''}${cat.trend}% 本月
      </div>
      ${cat.status === 'coming' ? '<div class="category-stat-badge">即将上线</div>' : ''}
    </div>
  `).join('');
}

/**
 * Render capability list (table or card view)
 */
function renderCapabilityList() {
  const container = document.getElementById('capability-list-container');
  if (!container) return;

  // Apply filters
  applyFilters();

  // Get paginated data
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageData = filteredData.slice(start, end);

  // Update result count
  const countEl = document.getElementById('result-count');
  if (countEl) {
    countEl.textContent = `共 ${filteredData.length} 个能力`;
  }

  if (currentView === 'table') {
    renderTableView(container, pageData);
  } else {
    renderCardView(container, pageData);
  }
}

/**
 * Render table view
 */
function renderTableView(container, data) {
  container.innerHTML = `
    <div class="table-container">
      <div class="table-wrapper">
        <table class="capability-table">
          <thead>
            <tr>
              <th>能力名称</th>
              <th>能力类型</th>
              <th>所属分类</th>
              <th>版本</th>
              <th>负责人</th>
              <th>调用次数</th>
              <th>状态</th>
              <th>更新时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(cap => `
              <tr data-id="${cap.id}">
                <td>
                  <div class="capability-name">${cap.name}</div>
                  <div class="capability-code">${cap.code}</div>
                </td>
                <td><span class="tag tag-primary type-${cap.type.toLowerCase()}">${cap.type}</span></td>
                <td>${cap.category}</td>
                <td>v${cap.version}</td>
                <td>${cap.owner}</td>
                <td>${cap.calls > 0 ? formatNumber(cap.calls) : '-'}</td>
                <td><span class="status-tag ${cap.status}">${getStatusText(cap.status)}</span></td>
                <td>${cap.updatedAt}</td>
                <td>
                  <div class="table-operations">
                    <button class="btn btn-ghost btn-sm" onclick="viewCapability('${cap.id}')" title="查看">
                      <i class="fa-solid fa-eye"></i>
                    </button>
                    <button class="btn btn-ghost btn-sm" onclick="editCapability('${cap.id}')" title="编辑">
                      <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="btn btn-ghost btn-sm" onclick="togglePublish('${cap.id}')" title="${cap.status === 'published' ? '停用' : '发布'}">
                      <i class="fa-solid ${cap.status === 'published' ? 'fa-pause' : 'fa-play'}"></i>
                    </button>
                    <div class="dropdown">
                      <button class="btn btn-ghost btn-sm dropdown-toggle" onclick="toggleDropdown(event, '${cap.id}')">
                        <i class="fa-solid fa-ellipsis"></i>
                      </button>
                      <div class="dropdown-menu" id="dropdown-${cap.id}">
                        <div class="dropdown-item" onclick="duplicateCapability('${cap.id}')">
                          <i class="fa-solid fa-copy"></i> 复制
                        </div>
                        <div class="dropdown-item" onclick="viewVersion('${cap.id}')">
                          <i class="fa-solid fa-code-branch"></i> 版本历史
                        </div>
                        <div class="dropdown-divider"></div>
                        <div class="dropdown-item danger" onclick="deleteCapability('${cap.id}')">
                          <i class="fa-solid fa-trash"></i> 删除
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/**
 * Render card view
 */
function renderCardView(container, data) {
  const cardData = window.capabilityData?.cardData || data;

  container.innerHTML = `
    <div class="card-grid">
      ${data.map(cap => {
        const cardInfo = cardData.find(c => c.id === cap.id) || cap;
        return `
          <div class="capability-card" data-id="${cap.id}" onclick="viewCapability('${cap.id}')">
            <div class="capability-card-header">
              <div class="capability-card-icon ${cap.type.toLowerCase()}">
                <i class="fa-solid ${getTypeIcon(cap.type)}"></i>
              </div>
              <div class="capability-card-info">
                <div class="capability-card-name">${cap.name}</div>
                <div class="capability-card-version">v${cap.version}</div>
              </div>
              <div class="capability-card-status">
                <span class="status-tag ${cap.status}">${getStatusText(cap.status)}</span>
              </div>
            </div>
            <div class="capability-card-desc">${cap.description || cardInfo.description || ''}</div>
            <div class="capability-card-tags">
              ${(cardInfo.tags || []).slice(0, 3).map(tag => `
                <span class="capability-card-tag">${tag}</span>
              `).join('')}
            </div>
            <div class="capability-card-meta">
              <div class="capability-card-stats">
                <div class="capability-card-stat">
                  <span class="capability-card-stat-value">${cap.calls > 0 ? formatNumber(cap.calls) : '0'}</span>
                  <span class="capability-card-stat-label">调用</span>
                </div>
                <div class="capability-card-stat">
                  <span class="capability-card-stat-value">v${cap.version}</span>
                  <span class="capability-card-stat-label">版本</span>
                </div>
              </div>
              <div class="capability-card-owner">
                <i class="fa-solid fa-user"></i> ${cap.owner}
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

/**
 * Render pagination
 */
function renderPagination() {
  const container = document.getElementById('pagination-container');
  if (!container) return;

  const totalPages = Math.ceil(filteredData.length / pageSize);
  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, filteredData.length);

  let paginationHtml = `
    <div class="pagination-info">
      显示第 <strong>${start}</strong> 到 <strong>${end}</strong> 个，共 <strong>${filteredData.length}</strong> 个能力
    </div>
    <div class="pagination-controls">
      <button class="pagination-btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
        <i class="fa-solid fa-chevron-left"></i>
      </button>
  `;

  // Page numbers
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage < maxVisiblePages - 1) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  if (startPage > 1) {
    paginationHtml += `<button class="pagination-btn" onclick="goToPage(1)">1</button>`;
    if (startPage > 2) {
      paginationHtml += `<span class="pagination-ellipsis">...</span>`;
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    paginationHtml += `
      <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>
    `;
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      paginationHtml += `<span class="pagination-ellipsis">...</span>`;
    }
    paginationHtml += `<button class="pagination-btn" onclick="goToPage(${totalPages})">${totalPages}</button>`;
  }

  paginationHtml += `
      <button class="pagination-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
        <i class="fa-solid fa-chevron-right"></i>
      </button>
    </div>
  `;

  container.innerHTML = paginationHtml;
}

/**
 * Apply filters to data
 */
function applyFilters() {
  filteredData = window.capabilityData?.tableData?.filter(cap => {
    // Keyword filter
    if (currentFilters.keyword) {
      const keyword = currentFilters.keyword.toLowerCase();
      if (!cap.name.toLowerCase().includes(keyword) &&
          !cap.code.toLowerCase().includes(keyword) &&
          !cap.description?.toLowerCase().includes(keyword)) {
        return false;
      }
    }

    // Type filter
    if (currentFilters.type && cap.type !== currentFilters.type) {
      return false;
    }

    // Status filter
    if (currentFilters.status && cap.status !== currentFilters.status) {
      return false;
    }

    // Owner filter
    if (currentFilters.owner && cap.owner !== currentFilters.owner) {
      return false;
    }

    return true;
  }) || [];

  // Reset to page 1 when filter changes
  currentPage = 1;
}

/**
 * Filter by category type
 */
function filterByType(type) {
  // Toggle type filter
  if (currentFilters.type === type) {
    currentFilters.type = '';
  } else {
    currentFilters.type = type;
  }

  // Update active state
  document.querySelectorAll('.category-stat-card').forEach(card => {
    card.classList.toggle('active', card.dataset.type === currentFilters.type);
  });

  renderCapabilityList();
  renderPagination();
}

/**
 * View capability details in drawer
 */
function viewCapability(id) {
  const data = window.capabilityData;
  const cap = data.tableData.find(c => c.id === id);
  const detail = data.detail;
  const versions = data.version;
  const recentInvokes = data.recentInvoke;

  if (!cap) return;

  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('drawer-overlay');

  document.getElementById('drawer-title').textContent = cap.name;

  document.getElementById('drawer-body').innerHTML = `
    <!-- Basic Info Section -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-info-circle"></i> 基本信息
      </div>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">能力编码</span>
          <span class="detail-value mono">${cap.code}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">能力类型</span>
          <span class="detail-value"><span class="tag tag-primary">${cap.type}</span></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">所属分类</span>
          <span class="detail-value">${cap.category}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">当前版本</span>
          <span class="detail-value">v${cap.version}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">负责人</span>
          <span class="detail-value">${cap.owner}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">状态</span>
          <span class="detail-value"><span class="status-tag ${cap.status}">${getStatusText(cap.status)}</span></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">调用次数</span>
          <span class="detail-value">${cap.calls > 0 ? formatNumber(cap.calls) : '0'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">平均延迟</span>
          <span class="detail-value">${cap.calls > 0 ? cap.calls + 'ms' : '-'}</span>
        </div>
        <div class="detail-item full-width">
          <span class="detail-label">能力描述</span>
          <span class="detail-value">${detail.description}</span>
        </div>
      </div>
    </div>

    <!-- Prompt Config Section -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-terminal"></i> Prompt配置
      </div>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">默认模型</span>
          <span class="detail-value">${detail.model}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Prompt模板</span>
          <span class="detail-value">${detail.promptTemplate}</span>
        </div>
      </div>
    </div>

    <!-- Bindings Section -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-link"></i> 绑定配置
      </div>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">绑定知识库</span>
          <span class="detail-value">${detail.knowledgeBase || '未绑定'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">MCP服务</span>
          <span class="detail-value">${detail.mcpEnabled ? '已启用' : '未启用'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">API开放</span>
          <span class="detail-value">${detail.apiEnabled ? '已开放' : '未开放'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">SDK开放</span>
          <span class="detail-value">${detail.sdkEnabled ? '已开放' : '未开放'}</span>
        </div>
      </div>
    </div>

    <!-- Version History Section -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-code-branch"></i> 版本历史
      </div>
      <div class="version-list">
        ${versions.map(v => `
          <div class="version-item ${v.status === 'current' ? 'current' : ''}">
            <div class="version-dot"></div>
            <div class="version-content">
              <div class="version-header">
                <span class="version-number">v${v.version}</span>
                <span class="version-time">${v.time}</span>
              </div>
              <div class="version-changes">${v.changes}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Recent Invocations Section -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-list"></i> 最近调用
      </div>
      <div class="invoke-list">
        ${recentInvokes.map(inv => `
          <div class="invoke-item">
            <span class="invoke-app">${inv.app}</span>
            <span class="invoke-meta">
              <span>${inv.tokens} tokens</span>
              <span>${inv.latency}ms</span>
              <span class="invoke-result ${inv.result}">${inv.result === 'success' ? '成功' : '失败'}</span>
            </span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Show drawer
  overlay.classList.add('show');
  drawer.classList.add('show');

  // Setup drawer close handlers
  document.getElementById('drawer-close')?.addEventListener('click', closeDrawer);
  overlay?.addEventListener('click', closeDrawer);
}

/**
 * Close drawer
 */
function closeDrawer() {
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('drawer-overlay');
  drawer?.classList.remove('show');
  overlay?.classList.remove('show');
}

/**
 * Edit capability
 */
function editCapability(id) {
  const cap = window.capabilityData?.tableData?.find(c => c.id === id);
  if (!cap) return;

  showToast(`编辑能力: ${cap.name}`, 'info');
  // In real app, would open edit modal
}

/**
 * Toggle publish status
 */
function togglePublish(id) {
  const cap = window.capabilityData?.tableData?.find(c => c.id === id);
  if (!cap) return;

  if (cap.status === 'published') {
    showToast(`已停用能力: ${cap.name}`, 'info');
  } else {
    showToast(`已发布能力: ${cap.name}`, 'success');
  }

  // Toggle local state (mock only)
  cap.status = cap.status === 'published' ? 'draft' : 'published';
  renderCapabilityList();
}

/**
 * Duplicate capability
 */
function duplicateCapability(id) {
  const cap = window.capabilityData?.tableData?.find(c => c.id === id);
  if (!cap) return;

  closeAllDropdowns();
  showToast(`已复制能力: ${cap.name}`, 'success');
}

/**
 * View version history
 */
function viewVersion(id) {
  closeAllDropdowns();
  viewCapability(id);
}

/**
 * Delete capability
 */
function deleteCapability(id) {
  const cap = window.capabilityData?.tableData?.find(c => c.id === id);
  if (!cap) return;

  closeAllDropdowns();

  if (confirm(`确定要删除能力"${cap.name}"吗？此操作不可恢复。`)) {
    showToast(`已删除能力: ${cap.name}`, 'success');
    // In real app, would delete from data
  }
}

/**
 * Toggle dropdown menu
 */
function toggleDropdown(event, id) {
  event.stopPropagation();
  closeAllDropdowns();

  const menu = document.getElementById(`dropdown-${id}`);
  menu?.classList.toggle('show');
}

/**
 * Close all dropdown menus
 */
function closeAllDropdowns() {
  document.querySelectorAll('.dropdown-menu').forEach(menu => {
    menu.classList.remove('show');
  });
}

/**
 * Open create capability modal
 */
function openCreateModal() {
  const modal = document.getElementById('create-modal');
  const overlay = document.getElementById('modal-overlay');

  // Populate selects
  const typeSelect = document.getElementById('cap-type');
  const categorySelect = document.getElementById('cap-category');
  const ownerSelect = document.getElementById('cap-owner');
  const modelSelect = document.getElementById('cap-model');

  if (typeSelect) typeSelect.innerHTML = window.capabilityData?.capabilityTypes?.map(t => `<option value="${t}">${t}</option>`).join('') || '';
  if (categorySelect) categorySelect.innerHTML = ['数据治理', '数据检索', '运营支持', '开发支持', '数据安全'].map(c => `<option value="${c}">${c}</option>`).join('');
  if (ownerSelect) ownerSelect.innerHTML = window.capabilityData?.owners?.map(o => `<option value="${o}">${o}</option>`).join('') || '';
  if (modelSelect) modelSelect.innerHTML = ['GPT-4o', 'Claude-3.5-Sonnet', 'Qwen-Max', 'ERNIE-4', 'DeepSeek-V2'].map(m => `<option value="${m}">${m}</option>`).join('');

  overlay?.classList.add('show');
  modal?.classList.add('show');

  // Setup close handlers
  document.getElementById('modal-close')?.addEventListener('click', closeCreateModal);
  document.getElementById('modal-cancel')?.addEventListener('click', closeCreateModal);
  overlay?.addEventListener('click', closeCreateModal);
  document.getElementById('modal-confirm')?.addEventListener('click', submitCreateForm);
}

/**
 * Close create modal
 */
function closeCreateModal() {
  const modal = document.getElementById('create-modal');
  const overlay = document.getElementById('modal-overlay');

  modal?.classList.remove('show');
  overlay?.classList.remove('show');

  // Reset form
  document.getElementById('create-form')?.reset();
}

/**
 * Submit create form
 */
function submitCreateForm() {
  const name = document.getElementById('cap-name')?.value;
  const code = document.getElementById('cap-code')?.value;
  const type = document.getElementById('cap-type')?.value;

  if (!name || !code) {
    showToast('请填写必填字段', 'error');
    return;
  }

  showToast(`能力"${name}"创建成功`, 'success');
  closeCreateModal();

  // In real app, would add to data and re-render
}

/**
 * Switch view mode
 */
function switchView(view) {
  currentView = view;

  // Update toggle buttons
  document.querySelectorAll('.view-toggle-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  renderCapabilityList();
}

/**
 * Go to specific page
 */
function goToPage(page) {
  const totalPages = Math.ceil(filteredData.length / pageSize);
  if (page < 1 || page > totalPages) return;

  currentPage = page;
  renderCapabilityList();
  renderPagination();
}

/**
 * Handle filter changes
 */
function handleFilterChange() {
  currentFilters.keyword = document.getElementById('filter-keyword')?.value || '';
  currentFilters.type = document.getElementById('filter-type')?.value || '';
  currentFilters.status = document.getElementById('filter-status')?.value || '';
  currentFilters.owner = document.getElementById('filter-owner')?.value || '';

  renderCapabilityList();
  renderPagination();
}

/**
 * Reset filters
 */
function resetFilters() {
  currentFilters = { keyword: '', type: '', status: '', owner: '' };

  document.getElementById('filter-keyword').value = '';
  document.getElementById('filter-type').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-owner').value = '';

  // Reset category active state
  document.querySelectorAll('.category-stat-card').forEach(card => {
    card.classList.remove('active');
  });

  renderCapabilityList();
  renderPagination();
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-times-circle' : 'fa-info-circle'}"></i>
    <span>${message}</span>
  `;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

/**
 * Format number with thousands separator
 */
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Get status display text
 */
function getStatusText(status) {
  const statusMap = {
    'published': '已发布',
    'draft': '草稿',
    'testing': '测试中',
    'deprecated': '已停用',
    'archived': '已归档'
  };
  return statusMap[status] || status;
}

/**
 * Get icon for capability type
 */
function getTypeIcon(type) {
  const iconMap = {
    'Prompt': 'fa-terminal',
    'Workflow': 'fa-diagram-project',
    'Knowledge': 'fa-book',
    'Model': 'fa-microchip',
    'MCP': 'fa-plug',
    'Agent': 'fa-robot'
  };
  return iconMap[type] || 'fa-cube';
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
 * Highlight active menu item
 */
function highlightActiveMenu() {
  const currentPage = window.location.pathname.split('/').pop() || 'capability.html';
  document.querySelectorAll('.sidebar-item').forEach(item => {
    const href = item.getAttribute('href');
    if (href && href.includes('capability')) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

// Close dropdowns when clicking outside
document.addEventListener('click', closeAllDropdowns);

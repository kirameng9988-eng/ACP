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
  // 「新建AI能力」按钮已移至列表上方工具栏
  document.getElementById('btn-create-capability')?.addEventListener('click', () => openCreateModal());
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
      </div>
    </div>
    <div class="overview-card published">
      <div class="overview-icon published"><i class="fa-solid fa-check-circle"></i></div>
      <div class="overview-content">
        <div class="overview-label">已发布能力</div>
        <div class="overview-value">${formatNumber(overview.publishedCapabilities)}</div>
      </div>
    </div>
    <div class="overview-card draft">
      <div class="overview-icon draft"><i class="fa-solid fa-file-lines"></i></div>
      <div class="overview-content">
        <div class="overview-label">草稿能力</div>
        <div class="overview-value">${formatNumber(overview.draftCapabilities)}</div>
      </div>
    </div>
    <div class="overview-card deprecated">
      <div class="overview-icon deprecated"><i class="fa-solid fa-pause-circle"></i></div>
      <div class="overview-content">
        <div class="overview-label">停用能力</div>
        <div class="overview-value">${formatNumber(overview.deprecatedCapabilities)}</div>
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
  if (!cap) return;

  const cardInfo = (data.cardData || []).find(c => c.id === id) || {};
  const detail = data.detail || {};
  const recentInvokes = data.recentInvoke || [];

  const description = cap.description || cardInfo.description || '—';
  const model = cap.model || detail.model || '—';
  const versions = cap.versions || [{ version: cap.version, time: cap.publishTime || cap.updatedAt, changes: '当前版本', status: 'current' }];

  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('drawer-overlay');

  document.getElementById('drawer-title').textContent = cap.name;

  // 按类型生成"来源/实现"区块
  let sourceSection = '';
  if (cap.type === 'Workflow' && cap.sourceName) {
    sourceSection = `
      <div class="drawer-section">
        <div class="drawer-section-title"><i class="fa-solid fa-diagram-project"></i> 编排来源</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">来源工作流</span>
              <span class="detail-value">${cap.sourceName}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">工作流版本</span>
              <span class="detail-value">v${cap.version}</span>
            </div>
            <div class="detail-item full-width">
              <span class="detail-label">操作</span>
              <span class="detail-value">
                <button class="btn btn-ghost btn-sm" onclick="openWorkflow('${cap.sourceId || ''}')">
                  <i class="fa-solid fa-arrow-up-right-from-square"></i> 查看工作流编排
                </button>
              </span>
            </div>
          </div>
      </div>`;
  } else if (cap.type === 'Prompt') {
    sourceSection = `
      <div class="drawer-section">
        <div class="drawer-section-title"><i class="fa-solid fa-terminal"></i> Prompt配置</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">默认模型</span>
              <span class="detail-value">${model}</span>
            </div>
            <div class="detail-item full-width">
              <span class="detail-label">Prompt模板</span>
              <span class="detail-value">${cap.promptTemplate || detail.promptTemplate || '—'}</span>
            </div>
          </div>
      </div>`;
  } else if (cap.type === 'Knowledge') {
    sourceSection = `
      <div class="drawer-section">
        <div class="drawer-section-title"><i class="fa-solid fa-book"></i> 知识库配置</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">绑定知识库</span>
              <span class="detail-value">${cap.sourceName || detail.knowledgeBase || '未绑定'}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">默认模型</span>
              <span class="detail-value">${model}</span>
            </div>
          </div>
      </div>`;
  } else if (cap.type === 'MCP') {
    sourceSection = `
      <div class="drawer-section">
        <div class="drawer-section-title"><i class="fa-solid fa-plug"></i> MCP配置</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">MCP服务</span>
              <span class="detail-value">${cap.sourceName || '—'}</span>
            </div>
          </div>
      </div>`;
  } else if (cap.type === 'Model') {
    sourceSection = `
      <div class="drawer-section">
        <div class="drawer-section-title"><i class="fa-solid fa-microchip"></i> 模型配置</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">基础模型</span>
              <span class="detail-value">${model}</span>
            </div>
          </div>
      </div>`;
  }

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
          <span class="detail-value">${formatNumber(cap.calls)}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">平均延迟</span>
          <span class="detail-value">${formatLatency(cap.avgLatency)}</span>
        </div>
        <div class="detail-item full-width">
          <span class="detail-label">能力描述</span>
          <span class="detail-value">${description}</span>
        </div>
      </div>
    </div>

    ${sourceSection}

    <!-- Bindings Section -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-link"></i> 开放配置
      </div>
      <div class="detail-grid">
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
  overlay?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDrawer();
  });
}

/**
 * Format latency (ms / s)
 */
function formatLatency(ms) {
  if (!ms && ms !== 0) return '—';
  if (ms >= 1000) return (ms / 1000).toFixed(1) + 's';
  return ms + 'ms';
}

/**
 * Open the source workflow in the orchestration studio
 */
function openWorkflow(workflowId) {
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'navigate', url: 'pages/ai-build/workflow.html', workflowId }, '*');
  }
  showToast('正在跳转至能力编排…', 'info');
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
    // 已发布 → 停用
    cap.status = 'draft';
    showToast(`已停用能力: ${cap.name}`, 'info');
    renderCapabilityList();
  } else {
    // 未发布 → 走发布流程（需填写版本号 + 版本描述）
    openPublishModal(id);
  }
}

/**
 * Open publish modal
 */
let _publishingCapId = null;
function openPublishModal(id) {
  const cap = window.capabilityData?.tableData?.find(c => c.id === id);
  if (!cap) return;
  _publishingCapId = id;

  document.getElementById('publish-cap-name').textContent = `${cap.name}（${cap.code}）`;
  // 默认版本号：在当前版本基础上递增 patch
  const cur = (cap.version || '1.0.0').split('.').map(n => parseInt(n, 10) || 0);
  cur[2] = (cur[2] || 0) + 1;
  document.getElementById('publish-version').value = cur.join('.');
  document.getElementById('publish-desc').value = '';

  document.getElementById('publish-modal-overlay')?.classList.add('show');
  document.getElementById('publish-modal')?.classList.add('show');

  if (!window._publishModalBound) {
    document.getElementById('publish-modal-close')?.addEventListener('click', closePublishModal);
    document.getElementById('publish-cancel')?.addEventListener('click', closePublishModal);
    document.getElementById('publish-confirm')?.addEventListener('click', confirmPublish);
    document.getElementById('publish-modal-overlay')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closePublishModal();
    });
    window._publishModalBound = true;
  }
}

/**
 * Close publish modal
 */
function closePublishModal() {
  document.getElementById('publish-modal')?.classList.remove('show');
  document.getElementById('publish-modal-overlay')?.classList.remove('show');
  _publishingCapId = null;
}

/**
 * Confirm publish
 */
function confirmPublish() {
  const version = document.getElementById('publish-version')?.value.trim();
  const desc = document.getElementById('publish-desc')?.value.trim();

  if (!version) { showToast('请填写版本号', 'error'); return; }
  if (!desc) { showToast('请填写版本描述', 'error'); return; }

  const cap = window.capabilityData?.tableData?.find(c => c.id === _publishingCapId);
  if (!cap) { closePublishModal(); return; }

  // 旧版本标记为 previous
  (cap.versions || []).forEach(v => { if (v.status === 'current') v.status = 'previous'; });
  if (!cap.versions) cap.versions = [];
  cap.versions.unshift({ version, time: formatNow(), changes: desc, status: 'current' });

  cap.version = version;
  cap.status = 'published';
  cap.publishTime = formatNow();
  cap.updatedAt = formatNow();

  showToast(`能力「${cap.name}」v${version} 已发布`, 'success');
  closePublishModal();
  closeDrawer();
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
  const workflowSelect = document.getElementById('cap-workflow');
  const knowledgeSelect = document.getElementById('cap-knowledge');

  if (typeSelect) typeSelect.innerHTML = '<option value="">请选择</option>' + (window.capabilityData?.capabilityTypes?.map(t => `<option value="${t}">${t}</option>`).join('') || '');
  if (categorySelect) categorySelect.innerHTML = '<option value="">请选择</option>' + (window.capabilityData?.categories?.map(c => `<option value="${c}">${c}</option>`).join('') || '');
  if (ownerSelect) ownerSelect.innerHTML = '<option value="">请选择</option>' + (window.capabilityData?.owners?.map(o => `<option value="${o}">${o}</option>`).join('') || '');
  if (modelSelect) modelSelect.innerHTML = '<option value="">请选择</option>' + ['GPT-4o', 'Claude-3.5-Sonnet', 'Qwen-Max', 'ERNIE-4', 'DeepSeek-V2'].map(m => `<option value="${m}">${m}</option>`).join('');
  if (workflowSelect) workflowSelect.innerHTML = '<option value="">请选择已编排的工作流</option>' + (window.capabilityData?.availableWorkflows?.map(w => `<option value="${w.id}" data-name="${w.name}" data-version="${w.version}">${w.name} (v${w.version})</option>`).join('') || '');
  if (knowledgeSelect) knowledgeSelect.innerHTML = '<option value="">请选择知识库</option>' + ['政企数据标准库', '行业法规库', '数据安全知识库'].map(k => `<option value="${k}">${k}</option>`).join('');

  // Reset form & visibility
  document.getElementById('create-form')?.reset();
  document.getElementById('cap-version').value = '1.0.0';
  handleTypeChange();
  handlePublishChange();

  overlay?.classList.add('show');
  modal?.classList.add('show');

  // Bind close handlers only once
  if (!window._capModalBound) {
    document.getElementById('modal-close')?.addEventListener('click', closeCreateModal);
    document.getElementById('modal-cancel')?.addEventListener('click', closeCreateModal);
    document.getElementById('modal-confirm')?.addEventListener('click', submitCreateForm);
    // 仅点击遮罩本身关闭，避免内部事件冒泡误关
    document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeCreateModal();
    });
    window._capModalBound = true;
  }
}

/**
 * Adapt binding fields by capability type
 */
function handleTypeChange() {
  const type = document.getElementById('cap-type')?.value || '';
  const fields = ['workflow', 'prompt', 'knowledge', 'model', 'mcp', 'agent'];
  fields.forEach(f => {
    const el = document.getElementById(`binding-${f}`);
    if (el) el.classList.toggle('hidden', f !== type.toLowerCase());
  });
}

/**
 * Show/hide version fields by publish checkbox
 */
function handlePublishChange() {
  const checked = document.getElementById('cap-immediate-publish')?.checked;
  const group = document.getElementById('publish-version-group');
  if (group) group.classList.toggle('hidden', !checked);
}

/**
 * Close create modal
 */
function closeCreateModal() {
  const modal = document.getElementById('create-modal');
  const overlay = document.getElementById('modal-overlay');

  modal?.classList.remove('show');
  overlay?.classList.remove('show');
}

/**
 * Submit create form
 */
function submitCreateForm() {
  const name = document.getElementById('cap-name')?.value.trim();
  const code = document.getElementById('cap-code')?.value.trim();
  const type = document.getElementById('cap-type')?.value;
  const category = document.getElementById('cap-category')?.value;
  const owner = document.getElementById('cap-owner')?.value;
  const model = document.getElementById('cap-model')?.value;
  const description = document.getElementById('cap-description')?.value.trim();
  const immediatePublish = document.getElementById('cap-immediate-publish')?.checked;

  if (!name || !code || !type) {
    showToast('请填写必填字段（名称、编码、类型）', 'error');
    return;
  }

  // 校验类型相关绑定
  if (type === 'Workflow') {
    const wf = document.getElementById('cap-workflow')?.value;
    if (!wf) { showToast('请选择要绑定的工作流', 'error'); return; }
  } else if (type === 'Prompt') {
    const prompt = document.getElementById('cap-prompt')?.value.trim();
    if (!prompt) { showToast('请填写Prompt模板', 'error'); return; }
  } else if (type === 'Knowledge') {
    const kb = document.getElementById('cap-knowledge')?.value;
    if (!kb) { showToast('请选择知识库', 'error'); return; }
  } else if (type === 'MCP') {
    const mcp = document.getElementById('cap-mcp-name')?.value.trim();
    if (!mcp) { showToast('请填写MCP服务标识', 'error'); return; }
  }

  // 发布需校验版本信息
  let version = '1.0.0';
  let versionDesc = '';
  if (immediatePublish) {
    version = document.getElementById('cap-version')?.value.trim() || '1.0.0';
    versionDesc = document.getElementById('cap-version-desc')?.value.trim();
    if (!versionDesc) {
      showToast('发布时请填写版本描述', 'error');
      return;
    }
  }

  // 组装新能力对象
  const newCap = {
    id: 'cap-' + Date.now(),
    name,
    code,
    type,
    category: category || '未分类',
    version,
    owner: owner || '—',
    publishTime: immediatePublish ? formatNow() : '-',
    calls: 0,
    status: immediatePublish ? 'published' : 'draft',
    updatedAt: formatNow(),
    description: description || '',
    model: model || '',
    versions: immediatePublish
      ? [{ version, time: formatNow(), changes: versionDesc, status: 'current' }]
      : [{ version, time: formatNow(), changes: '草稿创建', status: 'current' }]
  };

  // 类型相关来源信息
  if (type === 'Workflow') {
    const wfSel = document.getElementById('cap-workflow');
    const opt = wfSel?.options[wfSel.selectedIndex];
    newCap.sourceType = 'workflow';
    newCap.sourceId = wfSel.value;
    newCap.sourceName = opt?.dataset.name || '';
  } else if (type === 'Prompt') {
    newCap.promptTemplate = document.getElementById('cap-prompt')?.value.trim();
  } else if (type === 'Knowledge') {
    newCap.sourceType = 'knowledge';
    newCap.sourceName = document.getElementById('cap-knowledge')?.value;
  } else if (type === 'MCP') {
    newCap.sourceType = 'mcp';
    newCap.sourceName = document.getElementById('cap-mcp-name')?.value.trim();
  }

  // 写入数据并刷新
  window.capabilityData?.tableData?.unshift(newCap);
  window.capabilityData?.cardData?.unshift({
    id: newCap.id,
    name: newCap.name,
    description: newCap.description,
    type: newCap.type,
    tags: [newCap.type, newCap.category].filter(Boolean),
    calls: 0,
    version: newCap.version,
    owner: newCap.owner,
    status: newCap.status
  });

  showToast(`能力「${name}」${immediatePublish ? '已发布' : '已保存为草稿'}`, 'success');
  closeCreateModal();
  currentPage = 1;
  renderCapabilityList();
  renderPagination();
}

/**
 * Format current time as YYYY-MM-DD HH:mm
 */
function formatNow() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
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

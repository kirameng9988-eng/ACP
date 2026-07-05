/* =====================================================
   Knowledge Studio - Page Script
   AI Capability Open Platform - Sprint 05
   ===================================================== */

let currentKnowledgeBase = null;
let currentDocuments = [];
let currentChunks = [];
let currentFilter = {
  keyword: '',
  status: '',
  format: ''
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  await loadKnowledgePage();
});

/**
 * Load and render the knowledge page
 */
async function loadKnowledgePage() {
  const data = await loadMockData('knowledge');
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

  // Store data globally
  window.knowledgeData = data;

  // Render all sections
  renderOverview(data.overview);
  renderLifecycle(data.lifecycle);
  renderKnowledgeLibrary(data.knowledgeBases);

  // Select first knowledge base by default
  if (data.knowledgeBases.length > 0) {
    selectKnowledgeBase(data.knowledgeBases[0].id);
  }

  renderRAGTest(data.ragTest);
  renderRelationGraph(data.relationGraph);
}

/**
 * Render overview statistics cards
 */
function renderOverview(overview) {
  const container = document.getElementById('overview-container');
  if (!container) return;

  container.innerHTML = `
    <div class="overview-card bases">
      <div class="overview-icon bases"><i class="fa-solid fa-database"></i></div>
      <div class="overview-content">
        <div class="overview-label">知识库数量</div>
        <div class="overview-value">${overview.totalKnowledgeBases}</div>
        <div class="overview-trend up">
          <i class="fa-solid fa-plus"></i> 新增 1 个
        </div>
      </div>
    </div>
    <div class="overview-card docs">
      <div class="overview-icon docs"><i class="fa-solid fa-file-alt"></i></div>
      <div class="overview-content">
        <div class="overview-label">文档数量</div>
        <div class="overview-value">${formatNumber(overview.totalDocuments)}</div>
        <div class="overview-trend up">
          <i class="fa-solid fa-arrow-up"></i> 3.2% 较上月
        </div>
      </div>
    </div>
    <div class="overview-card chunks">
      <div class="overview-icon chunks"><i class="fa-solid fa-layer-group"></i></div>
      <div class="overview-content">
        <div class="overview-label">Chunk数量</div>
        <div class="overview-value">${formatNumber(overview.totalChunks)}</div>
        <div class="overview-trend up">
          <i class="fa-solid fa-arrow-up"></i> 5.8% 较上月
        </div>
      </div>
    </div>
    <div class="overview-card embedding">
      <div class="overview-icon embedding"><i class="fa-solid fa-brain"></i></div>
      <div class="overview-content">
        <div class="overview-label">Embedding完成率</div>
        <div class="overview-value">${overview.embeddingCompletionRate}%</div>
        <div class="overview-trend up">
          <i class="fa-solid fa-check"></i> 已完成
        </div>
      </div>
    </div>
    <div class="overview-card calls">
      <div class="overview-icon calls"><i class="fa-solid fa-satellite-dish"></i></div>
      <div class="overview-content">
        <div class="overview-label">知识调用次数</div>
        <div class="overview-value">${formatNumber(overview.totalKnowledgeCalls)}</div>
        <div class="overview-trend up">
          <i class="fa-solid fa-arrow-up"></i> 12.5% 较上月
        </div>
      </div>
    </div>
  `;
}

/**
 * Render knowledge lifecycle
 */
function renderLifecycle(lifecycle) {
  const container = document.getElementById('lifecycle-container');
  if (!container) return;

  container.innerHTML = `
    <div class="lifecycle-title">
      <i class="fa-solid fa-sync"></i> 知识生命周期
    </div>
    <div class="lifecycle-steps">
      ${lifecycle.map((step, index) => `
        <div class="lifecycle-step ${step.completed ? 'completed' : ''} ${step.active && !step.completed ? 'active' : ''}">
          <div class="lifecycle-icon"><i class="fa-solid ${step.icon}"></i></div>
          <div class="lifecycle-label">${step.stage}</div>
          <div class="lifecycle-desc">${step.desc}</div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Render knowledge library (left panel)
 */
function renderKnowledgeLibrary(knowledgeBases) {
  const container = document.getElementById('knowledge-library-list');
  if (!container) return;

  const countEl = document.getElementById('knowledge-library-count');
  if (countEl) {
    countEl.textContent = `${knowledgeBases.length} 个知识库`;
  }

  container.innerHTML = knowledgeBases.map(kb => `
    <div class="library-item ${currentKnowledgeBase?.id === kb.id ? 'active' : ''}"
         data-id="${kb.id}"
         onclick="selectKnowledgeBase('${kb.id}')">
      <div class="library-item-header">
        <div class="library-item-name">${kb.name}</div>
        <div class="library-item-status ${kb.status}"></div>
      </div>
      <div class="library-item-desc">${kb.description}</div>
      <div class="library-item-meta">
        <span class="library-item-meta-item">
          <i class="fa-solid fa-file-alt"></i> ${formatNumber(kb.docCount)} 文档
        </span>
        <span class="library-item-meta-item">
          <i class="fa-solid fa-clock"></i> ${kb.lastSync}
        </span>
      </div>
    </div>
  `).join('');
}

/**
 * Select a knowledge base and render its documents
 */
function selectKnowledgeBase(kbId) {
  const kb = window.knowledgeData?.knowledgeBases?.find(k => k.id === kbId);
  if (!kb) return;

  currentKnowledgeBase = kb;

  // Update library selection UI
  document.querySelectorAll('.library-item').forEach(item => {
    item.classList.toggle('active', item.dataset.id === kbId);
  });

  // Update current knowledge base label
  const currentKbLabel = document.getElementById('current-kb-label');
  if (currentKbLabel) {
    currentKbLabel.textContent = kb.name;
  }

  // Filter documents for this knowledge base
  currentDocuments = window.knowledgeData?.documents?.filter(d => d.kbId === kbId) || [];

  // Reset filters
  currentFilter = { keyword: '', status: '', format: '' };
  document.getElementById('doc-search-input').value = '';
  document.getElementById('doc-status-filter').value = '';
  document.getElementById('doc-format-filter').value = '';

  renderDocumentList();
}

/**
 * Render document list (right panel)
 */
function renderDocumentList() {
  const container = document.getElementById('document-table-body');
  if (!container) return;

  // Apply filters
  let filteredDocs = currentDocuments.filter(doc => {
    if (currentFilter.keyword) {
      if (!doc.name.toLowerCase().includes(currentFilter.keyword.toLowerCase())) {
        return false;
      }
    }
    if (currentFilter.status && doc.embeddingStatus !== currentFilter.status) {
      return false;
    }
    if (currentFilter.format && doc.format !== currentFilter.format) {
      return false;
    }
    return true;
  });

  if (filteredDocs.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state" style="padding: 40px;">
          <div class="empty-state-icon"><i class="fa-solid fa-folder-open"></i></div>
          <div class="empty-state-title">暂无文档</div>
          <div class="empty-state-desc">该知识库下没有文档</div>
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = filteredDocs.map(doc => `
    <tr onclick="viewDocument('${doc.id}')">
      <td>
        <div class="document-name" title="${doc.name}">${doc.name}</div>
      </td>
      <td><span class="document-format ${doc.format.toLowerCase()}">${doc.format}</span></td>
      <td>${doc.size}</td>
      <td><span class="status-tag ${doc.parseStatus}">${getParseStatusText(doc.parseStatus)}</span></td>
      <td>${doc.chunkCount}</td>
      <td><span class="status-tag ${doc.embeddingStatus}">${getEmbeddingStatusText(doc.embeddingStatus)}</span></td>
      <td>${doc.updatedAt}</td>
      <td>
        <div class="table-operations" onclick="event.stopPropagation()">
          <button class="btn btn-ghost btn-sm" onclick="reparseDocument('${doc.id}')" title="重新解析">
            <i class="fa-solid fa-rotate-right"></i>
          </button>
          <button class="btn btn-ghost btn-sm" onclick="deleteDocument('${doc.id}')" title="删除">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * View document details in drawer
 */
function viewDocument(docId) {
  const data = window.knowledgeData;
  const doc = data.documents.find(d => d.id === docId);
  const detail = data.documentDetail;
  const chunks = data.chunks.filter(c => c.docId === docId);

  if (!doc) return;

  // Show document detail drawer
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('drawer-overlay');

  document.getElementById('drawer-title').textContent = doc.name;

  document.getElementById('drawer-body').innerHTML = `
    <!-- Basic Info -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-info-circle"></i> 文档信息
      </div>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">文档格式</span>
          <span class="detail-value"><span class="document-format ${doc.format.toLowerCase()}">${doc.format}</span></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">文档大小</span>
          <span class="detail-value">${doc.size}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">解析状态</span>
          <span class="detail-value"><span class="status-tag ${doc.parseStatus}">${getParseStatusText(doc.parseStatus)}</span></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Chunk数量</span>
          <span class="detail-value">${doc.chunkCount}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Embedding</span>
          <span class="detail-value"><span class="status-tag ${doc.embeddingStatus}">${getEmbeddingStatusText(doc.embeddingStatus)}</span></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">更新时间</span>
          <span class="detail-value">${doc.updatedAt}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Embedding模型</span>
          <span class="detail-value">${detail.embeddingModel}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">引用次数</span>
          <span class="detail-value">${detail.referenceCount}</span>
        </div>
      </div>
    </div>

    <!-- Related Capabilities -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-link"></i> 关联AI能力
      </div>
      <div class="related-capabilities">
        ${detail.relatedCapabilities.map(cap => `
          <span class="related-cap-item">
            <i class="fa-solid ${getTypeIcon(cap.type)}"></i>
            ${cap.name}
          </span>
        `).join('')}
      </div>
    </div>

    <!-- Chunk Preview -->
    <div class="drawer-section">
      <div class="drawer-section-title">
        <i class="fa-solid fa-scissors"></i> Chunk预览 (${chunks.length}个)
      </div>
      <div class="chunk-list">
        ${chunks.slice(0, 4).map(chunk => `
          <div class="chunk-item" onclick="viewChunk('${chunk.id}')">
            <div class="chunk-item-header">
              <span class="chunk-item-id">Chunk${chunk.index}</span>
              <span class="chunk-item-badge ${chunk.embeddingStatus}">${getEmbeddingStatusText(chunk.embeddingStatus)}</span>
            </div>
            <div class="chunk-item-content">${chunk.content}</div>
            <div class="chunk-item-meta">
              <span>长度: ${chunk.length}</span>
              <span>Token: ${chunk.tokenCount}</span>
              <span>引用: ${chunk.referenceCount}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Show drawer
  overlay.classList.add('show');
  drawer.classList.add('show');

  // Setup close handlers
  document.getElementById('drawer-close')?.addEventListener('click', closeDrawer);
  overlay?.addEventListener('click', closeDrawer);
}

/**
 * View chunk detail
 */
function viewChunk(chunkId) {
  const chunk = window.knowledgeData?.chunks?.find(c => c.id === chunkId);
  if (!chunk) return;

  showToast(`查看 Chunk${chunk.index}: ${chunk.content.substring(0, 50)}...`, 'info');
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
 * Reparse document
 */
function reparseDocument(docId) {
  const doc = currentDocuments.find(d => d.id === docId);
  if (!doc) return;

  showToast(`重新解析文档: ${doc.name}`, 'info');

  // Mock reparse action
  setTimeout(() => {
    doc.parseStatus = 'processing';
    doc.embeddingStatus = 'pending';
    renderDocumentList();
    showToast('文档重新解析中...', 'success');
  }, 500);
}

/**
 * Delete document
 */
function deleteDocument(docId) {
  const doc = currentDocuments.find(d => d.id === docId);
  if (!doc) return;

  if (confirm(`确定要删除文档"${doc.name}"吗？此操作不可恢复。`)) {
    showToast(`已删除文档: ${doc.name}`, 'success');
    currentDocuments = currentDocuments.filter(d => d.id !== docId);
    renderDocumentList();
  }
}

/**
 * Render RAG Test Console
 */
function renderRAGTest(ragTest) {
  const questionInput = document.getElementById('rag-question');
  const topkSelect = document.getElementById('rag-topk');
  const thresholdInput = document.getElementById('rag-threshold');
  const resultsContainer = document.getElementById('rag-results');
  const answerContent = document.getElementById('rag-answer-content');

  if (questionInput) questionInput.value = ragTest.question;
  if (topkSelect) topkSelect.value = ragTest.topK;
  if (thresholdInput) thresholdInput.value = ragTest.scoreThreshold;

  if (resultsContainer) {
    resultsContainer.innerHTML = ragTest.results.map(result => `
      <div class="rag-result-item">
        <div class="rag-result-header">
          <span class="rag-result-doc">${result.docName}</span>
          <span class="rag-result-score">${(result.score * 100).toFixed(0)}%</span>
        </div>
        <div class="rag-result-content">${result.content}</div>
      </div>
    `).join('');
  }

  if (answerContent) {
    answerContent.innerHTML = ragTest.answer.split('\n').map(line => {
      if (line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.')) {
        return `<p><strong>${line}</strong></p>`;
      }
      return `<p>${line}</p>`;
    }).join('');
  }
}

/**
 * Perform RAG test search
 */
function performRAGSearch() {
  const question = document.getElementById('rag-question')?.value;
  if (!question) {
    showToast('请输入检索问题', 'error');
    return;
  }

  showToast('正在检索...', 'info');

  // Mock search delay
  setTimeout(() => {
    const ragTest = window.knowledgeData?.ragTest;
    if (ragTest) {
      renderRAGTest(ragTest);
    }
    showToast('检索完成', 'success');
  }, 800);
}

/**
 * Render relation graph
 */
function renderRelationGraph(relationGraph) {
  const container = document.getElementById('relation-graph');
  if (!container) return;

  // Simple node positions (in a real app, use a force-directed layout)
  const positions = {
    'kb-001': { x: 80, y: 80 },
    'kb-002': { x: 80, y: 200 },
    'kb-003': { x: 80, y: 320 },
    'cap-001': { x: 300, y: 60 },
    'cap-002': { x: 300, y: 160 },
    'cap-003': { x: 300, y: 260 },
    'cap-010': { x: 300, y: 360 },
    'wf-001': { x: 520, y: 60 },
    'prompt-001': { x: 520, y: 180 },
    'mcp-001': { x: 520, y: 300 }
  };

  // Build SVG paths for links
  const linksHtml = relationGraph.links.map(link => {
    const source = positions[link.source];
    const target = positions[link.target];
    if (!source || !target) return '';

    const midX = (source.x + target.x) / 2;
    const midY = (source.y + target.y) / 2;

    return `
      <line class="relation-line" x1="${source.x + 22}" y1="${source.y + 22}" x2="${target.x + 22}" y2="${target.y + 22}"/>
      <text class="relation-label" x="${midX}" y="${midY - 5}">${link.relation}</text>
    `;
  }).join('');

  // Build node elements
  const nodesHtml = relationGraph.nodes.map(node => {
    const pos = positions[node.id];
    if (!pos) return '';

    return `
      <div class="relation-node" style="left: ${pos.x}px; top: ${pos.y}px;" title="${node.name}">
        <div class="relation-node-icon ${node.type}">
          <i class="fa-solid ${node.icon}"></i>
        </div>
        <span class="relation-node-name">${node.name}</span>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <svg class="relation-svg">
      ${linksHtml}
    </svg>
    ${nodesHtml}
  `;
}

/**
 * Handle document filter changes
 */
function handleDocFilterChange() {
  currentFilter.keyword = document.getElementById('doc-search-input')?.value || '';
  currentFilter.status = document.getElementById('doc-status-filter')?.value || '';
  currentFilter.format = document.getElementById('doc-format-filter')?.value || '';

  renderDocumentList();
}

/**
 * Reset document filters
 */
function resetDocFilters() {
  currentFilter = { keyword: '', status: '', format: '' };

  const searchInput = document.getElementById('doc-search-input');
  const statusFilter = document.getElementById('doc-status-filter');
  const formatFilter = document.getElementById('doc-format-filter');

  if (searchInput) searchInput.value = '';
  if (statusFilter) statusFilter.value = '';
  if (formatFilter) formatFilter.value = '';

  renderDocumentList();
}

/**
 * Get parse status display text
 */
function getParseStatusText(status) {
  const statusMap = {
    'completed': '已完成',
    'processing': '处理中',
    'failed': '失败',
    'pending': '等待中'
  };
  return statusMap[status] || status;
}

/**
 * Get embedding status display text
 */
function getEmbeddingStatusText(status) {
  const statusMap = {
    'completed': '已完成',
    'processing': '处理中',
    'failed': '失败',
    'pending': '等待中'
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
 * Format number with thousands separator
 */
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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
  const currentPage = window.location.pathname.split('/').pop() || 'knowledge.html';
  document.querySelectorAll('.sidebar-item').forEach(item => {
    const href = item.getAttribute('href');
    if (href && href.includes('knowledge')) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}
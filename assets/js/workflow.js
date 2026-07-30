/* =====================================================
   AI Workflow Studio - Page Script
   AI Capability Open Platform - Sprint 03
   ===================================================== */

// State
let workflowData = null;
let filteredWorkflows = [];
let currentWorkflow = null;
let selectedNode = null;
let currentView = 'list'; // 'list', 'create', 'studio'
let currentListView = 'list'; // 'list' or 'card'
let isRunning = false;
let zoomLevel = 100;
let debugConsoleCollapsed = false;
let currentDebugTab = 'input';
let nodeLibraryCategories = [];
let autoSaveInterval = null;
let lastAutoSaveTime = null;

// Studio State - 画布编辑状态
let studioState = {
  workflowId: null,
  workflowName: '',
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isDirty: false,
  isDragging: false,
  dragNodeId: null,
  dragStartX: 0,
  dragStartY: 0,
  nodeStartX: 0,
  nodeStartY: 0
};

// 工作流模板
const WORKFLOW_TEMPLATES = {
  '': [],  // 空白工作流
  'qa': [  // 智能问答模板
    { type: 'start', label: '开始', x: 100, y: 300, icon: 'fa-play', color: '#10B981' },
    { type: 'prompt', label: 'Query解析', x: 300, y: 300, icon: 'fa-terminal', color: '#4F46E5' },
    { type: 'knowledge', label: '知识库检索', x: 500, y: 300, icon: 'fa-magnifying-glass', color: '#06B6D4' },
    { type: 'llm', label: '答案生成', x: 700, y: 300, icon: 'fa-brain', color: '#8B5CF6' },
    { type: 'end', label: '结束', x: 900, y: 300, icon: 'fa-flag-checkered', color: '#10B981' }
  ],
  'catalog': [
    { type: 'start', label: '开始', x: 100, y: 300, icon: 'fa-play', color: '#10B981' },
    { type: 'llm', label: '数据理解', x: 300, y: 300, icon: 'fa-brain', color: '#8B5CF6' },
    { type: 'mcp', label: '数据编目', x: 500, y: 300, icon: 'fa-server', color: '#F97316' },
    { type: 'llm', label: '标签生成', x: 700, y: 300, icon: 'fa-brain', color: '#8B5CF6' },
    { type: 'end', label: '结束', x: 900, y: 300, icon: 'fa-flag-checkered', color: '#10B981' }
  ],
  'search': [
    { type: 'start', label: '开始', x: 100, y: 300, icon: 'fa-play', color: '#10B981' },
    { type: 'prompt', label: 'Query解析', x: 300, y: 300, icon: 'fa-terminal', color: '#4F46E5' },
    { type: 'llm', label: '意图识别', x: 500, y: 200, icon: 'fa-brain', color: '#8B5CF6' },
    { type: 'llm', label: '语义搜索', x: 500, y: 400, icon: 'fa-brain', color: '#8B5CF6' },
    { type: 'llm', label: '结果排序', x: 700, y: 300, icon: 'fa-brain', color: '#8B5CF6' },
    { type: 'end', label: '结束', x: 900, y: 300, icon: 'fa-flag-checkered', color: '#10B981' }
  ]
};

// 画布数据缓存（临时实现）
const workflowCanvasCache = {};

// 连接线状态
let connectingState = {
  isConnecting: false,
  sourceNodeId: null,
  sourceHandle: null,
  tempLineEl: null
};

let selectedEdgeId = null;
let selectedNodeIds = [];

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  await loadWorkflowData();
  setupEventListeners();
});

/**
 * Load workflow mock data
 */
async function loadWorkflowData() {
  const data = await loadMockData('workflow');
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

  workflowData = data;
  filteredWorkflows = [...data.workflowList];
  nodeLibraryCategories = data.nodeLibrary;

  renderWorkflowList();
}

/**
 * 创建新工作流
 */
function createWorkflow(name, description, owner, category, template) {
  const id = Utils.generateId('wf');
  const now = Utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');

  // 获取模板节点
  const templateNodes = WORKFLOW_TEMPLATES[template] || [];
  const nodes = templateNodes.map(n => {
    const node = { ...n, id: Utils.generateId('node') };
    return ensureNodeConfig(node);
  });

  // 生成边（相邻节点连接）
  const edges = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    edges.push({
      id: Utils.generateId('edge'),
      source: nodes[i].id,
      target: nodes[i + 1].id
    });
  }

  // 创建工作流对象
  const newWf = {
    id,
    name,
    description,
    owner,
    category: category || 'other',
    version: '0.1.0',
    status: 'draft',
    calls: 0,
    avgDuration: '—',
    updatedAt: now,
    versionHistory: [
      {
        version: '0.1.0',
        createdAt: now,
        author: owner || '张明',
        description: '初始版本',
        isCurrent: true
      }
    ],
    executionHistory: []
  };

  // 添加到列表
  workflowData.workflowList.unshift(newWf);
  filteredWorkflows = [...workflowData.workflowList];

  // 初始化画布数据
  workflowCanvasCache[id] = { nodes, edges };

  return newWf;
}

/**
 * 获取工作流的画布数据
 */
function getWorkflowCanvas(workflowId) {
  // 先检查缓存
  if (workflowCanvasCache[workflowId]) {
    return workflowCanvasCache[workflowId];
  }
  // 来自 mock 的工作流
  if (workflowId.startsWith('wf-')) {
    return {
      nodes: Utils.deepClone(workflowData.canvasNodes),
      edges: Utils.deepClone(workflowData.canvasEdges)
    };
  }
  return null;
}

/**
 * 保存画布数据到工作流
 */
function saveCanvasToWorkflow(workflowId, canvasData) {
  workflowCanvasCache[workflowId] = canvasData;
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Import workflow button
  document.getElementById('btn-import-workflow')?.addEventListener('click', () => showToast('导入功能开发中', 'info'));

  // Check URL params for new workflow action
  const urlParams = new URLSearchParams(window.location.search);
  const action = urlParams.get('action');
  const workflowId = urlParams.get('id');

  if (action === 'created') {
    // 新建工作流提交后跳回列表页：从 localStorage 取出新工作流，加入列表并渲染，
    // 不自动进入编排，由用户手动点击列表项进入编排。
    const newWorkflowData = localStorage.getItem('wf_new_workflow');
    if (newWorkflowData) {
      const parsed = JSON.parse(newWorkflowData);
      if (workflowData) {
        workflowData.workflowList.unshift(parsed.workflow);
        filteredWorkflows = [...workflowData.workflowList];
        workflowCanvasCache[parsed.workflow.id] = parsed.canvas;
        renderWorkflowList();
      }
      localStorage.removeItem('wf_new_workflow');
      showToast('工作流已创建，点击列表项开始编排', 'success');
    }
  }

  // Modal handlers
  document.getElementById('version-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'version-modal-overlay') closeVersionModal();
  });

  document.getElementById('execution-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'execution-modal-overlay') closeExecutionModal();
  });

  document.getElementById('save-version-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'save-version-modal-overlay') closeSaveVersionModal();
  });

  // Save mode radio change
  document.querySelectorAll('input[name="save-mode"]')?.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const newVersionGroup = document.getElementById('new-version-input-group');
      if (newVersionGroup) {
        newVersionGroup.style.display = e.target.value === 'new' ? 'block' : 'none';
      }
    });
  });

  // Node library search
  document.getElementById('node-search-input')?.addEventListener('input', (e) => {
    filterNodeLibrary(e.target.value);
  });

  // Canvas pan and zoom
  setupCanvasInteraction();
}

/**
 * Switch between list and card view
 */
function switchWorkflowView(view) {
  currentListView = view;

  // Update toggle buttons
  document.querySelectorAll('.wf-view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  // Toggle containers
  const listContainer = document.getElementById('wf-list-container');
  const cardContainer = document.getElementById('wf-card-container');

  if (view === 'list') {
    listContainer.classList.remove('hidden');
    cardContainer.classList.add('hidden');
  } else {
    listContainer.classList.add('hidden');
    cardContainer.classList.remove('hidden');
  }

  renderWorkflowList();
}

/**
 * Render workflow list (list or card view based on currentListView)
 */
function renderWorkflowList() {
  const listContainer = document.getElementById('wf-list-container');
  const cardContainer = document.getElementById('wf-card-container');
  const emptyState = document.getElementById('wf-empty-state');

  // Get list to render
  const list = filteredWorkflows.length > 0 ? filteredWorkflows : workflowData.workflowList;

  // Show empty state if no workflows
  if (list.length === 0) {
    listContainer.classList.add('hidden');
    cardContainer.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  // Render based on current view
  if (currentListView === 'list') {
    listContainer.classList.remove('hidden');
    cardContainer.classList.add('hidden');
    renderWorkflowListView(list);
  } else {
    listContainer.classList.add('hidden');
    cardContainer.classList.remove('hidden');
    renderWorkflowCardView(list);
  }
}

/**
 * Render workflow list view (table format)
 */
function renderWorkflowListView(list) {
  const container = document.getElementById('wf-list-body');
  if (!container) return;

  const categoryLabels = {
    'data-processing': '数据处理',
    'qa': '客服问答',
    'analytics': '运营分析',
    'dev-assist': '开发辅助',
    'other': '其他'
  };

  container.innerHTML = list.map(wf => `
    <div class="wf-list-row" data-id="${wf.id}" onclick="enterStudio('${wf.id}')">
      <div class="wf-list-cell name">
        <span class="wf-name">${wf.name}</span>
        <span class="wf-desc">${wf.description || '暂无描述'}</span>
      </div>
      <div class="wf-list-cell category">
        <span class="wf-card-category ${wf.category || 'other'}">${categoryLabels[wf.category] || '其他'}</span>
      </div>
      <div class="wf-list-cell status">
        <span class="wf-status ${wf.status}">${getWorkflowStatusText(wf.status)}</span>
      </div>
      <div class="wf-list-cell owner">${wf.owner || '未知'}</div>
      <div class="wf-list-cell version">v${wf.version}</div>
      <div class="wf-list-cell stats">${wf.calls > 0 ? formatNumber(wf.calls) : '0'}</div>
      <div class="wf-list-cell updated">${wf.updatedAt}</div>
      <div class="wf-list-cell actions" onclick="event.stopPropagation()">
        <button class="btn btn-ghost btn-sm" onclick="openExecutionModal('${wf.id}')" title="执行历史">
          <i class="fa-solid fa-list-check"></i>
        </button>
        <button class="btn btn-ghost btn-sm" onclick="duplicateWorkflow('${wf.id}')" title="复制">
          <i class="fa-solid fa-copy"></i>
        </button>
        <button class="btn btn-ghost btn-sm" onclick="deleteWorkflow('${wf.id}')" title="删除">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>
  `).join('');
}

/**
 * Render workflow card view (grid of cards)
 */
function renderWorkflowCardView(list) {
  const container = document.getElementById('wf-cards-grid');
  if (!container) return;

  const categoryLabels = {
    'data-processing': '数据处理',
    'qa': '客服问答',
    'analytics': '运营分析',
    'dev-assist': '开发辅助',
    'other': '其他'
  };

  container.innerHTML = list.map(wf => `
    <div class="wf-card" data-id="${wf.id}" onclick="enterStudio('${wf.id}')">
      <div class="wf-card-header">
        <div>
          <div class="wf-card-title">${wf.name}</div>
          <span class="wf-card-category ${wf.category || 'other'}">${categoryLabels[wf.category] || '其他'}</span>
        </div>
        <span class="wf-status ${wf.status}">${getWorkflowStatusText(wf.status)}</span>
      </div>
      <div class="wf-card-desc">${wf.description || '暂无描述'}</div>
      <div class="wf-card-meta">
        <div class="wf-card-meta-item">
          <i class="fa-solid fa-user"></i>
          <span>${wf.owner || '未知'}</span>
        </div>
        <div class="wf-card-meta-item">
          <i class="fa-solid fa-code-branch"></i>
          <span>v${wf.version}</span>
        </div>
        <div class="wf-card-meta-item">
          <i class="fa-solid fa-clock"></i>
          <span>${wf.updatedAt}</span>
        </div>
      </div>
      <div class="wf-card-footer">
        <div class="wf-card-stats">
          <div class="wf-card-stat">
            <i class="fa-solid fa-play"></i>
            <span>${wf.calls > 0 ? formatNumber(wf.calls) : '0'}</span>
          </div>
          <div class="wf-card-stat">
            <i class="fa-solid fa-clock"></i>
            <span>${wf.avgDuration || '—'}</span>
          </div>
        </div>
        <div class="wf-card-operations" onclick="event.stopPropagation()">
          <button class="btn btn-ghost btn-sm" onclick="openExecutionModal('${wf.id}')" title="执行历史">
            <i class="fa-solid fa-list-check"></i>
          </button>
          <button class="btn btn-ghost btn-sm" onclick="duplicateWorkflow('${wf.id}')" title="复制">
            <i class="fa-solid fa-copy"></i>
          </button>
          <button class="btn btn-ghost btn-sm" onclick="deleteWorkflow('${wf.id}')" title="删除">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

/**
 * Open Create View (新建工作流页面)
 */
function openCreateView() {
  currentView = 'create';

  // Reset form
  document.getElementById('create-wf-form')?.reset();

  // Switch views
  document.getElementById('list-view').classList.add('hidden');
  document.getElementById('create-view').classList.remove('hidden');
  document.getElementById('studio-view').classList.add('hidden');
}

/**
 * Cancel create workflow and return to list
 */
function cancelCreateWorkflow() {
  currentView = 'list';

  // Reset form
  document.getElementById('create-wf-form')?.reset();

  // Switch views
  document.getElementById('create-view').classList.add('hidden');
  document.getElementById('list-view').classList.remove('hidden');
}

/**
 * Submit create workflow form
 */
function submitCreateWorkflow() {
  const name = document.getElementById('create-wf-name')?.value?.trim();
  if (!name) {
    Toast.danger('请填写工作流名称');
    return;
  }

  const description = document.getElementById('create-wf-description')?.value?.trim() || '';
  const owner = document.getElementById('create-wf-owner')?.value || '张明';
  const category = document.getElementById('create-wf-category')?.value || 'other';
  const templateRadio = document.querySelector('input[name="create-wf-template"]:checked');
  const template = templateRadio?.value || '';

  // 1. 创建新工作流
  const newWf = createWorkflow(name, description, owner, category, template);

  // 2. 重置表单
  document.getElementById('create-wf-form')?.reset();

  // 3. 进入编辑
  enterStudio(newWf.id);

  Toast.success('工作流创建成功，开始编排吧！');
}

/**
 * Enter Studio View
 */
function enterStudio(workflowId) {
  const wf = workflowData.workflowList.find(w => w.id === workflowId);
  if (!wf) return;

  currentWorkflow = wf;
  currentView = 'studio';

  // 初始化 studioState
  studioState = {
    workflowId: wf.id,
    workflowName: wf.name,
    nodes: [],
    edges: [],
    selectedNodeId: null,
    isDirty: false,
    isDragging: false,
    dragNodeId: null,
    dragStartX: 0,
    dragStartY: 0,
    nodeStartX: 0,
    nodeStartY: 0
  };

  // 加载工作流的画布数据
  const savedCanvas = getWorkflowCanvas(wf.id);
  if (savedCanvas) {
    studioState.nodes = Utils.deepClone(savedCanvas.nodes);
    studioState.edges = Utils.deepClone(savedCanvas.edges);
    // 确保每个节点都有 config
    studioState.nodes.forEach(n => ensureNodeConfig(n));
  }

  // Update studio header info
  document.getElementById('studio-workflow-name').textContent = wf.name;
  document.getElementById('studio-workflow-name').classList.remove('dirty');
  const statusEl = document.getElementById('studio-workflow-status');
  statusEl.textContent = getWorkflowStatusText(wf.status);
  statusEl.className = `studio-workflow-status ${wf.status}`;

  // Switch views
  document.getElementById('list-view').classList.add('hidden');
  document.getElementById('create-view')?.classList.add('hidden');
  document.getElementById('studio-view').classList.remove('hidden');

  // Render studio components
  renderNodeLibrary();
  renderCanvasNodes();
  renderCanvasEdges();
  updateMinimap();
  renderDebugConsole();

  // Select first node by default
  if (studioState.nodes.length > 0) {
    selectNode(studioState.nodes[0].id);
  }

  // Start auto-save timer
  startAutoSave();
}

/**
 * Exit Studio View
 */
function exitStudio() {
  // 检查未保存更改
  if (studioState.isDirty) {
    const confirmed = confirm('有未保存的更改，确定要离开吗？');
    if (!confirmed) return;
  }

  // Stop auto-save
  stopAutoSave();

  currentView = 'list';
  document.getElementById('studio-view').classList.add('hidden');
  document.getElementById('list-view').classList.remove('hidden');

  // 重置状态
  currentWorkflow = null;
  studioState = {
    workflowId: null,
    workflowName: '',
    nodes: [],
    edges: [],
    selectedNodeId: null,
    isDirty: false,
    isDragging: false,
    dragNodeId: null,
    dragStartX: 0,
    dragStartY: 0,
    nodeStartX: 0,
    nodeStartY: 0
  };

  // 刷新列表
  renderWorkflowList();
}

/**
 * Render Node Library (Left Panel)
 */
function renderNodeLibrary() {
  const container = document.getElementById('node-library-content');
  if (!container) return;

  const categoryIcons = {
    '基础节点': 'basic',
    'Prompt节点': 'prompt',
    '模型节点': 'model',
    '知识库节点': 'knowledge',
    'MCP节点': 'mcp',
    'HTTP节点': 'http',
    '条件判断': 'condition',
    '变量': 'variable',
    '循环': 'loop',
    '结束节点': 'end',
    '工具节点': 'tool',
    'Agent节点': 'agent'
  };

  container.innerHTML = nodeLibraryCategories.map(cat => `
    <div class="node-category" data-category="${cat.category}">
      <div class="node-category-header" onclick="toggleNodeCategory('${cat.category}')">
        <div class="node-category-icon ${categoryIcons[cat.category] || 'basic'}">
          <i class="fa-solid ${cat.icon}"></i>
        </div>
        <span class="node-category-name">${cat.category}</span>
        <i class="fa-solid fa-chevron-down node-category-toggle"></i>
      </div>
      <div class="node-category-nodes">
        ${cat.nodes.map(node => `
          <div class="node-item" data-node-id="${node.id}" draggable="true"
               ondragstart="handleNodeDragStart(event, '${node.id}')"
               onclick="addNodeToCanvas('${node.id}')">
            <div class="node-item-icon" style="background: ${getNodeColor(node.id)}">
              <i class="fa-solid ${node.icon}"></i>
            </div>
            <div class="node-item-info">
              <div class="node-item-name">${node.name}</div>
              <div class="node-item-desc">${node.description}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

/**
 * Get node color by type
 */
function getNodeColor(nodeId) {
  const colors = {
    'node-start': '#10B981',
    'node-end': '#10B981',
    'node-end-success': '#10B981',
    'node-end-fail': '#EF4444',
    'node-prompt': '#4F46E5',
    'node-prompt-inline': '#6366F1',
    'node-llm': '#8B5CF6',
    'node-embedding': '#A78BFA',
    'node-knowledge': '#06B6D4',
    'node-knowledge-multi': '#22D3EE',
    'node-mcp': '#F97316',
    'node-mcp-trigger': '#FB923C',
    'node-http': '#EC4899',
    'node-webhook': '#F472B6',
    'node-if': '#14B8A6',
    'node-switch': '#2DD4BF',
    'node-variable-set': '#64748B',
    'node-variable-get': '#94A3B8',
    'node-loop': '#F59E0B',
    'node-loop-break': '#FBBF24',
    'node-code': '#78716C',
    'node-template': '#A8A29E',
    'node-json': '#57534E',
    'node-agent': '#6B7280'
  };
  return colors[nodeId] || '#64748B';
}

/**
 * Toggle node category collapse
 */
function toggleNodeCategory(categoryName) {
  const category = document.querySelector(`.node-category[data-category="${categoryName}"]`);
  category?.classList.toggle('collapsed');
}

/**
 * Filter node library
 */
function filterNodeLibrary(query) {
  const items = document.querySelectorAll('.node-item');
  const categories = document.querySelectorAll('.node-category');

  query = query.toLowerCase();

  items.forEach(item => {
    const name = item.querySelector('.node-item-name')?.textContent.toLowerCase() || '';
    const desc = item.querySelector('.node-item-desc')?.textContent.toLowerCase() || '';
    const matches = name.includes(query) || desc.includes(query);
    item.style.display = matches ? 'flex' : 'none';
  });

  // Show parent categories if they have visible children
  categories.forEach(cat => {
    const visibleItems = cat.querySelectorAll('.node-item[style="flex"], .node-item:not([style])');
    const hasVisible = Array.from(cat.querySelectorAll('.node-item')).some(item =>
      item.style.display !== 'none'
    );
    cat.style.display = hasVisible ? 'block' : 'none';
  });
}

/**
 * Render Canvas
 */
function renderCanvas() {
  renderCanvasNodes();
  renderCanvasEdges();
}

/**
 * Render canvas nodes
 */
function renderCanvasNodes() {
  const container = document.getElementById('canvas-nodes');
  if (!container) return;

  container.innerHTML = studioState.nodes.map(node => `
    <div class="canvas-node ${studioState.selectedNodeId === node.id ? 'selected' : ''}"
         data-node-id="${node.id}"
         style="left: ${node.x}px; top: ${node.y}px;"
         onmousedown="handleNodeMouseDown(event, '${node.id}')"
         onclick="handleNodeClick(event, '${node.id}')">
      <div class="canvas-node-handle left"
           onmousedown="handleConnectorMouseDown(event, '${node.id}', 'left')"
           onmouseup="handleConnectorMouseUp(event, '${node.id}')"></div>
      <div class="canvas-node-icon" style="background: ${node.color}">
        <i class="fa-solid ${node.icon}"></i>
      </div>
      <div class="canvas-node-label">${node.label}</div>
      <div class="canvas-node-handle right"
           onmousedown="handleConnectorMouseDown(event, '${node.id}', 'right')"
           onmouseup="handleConnectorMouseUp(event, '${node.id}')"></div>
    </div>
  `).join('');
}

/**
 * Render canvas edges (SVG connections)
 */
function renderCanvasEdges() {
  const svg = document.getElementById('canvas-edges');
  if (!svg) return;

  const nodes = studioState.nodes;
  let edgesHtml = '';

  studioState.edges.forEach(edge => {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);

    if (sourceNode && targetNode) {
      const x1 = sourceNode.x + 100; // Node center
      const y1 = sourceNode.y + 50;
      const x2 = targetNode.x;
      const y2 = targetNode.y + 50;

      // Create bezier curve
      const midX = (x1 + x2) / 2;
      const path = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
      const isSelected = selectedEdgeId === edge.id;

      edgesHtml += `
        <path class="canvas-edge-path ${isSelected ? 'selected' : ''}"
              data-edge-id="${edge.id}"
              d="${path}"
              onclick="selectEdge('${edge.id}')" />
        <polygon class="edge-arrow ${isSelected ? 'selected' : ''}"
                 data-edge-id="${edge.id}"
                 points="${x2-8},${y2-4} ${x2},${y2} ${x2-8},${y2+4}" />
      `;
    }
  });

  svg.innerHTML = edgesHtml;
}

/**
 * Select a node
 */
function selectNode(nodeId) {
  studioState.selectedNodeId = nodeId;

  // Update node visual state
  document.querySelectorAll('.canvas-node').forEach(node => {
    node.classList.toggle('selected', node.dataset.nodeId === nodeId);
  });

  // Find node data
  const nodeData = studioState.nodes.find(n => n.id === nodeId);
  if (!nodeData) {
    clearPropertyPanel();
    return;
  }

  // Find node definition using the node's type
  const nodeDef = findNodeDefinition(nodeData.type);

  if (nodeDef) {
    renderPropertyPanel(nodeData, nodeDef);
  } else {
    // 清空属性面板
    clearPropertyPanel();
  }
}

/**
 * 清空属性面板
 */
function clearPropertyPanel() {
  const container = document.getElementById('property-panel-content');
  const typeLabel = document.getElementById('property-node-type');
  if (!container) return;

  typeLabel.textContent = '请选择节点';
  container.innerHTML = `
    <div class="property-empty">
      <i class="fa-solid fa-mouse-pointer"></i>
      <div class="property-empty-text">从画布选择一个节点<br>以查看和编辑属性</div>
    </div>
  `;
}

/**
 * Find node definition from library
 * nodeId can be either 'start' or 'node-start' format
 */
function findNodeDefinition(nodeId) {
  // Try direct match first
  for (const cat of nodeLibraryCategories) {
    const node = cat.nodes.find(n => n.id === nodeId);
    if (node) return node;
  }
  // Try with 'node-' prefix
  const prefixedId = nodeId.startsWith('node-') ? nodeId : `node-${nodeId}`;
  for (const cat of nodeLibraryCategories) {
    const node = cat.nodes.find(n => n.id === prefixedId);
    if (node) return node;
  }
  return null;
}

/* =====================================================
   节点配置体系（分离式：Prompt 不绑模型，大模型独立配置）
   ===================================================== */

// 各节点类型的输出字段（用于变量引用选择器）
const NODE_OUTPUT_SCHEMA = {
  'start':            [],
  'end':              [],
  'end-success':      [],
  'end-fail':         [],
  'prompt':           [{ name: 'text', type: 'string' }],
  'prompt-inline':    [{ name: 'text', type: 'string' }],
  'llm':              [{ name: 'output', type: 'string' }, { name: 'usage', type: 'object' }],
  'embedding':        [{ name: 'vector', type: 'array' }],
  'knowledge':        [{ name: 'chunks', type: 'array' }, { name: 'score', type: 'number' }],
  'knowledge-multi':  [{ name: 'chunks', type: 'array' }],
  'mcp':              [{ name: 'result', type: 'object' }],
  'mcp-trigger':      [{ name: 'payload', type: 'object' }],
  'http':             [{ name: 'status', type: 'number' }, { name: 'body', type: 'object' }],
  'webhook':          [{ name: 'payload', type: 'object' }],
  'if':               [],
  'switch':           [],
  'variable-set':     [],
  'variable-get':     [{ name: 'value', type: 'any' }],
  'loop':             [{ name: 'results', type: 'array' }],
  'loop-break':       [],
  'code':             [{ name: 'result', type: 'any' }],
  'template':         [{ name: 'output', type: 'string' }],
  'json':             [{ name: 'result', type: 'any' }],
  'agent':            [{ name: 'answer', type: 'string' }, { name: 'steps', type: 'array' }],
  'agent-chat':       [{ name: 'answer', type: 'string' }]
};

// 各节点类型默认 config
const DEFAULT_NODE_CONFIG = {
  'start':           { trigger: 'manual', params: [{ name: 'query', type: 'string', required: true, default: '' }] },
  'end':             { outputMapping: [{ field: 'result', source: '' }] },
  'end-success':     { code: 200, message: '执行成功' },
  'end-fail':        { code: 500, message: '执行失败' },
  'prompt':          { templateId: '', templateContent: '', varMapping: {} },
  'prompt-inline':   { content: '', varMapping: {} },
  'llm':             { model: 'GPT-4o', temperature: 0.7, topP: 1.0, maxTokens: 2048, systemPrompt: '', userPrompt: '', outputFormat: 'text', streaming: false, varMapping: {} },
  'embedding':       { model: 'text-embedding-3', inputField: '', dimension: 1536 },
  'knowledge':       { knowledgeBase: 'kb-001', topK: 5, threshold: 0.7, mode: 'vector', queryField: '' },
  'knowledge-multi': { knowledgeBases: ['kb-001'], topK: 5, threshold: 0.7, mode: 'hybrid', fusion: 'weighted', queryField: '' },
  'mcp':             { mcpService: '', tool: '', paramMapping: {} },
  'mcp-trigger':     { mcpService: '', event: '', filter: '' },
  'http':            { method: 'GET', url: '', headers: '', body: '', auth: 'none', varMapping: {} },
  'webhook':         { token: '', method: 'POST' },
  'if':              { conditions: [{ left: '', op: '==', right: '' }], logic: 'AND' },
  'switch':          { variable: '', cases: [{ value: '', label: '分支1' }], defaultLabel: '默认' },
  'variable-set':    { varName: '', mode: 'constant', value: '', type: 'string' },
  'variable-get':    { source: '', default: '' },
  'loop':            { arrayVar: '', itemVar: 'item', indexVar: 'index', aggregate: 'array' },
  'loop-break':      { condition: '' },
  'code':            { language: 'python', code: '', inputSchema: [], outputSchema: [] },
  'template':        { template: '', varMapping: {} },
  'json':            { operation: 'parse', expression: '$.data' },
  'agent':           { model: 'GPT-4o', systemPrompt: '', tools: [], maxIterations: 5, varMapping: {} },
  'agent-chat':      { model: 'GPT-4o', systemPrompt: '', tools: [], maxIterations: 10, varMapping: {} }
};

// 下拉选项常量
const OPT_MODELS = ['GPT-4o', 'Claude-3.5-Sonnet', 'Qwen-Max', 'ERNIE-4', 'DeepSeek-V2'];
const OPT_EMBED_MODELS = ['text-embedding-3', 'bge-large-zh', 'm3e-base'];
const OPT_KBS = [
  { id: 'kb-001', name: '政企数据标准库' },
  { id: 'kb-002', name: '产品知识库' },
  { id: 'kb-003', name: '合规法规库' }
];
const OPT_MCPS = [
  { id: 'mcp-001', name: '文件系统-MCP' },
  { id: 'mcp-002', name: '数据库-MCP' },
  { id: 'mcp-003', name: '监控系统-MCP' },
  { id: 'mcp-004', name: '数据质量-MCP' }
];
const MCP_TOOLS = {
  'mcp-001': ['read_file', 'list_dir', 'write_file'],
  'mcp-002': ['locate_datasource', 'query_data', 'list_tables'],
  'mcp-003': ['get_metrics', 'list_alerts'],
  'mcp-004': ['check_quality', 'get_rules']
};
const MCP_EVENTS = ['data.updated', 'file.created', 'alert.triggered', 'quality.failed'];
const OPT_PROMPT_TPLS = [
  { id: 'tpl-001', name: '数据查询解析' },
  { id: 'tpl-002', name: '意图识别' },
  { id: 'tpl-003', name: '结果总结' }
];

/**
 * 规范化节点类型 key（'node-llm' / 'llm' → 'llm'）
 */
function nodeTypeKey(type) {
  return type && type.startsWith('node-') ? type.slice(5) : type;
}

/**
 * 获取节点的输出字段（start / variable-set 动态来自 config）
 */
function getOutputFields(node) {
  const t = nodeTypeKey(node.type);
  if (t === 'start') {
    const params = (node.config && node.config.params) || [];
    return params.map(p => ({ name: p.name, type: p.type }));
  }
  if (t === 'variable-set') {
    return [{ name: (node.config && node.config.varName) || 'value', type: (node.config && node.config.type) || 'any' }];
  }
  return NODE_OUTPUT_SCHEMA[t] || [{ name: 'output', type: 'any' }];
}

/**
 * 确保节点有 config（缺失则填充默认）
 */
function ensureNodeConfig(node) {
  if (!node.config || Object.keys(node.config).length === 0) {
    const t = nodeTypeKey(node.type);
    const def = DEFAULT_NODE_CONFIG[t];
    node.config = def ? Utils.deepClone(def) : {};
  }
  return node;
}

/**
 * 从文本中提取 {{var}} 变量名
 */
function extractVars(text) {
  if (!text) return [];
  const matches = text.match(/\{\{(\w+)\}\}/g) || [];
  return [...new Set(matches.map(s => s.slice(2, -2)))];
}

/**
 * 生成 <option> 列表
 */
function buildOptions(options, value) {
  return options.map(o => {
    const v = typeof o === 'string' ? o : o.id;
    const label = typeof o === 'string' ? o : o.name;
    return `<option value="${v}" ${value === v ? 'selected' : ''}>${label}</option>`;
  }).join('');
}

/**
 * 变量引用选择器（引用上游节点输出字段）
 */
function varSelectHtml(nodeId, value, onchangeExpr, placeholder) {
  const others = studioState.nodes.filter(n => n.id !== nodeId);
  let groups = '';
  others.forEach(n => {
    const fields = getOutputFields(n);
    if (!fields.length) return;
    const opts = fields.map(f => {
      const val = `${n.id}.${f.name}`;
      return `<option value="${val}" ${value === val ? 'selected' : ''}>${f.name} · ${f.type}</option>`;
    }).join('');
    groups += `<optgroup label="${n.label}">${opts}</optgroup>`;
  });
  return `<select class="property-select" onchange="${onchangeExpr}">
    <option value="">${placeholder || '选择上游变量...'}</option>${groups}</select>`;
}

/**
 * 变量映射区块（按文本中的 {{var}} 自动生成每变量一行选择器）
 */
function renderVarMappingSection(nodeData, sourceText) {
  const cfg = nodeData.config || {};
  const mapping = cfg.varMapping || {};
  const vars = extractVars(sourceText);
  if (!vars.length) {
    return `<div class="property-hint">未检测到变量，可在模板中使用 \{\{变量名\}\} 引用上游输出</div>`;
  }
  return vars.map(v => `
    <div class="property-row">
      <span class="property-label mono">{{${v}}}</span>
      ${varSelectHtml(nodeData.id, mapping[v], `handleVarMappingChange('${nodeData.id}','${v}',this.value)`, '映射到上游变量...')}
    </div>
  `).join('');
}

/* ---------- 各节点类型专属配置渲染器 ---------- */
const NODE_RENDERERS = {
  start: (n) => {
    const c = n.config;
    const paramsHtml = (c.params || []).map((p, i) => `
      <div class="kv-row">
        <input type="text" class="property-input" placeholder="参数名" value="${p.name}" onchange="handleArrayItemChange('${n.id}','params',${i},'name',this.value)">
        <select class="property-select" onchange="handleArrayItemChange('${n.id}','params',${i},'type',this.value)">
          ${buildOptions(['string','number','boolean','object','array'], p.type)}
        </select>
        <button class="kv-del" onclick="removeConfigItem('${n.id}','params',${i})" title="删除"><i class="fa-solid fa-xmark"></i></button>
      </div>`).join('');
    return `
      <div class="property-row">
        <span class="property-label">触发方式</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','trigger',this.value)">
          ${buildOptions([{id:'manual',name:'手动触发'},{id:'api',name:'API调用'},{id:'schedule',name:'定时触发'},{id:'webhook',name:'Webhook'},{id:'mcp',name:'MCP触发器'}], c.trigger)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">输入参数 <button class="link-btn" onclick="addConfigItem('${n.id}','params',{name:'',type:'string',required:true,default:''})"><i class="fa-solid fa-plus"></i> 添加</button></span>
        <div class="kv-list">${paramsHtml}</div>
      </div>`;
  },
  end: (n) => {
    const c = n.config;
    const rows = (c.outputMapping || []).map((m, i) => `
      <div class="kv-row">
        <input type="text" class="property-input" placeholder="输出字段" value="${m.field}" onchange="handleArrayItemChange('${n.id}','outputMapping',${i},'field',this.value)">
        ${varSelectHtml(n.id, m.source, `handleArrayItemChange('${n.id}','outputMapping',${i},'source',this.value)`, '来源...')}
        <button class="kv-del" onclick="removeConfigItem('${n.id}','outputMapping',${i})"><i class="fa-solid fa-xmark"></i></button>
      </div>`).join('');
    return `
      <div class="property-row">
        <span class="property-label">输出映射 <button class="link-btn" onclick="addConfigItem('${n.id}','outputMapping',{field:'',source:''})"><i class="fa-solid fa-plus"></i> 添加</button></span>
        <div class="kv-list">${rows}</div>
      </div>`;
  },
  'end-success': (n) => endStatusRenderer(n),
  'end-fail': (n) => endStatusRenderer(n),
  prompt: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">绑定Prompt模板</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','templateId',this.value)">
          <option value="">不绑定（内联）</option>${buildOptions(OPT_PROMPT_TPLS, c.templateId)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">模板内容</span>
        <textarea class="property-textarea" placeholder="使用 {{变量名}} 引用上游输出..." oninput="handleConfigChange('${n.id}','templateContent',this.value); refreshVarMapping('${n.id}','templateContent')">${c.templateContent || ''}</textarea>
      </div>
      <div class="property-section-title sub"><i class="fa-solid fa-link"></i> 变量映射</div>
      <div id="varmap-${n.id}">${renderVarMappingSection(n, c.templateContent)}</div>
      <div class="property-hint">Prompt 节点只负责组装提示词，不调用模型。由下游「大模型」节点消费。</div>`;
  },
  'prompt-inline': (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">Prompt 内容</span>
        <textarea class="property-textarea" placeholder="使用 {{变量名}} 引用上游输出..." oninput="handleConfigChange('${n.id}','content',this.value); refreshVarMapping('${n.id}','content')">${c.content || ''}</textarea>
      </div>
      <div class="property-section-title sub"><i class="fa-solid fa-link"></i> 变量映射</div>
      <div id="varmap-${n.id}">${renderVarMappingSection(n, c.content)}</div>`;
  },
  llm: (n) => llmRenderer(n),
  'agent': (n) => agentRenderer(n),
  'agent-chat': (n) => agentRenderer(n),
  embedding: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">Embedding 模型</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','model',this.value)">${buildOptions(OPT_EMBED_MODELS, c.model)}</select>
      </div>
      <div class="property-row">
        <span class="property-label">输入文本</span>
        ${varSelectHtml(n.id, c.inputField, `handleConfigChange('${n.id}','inputField',this.value)`)}
      </div>
      <div class="property-row">
        <span class="property-label">输出维度</span>
        <input type="number" class="property-input" value="${c.dimension}" min="64" max="8192" step="64" onchange="handleConfigChange('${n.id}','dimension',this.value)">
      </div>`;
  },
  knowledge: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">绑定知识库</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','knowledgeBase',this.value)">${buildOptions(OPT_KBS, c.knowledgeBase)}</select>
      </div>
      <div class="property-row">
        <span class="property-label">检索模式</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','mode',this.value)">
          ${buildOptions([{id:'vector',name:'向量检索'},{id:'hybrid',name:'混合检索'},{id:'fulltext',name:'全文检索'}], c.mode)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">检索数量 TopK</span>
        <input type="number" class="property-input" value="${c.topK}" min="1" max="50" onchange="handleConfigChange('${n.id}','topK',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">相似度阈值</span>
        <div class="slider-row">
          <input type="range" min="0" max="1" step="0.05" value="${c.threshold}" oninput="handleConfigChange('${n.id}','threshold',this.value); this.nextElementSibling.textContent=this.value">
          <span class="slider-val">${c.threshold}</span>
        </div>
      </div>
      <div class="property-row">
        <span class="property-label">Query 来源</span>
        ${varSelectHtml(n.id, c.queryField, `handleConfigChange('${n.id}','queryField',this.value)`)}
      </div>`;
  },
  'knowledge-multi': (n) => {
    const c = n.config;
    const kbs = (c.knowledgeBases || []).map((kb, i) => `
      <div class="kv-row">
        <select class="property-select" onchange="handleArrayItemChange('${n.id}','knowledgeBases',${i},'',this.value)">${buildOptions(OPT_KBS, kb)}</select>
        <button class="kv-del" onclick="removeConfigItem('${n.id}','knowledgeBases',${i})"><i class="fa-solid fa-xmark"></i></button>
      </div>`).join('');
    return `
      <div class="property-row">
        <span class="property-label">知识库列表 <button class="link-btn" onclick="addConfigItem('${n.id}','knowledgeBases','kb-001')"><i class="fa-solid fa-plus"></i> 添加</button></span>
        <div class="kv-list">${kbs}</div>
      </div>
      <div class="property-row">
        <span class="property-label">检索模式</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','mode',this.value)">
          ${buildOptions([{id:'hybrid',name:'混合检索'},{id:'vector',name:'向量检索'},{id:'fulltext',name:'全文检索'}], c.mode)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">融合策略</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','fusion',this.value)">
          ${buildOptions([{id:'weighted',name:'加权融合'},{id:'rrf',name:'RRF倒数排名'},{id:'concat',name:'拼接去重'}], c.fusion)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">检索数量 TopK</span>
        <input type="number" class="property-input" value="${c.topK}" min="1" max="50" onchange="handleConfigChange('${n.id}','topK',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">Query 来源</span>
        ${varSelectHtml(n.id, c.queryField, `handleConfigChange('${n.id}','queryField',this.value)`)}
      </div>`;
  },
  mcp: (n) => {
    const c = n.config;
    const tools = (MCP_TOOLS[c.mcpService] || []);
    const params = c.paramMapping || {};
    const paramRows = Object.keys(params).map(k => `
      <div class="kv-row">
        <input type="text" class="property-input" placeholder="参数名" value="${k}" onchange="handleMapKeyChange('${n.id}','paramMapping','${k}',this.value)">
        ${varSelectHtml(n.id, params[k], `handleVarMappingChange('${n.id}','paramMapping.${k}',this.value)`)}
        <button class="kv-del" onclick="removeMapKey('${n.id}','paramMapping','${k}')"><i class="fa-solid fa-xmark"></i></button>
      </div>`).join('');
    return `
      <div class="property-row">
        <span class="property-label">绑定 MCP 服务</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','mcpService',this.value); refreshPanel('${n.id}')">${buildOptions(OPT_MCPS, c.mcpService)}</select>
      </div>
      <div class="property-row">
        <span class="property-label">调用工具</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','tool',this.value)">
          <option value="">请选择工具</option>${buildOptions(tools, c.tool)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">工具参数 <button class="link-btn" onclick="addMapKey('${n.id}','paramMapping')"><i class="fa-solid fa-plus"></i> 添加</button></span>
        <div class="kv-list">${paramRows || '<div class="property-hint">该工具暂无参数映射</div>'}</div>
      </div>
      <div class="property-hint">主动调用 MCP 工具：流程执行到此处时，用上游变量作为工具入参，取回结果传给下游。</div>`;
  },
  'mcp-trigger': (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">绑定 MCP 服务</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','mcpService',this.value)">${buildOptions(OPT_MCPS, c.mcpService)}</select>
      </div>
      <div class="property-row">
        <span class="property-label">监听事件</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','event',this.value)">
          <option value="">请选择事件</option>${buildOptions(MCP_EVENTS, c.event)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">过滤条件（可选）</span>
        <input type="text" class="property-input" placeholder="如: payload.source==='crm'" value="${c.filter}" onchange="handleConfigChange('${n.id}','filter',this.value)">
      </div>
      <div class="property-hint">事件驱动入口：监听 MCP 事件，事件触发时启动工作流，事件 payload 作为工作流入参。</div>`;
  },
  http: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">请求方法</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','method',this.value)">
          ${buildOptions(['GET','POST','PUT','DELETE','PATCH'], c.method)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">URL</span>
        <input type="text" class="property-input" placeholder="https://api.example.com/v1/data" value="${c.url}" onchange="handleConfigChange('${n.id}','url',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">鉴权方式</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','auth',this.value)">
          ${buildOptions([{id:'none',name:'无'},{id:'bearer',name:'Bearer Token'},{id:'basic',name:'Basic Auth'},{id:'api_key',name:'API Key'}], c.auth)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">Headers (JSON)</span>
        <textarea class="property-textarea" placeholder='{"Content-Type":"application/json"}' oninput="handleConfigChange('${n.id}','headers',this.value)">${c.headers || ''}</textarea>
      </div>
      <div class="property-row">
        <span class="property-label">Body</span>
        <textarea class="property-textarea" placeholder="请求体，支持 {{变量}} 插值" oninput="handleConfigChange('${n.id}','body',this.value); refreshVarMapping('${n.id}','body')">${c.body || ''}</textarea>
      </div>
      <div class="property-section-title sub"><i class="fa-solid fa-link"></i> 变量映射</div>
      <div id="varmap-${n.id}">${renderVarMappingSection(n, c.body)}</div>`;
  },
  webhook: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">回调地址</span>
        <input type="text" class="property-input" readonly value="https://acp.demo/webhook/${n.id}">
      </div>
      <div class="property-row">
        <span class="property-label">监听方法</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','method',this.value)">${buildOptions(['POST','GET','PUT'], c.method)}</select>
      </div>
      <div class="property-row">
        <span class="property-label">校验 Token</span>
        <input type="text" class="property-input" placeholder="用于校验请求来源" value="${c.token}" onchange="handleConfigChange('${n.id}','token',this.value)">
      </div>
      <div class="property-hint">事件驱动入口：外部系统回调此 URL 时启动工作流，请求体作为 payload。</div>`;
  },
  if: (n) => {
    const c = n.config;
    const rows = (c.conditions || []).map((cond, i) => `
      <div class="cond-row">
        ${varSelectHtml(n.id, cond.left, `handleArrayItemChange('${n.id}','conditions',${i},'left',this.value)`, '左值...')}
        <select class="property-select" onchange="handleArrayItemChange('${n.id}','conditions',${i},'op',this.value)">
          ${buildOptions(['==','!=','>','<','>=','<=','contains','startsWith','endsWith'], cond.op)}
        </select>
        <input type="text" class="property-input" placeholder="右值/常量" value="${cond.right}" onchange="handleArrayItemChange('${n.id}','conditions',${i},'right',this.value)">
        <button class="kv-del" onclick="removeConfigItem('${n.id}','conditions',${i})"><i class="fa-solid fa-xmark"></i></button>
      </div>`).join('');
    return `
      <div class="property-row">
        <span class="property-label">条件组合</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','logic',this.value)">
          ${buildOptions([{id:'AND',name:'全部满足 (AND)'},{id:'OR',name:'任一满足 (OR)'}], c.logic)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">条件列表 <button class="link-btn" onclick="addConfigItem('${n.id}','conditions',{left:'',op:'==',right:''})"><i class="fa-solid fa-plus"></i> 添加</button></span>
        <div class="kv-list">${rows}</div>
      </div>
      <div class="property-hint">满足条件走「是」分支，否则走「否」分支。</div>`;
  },
  switch: (n) => {
    const c = n.config;
    const rows = (c.cases || []).map((cs, i) => `
      <div class="kv-row">
        <input type="text" class="property-input" placeholder="匹配值" value="${cs.value}" onchange="handleArrayItemChange('${n.id}','cases',${i},'value',this.value)">
        <input type="text" class="property-input" placeholder="分支标签" value="${cs.label}" onchange="handleArrayItemChange('${n.id}','cases',${i},'label',this.value)">
        <button class="kv-del" onclick="removeConfigItem('${n.id}','cases',${i})"><i class="fa-solid fa-xmark"></i></button>
      </div>`).join('');
    return `
      <div class="property-row">
        <span class="property-label">分支变量</span>
        ${varSelectHtml(n.id, c.variable, `handleConfigChange('${n.id}','variable',this.value)`)}
      </div>
      <div class="property-row">
        <span class="property-label">分支列表 <button class="link-btn" onclick="addConfigItem('${n.id}','cases',{value:'',label:'分支'})"><i class="fa-solid fa-plus"></i> 添加</button></span>
        <div class="kv-list">${rows}</div>
      </div>
      <div class="property-row">
        <span class="property-label">默认分支标签</span>
        <input type="text" class="property-input" value="${c.defaultLabel}" onchange="handleConfigChange('${n.id}','defaultLabel',this.value)">
      </div>`;
  },
  'variable-set': (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">变量名</span>
        <input type="text" class="property-input" value="${c.varName}" onchange="handleConfigChange('${n.id}','varName',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">变量类型</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','type',this.value)">${buildOptions(['string','number','boolean','object','array'], c.type)}</select>
      </div>
      <div class="property-row">
        <span class="property-label">赋值方式</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','mode',this.value); refreshPanel('${n.id}')">
          ${buildOptions([{id:'constant',name:'常量'},{id:'reference',name:'引用上游变量'},{id:'expression',name:'表达式'}], c.mode)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">${c.mode==='reference'?'来源变量':c.mode==='expression'?'表达式':'常量值'}</span>
        ${c.mode==='reference'
          ? varSelectHtml(n.id, c.value, `handleConfigChange('${n.id}','value',this.value)`)
          : `<input type="text" class="property-input" value="${c.value}" onchange="handleConfigChange('${n.id}','value',this.value)">`}
      </div>`;
  },
  'variable-get': (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">引用来源</span>
        ${varSelectHtml(n.id, c.source, `handleConfigChange('${n.id}','source',this.value)`)}
      </div>
      <div class="property-row">
        <span class="property-label">默认值（来源为空时）</span>
        <input type="text" class="property-input" value="${c.default}" onchange="handleConfigChange('${n.id}','default',this.value)">
      </div>`;
  },
  loop: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">遍历数组</span>
        ${varSelectHtml(n.id, c.arrayVar, `handleConfigChange('${n.id}','arrayVar',this.value)`)}
      </div>
      <div class="property-row">
        <span class="property-label">元素变量名</span>
        <input type="text" class="property-input" value="${c.itemVar}" onchange="handleConfigChange('${n.id}','itemVar',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">索引变量名</span>
        <input type="text" class="property-input" value="${c.indexVar}" onchange="handleConfigChange('${n.id}','indexVar',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">结果聚合方式</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','aggregate',this.value)">
          ${buildOptions([{id:'array',name:'收集为数组'},{id:'concat',name:'拼接字符串'},{id:'sum',name:'求和'},{id:'last',name:'取最后一次'}], c.aggregate)}
        </select>
      </div>`;
  },
  'loop-break': (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">终止条件</span>
        <input type="text" class="property-input" placeholder="如: item.score > 0.9" value="${c.condition}" onchange="handleConfigChange('${n.id}','condition',this.value)">
      </div>`;
  },
  code: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">语言</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','language',this.value)">${buildOptions(['python','javascript'], c.language)}</select>
      </div>
      <div class="property-row">
        <span class="property-label">代码</span>
        <textarea class="property-textarea code-area" placeholder="# 通过 input 访问上游变量\n# 将返回值赋给 output" oninput="handleConfigChange('${n.id}','code',this.value)">${c.code || ''}</textarea>
      </div>
      <div class="property-hint">通过 <code>input</code> 访问上游变量，将结果赋给 <code>output</code>。</div>`;
  },
  template: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">模板字符串</span>
        <textarea class="property-textarea" placeholder="如: 您好 {{name}}，订单 {{orderId}} 已完成" oninput="handleConfigChange('${n.id}','template',this.value); refreshVarMapping('${n.id}','template')">${c.template || ''}</textarea>
      </div>
      <div class="property-section-title sub"><i class="fa-solid fa-link"></i> 变量映射</div>
      <div id="varmap-${n.id}">${renderVarMappingSection(n, c.template)}</div>`;
  },
  json: (n) => {
    const c = n.config;
    return `
      <div class="property-row">
        <span class="property-label">操作类型</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','operation',this.value)">
          ${buildOptions([{id:'parse',name:'解析 JSON'},{id:'stringify',name:'序列化'},{id:'extract',name:'JQ 提取'},{id:'transform',name:'字段转换'}], c.operation)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">表达式 / 路径</span>
        <input type="text" class="property-input" value="${c.expression}" onchange="handleConfigChange('${n.id}','expression',this.value)">
      </div>`;
  }
};

function endStatusRenderer(n) {
  const c = n.config;
  return `
    <div class="property-row">
      <span class="property-label">状态码</span>
      <input type="number" class="property-input" value="${c.code}" onchange="handleConfigChange('${n.id}','code',this.value)">
    </div>
    <div class="property-row">
      <span class="property-label">结束消息</span>
      <input type="text" class="property-input" value="${c.message}" onchange="handleConfigChange('${n.id}','message',this.value)">
    </div>`;
}

function llmRenderer(n) {
  const c = n.config;
  return `
    <div class="property-row">
      <span class="property-label">绑定模型</span>
      <select class="property-select" onchange="handleConfigChange('${n.id}','model',this.value)">${buildOptions(OPT_MODELS, c.model)}</select>
    </div>
    <div class="property-row">
      <span class="property-label">温度 Temperature</span>
      <div class="slider-row">
        <input type="range" min="0" max="2" step="0.1" value="${c.temperature}" oninput="handleConfigChange('${n.id}','temperature',this.value); this.nextElementSibling.textContent=this.value">
        <span class="slider-val">${c.temperature}</span>
      </div>
    </div>
    <div class="property-grid-2">
      <div class="property-row">
        <span class="property-label">Top P</span>
        <input type="number" class="property-input" value="${c.topP}" min="0" max="1" step="0.1" onchange="handleConfigChange('${n.id}','topP',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">Max Tokens</span>
        <input type="number" class="property-input" value="${c.maxTokens}" min="1" max="32768" onchange="handleConfigChange('${n.id}','maxTokens',this.value)">
      </div>
    </div>
    <div class="property-row">
      <span class="property-label">System Prompt</span>
      <textarea class="property-textarea" placeholder="设定模型角色与行为约束" oninput="handleConfigChange('${n.id}','systemPrompt',this.value)">${c.systemPrompt || ''}</textarea>
    </div>
    <div class="property-row">
      <span class="property-label">User Prompt</span>
      <textarea class="property-textarea" placeholder="用户输入，支持 {{变量}} 引用上游输出" oninput="handleConfigChange('${n.id}','userPrompt',this.value); refreshVarMapping('${n.id}','userPrompt')">${c.userPrompt || ''}</textarea>
    </div>
    <div class="property-section-title sub"><i class="fa-solid fa-link"></i> 变量映射</div>
    <div id="varmap-${n.id}">${renderVarMappingSection(n, c.userPrompt)}</div>
    <div class="property-grid-2">
      <div class="property-row">
        <span class="property-label">输出格式</span>
        <select class="property-select" onchange="handleConfigChange('${n.id}','outputFormat',this.value)">
          ${buildOptions([{id:'text',name:'文本'},{id:'json',name:'JSON (结构化)'}], c.outputFormat)}
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">流式输出</span>
        <div class="property-toggle">
          <span>${c.streaming ? '开启' : '关闭'}</span>
          <div class="toggle-switch ${c.streaming ? 'active' : ''}" onclick="handleConfigToggle('${n.id}','streaming',this); refreshPanel('${n.id}')"></div>
        </div>
      </div>
    </div>`;
}

function agentRenderer(n) {
  const c = n.config;
  const toolOpts = [
    { id: 'mcp', name: 'MCP 服务' },
    { id: 'code', name: '代码执行' },
    { id: 'http', name: 'HTTP 请求' },
    { id: 'knowledge', name: '知识库检索' }
  ];
  const toolsHtml = toolOpts.map(t => {
    const checked = (c.tools || []).includes(t.id) ? 'checked' : '';
    return `<label class="check-chip"><input type="checkbox" value="${t.id}" ${checked} onchange="handleAgentToolChange('${n.id}',this)"> ${t.name}</label>`;
  }).join('');
  return `
    <div class="property-row">
      <span class="property-label">绑定模型</span>
      <select class="property-select" onchange="handleConfigChange('${n.id}','model',this.value)">${buildOptions(OPT_MODELS, c.model)}</select>
    </div>
    <div class="property-row">
      <span class="property-label">System Prompt</span>
      <textarea class="property-textarea" placeholder="设定 Agent 角色与目标" oninput="handleConfigChange('${n.id}','systemPrompt',this.value)">${c.systemPrompt || ''}</textarea>
    </div>
    <div class="property-row">
      <span class="property-label">可用工具</span>
      <div class="chip-list">${toolsHtml}</div>
    </div>
    <div class="property-row">
      <span class="property-label">最大迭代轮数</span>
      <input type="number" class="property-input" value="${c.maxIterations}" min="1" max="20" onchange="handleConfigChange('${n.id}','maxIterations',this.value)">
    </div>`;
}

/**
 * Render Property Panel
 */
function renderPropertyPanel(nodeData, nodeDef) {
  const container = document.getElementById('property-panel-content');
  const typeLabel = document.getElementById('property-node-type');
  if (!container) return;

  ensureNodeConfig(nodeData);
  const cfg = nodeData.config || {};
  const tKey = nodeTypeKey(nodeData.type);
  const renderer = NODE_RENDERERS[tKey];

  typeLabel.textContent = `${nodeDef.name}配置`;

  // 基本信息（所有节点通用）
  const basicSection = `
    <div class="property-section">
      <div class="property-section-title"><i class="fa-solid fa-info-circle"></i> 基本信息</div>
      <div class="property-row">
        <span class="property-label">节点名称</span>
        <input type="text" class="property-input" value="${nodeData.label}" onchange="handlePropertyChange('${nodeData.id}', 'label', this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">节点类型</span>
        <span class="property-value">${nodeDef.name}</span>
      </div>
      <div class="property-row">
        <span class="property-label">节点ID</span>
        <span class="property-value mono">${nodeData.id}</span>
      </div>
      <div class="property-row">
        <span class="property-label">描述</span>
        <textarea class="property-textarea" placeholder="请输入节点描述..." oninput="handlePropertyChange('${nodeData.id}','description',this.value)">${nodeData.description || ''}</textarea>
      </div>
    </div>`;

  // 类型专属配置
  const typeSection = renderer ? `
    <div class="property-section">
      <div class="property-section-title"><i class="fa-solid fa-sliders"></i> 节点配置</div>
      ${renderer(nodeData)}
    </div>` : '';

  // 输出变量
  const outFields = getOutputFields(nodeData);
  const outputSection = outFields.length ? `
    <div class="property-section">
      <div class="property-section-title"><i class="fa-solid fa-arrow-left"></i> 输出变量</div>
      <div class="property-variables">
        ${outFields.map(f => `
          <div class="property-variable">
            <span class="property-variable-type">${f.type}</span>
            <span class="property-variable-name">${f.name}</span>
          </div>`).join('')}
      </div>
    </div>` : '';

  // 执行配置
  const execSection = `
    <div class="property-section">
      <div class="property-section-title"><i class="fa-solid fa-gear"></i> 执行配置</div>
      <div class="property-row">
        <span class="property-label">超时时间(秒)</span>
        <input type="number" class="property-input" value="${cfg.timeout != null ? cfg.timeout : 30}" min="1" max="300" onchange="handleConfigChange('${nodeData.id}','timeout',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">重试次数</span>
        <input type="number" class="property-input" value="${cfg.retry != null ? cfg.retry : 0}" min="0" max="5" onchange="handleConfigChange('${nodeData.id}','retry',this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">是否启用</span>
        <div class="property-toggle">
          <span>${cfg.enabled !== false ? '已启用' : '已禁用'}</span>
          <div class="toggle-switch ${cfg.enabled !== false ? 'active' : ''}" onclick="handleConfigToggle('${nodeData.id}','enabled',this); refreshPanel('${nodeData.id}')"></div>
        </div>
      </div>
    </div>`;

  container.innerHTML = basicSection + typeSection + outputSection + execSection;
}

/**
 * 重新渲染当前节点属性面板（保留滚动位置）
 */
function refreshPanel(nodeId) {
  if (studioState.selectedNodeId !== nodeId) return;
  const nodeData = studioState.nodes.find(n => n.id === nodeId);
  if (!nodeData) return;
  const nodeDef = findNodeDefinition(nodeData.type);
  if (!nodeDef) return;
  const container = document.getElementById('property-panel-content');
  const scrollTop = container ? container.scrollTop : 0;
  renderPropertyPanel(nodeData, nodeDef);
  if (container) container.scrollTop = scrollTop;
}

/**
 * 仅刷新变量映射区块
 */
function refreshVarMapping(nodeId, sourceKey) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  const box = document.getElementById(`varmap-${nodeId}`);
  if (!box) return;
  box.innerHTML = renderVarMappingSection(node, node.config[sourceKey]);
}

/**
 * 处理基本属性变更（label / description）
 */
function handlePropertyChange(nodeId, prop, value) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node[prop] = value;
  markDirty();
  if (prop === 'label') {
    const nodeEl = document.querySelector(`[data-node-id="${nodeId}"] .canvas-node-label`);
    if (nodeEl) nodeEl.textContent = value;
  }
}

/**
 * 处理 config 字段变更
 */
function handleConfigChange(nodeId, key, value) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node.config = node.config || {};
  node.config[key] = value;
  markDirty();
}

/**
 * 处理 config 布尔切换
 */
function handleConfigToggle(nodeId, key, el) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node.config = node.config || {};
  node.config[key] = !node.config[key];
  el.classList.toggle('active');
  markDirty();
}

/**
 * 处理变量映射变更（varMapping 或 paramMapping）
 */
function handleVarMappingChange(nodeId, key, value) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node.config = node.config || {};
  // 支持 paramMapping.<key> 形式
  if (key.startsWith('paramMapping.')) {
    const pk = key.split('.')[1];
    node.config.paramMapping = node.config.paramMapping || {};
    node.config.paramMapping[pk] = value;
  } else {
    node.config.varMapping = node.config.varMapping || {};
    node.config.varMapping[key] = value;
  }
  markDirty();
}

/**
 * 数组项字段变更（params / conditions / cases / outputMapping / knowledgeBases）
 */
function handleArrayItemChange(nodeId, key, index, field, value) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  const arr = node.config[key];
  if (!arr || !arr[index]) return;
  if (field === '') {
    arr[index] = value; // knowledgeBases 直接为字符串
  } else {
    arr[index][field] = value;
  }
  markDirty();
}

/**
 * 添加数组项
 */
function addConfigItem(nodeId, key, defaultItem) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node.config = node.config || {};
  node.config[key] = node.config[key] || [];
  node.config[key].push(typeof defaultItem === 'object' ? Utils.deepClone(defaultItem) : defaultItem);
  markDirty();
  refreshPanel(nodeId);
}

/**
 * 删除数组项
 */
function removeConfigItem(nodeId, key, index) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  const arr = node.config[key];
  if (!arr) return;
  arr.splice(index, 1);
  markDirty();
  refreshPanel(nodeId);
}

/**
 * 映射对象：新增 key
 */
function addMapKey(nodeId, key) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node.config = node.config || {};
  node.config[key] = node.config[key] || {};
  let i = 1;
  while (node.config[key][`param${i}`]) i++;
  node.config[key][`param${i}`] = '';
  markDirty();
  refreshPanel(nodeId);
}

/**
 * 映射对象：删除 key
 */
function removeMapKey(nodeId, key, field) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  if (node.config[key]) {
    delete node.config[key][field];
    markDirty();
    refreshPanel(nodeId);
  }
}

/**
 * 映射对象：修改 key 名
 */
function handleMapKeyChange(nodeId, key, oldField, newField) {
  if (!newField || oldField === newField) return;
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node || !node.config[key]) return;
  const val = node.config[key][oldField];
  delete node.config[key][oldField];
  node.config[key][newField] = val;
  markDirty();
  refreshPanel(nodeId);
}

/**
 * Agent 工具勾选
 */
function handleAgentToolChange(nodeId, el) {
  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node.config = node.config || {};
  node.config.tools = node.config.tools || [];
  const idx = node.config.tools.indexOf(el.value);
  if (el.checked && idx === -1) node.config.tools.push(el.value);
  if (!el.checked && idx !== -1) node.config.tools.splice(idx, 1);
  markDirty();
}

/**
 * 标记脏状态
 */
function markDirty() {
  studioState.isDirty = true;
  const nameEl = document.getElementById('studio-workflow-name');
  if (nameEl) nameEl.classList.add('dirty');
}

/**
 * Update node name (兼容旧调用)
 */
function updateNodeName(nodeId, newName) {
  handlePropertyChange(nodeId, 'label', newName);
}

/**
 * Add node to canvas (simulated drag-drop)
 */
function addNodeToCanvas(nodeDefId) {
  const nodeDef = findNodeDefinition(nodeDefId);
  if (!nodeDef) return;

  // 计算默认位置：画布中心或现有节点右侧
  let x, y;
  if (studioState.nodes.length > 0) {
    const rightmost = studioState.nodes.reduce((max, n) => n.x > max.x ? n : max);
    x = rightmost.x + 200;
    y = rightmost.y;
  } else {
    x = 400;
    y = 300;
  }

  addNodeFromLibrary(nodeDefId, x, y);
  Toast.success(`「${nodeDef.name}」已添加`);
}

/**
 * 从节点库添加节点到画布
 */
function addNodeFromLibrary(nodeDefId, x, y) {
  const nodeDef = findNodeDefinition(nodeDefId);
  if (!nodeDef) return;

  const newNode = {
    id: Utils.generateId('node'),
    type: nodeDefId,
    label: nodeDef.name,
    x: x,
    y: y,
    icon: nodeDef.icon,
    color: getNodeColor(nodeDefId)
  };
  ensureNodeConfig(newNode);

  studioState.nodes.push(newNode);
  studioState.isDirty = true;
  document.getElementById('studio-workflow-name').classList.add('dirty');

  renderCanvasNodes();
  selectNode(newNode.id);
  updateMinimap();
}

/**
 * Handle node drag start
 */
function handleNodeDragStart(event, nodeId) {
  event.dataTransfer.setData('text/plain', nodeId);
}

/**
 * Render Debug Console
 */
function renderDebugConsole() {
  renderDebugLogs();
  renderDebugOutput();
}

/**
 * Render debug logs
 */
function renderDebugLogs() {
  const container = document.getElementById('debug-logs');
  if (!container || !workflowData) return;

  container.innerHTML = workflowData.debugLogs.map(log => `
    <div class="debug-log-item">
      <span class="debug-log-time">${log.time}</span>
      <span class="debug-log-level ${log.level}">${getLogLevelText(log.level)}</span>
      <span class="debug-log-message ${log.level === 'success' ? 'success' : ''}">${log.message}</span>
    </div>
  `).join('');
}

/**
 * Render debug output
 */
function renderDebugOutput() {
  const container = document.getElementById('debug-output');
  if (!container || !workflowData) return;

  const result = workflowData.debugResult;

  container.innerHTML = `
    <div class="debug-output-section">
      <div class="debug-output-section-title">模型返回</div>
      <div class="debug-output-content">${result.output.answer}</div>
    </div>

    <div class="debug-output-section">
      <div class="debug-output-section-title">Token消耗</div>
      <div class="debug-token-stats">
        <div class="debug-token-stat">
          <span class="debug-token-label">输入Token</span>
          <span class="debug-token-value">${result.tokenUsage.inputTokens.toLocaleString()}</span>
        </div>
        <div class="debug-token-stat">
          <span class="debug-token-label">输出Token</span>
          <span class="debug-token-value">${result.tokenUsage.outputTokens.toLocaleString()}</span>
        </div>
        <div class="debug-token-stat">
          <span class="debug-token-label">总计Token</span>
          <span class="debug-token-value">${result.tokenUsage.totalTokens.toLocaleString()}</span>
        </div>
        <div class="debug-token-stat">
          <span class="debug-token-label">费用</span>
          <span class="debug-token-value">${result.tokenUsage.cost}</span>
        </div>
      </div>
    </div>

    <div class="debug-output-section">
      <div class="debug-output-section-title">执行信息</div>
      <div class="debug-token-stats">
        <div class="debug-token-stat">
          <span class="debug-token-label">数据源</span>
          <span class="debug-token-value">${result.output.dataSources.join(', ')}</span>
        </div>
        <div class="debug-token-stat">
          <span class="debug-token-label">置信度</span>
          <span class="debug-token-value">${(result.output.confidence * 100).toFixed(0)}%</span>
        </div>
        <div class="debug-token-stat">
          <span class="debug-token-label">执行耗时</span>
          <span class="debug-token-value">${result.output.executionTime}</span>
        </div>
      </div>
    </div>
  `;

  // Update stats in header
  document.getElementById('debug-tokens').textContent = result.tokenUsage.totalTokens.toLocaleString();
  document.getElementById('debug-duration').textContent = '5337';
}

/**
 * Switch debug tab
 */
function switchDebugTab(tab) {
  currentDebugTab = tab;

  // Update tab buttons
  document.querySelectorAll('.debug-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  // Update tab content
  document.querySelectorAll('.debug-tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `debug-${tab}-content`);
  });
}

/**
 * Toggle debug console
 */
function toggleDebugConsole() {
  debugConsoleCollapsed = !debugConsoleCollapsed;
  document.getElementById('studio-debug-console').classList.toggle('collapsed', debugConsoleCollapsed);
  const icon = document.getElementById('debug-toggle-icon');
  icon.className = debugConsoleCollapsed ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
}

/**
 * Clear debug console
 */
function clearDebugConsole() {
  const logsContainer = document.getElementById('debug-logs');
  if (logsContainer) {
    logsContainer.innerHTML = '<div class="debug-log-item"><span class="debug-log-message">日志已清空</span></div>';
  }
}

/**
 * Run workflow
 */
function runWorkflow() {
  if (isRunning) return;

  isRunning = true;

  // Show running state
  document.getElementById('btn-run').classList.add('hidden');
  document.getElementById('btn-stop').classList.remove('hidden');

  // Switch to logs tab
  switchDebugTab('logs');

  // Simulate running
  simulateWorkflowRun();
}

/**
 * Stop workflow
 */
function stopWorkflow() {
  isRunning = false;
  document.getElementById('btn-run').classList.remove('hidden');
  document.getElementById('btn-stop').classList.add('hidden');
  showToast('工作流已停止', 'info');
}

/**
 * Simulate workflow run
 */
function simulateWorkflowRun() {
  const logs = workflowData.debugLogs;
  let index = 0;

  const interval = setInterval(() => {
    if (!isRunning || index >= logs.length) {
      clearInterval(interval);
      isRunning = false;
      document.getElementById('btn-run').classList.remove('hidden');
      document.getElementById('btn-stop').classList.add('hidden');

      if (index >= logs.length) {
        showToast('工作流执行完成', 'success');
        switchDebugTab('output');
      }
      return;
    }

    const log = logs[index];
    const logsContainer = document.getElementById('debug-logs');

    const logEl = document.createElement('div');
    logEl.className = 'debug-log-item';
    logEl.innerHTML = `
      <span class="debug-log-time">${log.time}</span>
      <span class="debug-log-level ${log.level}">${getLogLevelText(log.level)}</span>
      <span class="debug-log-message ${log.level === 'success' ? 'success' : ''}">${log.message}</span>
    `;
    logsContainer.appendChild(logEl);
    logsContainer.scrollTop = logsContainer.scrollHeight;

    index++;
  }, 300);
}

/**
 * Save workflow
 */
function saveWorkflow() {
  if (!currentWorkflow) return;

  // 更新工作流元数据
  currentWorkflow.updatedAt = Utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');

  // 将 studioState 的画布数据保存到缓存
  saveCanvasToWorkflow(currentWorkflow.id, {
    nodes: Utils.deepClone(studioState.nodes),
    edges: Utils.deepClone(studioState.edges)
  });

  studioState.isDirty = false;
  document.getElementById('studio-workflow-name').classList.remove('dirty');

  Toast.success('工作流已保存');
}

/**
 * Zoom controls
 */
function zoomIn() {
  zoomLevel = Math.min(zoomLevel + 10, 200);
  applyZoom();
}

function zoomOut() {
  zoomLevel = Math.max(zoomLevel - 10, 50);
  applyZoom();
}

function zoomReset() {
  zoomLevel = 100;
  applyZoom();
}

function applyZoom() {
  const canvas = document.getElementById('studio-canvas');
  if (canvas) {
    canvas.style.transform = `scale(${zoomLevel / 100})`;
    document.getElementById('zoom-level').textContent = `${zoomLevel}%`;
  }
}

/**
 * Setup canvas interaction
 */
function setupCanvasInteraction() {
  const wrapper = document.getElementById('studio-canvas-wrapper');
  const canvas = document.getElementById('studio-canvas');
  if (!wrapper || !canvas) return;

  let isPanning = false;
  let startX, startY, scrollX, scrollY;

  wrapper.addEventListener('mousedown', (e) => {
    if (e.target.closest('.canvas-node')) return;
    isPanning = true;
    startX = e.pageX - scrollX;
    startY = e.pageY - scrollY;
    wrapper.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isPanning) return;
    scrollX = e.pageX - startX;
    scrollY = e.pageY - startY;
    canvas.style.transform = `translate(${scrollX}px, ${scrollY}px) scale(${zoomLevel / 100})`;
  });

  document.addEventListener('mouseup', () => {
    isPanning = false;
    if (wrapper) wrapper.style.cursor = '';
  });

  // Mouse wheel zoom
  wrapper.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  });

  // 键盘事件
  document.addEventListener('keydown', (e) => {
    // 忽略正在输入时
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'Delete' || e.key === 'Backspace') {
      // 优先删除选中连接线
      if (selectedEdgeId) {
        deleteSelectedEdge();
        return;
      }
      // 然后删除选中节点
      if (studioState.selectedNodeId) {
        deleteSelectedNode();
        return;
      }
    }
    // ESC 清除选中
    if (e.key === 'Escape') {
      selectedEdgeId = null;
      studioState.selectedNodeId = null;
      selectedNodeIds = [];
      document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
      document.querySelectorAll('.multi-selected').forEach(el => el.classList.remove('multi-selected'));
    }
  });

  // 点击空白区域清除选中
  wrapper.addEventListener('click', (e) => {
    if (!e.target.closest('.canvas-node') && !e.target.closest('.canvas-edge-path')) {
      selectedEdgeId = null;
      studioState.selectedNodeId = null;
      selectedNodeIds = [];
      document.querySelectorAll('.canvas-edge-path.selected, .canvas-edge-path').forEach(el => el.classList.remove('selected'));
      document.querySelectorAll('.canvas-node.selected').forEach(el => el.classList.remove('selected'));
    }
  });
}

/**
 * 节点点击处理（不同于选中）
 */
function handleNodeClick(event, nodeId) {
  event.stopPropagation();
  toggleNodeSelection(nodeId, event);
}

/**
 * 节点鼠标按下 - 开始拖拽
 */
function handleNodeMouseDown(event, nodeId) {
  if (event.button !== 0) return; // 只响应左键

  const node = studioState.nodes.find(n => n.id === nodeId);
  if (!node) return;

  event.preventDefault();
  event.stopPropagation();

  studioState.isDragging = true;
  studioState.dragNodeId = nodeId;
  studioState.dragStartX = event.clientX;
  studioState.dragStartY = event.clientY;
  studioState.nodeStartX = node.x;
  studioState.nodeStartY = node.y;

  // 添加拖拽样式
  const nodeEl = document.querySelector(`[data-node-id="${nodeId}"]`);
  nodeEl?.classList.add('dragging');

  document.addEventListener('mousemove', handleNodeMouseMove);
  document.addEventListener('mouseup', handleNodeMouseUp);
}

/**
 * 节点鼠标移动 - 拖拽中
 */
function handleNodeMouseMove(event) {
  if (!studioState.isDragging || !studioState.dragNodeId) return;

  const deltaX = event.clientX - studioState.dragStartX;
  const deltaY = event.clientY - studioState.dragStartY;

  // 计算新位置（考虑缩放）
  const zoom = zoomLevel / 100;
  const newX = studioState.nodeStartX + deltaX / zoom;
  const newY = studioState.nodeStartY + deltaY / zoom;

  // 软边界限制
  const boundedX = Math.max(0, Math.min(newX, 1900));
  const boundedY = Math.max(0, Math.min(newY, 1900));

  // 更新节点位置
  const node = studioState.nodes.find(n => n.id === studioState.dragNodeId);
  if (node) {
    node.x = boundedX;
    node.y = boundedY;

    // 直接更新 DOM（性能优化）
    const nodeEl = document.querySelector(`[data-node-id="${node.id}"]`);
    if (nodeEl) {
      nodeEl.style.left = `${boundedX}px`;
      nodeEl.style.top = `${boundedY}px`;
    }

    // 更新连线
    renderCanvasEdges();
    updateMinimap();
  }
}

/**
 * 节点鼠标释放 - 结束拖拽
 */
function handleNodeMouseUp(event) {
  if (!studioState.isDragging) return;

  const nodeId = studioState.dragNodeId;
  const nodeEl = document.querySelector(`[data-node-id="${nodeId}"]`);
  nodeEl?.classList.remove('dragging');

  if (studioState.dragNodeId) {
    studioState.isDirty = true;
    document.getElementById('studio-workflow-name').classList.add('dirty');
  }

  studioState.isDragging = false;
  studioState.dragNodeId = null;

  document.removeEventListener('mousemove', handleNodeMouseMove);
  document.removeEventListener('mouseup', handleNodeMouseUp);
}

/**
 * 连接线鼠标按下 - 开始连接
 */
function handleConnectorMouseDown(event, nodeId, handle) {
  event.stopPropagation();
  event.preventDefault();

  connectingState.isConnecting = true;
  connectingState.sourceNodeId = nodeId;
  connectingState.sourceHandle = handle;

  // 创建临时线条
  const svg = document.getElementById('canvas-edges');
  if (svg) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.classList.add('connecting-line');
    line.id = 'temp-connecting-line';

    const sourceNode = studioState.nodes.find(n => n.id === nodeId);
    if (sourceNode) {
      const x1 = sourceNode.x + (handle === 'left' ? 0 : 100);
      const y1 = sourceNode.y + 50;
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x1);
      line.setAttribute('y2', y1);
    }

    svg.appendChild(line);
    connectingState.tempLineEl = line;
  }

  document.addEventListener('mousemove', handleConnectorMouseMove);
  document.addEventListener('mouseup', handleConnectorMouseUp);
}

/**
 * 连接线鼠标移动 - 跟随鼠标
 */
function handleConnectorMouseMove(event) {
  if (!connectingState.isConnecting || !connectingState.tempLineEl) return;

  const line = connectingState.tempLineEl;
  const wrapper = document.getElementById('studio-canvas-wrapper');
  const rect = wrapper.getBoundingClientRect();

  // 将屏幕坐标转换为画布坐标
  const zoom = zoomLevel / 100;
  const x = (event.clientX - rect.left) / zoom;
  const y = (event.clientY - rect.top) / zoom;

  line.setAttribute('x2', x);
  line.setAttribute('y2', y);
}

/**
 * 连接线鼠标释放 - 结束连接
 */
function handleConnectorMouseUp(event, targetNodeId) {
  if (!connectingState.isConnecting) return;

  // 移除临时线条
  connectingState.tempLineEl?.remove();
  connectingState.tempLineEl = null;

  // 如果目标节点不同，创建连接
  if (targetNodeId && targetNodeId !== connectingState.sourceNodeId) {
    // 检查是否已存在相同的连接
    const exists = studioState.edges.some(e =>
      e.source === connectingState.sourceNodeId && e.target === targetNodeId
    );
    if (!exists) {
      createEdge(connectingState.sourceNodeId, targetNodeId);
    }
  }

  connectingState.isConnecting = false;
  connectingState.sourceNodeId = null;
  connectingState.sourceHandle = null;

  document.removeEventListener('mousemove', handleConnectorMouseMove);
  document.removeEventListener('mouseup', handleConnectorMouseUp);
}

/**
 * 创建连接线
 */
function createEdge(sourceId, targetId) {
  const edge = {
    id: Utils.generateId('edge'),
    source: sourceId,
    target: targetId
  };
  studioState.edges.push(edge);
  studioState.isDirty = true;
  document.getElementById('studio-workflow-name').classList.add('dirty');
  renderCanvasEdges();
  Toast.success('连接已创建');
}

/**
 * 选中连接线
 */
function selectEdge(edgeId) {
  selectedEdgeId = edgeId;

  // 清除节点选中
  studioState.selectedNodeId = null;

  // 更新连接线视觉状态
  document.querySelectorAll('.canvas-edge-path, .edge-arrow').forEach(el => {
    el.classList.toggle('selected', el.dataset.edgeId === edgeId);
  });

  // 清除节点选中样式
  document.querySelectorAll('.canvas-node').forEach(node => {
    node.classList.remove('selected');
  });

  // 清空属性面板
  clearPropertyPanel();
}

/**
 * 删除连接线
 */
function deleteEdge(edgeId) {
  studioState.edges = studioState.edges.filter(e => e.id !== edgeId);
  studioState.isDirty = true;
  document.getElementById('studio-workflow-name').classList.add('dirty');
  selectedEdgeId = null;
  renderCanvasEdges();
}

/**
 * 删除选中的连接线
 */
function deleteSelectedEdge() {
  if (selectedEdgeId) {
    deleteEdge(selectedEdgeId);
  }
}

/**
 * 删除节点
 */
function deleteNode(nodeId) {
  // 删除节点
  studioState.nodes = studioState.nodes.filter(n => n.id !== nodeId);
  // 删除相关连接线
  studioState.edges = studioState.edges.filter(e =>
    e.source !== nodeId && e.target !== nodeId
  );
  // 清除选中
  if (studioState.selectedNodeId === nodeId) {
    studioState.selectedNodeId = null;
  }
  selectedNodeIds = selectedNodeIds.filter(id => id !== nodeId);
  studioState.isDirty = true;
  document.getElementById('studio-workflow-name').classList.add('dirty');
  renderCanvasNodes();
  renderCanvasEdges();
  clearPropertyPanel();
}

/**
 * 删除选中的节点
 */
function deleteSelectedNode() {
  if (studioState.selectedNodeId) {
    deleteNode(studioState.selectedNodeId);
  }
}

/**
 * 切换节点选择（多选）
 */
function toggleNodeSelection(nodeId, event) {
  if (event && (event.ctrlKey || event.metaKey)) {
    // 多选
    if (selectedNodeIds.includes(nodeId)) {
      selectedNodeIds = selectedNodeIds.filter(id => id !== nodeId);
    } else {
      selectedNodeIds.push(nodeId);
    }
    updateNodeSelectionVisual();
  } else {
    // 单选
    studioState.selectedNodeId = nodeId;
    selectedNodeIds = [nodeId];
    selectNode(nodeId);
    updateNodeSelectionVisual();
  }
}

/**
 * 更新节点选择视觉
 */
function updateNodeSelectionVisual() {
  document.querySelectorAll('.canvas-node').forEach(node => {
    const id = node.dataset.nodeId;
    node.classList.toggle('selected', id === studioState.selectedNodeId);
    node.classList.toggle('multi-selected', selectedNodeIds.includes(id) && id !== studioState.selectedNodeId);
  });
}

/**
 * 对齐选中的节点
 */
function alignSelectedNodes(direction) {
  if (selectedNodeIds.length < 2) return;

  const nodes = studioState.nodes.filter(n => selectedNodeIds.includes(n.id));

  if (direction === 'left') {
    const minX = Math.min(...nodes.map(n => n.x));
    nodes.forEach(n => n.x = minX);
  } else if (direction === 'right') {
    const maxX = Math.max(...nodes.map(n => n.x));
    nodes.forEach(n => n.x = maxX);
  } else if (direction === 'center') {
    const avgX = nodes.reduce((sum, n) => sum + n.x, 0) / nodes.length;
    nodes.forEach(n => n.x = avgX);
  } else if (direction === 'top') {
    const minY = Math.min(...nodes.map(n => n.y));
    nodes.forEach(n => n.y = minY);
  } else if (direction === 'middle') {
    const avgY = nodes.reduce((sum, n) => sum + n.y, 0) / nodes.length;
    nodes.forEach(n => n.y = avgY);
  } else if (direction === 'bottom') {
    const maxY = Math.max(...nodes.map(n => n.y));
    nodes.forEach(n => n.y = maxY);
  }

  studioState.isDirty = true;
  document.getElementById('studio-workflow-name').classList.add('dirty');
  renderCanvasNodes();
  renderCanvasEdges();
}

/**
 * 更新小地图视口
 */
function updateMinimap() {
  const viewport = document.getElementById('minimap-viewport');
  if (!viewport || !studioState.nodes.length) return;

  const nodes = studioState.nodes;
  if (nodes.length === 0) return;

  // 计算节点边界
  const padding = 100;
  const minX = Math.min(...nodes.map(n => n.x)) - padding;
  const minY = Math.min(...nodes.map(n => n.y)) - padding;
  const maxX = Math.max(...nodes.map(n => n.x + 100)) + padding;
  const maxY = Math.max(...nodes.map(n => n.y + 80)) + padding;

  // 计算视口比例
  const mapWidth = 160;
  const mapHeight = 100;
  const scaleX = mapWidth / (maxX - minX || 1);
  const scaleY = mapHeight / (maxY - minY || 1);
  const scale = Math.min(scaleX, scaleY, 0.2);

  // 更新视口大小和位置
  viewport.style.width = `${(2000 * scale)}px`;
  viewport.style.height = `${(1500 * scale)}px`;
  viewport.style.left = `${(nodes[0].x * scale)}px`;
  viewport.style.top = `${(nodes[0].y * scale)}px`;
}

/**
 * Filter workflow list
 */
function handleWfFilterChange() {
  const keyword = document.getElementById('wf-filter-keyword')?.value || '';
  const status = document.getElementById('wf-filter-status')?.value || '';
  const owner = document.getElementById('wf-filter-owner')?.value || '';
  const category = document.getElementById('wf-filter-category')?.value || '';

  filteredWorkflows = workflowData.workflowList.filter(wf => {
    if (keyword && !wf.name.toLowerCase().includes(keyword.toLowerCase())) return false;
    if (status && wf.status !== status) return false;
    if (owner && wf.owner !== owner) return false;
    if (category && wf.category !== category) return false;
    return true;
  });

  renderWorkflowList();
}

/**
 * Reset filters
 */
function resetWfFilters() {
  document.getElementById('wf-filter-keyword').value = '';
  document.getElementById('wf-filter-status').value = '';
  document.getElementById('wf-filter-owner').value = '';
  document.getElementById('wf-filter-category').value = '';
  filteredWorkflows = [...workflowData.workflowList];
  renderWorkflowList();
}

/**
 * Workflow operations
 */
function duplicateWorkflow(id) {
  const wf = workflowData.workflowList.find(w => w.id === id);
  if (wf) showToast(`已复制工作流: ${wf.name}`, 'success');
}

function deleteWorkflow(id) {
  const wf = workflowData.workflowList.find(w => w.id === id);
  if (!wf) return;

  if (confirm(`确定要删除工作流"${wf.name}"吗？此操作不可恢复。`)) {
    workflowData.workflowList = workflowData.workflowList.filter(w => w.id !== id);
    filteredWorkflows = filteredWorkflows.filter(w => w.id !== id);
    renderWorkflowList();
    showToast(`已删除工作流: ${wf.name}`, 'success');
  }
}

/**
 * Auto-save functions
 */
function startAutoSave() {
  // Clear any existing interval
  stopAutoSave();

  // Auto-save every 30 seconds
  autoSaveInterval = setInterval(() => {
    if (studioState.isDirty && currentWorkflow) {
      autoSaveDraft();
    }
  }, 30000);

  console.log('[AutoSave] Auto-save started');
}

function stopAutoSave() {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
    autoSaveInterval = null;
    console.log('[AutoSave] Auto-save stopped');
  }
}

function autoSaveDraft() {
  if (!currentWorkflow) return;

  // Save to localStorage as draft
  const draftKey = `wf_draft_${currentWorkflow.id}`;
  const draftData = {
    nodes: studioState.nodes,
    edges: studioState.edges,
    savedAt: new Date().toISOString()
  };

  try {
    localStorage.setItem(draftKey, JSON.stringify(draftData));
    lastAutoSaveTime = new Date();

    // Show auto-save indicator
    const indicator = document.getElementById('studio-autosave');
    if (indicator) {
      indicator.classList.add('show');
      const timeStr = lastAutoSaveTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      indicator.querySelector('span').textContent = `已自动保存 ${timeStr}`;
    }

    console.log(`[AutoSave] Draft saved at ${lastAutoSaveTime.toLocaleTimeString()}`);
  } catch (e) {
    console.error('[AutoSave] Failed to save draft:', e);
  }
}

/**
 * Version History Modal
 */
function openVersionModal() {
  if (!currentWorkflow) return;

  const container = document.getElementById('version-list');
  const history = currentWorkflow.versionHistory || [];

  container.innerHTML = history.map(v => `
    <div class="version-item ${v.isCurrent ? 'current' : ''}">
      <div class="version-number">${v.version}</div>
      <div class="version-info">
        <div class="version-info-header">
          ${v.isCurrent ? '<span class="version-tag">当前版本</span>' : ''}
          <span class="version-time">${v.createdAt}</span>
        </div>
        <div class="version-desc">${v.description || '无描述'}</div>
        <div class="version-author">
          <i class="fa-solid fa-user"></i> ${v.author || '未知'}
        </div>
      </div>
      <div class="version-actions">
        ${!v.isCurrent ? `
          <button class="btn btn-ghost btn-sm" onclick="rollbackToVersion('${v.version}')" title="回滚到此版本">
            <i class="fa-solid fa-rotate-left"></i>
          </button>
        ` : ''}
      </div>
    </div>
  `).join('');

  document.getElementById('version-modal-overlay')?.classList.add('show');
  document.getElementById('version-modal')?.classList.add('show');
}

function closeVersionModal() {
  document.getElementById('version-modal-overlay')?.classList.remove('show');
  document.getElementById('version-modal')?.classList.remove('show');
}

function rollbackToVersion(version) {
  if (!currentWorkflow) return;

  // In a real app, this would restore the canvas from that version
  Toast.success(`已回滚到版本 ${version}`);
  closeVersionModal();
}

/**
 * Execution History Modal
 */
function openExecutionModal(workflowId) {
  event.stopPropagation();

  const wf = workflowData.workflowList.find(w => w.id === workflowId);
  if (!wf) return;

  const container = document.getElementById('execution-list');
  const history = wf.executionHistory || [];

  if (history.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="fa-solid fa-list-check"></i></div>
        <div class="empty-state-title">暂无执行记录</div>
        <div class="empty-state-desc">工作流还未被执行过</div>
      </div>
    `;
  } else {
    container.innerHTML = history.map(ex => `
      <div class="execution-item">
        <div class="execution-status ${ex.status}">
          <i class="fa-solid ${ex.status === 'success' ? 'fa-check' : ex.status === 'failed' ? 'fa-times' : 'fa-spinner fa-spin'}"></i>
        </div>
        <div class="execution-info">
          <div class="execution-time">${ex.time}</div>
          <div class="execution-duration">耗时: ${ex.duration}ms</div>
        </div>
        <div class="execution-meta">
          <span><i class="fa-solid fa-coins"></i> ${ex.tokens || 0} tokens</span>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('execution-modal-overlay')?.classList.add('show');
  document.getElementById('execution-modal')?.classList.add('show');
}

function closeExecutionModal() {
  document.getElementById('execution-modal-overlay')?.classList.remove('show');
  document.getElementById('execution-modal')?.classList.remove('show');
}

/**
 * Save Version Modal
 */
function openSaveVersionModal() {
  if (!currentWorkflow) return;

  // Reset form
  document.getElementById('save-version-form')?.reset();
  document.getElementById('new-version-input-group').style.display = 'none';

  // Pre-fill with suggested next version
  const currentVersion = currentWorkflow.version || '0.1.0';
  const parts = currentVersion.split('.');
  const nextMinor = parseInt(parts[2] || '0') + 1;
  const suggestedVersion = `${parts[0] || '0'}.${parts[1] || '1'}.${nextMinor}`;
  document.getElementById('new-version-number').value = suggestedVersion;

  document.getElementById('save-version-modal-overlay')?.classList.add('show');
  document.getElementById('save-version-modal')?.classList.add('show');
}

function closeSaveVersionModal() {
  document.getElementById('save-version-modal-overlay')?.classList.remove('show');
  document.getElementById('save-version-modal')?.classList.remove('show');
}

function confirmSaveVersion() {
  if (!currentWorkflow) return;

  const saveMode = document.querySelector('input[name="save-mode"]:checked')?.value || 'update';
  const changeLog = document.getElementById('save-change-log')?.value?.trim() || '无';
  const newVersionNumber = document.getElementById('new-version-number')?.value?.trim();

  if (saveMode === 'new' && !newVersionNumber) {
    Toast.danger('请输入新版本号');
    return;
  }

  const now = Utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');

  if (saveMode === 'new') {
    // Create new version
    const newVersion = {
      version: newVersionNumber,
      createdAt: now,
      author: currentWorkflow.owner || '张明',
      description: changeLog,
      isCurrent: true
    };

    // Mark all other versions as not current
    if (currentWorkflow.versionHistory) {
      currentWorkflow.versionHistory.forEach(v => v.isCurrent = false);
      currentWorkflow.versionHistory.unshift(newVersion);
    } else {
      currentWorkflow.versionHistory = [newVersion];
    }

    currentWorkflow.version = newVersionNumber;
    Toast.success(`已保存为新版本 ${newVersionNumber}`);
  } else {
    // Update current version's change log
    if (currentWorkflow.versionHistory && currentWorkflow.versionHistory.length > 0) {
      const currentVersionEntry = currentWorkflow.versionHistory.find(v => v.isCurrent);
      if (currentVersionEntry) {
        currentVersionEntry.description = changeLog;
      }
    }
    Toast.success('当前版本已更新');
  }

  // Save canvas data
  saveCanvasToWorkflow(currentWorkflow.id, {
    nodes: Utils.deepClone(studioState.nodes),
    edges: Utils.deepClone(studioState.edges)
  });

  currentWorkflow.updatedAt = now;
  studioState.isDirty = false;
  document.getElementById('studio-workflow-name').classList.remove('dirty');

  closeSaveVersionModal();
}

/**
 * Save dropdown functions
 */
function toggleSaveDropdown() {
  const dropdown = document.getElementById('save-dropdown-menu');
  if (dropdown) {
    dropdown.classList.toggle('show');
  }
  // Close when clicking outside
  document.addEventListener('click', handleOutsideClick);
}

function handleOutsideClick(e) {
  const dropdown = document.getElementById('studio-save-dropdown');
  if (dropdown && !dropdown.contains(e.target)) {
    const menu = document.getElementById('save-dropdown-menu');
    if (menu) menu.classList.remove('show');
    document.removeEventListener('click', handleOutsideClick);
  }
}

function saveWorkflowUpdate() {
  if (!currentWorkflow) return;

  const now = Utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');

  // Update current version's change log
  if (currentWorkflow.versionHistory && currentWorkflow.versionHistory.length > 0) {
    const currentVersionEntry = currentWorkflow.versionHistory.find(v => v.isCurrent);
    if (currentVersionEntry) {
      currentVersionEntry.description = '快速保存';
    }
  }

  // Save canvas data
  saveCanvasToWorkflow(currentWorkflow.id, {
    nodes: Utils.deepClone(studioState.nodes),
    edges: Utils.deepClone(studioState.edges)
  });

  currentWorkflow.updatedAt = now;
  studioState.isDirty = false;
  document.getElementById('studio-workflow-name').classList.remove('dirty');

  // Close dropdown
  const menu = document.getElementById('save-dropdown-menu');
  if (menu) menu.classList.remove('show');

  Toast.success('当前版本已更新');
  updateOperationPanelStatus();
}

/**
 * Operation Panel functions
 */
function openOperationPanel() {
  updateOperationPanelStatus();
  document.getElementById('operation-panel-overlay')?.classList.add('show');
  document.getElementById('operation-panel')?.classList.add('show');
}

function closeOperationPanel() {
  document.getElementById('operation-panel-overlay')?.classList.remove('show');
  document.getElementById('operation-panel')?.classList.remove('show');
}

function updateOperationPanelStatus() {
  if (!currentWorkflow) return;

  const versionEl = document.getElementById('op-version');
  const statusEl = document.getElementById('op-status');
  const lastSaveEl = document.getElementById('op-last-save');

  if (versionEl) versionEl.textContent = `v${currentWorkflow.version}`;
  if (statusEl) statusEl.textContent = getWorkflowStatusText(currentWorkflow.status);
  if (lastSaveEl) lastSaveEl.textContent = currentWorkflow.updatedAt || '—';
}

function openExecutionModalFromPanel() {
  if (!currentWorkflow) return;
  openExecutionModal(currentWorkflow.id);
}

/**
 * Toast notification - uses global Toast from toast.js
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
 * Get workflow status display text
 */
function getWorkflowStatusText(status) {
  const statusMap = {
    'published': '已发布',
    'draft': '草稿',
    'testing': '测试中',
    'deprecated': '已停用'
  };
  return statusMap[status] || status;
}

/**
 * Get log level display text
 */
function getLogLevelText(level) {
  const levelMap = {
    'info': 'INFO',
    'success': 'SUCCESS',
    'warning': 'WARNING',
    'error': 'ERROR'
  };
  return levelMap[level] || level.toUpperCase();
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
  const currentPage = window.location.pathname.split('/').pop() || 'workflow.html';
  document.querySelectorAll('.sidebar-item').forEach(item => {
    const href = item.getAttribute('href');
    if (href && href.includes('workflow')) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

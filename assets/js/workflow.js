/* =====================================================
   AI Workflow Studio - Page Script
   AI Capability Open Platform - Sprint 03
   ===================================================== */

// State
let workflowData = null;
let filteredWorkflows = [];
let currentWorkflow = null;
let selectedNode = null;
let currentView = 'list'; // 'list' or 'studio'
let isRunning = false;
let zoomLevel = 100;
let debugConsoleCollapsed = false;
let currentDebugTab = 'input';
let nodeLibraryCategories = [];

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
 * Setup event listeners
 */
function setupEventListeners() {
  // Create workflow button
  document.getElementById('btn-create-workflow')?.addEventListener('click', openCreateWorkflowModal);
  document.getElementById('btn-import-workflow')?.addEventListener('click', () => showToast('导入功能开发中', 'info'));

  // Modal handlers
  document.getElementById('create-wf-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'create-wf-modal-overlay') closeCreateWorkflowModal();
  });

  // Node library search
  document.getElementById('node-search-input')?.addEventListener('input', (e) => {
    filterNodeLibrary(e.target.value);
  });

  // Canvas pan and zoom
  setupCanvasInteraction();
}

/**
 * Render workflow list table
 */
function renderWorkflowList() {
  const container = document.getElementById('wf-table-container');
  if (!container || !workflowData) return;

  container.innerHTML = `
    <div class="wf-table-wrapper">
      <table class="wf-table">
        <thead>
          <tr>
            <th>工作流名称</th>
            <th>负责人</th>
            <th>版本</th>
            <th>调用次数</th>
            <th>平均耗时</th>
            <th>状态</th>
            <th>更新时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${filteredWorkflows.map(wf => `
            <tr data-id="${wf.id}">
              <td>
                <div class="wf-name">${wf.name}</div>
                <div class="wf-desc">${wf.description}</div>
              </td>
              <td>${wf.owner}</td>
              <td>v${wf.version}</td>
              <td>${wf.calls > 0 ? formatNumber(wf.calls) : '-'}</td>
              <td>${wf.avgDuration}</td>
              <td><span class="wf-status ${wf.status}">${getWorkflowStatusText(wf.status)}</span></td>
              <td>${wf.updatedAt}</td>
              <td>
                <div class="wf-table-operations">
                  <button class="btn btn-ghost btn-sm" onclick="enterStudio('${wf.id}')" title="进入编排">
                    <i class="fa-solid fa-diagram-next"></i>
                  </button>
                  <button class="btn btn-ghost btn-sm" onclick="duplicateWorkflow('${wf.id}')" title="复制">
                    <i class="fa-solid fa-copy"></i>
                  </button>
                  <button class="btn btn-ghost btn-sm" onclick="editWorkflow('${wf.id}')" title="编辑">
                    <i class="fa-solid fa-pen"></i>
                  </button>
                  <button class="btn btn-ghost btn-sm" onclick="deleteWorkflow('${wf.id}')" title="删除">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Enter Studio View
 */
function enterStudio(workflowId) {
  const wf = workflowData.workflowList.find(w => w.id === workflowId);
  if (!wf) return;

  currentWorkflow = wf;
  currentView = 'studio';

  // Update studio header info
  document.getElementById('studio-workflow-name').textContent = wf.name;
  const statusEl = document.getElementById('studio-workflow-status');
  statusEl.textContent = getWorkflowStatusText(wf.status);
  statusEl.className = `studio-workflow-status ${wf.status}`;

  // Switch views
  document.getElementById('list-view').classList.add('hidden');
  document.getElementById('studio-view').classList.remove('hidden');

  // Render studio components
  renderNodeLibrary();
  renderCanvas();
  renderDebugConsole();

  // Select first node by default
  if (workflowData.canvasNodes.length > 0) {
    selectNode(workflowData.canvasNodes[0].id);
  }
}

/**
 * Exit Studio View
 */
function exitStudio() {
  currentView = 'list';
  document.getElementById('studio-view').classList.add('hidden');
  document.getElementById('list-view').classList.remove('hidden');
  currentWorkflow = null;
  selectedNode = null;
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
  if (!container || !workflowData) return;

  container.innerHTML = workflowData.canvasNodes.map(node => `
    <div class="canvas-node ${selectedNode === node.id ? 'selected' : ''}"
         data-node-id="${node.id}"
         style="left: ${node.x}px; top: ${node.y}px;"
         onclick="selectNode('${node.id}')">
      <div class="canvas-node-handle left"></div>
      <div class="canvas-node-icon" style="background: ${node.color}">
        <i class="fa-solid ${node.icon}"></i>
      </div>
      <div class="canvas-node-label">${node.label}</div>
      <div class="canvas-node-handle right"></div>
    </div>
  `).join('');
}

/**
 * Render canvas edges (SVG connections)
 */
function renderCanvasEdges() {
  const svg = document.getElementById('canvas-edges');
  if (!svg || !workflowData) return;

  const nodes = workflowData.canvasNodes;
  let edgesHtml = '';

  workflowData.canvasEdges.forEach(edge => {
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

      edgesHtml += `
        <path class="canvas-edge-path" d="${path}" />
        <polygon class="edge-arrow" points="${x2-8},${y2-4} ${x2},${y2} ${x2-8},${y2+4}" />
      `;
    }
  });

  svg.innerHTML = edgesHtml;
}

/**
 * Select a node
 */
function selectNode(nodeId) {
  selectedNode = nodeId;

  // Update node visual state
  document.querySelectorAll('.canvas-node').forEach(node => {
    node.classList.toggle('selected', node.dataset.nodeId === nodeId);
  });

  // Find node data
  const nodeData = workflowData.canvasNodes.find(n => n.id === nodeId);
  const nodeDef = findNodeDefinition(nodeId);

  if (nodeData && nodeDef) {
    renderPropertyPanel(nodeData, nodeDef);
  }
}

/**
 * Find node definition from library
 */
function findNodeDefinition(nodeId) {
  for (const cat of nodeLibraryCategories) {
    const node = cat.nodes.find(n => n.id === nodeId);
    if (node) return node;
  }
  return null;
}

/**
 * Render Property Panel
 */
function renderPropertyPanel(nodeData, nodeDef) {
  const container = document.getElementById('property-panel-content');
  const typeLabel = document.getElementById('property-node-type');
  if (!container) return;

  const prop = workflowData.property;

  typeLabel.textContent = `${nodeDef.name}配置`;

  container.innerHTML = `
    <div class="property-section">
      <div class="property-section-title">
        <i class="fa-solid fa-info-circle"></i> 基本信息
      </div>
      <div class="property-row">
        <span class="property-label">节点ID</span>
        <span class="property-value mono">${nodeData.id}</span>
      </div>
      <div class="property-row">
        <span class="property-label">节点名称</span>
        <input type="text" class="property-input" value="${nodeData.label}" onchange="updateNodeName('${nodeData.id}', this.value)">
      </div>
      <div class="property-row">
        <span class="property-label">节点类型</span>
        <span class="property-value">${nodeDef.name}</span>
      </div>
      <div class="property-row">
        <span class="property-label">描述</span>
        <textarea class="property-textarea" placeholder="请输入节点描述...">${prop.description || ''}</textarea>
      </div>
    </div>

    ${nodeData.type === 'prompt' || nodeData.type === 'llm' ? `
    <div class="property-section">
      <div class="property-section-title">
        <i class="fa-solid fa-terminal"></i> Prompt配置
      </div>
      <div class="property-row">
        <span class="property-label">Prompt模板</span>
        <textarea class="property-textarea">${prop.promptTemplate || ''}</textarea>
      </div>
      <div class="property-row">
        <span class="property-label">绑定模型</span>
        <select class="property-select">
          <option value="GPT-4o" selected>GPT-4o</option>
          <option value="Claude-3.5-Sonnet">Claude-3.5-Sonnet</option>
          <option value="Qwen-Max">Qwen-Max</option>
          <option value="ERNIE-4">ERNIE-4</option>
          <option value="DeepSeek-V2">DeepSeek-V2</option>
        </select>
      </div>
    </div>
    ` : ''}

    ${nodeData.type === 'knowledge' ? `
    <div class="property-section">
      <div class="property-section-title">
        <i class="fa-solid fa-book"></i> 知识库配置
      </div>
      <div class="property-row">
        <span class="property-label">绑定知识库</span>
        <select class="property-select">
          <option value="">请选择知识库</option>
          <option value="kb-001">政企数据标准库</option>
          <option value="kb-002">产品知识库</option>
          <option value="kb-003">合规法规库</option>
        </select>
      </div>
      <div class="property-row">
        <span class="property-label">检索数量</span>
        <select class="property-select">
          <option value="3">3条</option>
          <option value="5" selected>5条</option>
          <option value="10">10条</option>
          <option value="20">20条</option>
        </select>
      </div>
    </div>
    ` : ''}

    ${nodeData.type === 'mcp' ? `
    <div class="property-section">
      <div class="property-section-title">
        <i class="fa-solid fa-plug"></i> MCP配置
      </div>
      <div class="property-row">
        <span class="property-label">绑定MCP服务</span>
        <select class="property-select">
          <option value="">请选择MCP服务</option>
          <option value="mcp-001">文件系统-MCP</option>
          <option value="mcp-002">数据库-MCP</option>
          <option value="mcp-003">监控系统-MCP</option>
          <option value="mcp-004">数据质量-MCP</option>
        </select>
      </div>
    </div>
    ` : ''}

    <div class="property-section">
      <div class="property-section-title">
        <i class="fa-solid fa-arrow-right"></i> 输入变量
      </div>
      <div class="property-variables">
        ${prop.inputVariables.map(v => {
          const [name, type] = v.split(': ');
          return `
          <div class="property-variable">
            <span class="property-variable-type">${type || 'string'}</span>
            <span class="property-variable-name">${name}</span>
          </div>
        `}).join('')}
      </div>
    </div>

    <div class="property-section">
      <div class="property-section-title">
        <i class="fa-solid fa-arrow-left"></i> 输出变量
      </div>
      <div class="property-variables">
        ${prop.outputVariables.map(v => {
          const [name, type] = v.split(': ');
          return `
          <div class="property-variable">
            <span class="property-variable-type">${type || 'any'}</span>
            <span class="property-variable-name">${name}</span>
          </div>
        `}).join('')}
      </div>
    </div>

    <div class="property-section">
      <div class="property-section-title">
        <i class="fa-solid fa-gear"></i> 执行配置
      </div>
      <div class="property-row">
        <span class="property-label">超时时间(秒)</span>
        <input type="number" class="property-input" value="${prop.timeout || 30}" min="1" max="300">
      </div>
      <div class="property-row">
        <span class="property-label">是否启用</span>
        <div class="property-toggle">
          <span>${prop.enabled ? '已启用' : '已禁用'}</span>
          <div class="toggle-switch ${prop.enabled ? 'active' : ''}" onclick="this.classList.toggle('active')"></div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Update node name
 */
function updateNodeName(nodeId, newName) {
  const node = workflowData.canvasNodes.find(n => n.id === nodeId);
  if (node) {
    node.label = newName;
    renderCanvasNodes();
  }
}

/**
 * Add node to canvas (simulated drag-drop)
 */
function addNodeToCanvas(nodeDefId) {
  showToast('节点已添加到画布（模拟）', 'info');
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
  showToast('工作流已保存', 'success');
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
}

/**
 * Filter workflow list
 */
function handleWfFilterChange() {
  const keyword = document.getElementById('wf-filter-keyword')?.value || '';
  const status = document.getElementById('wf-filter-status')?.value || '';
  const owner = document.getElementById('wf-filter-owner')?.value || '';

  filteredWorkflows = workflowData.workflowList.filter(wf => {
    if (keyword && !wf.name.toLowerCase().includes(keyword.toLowerCase())) return false;
    if (status && wf.status !== status) return false;
    if (owner && wf.owner !== owner) return false;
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

function editWorkflow(id) {
  const wf = workflowData.workflowList.find(w => w.id === id);
  if (wf) showToast(`编辑工作流: ${wf.name}`, 'info');
}

function deleteWorkflow(id) {
  const wf = workflowData.workflowList.find(w => w.id === id);
  if (!wf) return;

  if (confirm(`确定要删除工作流"${wf.name}"吗？此操作不可恢复。`)) {
    showToast(`已删除工作流: ${wf.name}`, 'success');
    // In real app, would delete from data
  }
}

/**
 * Create workflow modal
 */
function openCreateWorkflowModal() {
  document.getElementById('create-wf-modal-overlay')?.classList.add('show');
  document.getElementById('create-wf-modal')?.classList.add('show');
}

function closeCreateWorkflowModal() {
  document.getElementById('create-wf-modal-overlay')?.classList.remove('show');
  document.getElementById('create-wf-modal')?.classList.remove('show');
  document.getElementById('create-wf-form')?.reset();
}

function submitCreateWf() {
  const name = document.getElementById('wf-name')?.value;
  if (!name) {
    showToast('请填写工作流名称', 'error');
    return;
  }

  showToast(`工作流"${name}"创建成功`, 'success');
  closeCreateWorkflowModal();
  // In real app, would add to data and re-render
}

/**
 * Toast notification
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

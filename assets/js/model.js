/* =====================================================
   AI Capability Open Platform - Model Hub JavaScript
   Studio Style Interactions
   ===================================================== */

// Mock Data Store
let mockData = {
  overview: {},
  providers: [],
  models: [],
  parameters: {},
  playground: {},
  analytics: {},
  relations: []
};

// Current State
let currentState = {
  selectedProvider: null,
  selectedModel: null,
  currentTab: 'library',
  playgroundInput: '',
  playgroundSystemPrompt: '',
  playgroundModel: 'model-001',
  playgroundParams: {}
};

// Inline Mock Data (fallback for file:// protocol)
const inlineMockData = {
  "overview": {
    "totalModels": 28, "onlineModels": 24, "providerCount": 14,
    "totalCalls": 1284560, "todayTokenConsumption": 45678920, "avgResponseTime": 187
  },
  "providers": [
    {"id": "provider-openai", "name": "OpenAI", "logo": "🧠", "status": "active", "modelsCount": 4, "description": "OpenAI GPT系列模型"},
    {"id": "provider-alibaba", "name": "阿里百炼", "logo": "🐉", "status": "active", "modelsCount": 5, "description": "阿里云通义千问系列"},
    {"id": "provider-deepseek", "name": "DeepSeek", "logo": "🔮", "status": "active", "modelsCount": 3, "description": "深度求索大模型"},
    {"id": "provider-zhipu", "name": "智谱AI", "logo": "💎", "status": "active", "modelsCount": 3, "description": "智谱清言大模型"},
    {"id": "provider-baidu", "name": "百度千帆", "logo": "🌊", "status": "active", "modelsCount": 4, "description": "百度文心大模型"},
    {"id": "provider-tencent", "name": "腾讯混元", "logo": "🐧", "status": "active", "modelsCount": 2, "description": "腾讯混元大模型"},
    {"id": "provider-azure", "name": "Azure OpenAI", "logo": "☁️", "status": "active", "modelsCount": 3, "description": "微软Azure OpenAI服务"},
    {"id": "provider-google", "name": "Google Gemini", "logo": "✨", "status": "inactive", "modelsCount": 0, "description": "Google Gemini多模态模型"},
    {"id": "provider-anthropic", "name": "Anthropic Claude", "logo": "🎭", "status": "active", "modelsCount": 3, "description": "Anthropic Claude系列"},
    {"id": "provider-moonshot", "name": "Moonshot", "logo": "🌙", "status": "active", "modelsCount": 2, "description": "Moonshot AI大模型"},
    {"id": "provider-minimax", "name": "MiniMax", "logo": "🎯", "status": "active", "modelsCount": 2, "description": "MiniMax海螺大模型"},
    {"id": "provider-siliconflow", "name": "SiliconFlow", "logo": "⚡", "status": "active", "modelsCount": 4, "description": "SiliconFlow模型聚合"},
    {"id": "provider-volcano", "name": "火山引擎", "logo": "🌋", "status": "inactive", "modelsCount": 0, "description": "字节跳动火山引擎"},
    {"id": "provider-custom", "name": "自定义供应商", "logo": "🔧", "status": "active", "modelsCount": 1, "description": "用户自定义模型供应商"}
  ],
  "models": [
    {"id": "model-001", "name": "GPT-4o", "provider": "OpenAI", "providerId": "provider-openai", "type": "多模态", "contextWindow": "128K", "maxTokens": 4096, "status": "active", "isDefault": true, "updatedAt": "2026-06-20", "calls": 482300, "avgLatency": 185, "cost": 0.015, "description": "OpenAI 最新多模态大模型，支持文本和图像理解", "capabilities": ["vision", "function_calling", "json_mode", "streaming"], "pricing": {"input": 2.5, "output": 10}},
    {"id": "model-002", "name": "GPT-4o-Mini", "provider": "OpenAI", "providerId": "provider-openai", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 4096, "status": "active", "isDefault": false, "updatedAt": "2026-06-18", "calls": 324100, "avgLatency": 120, "cost": 0.008, "description": "GPT-4o轻量版，高性价比", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.15, "output": 0.6}},
    {"id": "model-003", "name": "Claude-3.5-Sonnet", "provider": "Anthropic", "providerId": "provider-anthropic", "type": "大语言模型", "contextWindow": "200K", "maxTokens": 8192, "status": "active", "isDefault": true, "updatedAt": "2026-06-15", "calls": 354200, "avgLatency": 220, "cost": 0.012, "description": "Anthropic 高性能大模型，擅长复杂推理和长文本处理", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 3, "output": 15}},
    {"id": "model-004", "name": "Claude-3-Opus", "provider": "Anthropic", "providerId": "provider-anthropic", "type": "大语言模型", "contextWindow": "200K", "maxTokens": 4096, "status": "active", "isDefault": false, "updatedAt": "2026-06-10", "calls": 156700, "avgLatency": 350, "cost": 0.02, "description": "Anthropic 最强推理模型", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 15, "output": 75}},
    {"id": "model-005", "name": "Qwen-Max", "provider": "阿里百炼", "providerId": "provider-alibaba", "type": "大语言模型", "contextWindow": "100K", "maxTokens": 8192, "status": "active", "isDefault": true, "updatedAt": "2026-06-22", "calls": 281000, "avgLatency": 195, "cost": 0.008, "description": "阿里云通义千问旗舰模型，中文理解能力强", "capabilities": ["function_calling", "json_mode", "streaming", "mcp"], "pricing": {"input": 0.04, "output": 0.12}},
    {"id": "model-006", "name": "Qwen-Plus", "provider": "阿里百炼", "providerId": "provider-alibaba", "type": "大语言模型", "contextWindow": "100K", "maxTokens": 4096, "status": "active", "isDefault": false, "updatedAt": "2026-06-20", "calls": 198300, "avgLatency": 150, "cost": 0.004, "description": "通义千问Plus版本，高性价比", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.004, "output": 0.012}},
    {"id": "model-007", "name": "ERNIE-4-Turbo", "provider": "百度千帆", "providerId": "provider-baidu", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 4096, "status": "active", "isDefault": true, "updatedAt": "2026-06-19", "calls": 166440, "avgLatency": 210, "cost": 0.01, "description": "百度文心大模型4.0，政企场景适配度高", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.02, "output": 0.06}},
    {"id": "model-008", "name": "ERNIE-Speed", "provider": "百度千帆", "providerId": "provider-baidu", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 2048, "status": "active", "isDefault": false, "updatedAt": "2026-06-18", "calls": 98450, "avgLatency": 120, "cost": 0.006, "description": "百度高速推理模型", "capabilities": ["streaming"], "pricing": {"input": 0.008, "output": 0.02}},
    {"id": "model-009", "name": "DeepSeek-V2.5", "provider": "DeepSeek", "providerId": "provider-deepseek", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 8192, "status": "active", "isDefault": true, "updatedAt": "2026-06-21", "calls": 245600, "avgLatency": 160, "cost": 0.005, "description": "深度求索开源大模型，性价比极高", "capabilities": ["function_calling", "json_mode", "streaming", "mcp"], "pricing": {"input": 0.001, "output": 0.002}},
    {"id": "model-010", "name": "GLM-4-Plus", "provider": "智谱AI", "providerId": "provider-zhipu", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 4096, "status": "active", "isDefault": true, "updatedAt": "2026-06-20", "calls": 178900, "avgLatency": 180, "cost": 0.007, "description": "智谱清言旗舰模型", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.01, "output": 0.01}},
    {"id": "model-011", "name": "Hunyuan-Pro", "provider": "腾讯混元", "providerId": "provider-tencent", "type": "大语言模型", "contextWindow": "100K", "maxTokens": 4096, "status": "active", "isDefault": true, "updatedAt": "2026-06-19", "calls": 134200, "avgLatency": 200, "cost": 0.009, "description": "腾讯混元大模型，生态集成好", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.015, "output": 0.05}},
    {"id": "model-012", "name": "k1.5", "provider": "Moonshot", "providerId": "provider-moonshot", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 16385, "status": "active", "isDefault": true, "updatedAt": "2026-06-20", "calls": 156300, "avgLatency": 175, "cost": 0.006, "description": "Moonshot AI 大模型，长上下文优秀", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.003, "output": 0.006}},
    {"id": "model-013", "name": "abab6.5s", "provider": "MiniMax", "providerId": "provider-minimax", "type": "大语言模型", "contextWindow": "100K", "maxTokens": 8192, "status": "active", "isDefault": true, "updatedAt": "2026-06-18", "calls": 89200, "avgLatency": 140, "cost": 0.005, "description": "MiniMax 海螺大模型", "capabilities": ["function_calling", "streaming"], "pricing": {"input": 0.001, "output": 0.002}},
    {"id": "model-014", "name": "gpt-35-turbo", "provider": "Azure OpenAI", "providerId": "provider-azure", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 4096, "status": "active", "isDefault": true, "updatedAt": "2026-06-15", "calls": 267800, "avgLatency": 160, "cost": 0.01, "description": "Azure OpenAI GPT-3.5 Turbo", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.5, "output": 1.5}},
    {"id": "model-015", "name": "Pro/Turbo", "provider": "SiliconFlow", "providerId": "provider-siliconflow", "type": "大语言模型", "contextWindow": "128K", "maxTokens": 4096, "status": "active", "isDefault": true, "updatedAt": "2026-06-21", "calls": 143500, "avgLatency": 145, "cost": 0.006, "description": "SiliconFlow 模型聚合服务", "capabilities": ["function_calling", "json_mode", "streaming"], "pricing": {"input": 0.002, "output": 0.008}},
    {"id": "model-016", "name": "custom-llm-v1", "provider": "自定义供应商", "providerId": "provider-custom", "type": "大语言模型", "contextWindow": "32K", "maxTokens": 2048, "status": "inactive", "isDefault": false, "updatedAt": "2026-06-01", "calls": 0, "avgLatency": 0, "cost": 0.003, "description": "用户自定义LLM模型（当前未启用）", "capabilities": ["streaming"], "pricing": {"input": 0.001, "output": 0.002}}
  ],
  "parameters": {
    "temperature": {"label": "Temperature", "value": 0.7, "min": 0, "max": 2, "step": 0.1, "description": "控制输出的随机性"},
    "top_p": {"label": "Top P", "value": 1, "min": 0, "max": 1, "step": 0.05, "description": "核采样参数"},
    "top_k": {"label": "Top K", "value": 50, "min": 1, "max": 100, "step": 1, "description": "限制每一步考虑的top token数量"},
    "presence_penalty": {"label": "Presence Penalty", "value": 0, "min": -2, "max": 2, "step": 0.1, "description": "增加模型讨论新话题的可能性"},
    "frequency_penalty": {"label": "Frequency Penalty", "value": 0, "min": -2, "max": 2, "step": 0.1, "description": "减少模型重复相同token的可能性"},
    "max_tokens": {"label": "Max Tokens", "value": 2048, "min": 1, "max": 32000, "step": 1, "description": "生成的最大token数量"},
    "seed": {"label": "Seed", "value": null, "min": 0, "max": 4294967295, "step": 1, "description": "随机种子"},
    "json_mode": {"label": "JSON Mode", "value": false, "description": "强制模型输出有效的JSON格式"},
    "streaming": {"label": "Streaming", "value": true, "description": "启用流式输出，边生成边返回"}
  },
  "playground": {
    "systemPrompt": "你是一个专业的AI助手，擅长回答各类问题，提供有用、准确的信息。",
    "userPrompt": "", "selectedModel": "model-001",
    "response": "Model Hub Playground 支持在线测试模型能力。您可以输入Prompt，选择不同的模型，调整参数，然后点击运行按钮进行测试。\n\n响应将显示回答内容、耗时、Token消耗以及预估成本。所有调用均为Mock数据。",
    "responseTime": 1250, "tokens": {"prompt": 128, "completion": 256, "total": 384}, "cost": 0.0032
  },
  "analytics": {
    "today": {"calls": 12845, "tokens": 45678920, "avgLatency": 187, "successRate": 99.2, "cost": 128.56},
    "trend7Days": [
      {"date": "2026-06-22", "calls": 11200, "tokens": 38234500, "cost": 108.2},
      {"date": "2026-06-23", "calls": 12450, "tokens": 42567800, "cost": 118.5},
      {"date": "2026-06-24", "calls": 11890, "tokens": 39876500, "cost": 112.3},
      {"date": "2026-06-25", "calls": 13200, "tokens": 45678900, "cost": 135.8},
      {"date": "2026-06-26", "calls": 14560, "tokens": 51234600, "cost": 148.9},
      {"date": "2026-06-27", "calls": 13890, "tokens": 48901200, "cost": 142.1},
      {"date": "2026-06-28", "calls": 12845, "tokens": 45678920, "cost": 128.56}
    ],
    "topModels": [
      {"modelId": "model-001", "modelName": "GPT-4o", "calls": 482300, "percentage": 37.5},
      {"modelId": "model-003", "modelName": "Claude-3.5-Sonnet", "calls": 354200, "percentage": 27.6},
      {"modelId": "model-009", "modelName": "DeepSeek-V2.5", "calls": 245600, "percentage": 19.1},
      {"modelId": "model-005", "modelName": "Qwen-Max", "calls": 281000, "percentage": 15.8}
    ],
    "tokenTrend": [
      {"date": "2026-06-22", "input": 28000000, "output": 10234500},
      {"date": "2026-06-23", "input": 31200000, "output": 11367800},
      {"date": "2026-06-24", "input": 29500000, "output": 10376500},
      {"date": "2026-06-25", "input": 33500000, "output": 12178900},
      {"date": "2026-06-26", "input": 37500000, "output": 13734600},
      {"date": "2026-06-27", "input": 35800000, "output": 13101200},
      {"date": "2026-06-28", "input": 33400000, "output": 12278920}
    ]
  },
  "relations": [
    {"modelId": "model-001", "modelName": "GPT-4o", "relations": [
      {"type": "capability", "id": "cap-001", "name": "智能问答", "count": 5},
      {"type": "workflow", "id": "wf-001", "name": "客服对话流", "count": 3},
      {"type": "prompt", "id": "prompt-001", "name": "通用助手Prompt", "count": 12},
      {"type": "mcp", "id": "mcp-001", "name": "Web Search", "count": 2}
    ]},
    {"modelId": "model-003", "modelName": "Claude-3.5-Sonnet", "relations": [
      {"type": "capability", "id": "cap-002", "name": "代码生成", "count": 8},
      {"type": "workflow", "id": "wf-002", "name": "代码评审流", "count": 2},
      {"type": "prompt", "id": "prompt-002", "name": "代码助手Prompt", "count": 6}
    ]},
    {"modelId": "model-005", "modelName": "Qwen-Max", "relations": [
      {"type": "capability", "id": "cap-003", "name": "中文理解", "count": 10},
      {"type": "workflow", "id": "wf-003", "name": "内容审核流", "count": 4},
      {"type": "prompt", "id": "prompt-003", "name": "中文写作Prompt", "count": 15},
      {"type": "mcp", "id": "mcp-002", "name": "Document Parser", "count": 3}
    ]}
  ]
};

// Initialize Model Hub
async function initModelHub() {
  try {
    const response = await fetch('../../mock/model.json');
    mockData = await response.json();
  } catch (error) {
    // Fallback to inline data for file:// protocol
    mockData = inlineMockData;
  }
  renderOverview();
  renderProviders();
  renderModelTable();
  initPlayground();
  initAnalytics();
  initRelations();
}

// Render Overview Cards
function renderOverview() {
  const overview = mockData.overview;
  const container = document.getElementById('modelOverview');
  if (!container) return;

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatToken = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  container.innerHTML = `
    <div class="overview-card">
      <div class="overview-card-icon primary">
        <i class="fa-solid fa-layer-group"></i>
      </div>
      <div class="overview-card-value">${overview.totalModels}</div>
      <div class="overview-card-label">模型总数</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon success">
        <i class="fa-solid fa-circle-check"></i>
      </div>
      <div class="overview-card-value">${overview.onlineModels}</div>
      <div class="overview-card-label">在线模型</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon info">
        <i class="fa-solid fa-building"></i>
      </div>
      <div class="overview-card-value">${overview.providerCount}</div>
      <div class="overview-card-label">供应商数量</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon warning">
        <i class="fa-solid fa-phone-volume"></i>
      </div>
      <div class="overview-card-value">${formatNumber(overview.totalCalls)}</div>
      <div class="overview-card-label">累计调用次数</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon purple">
        <i class="fa-solid fa-coins"></i>
      </div>
      <div class="overview-card-value">${formatToken(overview.todayTokenConsumption)}</div>
      <div class="overview-card-label">今日Token消耗</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon cyan">
        <i class="fa-solid fa-gauge-high"></i>
      </div>
      <div class="overview-card-value">${overview.avgResponseTime}ms</div>
      <div class="overview-card-label">平均响应时间</div>
    </div>
  `;
}

// Render Provider List
function renderProviders() {
  const container = document.getElementById('providerList');
  if (!container) return;

  container.innerHTML = mockData.providers.map(provider => `
    <div class="provider-item ${currentState.selectedProvider === provider.id ? 'active' : ''}"
         data-provider-id="${provider.id}"
         onclick="selectProvider('${provider.id}')">
      <div class="provider-item-logo">${provider.logo}</div>
      <div class="provider-item-info">
        <div class="provider-item-name">${provider.name}</div>
        <div class="provider-item-meta">${provider.modelsCount} 个模型</div>
      </div>
      <div class="provider-item-status ${provider.status === 'active' ? 'online' : 'offline'}"></div>
    </div>
  `).join('');
}

// Select Provider
function selectProvider(providerId) {
  currentState.selectedProvider = currentState.selectedProvider === providerId ? null : providerId;
  renderProviders();
  renderModelTable();
}

// Render Model Table
function renderModelTable() {
  const container = document.getElementById('modelTableBody');
  if (!container) return;

  let models = mockData.models;

  // Filter by provider if selected
  if (currentState.selectedProvider) {
    models = models.filter(m => m.providerId === currentState.selectedProvider);
  }

  // Apply search filter
  const searchInput = document.getElementById('modelSearch');
  if (searchInput && searchInput.value.trim()) {
    const query = searchInput.value.toLowerCase();
    models = models.filter(m =>
      m.name.toLowerCase().includes(query) ||
      m.provider.toLowerCase().includes(query) ||
      m.type.toLowerCase().includes(query)
    );
  }

  // Apply type filter
  const typeFilter = document.querySelector('.model-filter-btn.active[data-filter]');
  if (typeFilter) {
    const filterType = typeFilter.dataset.filter;
    if (filterType !== 'all') {
      if (filterType === 'online') {
        models = models.filter(m => m.status === 'active');
      } else if (filterType === 'offline') {
        models = models.filter(m => m.status === 'inactive');
      } else if (filterType === 'default') {
        models = models.filter(m => m.isDefault);
      } else {
        models = models.filter(m => m.type === filterType);
      }
    }
  }

  if (models.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="model-empty-state">
            <div class="model-empty-state-icon"><i class="fa-solid fa-microchip"></i></div>
            <div class="model-empty-state-title">未找到模型</div>
            <div class="model-empty-state-desc">请尝试调整搜索条件或选择其他供应商</div>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = models.map(model => `
    <tr class="${currentState.selectedModel === model.id ? 'selected' : ''}"
        data-model-id="${model.id}"
        onclick="selectModel('${model.id}')">
      <td>
        <div class="model-name-cell">
          <div>
            <div class="model-name">${model.name}</div>
            <div class="model-provider-badge">${model.provider}</div>
          </div>
        </div>
      </td>
      <td>
        <span class="model-type-badge ${model.type === '多模态' ? 'multimodal' : model.type === '大语言模型' ? 'llm' : 'embedding'}">
          ${model.type}
        </span>
      </td>
      <td>${model.contextWindow}</td>
      <td>
        <span class="model-status ${model.status}">
          <span class="model-status-dot"></span>
          ${model.status === 'active' ? '在线' : '离线'}
        </span>
      </td>
      <td>
        ${model.isDefault ? '<span class="model-default-badge"><i class="fa-solid fa-star"></i> 默认</span>' : '-'}
      </td>
      <td>${model.updatedAt}</td>
      <td>
        <div class="model-action-btns">
          <button class="btn btn-icon btn-sm" onclick="event.stopPropagation(); openModelDetail('${model.id}')" title="查看详情">
            <i class="fa-solid fa-eye"></i>
          </button>
          <button class="btn btn-icon btn-sm" onclick="event.stopPropagation(); testModel('${model.id}')" title="在线测试">
            <i class="fa-solid fa-play"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Select Model from Table
function selectModel(modelId) {
  currentState.selectedModel = currentState.selectedModel === modelId ? null : modelId;
  renderModelTable();
}

// Open Model Detail Drawer
function openModelDetail(modelId) {
  const model = mockData.models.find(m => m.id === modelId);
  if (!model) return;

  const drawer = document.getElementById('modelDetailDrawer');
  const overlay = document.getElementById('drawerOverlay');

  // Render drawer content
  const content = document.getElementById('modelDetailContent');
  content.innerHTML = renderModelDetailContent(model);

  // Show drawer
  drawer.classList.add('show');
  overlay.classList.add('show');

  // Store current model
  currentState.selectedModel = modelId;
  renderModelTable();
}

// Close Model Detail Drawer
function closeModelDetail() {
  const drawer = document.getElementById('modelDetailDrawer');
  const overlay = document.getElementById('drawerOverlay');

  drawer.classList.remove('show');
  overlay.classList.remove('show');
}

// Render Model Detail Content
function renderModelDetailContent(model) {
  const provider = mockData.providers.find(p => p.id === model.providerId);
  const relation = mockData.relations.find(r => r.modelId === model.id);

  const capabilityLabels = {
    'vision': '视觉理解',
    'function_calling': 'Function Calling',
    'json_mode': 'JSON Mode',
    'streaming': '流式输出',
    'mcp': 'MCP支持',
    'embedding': '向量嵌入'
  };

  return `
    <div class="model-detail-header">
      <div class="model-detail-icon">${provider ? provider.logo : '🤖'}</div>
      <div class="model-detail-info">
        <div class="model-detail-name">${model.name}</div>
        <div class="model-detail-desc">${model.description}</div>
        <div class="model-detail-badges">
          <span class="tag tag-primary">${model.type}</span>
          <span class="tag ${model.status === 'active' ? 'tag-success' : 'tag-gray'}">
            ${model.status === 'active' ? '在线' : '离线'}
          </span>
          ${model.isDefault ? '<span class="tag tag-info"><i class="fa-solid fa-star"></i> 默认模型</span>' : ''}
        </div>
      </div>
    </div>

    <div class="model-detail-section">
      <div class="model-detail-section-title">
        <i class="fa-solid fa-chart-bar"></i> 使用统计
      </div>
      <div class="model-detail-stats">
        <div class="model-detail-stat">
          <div class="model-detail-stat-value">${formatNumber(model.calls)}</div>
          <div class="model-detail-stat-label">累计调用</div>
        </div>
        <div class="model-detail-stat">
          <div class="model-detail-stat-value">${model.avgLatency}ms</div>
          <div class="model-detail-stat-label">平均延迟</div>
        </div>
        <div class="model-detail-stat">
          <div class="model-detail-stat-value">$${model.cost.toFixed(4)}</div>
          <div class="model-detail-stat-label">单次成本</div>
        </div>
      </div>
    </div>

    <div class="model-detail-section">
      <div class="model-detail-section-title">
        <i class="fa-solid fa-cog"></i> 模型信息
      </div>
      <div class="model-params-grid">
        <div class="model-param-item">
          <div class="model-param-label">上下文窗口</div>
          <div class="model-param-value">${model.contextWindow} Tokens</div>
        </div>
        <div class="model-param-item">
          <div class="model-param-label">最大输出</div>
          <div class="model-param-value">${model.maxTokens} Tokens</div>
        </div>
        <div class="model-param-item">
          <div class="model-param-label">供应商</div>
          <div class="model-param-value">${model.provider}</div>
        </div>
        <div class="model-param-item">
          <div class="model-param-label">更新时间</div>
          <div class="model-param-value">${model.updatedAt}</div>
        </div>
      </div>
    </div>

    <div class="model-detail-section">
      <div class="model-detail-section-title">
        <i class="fa-solid fa-star"></i> 支持能力
      </div>
      <div class="model-capabilities">
        ${['vision', 'function_calling', 'json_mode', 'streaming', 'mcp', 'embedding'].map(cap => `
          <span class="model-capability-tag ${model.capabilities.includes(cap) ? 'supported' : ''}">
            ${model.capabilities.includes(cap) ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-minus"></i>'}
            ${capabilityLabels[cap]}
          </span>
        `).join('')}
      </div>
    </div>

    <div class="model-detail-section">
      <div class="model-detail-section-title">
        <i class="fa-solid fa-dollar-sign"></i> 价格信息
      </div>
      <table class="model-pricing-table">
        <thead>
          <tr>
            <th>类型</th>
            <th>价格 ($/1K Tokens)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Input</td>
            <td class="model-pricing-value">$${model.pricing.input.toFixed(4)}</td>
          </tr>
          <tr>
            <td>Output</td>
            <td class="model-pricing-value">$${model.pricing.output.toFixed(4)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    ${relation ? `
    <div class="model-detail-section">
      <div class="model-detail-section-title">
        <i class="fa-solid fa-link"></i> 关联的AI能力
      </div>
      <div class="relation-items">
        ${relation.relations.map(rel => `
          <div class="relation-item">
            <div class="relation-item-icon ${rel.type}">
              <i class="fa-solid fa-${rel.type === 'capability' ? 'cubes' : rel.type === 'workflow' ? 'diagram-project' : rel.type === 'prompt' ? 'terminal' : 'plug'}"></i>
            </div>
            <span class="relation-item-name">${rel.name}</span>
            <span class="relation-item-count">${rel.count} 个</span>
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}
  `;
}

// Test Model (Switch to Playground)
function testModel(modelId) {
  switchTab('playground');
  currentState.playgroundModel = modelId;
  const select = document.getElementById('playgroundModelSelect');
  if (select) {
    select.value = modelId;
  }
}

// Switch Tabs
function switchTab(tabName) {
  currentState.currentTab = tabName;

  // Update tab buttons
  document.querySelectorAll('.model-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  // Update tab content
  document.querySelectorAll('.model-tabs-content').forEach(content => {
    content.classList.toggle('active', content.id === `tab-${tabName}`);
  });

  // Re-render if needed
  if (tabName === 'analytics') {
    renderAnalytics();
  }
}

// Initialize Playground
function initPlayground() {
  const systemPromptTextarea = document.getElementById('playgroundSystemPrompt');
  const userPromptTextarea = document.getElementById('playgroundUserPrompt');
  const modelSelect = document.getElementById('playgroundModelSelect');
  const runBtn = document.getElementById('playgroundRunBtn');

  if (systemPromptTextarea) {
    systemPromptTextarea.value = mockData.playground.systemPrompt;
    currentState.playgroundSystemPrompt = mockData.playground.systemPrompt;
  }

  if (modelSelect) {
    modelSelect.innerHTML = mockData.models
      .filter(m => m.status === 'active')
      .map(m => `<option value="${m.id}">${m.provider} - ${m.name}</option>`)
      .join('');
    modelSelect.value = mockData.playground.selectedModel;
  }

  // Initialize parameters
  currentState.playgroundParams = { ...mockData.parameters };

  if (runBtn) {
    runBtn.addEventListener('click', runPlayground);
  }

  // Initial render
  renderPlaygroundResponse();
  renderPlaygroundParams();
}

// Run Playground Test
function runPlayground() {
  const runBtn = document.getElementById('playgroundRunBtn');
  const userPrompt = document.getElementById('playgroundUserPrompt')?.value.trim();
  const modelSelect = document.getElementById('playgroundModelSelect');

  if (!userPrompt) {
    showToast('请输入Prompt内容', 'warning');
    return;
  }

  // Show loading state
  runBtn.classList.add('btn-loading');
  runBtn.disabled = true;

  // Mock API call delay
  setTimeout(() => {
    runBtn.classList.remove('btn-loading');
    runBtn.disabled = false;

    // Generate mock response
    const model = mockData.models.find(m => m.id === currentState.playgroundModel);
    const mockResponse = generateMockResponse(userPrompt, model);

    // Update mock data
    mockData.playground.response = mockResponse.text;
    mockData.playground.responseTime = mockResponse.time;
    mockData.playground.tokens = mockResponse.tokens;
    mockData.playground.cost = mockResponse.cost;

    renderPlaygroundResponse();
    showToast('测试完成（Mock数据）', 'success');
  }, 1500);
}

// Generate Mock Response
function generateMockResponse(prompt, model) {
  const responses = [
    `这是一个基于 ${model?.name || 'GPT-4o'} 的Mock响应。您输入的Prompt是："${prompt.substring(0, 50)}..."\n\nModel Hub Playground支持在线测试模型能力。所有调用均为Mock数据，仅供演示目的。`,
    `根据您的输入 "${prompt.substring(0, 30)}..." }，这是来自 ${model?.name || 'GPT-4o'} 的响应。\n\n模型配置：\n- Temperature: ${currentState.playgroundParams.temperature?.value || 0.7}\n- Max Tokens: ${currentState.playgroundParams.max_tokens?.value || 2048}\n\n这是一段模拟的AI响应内容，用于展示Playground功能。`,
    `您正在测试 ${model?.name || 'GPT-4o'} 模型。\n\n收到输入: ${prompt}\n\n支持的特性: ${model?.capabilities?.join(', ') || 'function_calling, json_mode, streaming'}\n\nMock响应内容...`
  ];

  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  const tokens = {
    prompt: Math.floor(prompt.length / 4),
    completion: Math.floor(randomResponse.length / 4),
    total: 0
  };
  tokens.total = tokens.prompt + tokens.completion;

  const cost = (tokens.prompt * (model?.pricing?.input || 0.001) + tokens.completion * (model?.pricing?.output || 0.002)) / 1000;

  return {
    text: randomResponse,
    time: Math.floor(Math.random() * 2000) + 500,
    tokens,
    cost
  };
}

// Render Playground Response
function renderPlaygroundResponse() {
  const container = document.getElementById('playgroundMessages');
  if (!container) return;

  const playground = mockData.playground;

  container.innerHTML = `
    <div class="playground-message assistant">
      <div class="playground-message-avatar">
        <i class="fa-solid fa-robot"></i>
      </div>
      <div class="playground-message-content">${playground.response.replace(/\n/g, '<br>')}</div>
    </div>
  `;

  // Update stats
  const statsContainer = document.getElementById('playgroundResponseStats');
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="response-stat">
        <div class="response-stat-icon time">
          <i class="fa-solid fa-clock"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">${playground.responseTime}ms</div>
          <div class="response-stat-label">耗时</div>
        </div>
      </div>
      <div class="response-stat">
        <div class="response-stat-icon tokens">
          <i class="fa-solid fa-font"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">${playground.tokens.total}</div>
          <div class="response-stat-label">Tokens</div>
        </div>
      </div>
      <div class="response-stat">
        <div class="response-stat-icon cost">
          <i class="fa-solid fa-dollar-sign"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">$${playground.cost.toFixed(4)}</div>
          <div class="response-stat-label">预估成本</div>
        </div>
      </div>
      <div class="response-stat">
        <div class="response-stat-icon speed">
          <i class="fa-solid fa-gauge-high"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">${Math.round(playground.tokens.total / (playground.responseTime / 1000))}/s</div>
          <div class="response-stat-label">生成速度</div>
        </div>
      </div>
    `;
  }
}

// Render Playground Parameters
function renderPlaygroundParams() {
  const container = document.getElementById('playgroundParamsList');
  if (!container) return;

  const params = mockData.parameters;

  container.innerHTML = `
    <div class="param-group">
      <div class="param-label-row">
        <span class="param-label">Temperature</span>
        <span class="param-value">${params.temperature.value}</span>
      </div>
      <input type="range" class="param-slider"
             id="param-temperature"
             min="${params.temperature.min}"
             max="${params.temperature.max}"
             step="${params.temperature.step}"
             value="${params.temperature.value}"
             onchange="updateParam('temperature', this.value)">
    </div>

    <div class="param-group">
      <div class="param-label-row">
        <span class="param-label">Top P</span>
        <span class="param-value">${params.top_p.value}</span>
      </div>
      <input type="range" class="param-slider"
             id="param-top_p"
             min="${params.top_p.min}"
             max="${params.top_p.max}"
             step="${params.top_p.step}"
             value="${params.top_p.value}"
             onchange="updateParam('top_p', this.value)">
    </div>

    <div class="param-group">
      <div class="param-label-row">
        <span class="param-label">Top K</span>
        <span class="param-value">${params.top_k.value}</span>
      </div>
      <input type="range" class="param-slider"
             id="param-top_k"
             min="${params.top_k.min}"
             max="${params.top_k.max}"
             step="${params.top_k.step}"
             value="${params.top_k.value}"
             onchange="updateParam('top_k', this.value)">
    </div>

    <div class="param-group">
      <div class="param-label-row">
        <span class="param-label">Max Tokens</span>
        <span class="param-value">${params.max_tokens.value}</span>
      </div>
      <input type="range" class="param-slider"
             id="param-max_tokens"
             min="${params.max_tokens.min}"
             max="${params.max_tokens.max}"
             step="${params.max_tokens.step}"
             value="${params.max_tokens.value}"
             onchange="updateParam('max_tokens', this.value)">
    </div>

    <div class="param-group">
      <div class="param-label-row">
        <span class="param-label">Presence Penalty</span>
        <span class="param-value">${params.presence_penalty.value}</span>
      </div>
      <input type="range" class="param-slider"
             id="param-presence_penalty"
             min="${params.presence_penalty.min}"
             max="${params.presence_penalty.max}"
             step="${params.presence_penalty.step}"
             value="${params.presence_penalty.value}"
             onchange="updateParam('presence_penalty', this.value)">
    </div>

    <div class="param-group">
      <div class="param-label-row">
        <span class="param-label">Frequency Penalty</span>
        <span class="param-value">${params.frequency_penalty.value}</span>
      </div>
      <input type="range" class="param-slider"
             id="param-frequency_penalty"
             min="${params.frequency_penalty.min}"
             max="${params.frequency_penalty.max}"
             step="${params.frequency_penalty.step}"
             value="${params.frequency_penalty.value}"
             onchange="updateParam('frequency_penalty', this.value)">
    </div>

    <div class="param-toggle">
      <span class="param-toggle-label">JSON Mode</span>
      <input type="checkbox" class="form-switch"
             id="param-json_mode"
             ${params.json_mode.value ? 'checked' : ''}
             onchange="updateParam('json_mode', this.checked)">
    </div>

    <div class="param-toggle">
      <span class="param-toggle-label">Streaming</span>
      <input type="checkbox" class="form-switch"
             id="param-streaming"
             ${params.streaming.value ? 'checked' : ''}
             onchange="updateParam('streaming', this.checked)">
    </div>
  `;
}

// Update Parameter
function updateParam(paramName, value) {
  const param = mockData.parameters[paramName];
  if (!param) return;

  if (typeof param.value === 'boolean') {
    param.value = Boolean(value);
  } else if (typeof param.value === 'number') {
    param.value = parseFloat(value);
  } else {
    param.value = value;
  }

  // Update display
  const label = document.querySelector(`.param-group:has(#param-${paramName}) .param-value`);
  if (label) {
    label.textContent = param.value;
  }

  currentState.playgroundParams[paramName] = param;
}

// Initialize Analytics
function initAnalytics() {
  renderAnalytics();
}

// Render Analytics
function renderAnalytics() {
  const analytics = mockData.analytics;

  // Update summary cards
  const todayStats = document.getElementById('analyticsTodayStats');
  if (todayStats) {
    todayStats.innerHTML = `
      <div class="analytics-card">
        <div class="analytics-card-label">今日调用</div>
        <div class="analytics-card-value">${formatNumber(analytics.today.calls)}</div>
        <div class="analytics-card-trend up">
          <i class="fa-solid fa-arrow-up"></i> +12.5%
        </div>
      </div>
      <div class="analytics-card">
        <div class="analytics-card-label">Token消耗</div>
        <div class="analytics-card-value">${formatNumber(analytics.today.tokens)}</div>
        <div class="analytics-card-trend up">
          <i class="fa-solid fa-arrow-up"></i> +8.3%
        </div>
      </div>
      <div class="analytics-card">
        <div class="analytics-card-label">平均耗时</div>
        <div class="analytics-card-value">${analytics.today.avgLatency}ms</div>
        <div class="analytics-card-trend down">
          <i class="fa-solid fa-arrow-down"></i> -5.2%
        </div>
      </div>
      <div class="analytics-card">
        <div class="analytics-card-label">成功率</div>
        <div class="analytics-card-value">${analytics.today.successRate}%</div>
        <div class="analytics-card-trend up">
          <i class="fa-solid fa-arrow-up"></i> +0.3%
        </div>
      </div>
    `;
  }

  // Render trend chart placeholder
  const trendChart = document.getElementById('analyticsTrendChart');
  if (trendChart) {
    trendChart.innerHTML = `
      <div class="analytics-chart-placeholder">
        <div class="analytics-chart-placeholder-icon"><i class="fa-solid fa-chart-line"></i></div>
        <div class="analytics-chart-placeholder-text">7天调用趋势图</div>
      </div>
    `;
  }

  // Render top models
  const topModels = document.getElementById('analyticsTopModels');
  if (topModels) {
    topModels.innerHTML = `
      <div class="analytics-chart-placeholder">
        <div class="analytics-chart-placeholder-icon"><i class="fa-solid fa-ranking-star"></i></div>
        <div class="analytics-chart-placeholder-text">模型使用排行</div>
      </div>
    `;
  }
}

// Initialize Relations
function initRelations() {
  renderRelations();
}

// Render Relations
function renderRelations() {
  const container = document.getElementById('relationsContainer');
  if (!container) return;

  const relations = mockData.relations;

  container.innerHTML = `
    <div class="relations-header">
      <div class="relations-title">AI能力关联</div>
    </div>
    <div class="relation-cards">
      ${relations.map(rel => {
        const model = mockData.models.find(m => m.id === rel.modelId);
        const provider = mockData.providers.find(p => p.id === model?.providerId);
        return `
          <div class="relation-card" onclick="showModelRelations('${rel.modelId}')">
            <div class="relation-card-header">
              <div class="relation-card-icon" style="background: var(--color-primary-light); color: var(--color-primary);">
                ${provider?.logo || '🤖'}
              </div>
              <div class="relation-card-info">
                <div class="relation-card-model">${model?.name || rel.modelName}</div>
                <div class="relation-card-provider">${provider?.name || ''}</div>
              </div>
            </div>
            <div class="relation-items">
              ${rel.relations.map(item => `
                <div class="relation-item">
                  <div class="relation-item-icon ${item.type}">
                    <i class="fa-solid fa-${item.type === 'capability' ? 'cubes' : item.type === 'workflow' ? 'diagram-project' : item.type === 'prompt' ? 'terminal' : 'plug'}"></i>
                  </div>
                  <span class="relation-item-name">${item.name}</span>
                  <span class="relation-item-count">${item.count} 个</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// Show Model Relations (switch to playground)
function showModelRelations(modelId) {
  switchTab('playground');
  currentState.playgroundModel = modelId;
  const select = document.getElementById('playgroundModelSelect');
  if (select) {
    select.value = modelId;
  }
}

// Filter button click
function handleFilterClick(filterType) {
  document.querySelectorAll('.model-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filterType);
  });
  renderModelTable();
}

// Search handler
function handleSearch() {
  renderModelTable();
}

// Helper function
function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

// Toast notification
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer') || createToastContainer();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      <i class="fa-solid fa-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
    </div>
    <div class="toast-content">
      <div class="toast-message">${message}</div>
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toastContainer';
  container.className = 'toast-container';
  document.body.appendChild(container);
  return container;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initModelHub);

// Export functions for global access
window.selectProvider = selectProvider;
window.selectModel = selectModel;
window.openModelDetail = openModelDetail;
window.closeModelDetail = closeModelDetail;
window.testModel = testModel;
window.switchTab = switchTab;
window.handleFilterClick = handleFilterClick;
window.handleSearch = handleSearch;
window.updateParam = updateParam;
window.showModelRelations = showModelRelations;

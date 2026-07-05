/* =====================================================
   AI Capability Open Platform - MCP Hub JavaScript
   Studio Style Interactions
   ===================================================== */

// Mock Data Store
let mockData = {
  overview: {},
  servers: [],
  tools: [],
  relations: {},
  monitor: {},
  playground: {},
  capabilityRelations: [],
  openCapabilities: {}
};

// Current State
let currentState = {
  selectedServer: null,
  selectedTool: null,
  currentTab: 'catalog',
  currentServerTag: 'all',
  playgroundServer: '',
  playgroundTool: '',
  playgroundParams: {},
  searchKeyword: ''
};

// Inline Mock Data (fallback for file:// protocol)
const inlineMockData = {
  "overview": {
    "totalServers": 8,
    "totalTools": 42,
    "totalClients": 15,
    "totalCalls": 1284590,
    "successRate": 99.85,
    "onlineRate": 87.5
  },
  "servers": [
    {"id": "mcp-001", "name": "数据资源MCP", "description": "提供数据资源访问、数据目录检索、元数据读取等能力", "status": "active", "version": "2.1.0", "endpoint": "https://ai-platform.enterprise.com/mcp/data-resource", "protocol": "SSE", "owner": "张明", "updatedAt": "2026-06-28 10:00", "health": "healthy", "toolCount": 8, "calls": 342100, "avgLatency": 125, "onlineRate": 100, "tags": ["数据资源", "元数据", "目录检索"]},
    {"id": "mcp-002", "name": "数据目录MCP", "description": "提供数据资产目录浏览、血缘分析、质量评估等能力", "status": "active", "version": "1.8.0", "endpoint": "https://ai-platform.enterprise.com/mcp/data-catalog", "protocol": "WebSocket", "owner": "李娜", "updatedAt": "2026-06-27 16:30", "health": "healthy", "toolCount": 6, "calls": 218900, "avgLatency": 185, "onlineRate": 100, "tags": ["数据目录", "血缘分析", "质量评估"]},
    {"id": "mcp-003", "name": "知识库MCP", "description": "提供知识库检索、RAG增强、智能问答等能力", "status": "active", "version": "3.0.0", "endpoint": "https://ai-platform.enterprise.com/mcp/knowledge", "protocol": "SSE", "owner": "王强", "updatedAt": "2026-06-28 08:45", "health": "healthy", "toolCount": 5, "calls": 456200, "avgLatency": 220, "onlineRate": 100, "tags": ["知识库", "RAG", "智能问答"]},
    {"id": "mcp-004", "name": "审批MCP", "description": "提供审批流程发起、状态查询、历史记录等能力", "status": "active", "version": "1.5.0", "endpoint": "https://ai-platform.enterprise.com/mcp/approval", "protocol": "SSE", "owner": "赵雪", "updatedAt": "2026-06-26 14:20", "health": "healthy", "toolCount": 4, "calls": 89200, "avgLatency": 95, "onlineRate": 100, "tags": ["审批", "流程", "工作流"]},
    {"id": "mcp-005", "name": "地图MCP", "description": "提供地理信息查询、路径规划、坐标转换等能力", "status": "active", "version": "1.2.0", "endpoint": "https://ai-platform.enterprise.com/mcp/map", "protocol": "WebSocket", "owner": "刘伟", "updatedAt": "2026-06-25 11:00", "health": "degraded", "toolCount": 6, "calls": 45600, "avgLatency": 350, "onlineRate": 66.7, "tags": ["地图", "地理信息", "路径规划"]},
    {"id": "mcp-006", "name": "天气MCP", "description": "提供实时天气查询、预报、预警等能力", "status": "inactive", "version": "1.0.0", "endpoint": "https://ai-platform.enterprise.com/mcp/weather", "protocol": "SSE", "owner": "陈晓燕", "updatedAt": "2026-06-20 09:30", "health": "offline", "toolCount": 5, "calls": 0, "avgLatency": 0, "onlineRate": 0, "tags": ["天气", "预报", "预警"]},
    {"id": "mcp-007", "name": "企业服务MCP", "description": "提供企业信息查询、组织架构、通讯录等能力", "status": "active", "version": "2.0.0", "endpoint": "https://ai-platform.enterprise.com/mcp/enterprise", "protocol": "SSE", "owner": "张明", "updatedAt": "2026-06-28 09:00", "health": "healthy", "toolCount": 8, "calls": 123500, "avgLatency": 88, "onlineRate": 100, "tags": ["企业信息", "组织架构", "通讯录"]},
    {"id": "mcp-008", "name": "文件系统MCP", "description": "提供文件读取、写入、搜索等本地文件系统操作能力", "status": "active", "version": "1.6.0", "endpoint": "https://ai-platform.enterprise.com/mcp/filesystem", "protocol": "WebSocket", "owner": "刘伟", "updatedAt": "2026-06-27 17:00", "health": "healthy", "toolCount": 4, "calls": 89090, "avgLatency": 45, "onlineRate": 100, "tags": ["文件", "存储", "搜索"]}
  ],
  "tools": [
    {"id": "tool-001", "serverId": "mcp-001", "serverName": "数据资源MCP", "name": "get_data_resources", "displayName": "获取数据资源列表", "description": "根据条件查询可用的数据资源，返回资源列表及基本信息", "category": "数据资源", "icon": "fa-database", "inputParams": [{"name": "category", "type": "string", "required": false, "description": "资源分类"}, {"name": "tags", "type": "array", "required": false, "description": "资源标签"}, {"name": "page", "type": "integer", "required": false, "description": "页码"}], "outputSchema": "array[DataResource]", "status": "active", "calls": 89200, "successRate": 99.95, "avgLatency": 125},
    {"id": "tool-002", "serverId": "mcp-001", "serverName": "数据资源MCP", "name": "get_resource_metadata", "displayName": "获取资源元数据", "description": "根据资源ID获取详细的元数据信息，包括Schema、统计信息等", "category": "数据资源", "icon": "fa-info-circle", "inputParams": [{"name": "resource_id", "type": "string", "required": true, "description": "资源唯一标识"}], "outputSchema": "ResourceMetadata", "status": "active", "calls": 65400, "successRate": 99.98, "avgLatency": 85},
    {"id": "tool-003", "serverId": "mcp-001", "serverName": "数据资源MCP", "name": "search_data_catalog", "displayName": "搜索数据目录", "description": "基于关键词搜索数据目录，返回匹配的数据资产列表", "category": "数据资源", "icon": "fa-magnifying-glass", "inputParams": [{"name": "keyword", "type": "string", "required": true, "description": "搜索关键词"}, {"name": "filters", "type": "object", "required": false, "description": "筛选条件"}], "outputSchema": "array[DataAsset]", "status": "active", "calls": 187500, "successRate": 99.87, "avgLatency": 165},
    {"id": "tool-004", "serverId": "mcp-002", "serverName": "数据目录MCP", "name": "get_data_lineage", "displayName": "获取数据血缘", "description": "查询指定数据表或字段的血缘关系，包括上游来源和下游去向", "category": "血缘分析", "icon": "fa-project-diagram", "inputParams": [{"name": "table_name", "type": "string", "required": true, "description": "表名称"}, {"name": "direction", "type": "enum", "required": false, "description": "血缘方向: upstream/downstream/both"}], "outputSchema": "LineageGraph", "status": "active", "calls": 45600, "successRate": 99.72, "avgLatency": 320},
    {"id": "tool-005", "serverId": "mcp-002", "serverName": "数据目录MCP", "name": "assess_data_quality", "displayName": "数据质量评估", "description": "对指定数据集进行质量评估，返回完整性、一致性、准确性等指标", "category": "质量评估", "icon": "fa-chart-pie", "inputParams": [{"name": "dataset_id", "type": "string", "required": true, "description": "数据集ID"}, {"name": "dimensions", "type": "array", "required": false, "description": "评估维度"}], "outputSchema": "QualityReport", "status": "active", "calls": 78200, "successRate": 99.65, "avgLatency": 280},
    {"id": "tool-006", "serverId": "mcp-003", "serverName": "知识库MCP", "name": "search_knowledge", "displayName": "知识库检索", "description": "基于语义检索从知识库中获取相关内容，支持向量相似度匹配", "category": "知识检索", "icon": "fa-book-open", "inputParams": [{"name": "query", "type": "string", "required": true, "description": "检索query"}, {"name": "kb_ids", "type": "array", "required": false, "description": "指定知识库ID列表"}, {"name": "top_k", "type": "integer", "required": false, "description": "返回数量"}], "outputSchema": "array[KnowledgeChunk]", "status": "active", "calls": 289600, "successRate": 99.92, "avgLatency": 195},
    {"id": "tool-007", "serverId": "mcp-003", "serverName": "知识库MCP", "name": "rag_answer", "displayName": "RAG智能问答", "description": "结合知识库检索和大模型生成，提供基于知识库的智能问答", "category": "智能问答", "icon": "fa-robot", "inputParams": [{"name": "question", "type": "string", "required": true, "description": "问题"}, {"name": "kb_ids", "type": "array", "required": false, "description": "知识库ID列表"}, {"name": "model", "type": "string", "required": false, "description": "指定模型"}], "outputSchema": "RAGResponse", "status": "active", "calls": 156800, "successRate": 99.78, "avgLatency": 850},
    {"id": "tool-008", "serverId": "mcp-004", "serverName": "审批MCP", "name": "start_approval", "displayName": "发起审批", "description": "创建新的审批流程实例，返回审批单号和当前状态", "category": "审批流程", "icon": "fa-paper-plane", "inputParams": [{"name": "template_id", "type": "string", "required": true, "description": "审批模板ID"}, {"name": "payload", "type": "object", "required": true, "description": "审批数据"}], "outputSchema": "ApprovalInstance", "status": "active", "calls": 34500, "successRate": 99.95, "avgLatency": 95},
    {"id": "tool-009", "serverId": "mcp-004", "serverName": "审批MCP", "name": "get_approval_status", "displayName": "查询审批状态", "description": "根据审批单号查询当前审批状态和历史记录", "category": "审批流程", "icon": "fa-clipboard-list", "inputParams": [{"name": "approval_id", "type": "string", "required": true, "description": "审批单号"}], "outputSchema": "ApprovalStatus", "status": "active", "calls": 54700, "successRate": 99.99, "avgLatency": 65},
    {"id": "tool-010", "serverId": "mcp-005", "serverName": "地图MCP", "name": "get_location_info", "displayName": "获取位置信息", "description": "根据坐标或地址名称获取地理位置信息", "category": "地理信息", "icon": "fa-location-dot", "inputParams": [{"name": "location", "type": "string", "required": true, "description": "坐标或地址"}], "outputSchema": "LocationInfo", "status": "active", "calls": 12300, "successRate": 98.50, "avgLatency": 280},
    {"id": "tool-011", "serverId": "mcp-005", "serverName": "地图MCP", "name": "route_planning", "displayName": "路径规划", "description": "计算两个或多个地点之间的最优路径", "category": "路径规划", "icon": "fa-route", "inputParams": [{"name": "origin", "type": "string", "required": true, "description": "起点"}, {"name": "destination", "type": "string", "required": true, "description": "终点"}, {"name": "mode", "type": "enum", "required": false, "description": "出行方式"}], "outputSchema": "RouteResult", "status": "degraded", "calls": 8900, "successRate": 95.20, "avgLatency": 450},
    {"id": "tool-012", "serverId": "mcp-007", "serverName": "企业服务MCP", "name": "get_employee_info", "displayName": "获取员工信息", "description": "根据工号或姓名查询员工基本信息", "category": "企业信息", "icon": "fa-user", "inputParams": [{"name": "employee_id", "type": "string", "required": false, "description": "员工工号"}, {"name": "name", "type": "string", "required": false, "description": "员工姓名"}], "outputSchema": "EmployeeInfo", "status": "active", "calls": 67800, "successRate": 99.98, "avgLatency": 55},
    {"id": "tool-013", "serverId": "mcp-007", "serverName": "企业服务MCP", "name": "get_org_structure", "displayName": "获取组织架构", "description": "获取公司或指定部门的组织架构信息", "category": "组织架构", "icon": "fa-sitemap", "inputParams": [{"name": "dept_id", "type": "string", "required": false, "description": "部门ID"}], "outputSchema": "OrgStructure", "status": "active", "calls": 34500, "successRate": 99.99, "avgLatency": 78},
    {"id": "tool-014", "serverId": "mcp-008", "serverName": "文件系统MCP", "name": "read_file", "displayName": "读取文件", "description": "读取指定路径的文件内容", "category": "文件操作", "icon": "fa-file-lines", "inputParams": [{"name": "path", "type": "string", "required": true, "description": "文件路径"}], "outputSchema": "FileContent", "status": "active", "calls": 45600, "successRate": 99.85, "avgLatency": 42},
    {"id": "tool-015", "serverId": "mcp-008", "serverName": "文件系统MCP", "name": "search_files", "displayName": "搜索文件", "description": "根据条件搜索文件系统中的文件", "category": "文件操作", "icon": "fa-magnifying-glass", "inputParams": [{"name": "pattern", "type": "string", "required": true, "description": "搜索模式"}, {"name": "path", "type": "string", "required": false, "description": "搜索目录"}], "outputSchema": "array[FileInfo]", "status": "active", "calls": 23400, "successRate": 99.90, "avgLatency": 68}
  ],
  "relations": {
    "nodes": [
      {"id": "ai-001", "name": "GPT-4o", "type": "model", "icon": "fa-brain"},
      {"id": "ai-002", "name": "Claude-3.5", "type": "model", "icon": "fa-brain"},
      {"id": "ai-003", "name": "Qwen-Max", "type": "model", "icon": "fa-brain"},
      {"id": "wf-001", "name": "智能编目流程", "type": "workflow", "icon": "fa-diagram-project"},
      {"id": "wf-002", "name": "找数寻源流程", "type": "workflow", "icon": "fa-diagram-project"},
      {"id": "wf-003", "name": "运营诊断流程", "type": "workflow", "icon": "fa-diagram-project"},
      {"id": "mcp-001", "name": "数据资源MCP", "type": "mcp", "icon": "fa-plug"},
      {"id": "mcp-002", "name": "数据目录MCP", "type": "mcp", "icon": "fa-plug"},
      {"id": "mcp-003", "name": "知识库MCP", "type": "mcp", "icon": "fa-plug"},
      {"id": "ext-001", "name": "数据资源平台", "type": "external", "icon": "fa-cloud"},
      {"id": "ext-002", "name": "元数据中心", "type": "external", "icon": "fa-database"},
      {"id": "ext-003", "name": "OA审批系统", "type": "external", "icon": "fa-building"}
    ],
    "links": [
      {"source": "ai-001", "target": "wf-001", "relation": "驱动"},
      {"source": "ai-002", "target": "wf-002", "relation": "驱动"},
      {"source": "ai-003", "target": "wf-001", "relation": "驱动"},
      {"source": "ai-001", "target": "wf-003", "relation": "驱动"},
      {"source": "wf-001", "target": "mcp-001", "relation": "调用"},
      {"source": "wf-001", "target": "mcp-003", "relation": "调用"},
      {"source": "wf-002", "target": "mcp-001", "relation": "调用"},
      {"source": "wf-002", "target": "mcp-002", "relation": "调用"},
      {"source": "wf-003", "target": "mcp-002", "relation": "调用"},
      {"source": "wf-003", "target": "mcp-003", "relation": "调用"},
      {"source": "mcp-001", "target": "ext-001", "relation": "对接"},
      {"source": "mcp-001", "target": "ext-002", "relation": "对接"},
      {"source": "mcp-002", "target": "ext-002", "relation": "对接"},
      {"source": "mcp-004", "target": "ext-003", "relation": "对接"}
    ]
  },
  "monitor": {
    "serverHealth": [
      {"serverId": "mcp-001", "serverName": "数据资源MCP", "onlineRate": 100, "avgLatency": 125, "failRate": 0.05, "callsToday": 3420},
      {"serverId": "mcp-002", "serverName": "数据目录MCP", "onlineRate": 100, "avgLatency": 185, "failRate": 0.28, "callsToday": 2180},
      {"serverId": "mcp-003", "serverName": "知识库MCP", "onlineRate": 100, "avgLatency": 220, "failRate": 0.08, "callsToday": 4560},
      {"serverId": "mcp-004", "serverName": "审批MCP", "onlineRate": 100, "avgLatency": 95, "failRate": 0.01, "callsToday": 890},
      {"serverId": "mcp-005", "serverName": "地图MCP", "onlineRate": 66.7, "avgLatency": 350, "failRate": 4.80, "callsToday": 450},
      {"serverId": "mcp-006", "serverName": "天气MCP", "onlineRate": 0, "avgLatency": 0, "failRate": 100, "callsToday": 0},
      {"serverId": "mcp-007", "serverName": "企业服务MCP", "onlineRate": 100, "avgLatency": 88, "failRate": 0.01, "callsToday": 1230},
      {"serverId": "mcp-008", "serverName": "文件系统MCP", "onlineRate": 100, "avgLatency": 45, "failRate": 0.15, "callsToday": 890}
    ],
    "callTrend": [
      {"time": "2026-06-22 00:00", "calls": 3210},
      {"time": "2026-06-22 04:00", "calls": 1240},
      {"time": "2026-06-22 08:00", "calls": 8920},
      {"time": "2026-06-22 12:00", "calls": 12350},
      {"time": "2026-06-22 16:00", "calls": 11560},
      {"time": "2026-06-22 20:00", "calls": 7840},
      {"time": "2026-06-23 00:00", "calls": 3450},
      {"time": "2026-06-23 04:00", "calls": 1380},
      {"time": "2026-06-23 08:00", "calls": 9540},
      {"time": "2026-06-23 12:00", "calls": 13200},
      {"time": "2026-06-23 16:00", "calls": 12450},
      {"time": "2026-06-23 20:00", "calls": 8230},
      {"time": "2026-06-24 00:00", "calls": 3680},
      {"time": "2026-06-24 04:00", "calls": 1520},
      {"time": "2026-06-24 08:00", "calls": 10120},
      {"time": "2026-06-24 12:00", "calls": 14560},
      {"time": "2026-06-24 16:00", "calls": 13230},
      {"time": "2026-06-24 20:00", "calls": 8750},
      {"time": "2026-06-25 00:00", "calls": 3890},
      {"time": "2026-06-25 04:00", "calls": 1620},
      {"time": "2026-06-25 08:00", "calls": 9680},
      {"time": "2026-06-25 12:00", "calls": 13890},
      {"time": "2026-06-25 16:00", "calls": 12560},
      {"time": "2026-06-25 20:00", "calls": 8450},
      {"time": "2026-06-26 00:00", "calls": 4120},
      {"time": "2026-06-26 04:00", "calls": 1780},
      {"time": "2026-06-26 08:00", "calls": 10890},
      {"time": "2026-06-26 12:00", "calls": 15340},
      {"time": "2026-06-26 16:00", "calls": 13980},
      {"time": "2026-06-26 20:00", "calls": 9230},
      {"time": "2026-06-27 00:00", "calls": 3980},
      {"time": "2026-06-27 04:00", "calls": 1650},
      {"time": "2026-06-27 08:00", "calls": 10230},
      {"time": "2026-06-27 12:00", "calls": 14890},
      {"time": "2026-06-27 16:00", "calls": 13450},
      {"time": "2026-06-27 20:00", "calls": 8920},
      {"time": "2026-06-28 00:00", "calls": 3847}
    ],
    "recentAlerts": [
      {"time": "2026-06-28 09:30", "level": "warning", "server": "地图MCP", "message": "服务响应时间超过阈值(300ms)，当前350ms"},
      {"time": "2026-06-28 08:15", "level": "error", "server": "天气MCP", "message": "服务连接失败，已离线"},
      {"time": "2026-06-27 16:45", "level": "info", "server": "数据资源MCP", "message": "服务扩容完成，当前在线实例: 3"},
      {"time": "2026-06-27 14:20", "level": "warning", "server": "数据目录MCP", "message": "血缘查询延迟升高，当前285ms"}
    ]
  },
  "playground": {
    "selectedServer": "mcp-001",
    "selectedTool": "tool-001",
    "inputParams": {"category": "sales", "tags": ["重要", "一手"], "page": 1},
    "response": {"success": true, "result": [{"resource_id": "res-001", "name": "销售主题库", "category": "sales", "tags": ["重要", "一手", "日报"], "owner": "销售部", "size": "2.3GB", "record_count": 1250000, "updated_at": "2026-06-28"}, {"resource_id": "res-002", "name": "客户主数据", "category": "sales", "tags": ["重要", "一手"], "owner": "客户管理部", "size": "856MB", "record_count": 450000, "updated_at": "2026-06-27"}], "total": 2, "page": 1, "page_size": 10},
    "executionTime": 187,
    "tokens": 2840,
    "status": "success",
    "logs": [
      {"time": "10:23:45.123", "level": "info", "message": "开始执行 MCP 调用"},
      {"time": "10:23:45.125", "level": "info", "message": "选择Server: 数据资源MCP (mcp-001)"},
      {"time": "10:23:45.128", "level": "info", "message": "选择Tool: get_data_resources"},
      {"time": "10:23:45.234", "level": "info", "message": "发送请求到 https://ai-platform.enterprise.com/mcp/data-resource"},
      {"time": "10:23:45.301", "level": "success", "message": "请求成功，耗时 187ms"},
      {"time": "10:23:45.310", "level": "info", "message": "解析响应数据，返回 2 条记录"}
    ]
  },
  "capabilityRelations": [
    {"mcpId": "mcp-001", "mcpName": "数据资源MCP", "relatedCapabilities": [{"id": "cap-001", "name": "智能编目", "type": "Prompt", "count": 3}, {"id": "cap-002", "name": "找数寻源", "type": "Workflow", "count": 5}], "relatedPrompts": [{"id": "prompt-001", "name": "数据检索Prompt", "count": 8}, {"id": "prompt-002", "name": "编目助手Prompt", "count": 4}], "relatedWorkflows": [{"id": "wf-001", "name": "智能编目流程"}, {"id": "wf-002", "name": "数据接入流程"}]},
    {"mcpId": "mcp-003", "mcpName": "知识库MCP", "relatedCapabilities": [{"id": "cap-003", "name": "知识问答", "type": "Knowledge", "count": 6}, {"id": "cap-004", "name": "智能写作", "type": "Prompt", "count": 4}], "relatedPrompts": [{"id": "prompt-003", "name": "RAG问答Prompt", "count": 12}], "relatedWorkflows": [{"id": "wf-003", "name": "客服问答流程"}, {"id": "wf-004", "name": "知识抽取流程"}]},
    {"mcpId": "mcp-004", "mcpName": "审批MCP", "relatedCapabilities": [{"id": "cap-005", "name": "自动审批", "type": "Workflow", "count": 2}], "relatedPrompts": [{"id": "prompt-004", "name": "审批决策Prompt", "count": 3}], "relatedWorkflows": [{"id": "wf-005", "name": "数据申请审批流"}]}
  ],
  "openCapabilities": {
    "protocols": [
      {"name": "MCP", "icon": "fa-plug", "description": "Model Context Protocol - AI能力互联互通标准协议", "status": "active", "version": "1.0"},
      {"name": "OpenAPI", "icon": "fa-code", "description": "RESTful API - 通用HTTP接口协议", "status": "active", "version": "3.0"},
      {"name": "SDK", "icon": "fa-box", "description": "Python/Java/Go SDK - 多语言客户端库", "status": "active", "version": "2.1"},
      {"name": "A2A", "icon": "fa-comments", "description": "Agent to Agent Protocol - 智能体互联协议(规划中)", "status": "coming", "version": "0.9"}
    ]
  }
};

// Initialize MCP Hub
async function initMCPhub() {
  try {
    const response = await fetch('../../mock/mcp.json');
    mockData = await response.json();
  } catch (error) {
    console.warn('[MCP Hub] Using inline mock data');
    mockData = inlineMockData;
  }
  renderOverview();
  renderServerCatalog();
  renderToolBrowser();
  initPlayground();
  initMonitor();
  initRelations();
  initCapabilityRelations();
  initOpenCapabilities();
}

// Render Overview Cards
function renderOverview() {
  const overview = mockData.overview;
  const container = document.getElementById('mcpOverview');
  if (!container) return;

  container.innerHTML = `
    <div class="overview-card">
      <div class="overview-card-icon primary">
        <i class="fa-solid fa-server"></i>
      </div>
      <div class="overview-card-value">${overview.totalServers}</div>
      <div class="overview-card-label">MCP Server</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon success">
        <i class="fa-solid fa-toolbox"></i>
      </div>
      <div class="overview-card-value">${overview.totalTools}</div>
      <div class="overview-card-label">MCP Tool</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon info">
        <i class="fa-solid fa-desktop"></i>
      </div>
      <div class="overview-card-value">${overview.totalClients}</div>
      <div class="overview-card-label">MCP Client</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon warning">
        <i class="fa-solid fa-phone-volume"></i>
      </div>
      <div class="overview-card-value">${formatNumber(overview.totalCalls)}</div>
      <div class="overview-card-label">调用次数</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon cyan">
        <i class="fa-solid fa-check-circle"></i>
      </div>
      <div class="overview-card-value">${overview.successRate}%</div>
      <div class="overview-card-label">成功率</div>
    </div>
    <div class="overview-card">
      <div class="overview-card-icon ${overview.onlineRate >= 80 ? 'success' : 'warning'}">
        <i class="fa-solid fa-wifi"></i>
      </div>
      <div class="overview-card-value">${overview.onlineRate}%</div>
      <div class="overview-card-label">在线率</div>
    </div>
  `;
}

// Render Server Catalog
function renderServerCatalog() {
  const servers = mockData.servers || [];
  const container = document.getElementById('serverList');
  if (!container) return;

  // Get all unique tags
  const allTags = ['all', ...new Set(servers.flatMap(s => s.tags || []))];

  // Render tags
  const tagsContainer = document.getElementById('serverTags');
  if (tagsContainer) {
    tagsContainer.innerHTML = allTags.map(tag => `
      <button class="server-tag ${tag === currentState.currentServerTag ? 'active' : ''}" data-tag="${tag}" onclick="handleServerTagClick('${tag}')">
        ${tag === 'all' ? '全部' : tag}
      </button>
    `).join('');
  }

  // Filter servers
  const filteredServers = servers.filter(server => {
    if (currentState.currentServerTag === 'all') return true;
    return server.tags && server.tags.includes(currentState.currentServerTag);
  }).filter(server => {
    if (!currentState.searchKeyword) return true;
    return server.name.toLowerCase().includes(currentState.searchKeyword.toLowerCase()) ||
           server.description.toLowerCase().includes(currentState.searchKeyword.toLowerCase());
  });

  // Render server list
  container.innerHTML = filteredServers.map(server => `
    <div class="server-item ${currentState.selectedServer === server.id ? 'active' : ''}" onclick="selectServer('${server.id}')">
      <div class="server-item-icon ${server.status}">
        <i class="fa-solid fa-plug"></i>
      </div>
      <div class="server-item-info">
        <div class="server-item-name">${server.name}</div>
        <div class="server-item-meta">
          <span class="server-item-status ${server.health === 'healthy' ? 'online' : server.health === 'degraded' ? 'degraded' : 'offline'}"></span>
          <span>v${server.version}</span>
          <span>·</span>
          <span>${server.protocol}</span>
        </div>
      </div>
      <span class="server-item-tools">${server.toolCount} Tools</span>
    </div>
  `).join('');

  // Update tool browser title
  const toolBrowserTitle = document.getElementById('toolBrowserTitle');
  if (toolBrowserTitle) {
    if (currentState.selectedServer) {
      const selectedServerData = servers.find(s => s.id === currentState.selectedServer);
      toolBrowserTitle.textContent = selectedServerData ? selectedServerData.name : '请选择 Server';
    } else {
      toolBrowserTitle.textContent = '全部 Tools';
    }
  }
}

// Render Tool Browser
function renderToolBrowser() {
  const tools = mockData.tools || [];
  const container = document.getElementById('toolGrid');
  if (!container) return;

  // Filter tools by selected server
  const filteredTools = currentState.selectedServer
    ? tools.filter(t => t.serverId === currentState.selectedServer)
    : tools;

  if (filteredTools.length === 0) {
    container.innerHTML = `
      <div class="mcp-empty-state">
        <div class="mcp-empty-state-icon">
          <i class="fa-solid fa-toolbox"></i>
        </div>
        <div class="mcp-empty-state-title">暂无 Tools</div>
        <div class="mcp-empty-state-desc">请选择一个 MCP Server 查看其提供的 Tools</div>
      </div>
    `;
    return;
  }

  container.innerHTML = filteredTools.map(tool => `
    <div class="tool-card" onclick="showToolDetail('${tool.id}')">
      <div class="tool-card-header">
        <div class="tool-card-icon ${getToolIconClass(tool.category)}">
          <i class="fa-solid ${tool.icon || 'fa-toolbox'}"></i>
        </div>
        <div class="tool-card-info">
          <div class="tool-card-name">${tool.displayName}</div>
          <div class="tool-card-category">${tool.category}</div>
        </div>
      </div>
      <div class="tool-card-desc">${tool.description}</div>
      <div class="tool-card-params">
        <div class="tool-card-params-title">输入参数</div>
        <div class="tool-card-params-list">
          ${tool.inputParams.slice(0, 4).map(p => `
            <span class="tool-card-param ${p.required ? 'required' : ''}">${p.name}: ${p.type}</span>
          `).join('')}
          ${tool.inputParams.length > 4 ? `<span class="tool-card-param">+${tool.inputParams.length - 4}</span>` : ''}
        </div>
      </div>
      <div class="tool-card-footer">
        <div class="tool-card-stats">
          <span class="tool-card-stat"><strong>${formatNumber(tool.calls)}</strong> 调用</span>
          <span class="tool-card-stat"><strong>${tool.successRate}%</strong> 成功</span>
        </div>
        <span class="tool-card-status ${tool.status}">
          <span class="tool-card-status-dot"></span>
          ${tool.status === 'active' ? '在线' : tool.status === 'degraded' ? '降级' : '离线'}
        </span>
      </div>
    </div>
  `).join('');
}

function getToolIconClass(category) {
  const map = {
    '数据资源': 'data',
    '血缘分析': 'catalog',
    '质量评估': 'catalog',
    '知识检索': 'knowledge',
    '智能问答': 'knowledge',
    '审批流程': 'approval',
    '地理信息': 'map',
    '路径规划': 'map',
    '企业信息': 'enterprise',
    '组织架构': 'enterprise',
    '文件操作': 'file'
  };
  return map[category] || 'data';
}

// Select Server
function selectServer(serverId) {
  currentState.selectedServer = serverId;
  renderServerCatalog();
  renderToolBrowser();
}

// Server Tag Click
function handleServerTagClick(tag) {
  currentState.currentServerTag = tag;
  renderServerCatalog();
}

// Server Search
function handleServerSearch(keyword) {
  currentState.searchKeyword = keyword;
  renderServerCatalog();
}

// Tab Switching
function switchTab(tabName) {
  currentState.currentTab = tabName;

  // Update tab buttons
  document.querySelectorAll('.mcp-tabs .tab-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  // Update tab content
  document.querySelectorAll('.mcp-tabs-content').forEach(content => {
    content.classList.toggle('active', content.id === `tab-${tabName}`);
  });

  // Re-render specific tab content
  if (tabName === 'relations') {
    setTimeout(renderRelationsGraph, 100);
  }
}

// Initialize Playground
function initPlayground() {
  const serverSelect = document.getElementById('playgroundServerSelect');
  const toolSelect = document.getElementById('playgroundToolSelect');

  if (serverSelect && mockData.servers) {
    serverSelect.innerHTML = mockData.servers.map(s => `
      <option value="${s.id}">${s.name}</option>
    `).join('');
    serverSelect.addEventListener('change', handlePlaygroundServerChange);
  }

  if (toolSelect && mockData.tools) {
    const filteredTools = mockData.tools.filter(t => t.serverId === mockData.servers[0]?.id);
    toolSelect.innerHTML = filteredTools.map(t => `
      <option value="${t.id}">${t.displayName}</option>
    `).join('');
    toolSelect.addEventListener('change', handlePlaygroundToolChange);
  }

  renderPlaygroundParams();
  renderPlaygroundResponse();
}

function handlePlaygroundServerChange(e) {
  const serverId = e.target.value;
  const server = mockData.servers.find(s => s.id === serverId);
  const toolSelect = document.getElementById('playgroundToolSelect');

  if (toolSelect && server) {
    const tools = mockData.tools.filter(t => t.serverId === serverId);
    toolSelect.innerHTML = tools.map(t => `
      <option value="${t.id}">${t.displayName}</option>
    `).join('');
  }

  renderPlaygroundParams();
}

function handlePlaygroundToolChange(e) {
  renderPlaygroundParams();
}

function renderPlaygroundParams() {
  const serverSelect = document.getElementById('playgroundServerSelect');
  const toolSelect = document.getElementById('playgroundToolSelect');
  const container = document.getElementById('playgroundParams');

  if (!serverSelect || !toolSelect || !container) return;

  const serverId = serverSelect.value;
  const toolId = toolSelect.value;
  const tool = mockData.tools.find(t => t.id === toolId && t.serverId === serverId);

  if (!tool) {
    container.innerHTML = '<p class="param-hint">请选择一个 Tool 查看参数</p>';
    return;
  }

  container.innerHTML = `
    <div class="param-group">
      <div class="param-label-row">
        <span class="param-label">${tool.displayName}</span>
      </div>
      <div class="param-hint" style="margin-bottom: var(--space-3);">${tool.description}</div>
    </div>
    ${tool.inputParams.map(p => `
      <div class="param-group">
        <div class="param-label-row">
          <span class="param-label">
            ${p.name}
            ${p.required ? '<span class="param-required">*</span>' : ''}
          </span>
          <span class="param-type">${p.type}</span>
        </div>
        <input type="text" class="param-input" id="param-${p.name}"
               placeholder="${p.description}"
               value="${getDefaultParamValue(p)}">
        <div class="param-hint">${p.description}</div>
      </div>
    `).join('')}
  `;
}

function getDefaultParamValue(param) {
  const playground = mockData.playground || {};
  if (param.name === 'category') return playground.inputParams?.category || '';
  if (param.name === 'tags') return (playground.inputParams?.tags || []).join(', ');
  if (param.name === 'page') return playground.inputParams?.page || 1;
  if (param.name === 'keyword') return '销售';
  if (param.name === 'query') return '什么是MCP协议？';
  if (param.name === 'question') return 'MCP协议有哪些优势？';
  if (param.name === 'table_name') return 'dim_product';
  if (param.name === 'dataset_id') return 'ds-001';
  if (param.name === 'resource_id') return 'res-001';
  if (param.name === 'location') return '北京市朝阳区';
  if (param.name === 'origin') return '北京市朝阳区';
  if (param.name === 'destination') return '北京市海淀区';
  if (param.name === 'employee_id') return 'EMP-001';
  if (param.name === 'path') return '/data/reports/sales.csv';
  if (param.name === 'pattern') return '*.csv';
  if (param.name === 'template_id') return 'tpl-approval-001';
  if (param.name === 'approval_id') return 'APR-20260628001';
  return '';
}

function renderPlaygroundResponse() {
  const container = document.getElementById('playgroundResponse');
  const statsContainer = document.getElementById('playgroundResponseStats');
  const logsContainer = document.getElementById('playgroundLogs');

  if (!container) return;

  const playground = mockData.playground || {};

  // Render stats
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="response-stat">
        <div class="response-stat-icon time">
          <i class="fa-solid fa-clock"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">${playground.executionTime}ms</div>
          <div class="response-stat-label">耗时</div>
        </div>
      </div>
      <div class="response-stat">
        <div class="response-stat-icon tokens">
          <i class="fa-solid fa-hashtag"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">${formatNumber(playground.tokens)}</div>
          <div class="response-stat-label">Token</div>
        </div>
      </div>
      <div class="response-stat">
        <div class="response-stat-icon status">
          <i class="fa-solid fa-check-circle"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">${playground.status === 'success' ? '成功' : '失败'}</div>
          <div class="response-stat-label">状态</div>
        </div>
      </div>
      <div class="response-stat">
        <div class="response-stat-icon cost">
          <i class="fa-solid fa-coins"></i>
        </div>
        <div class="response-stat-info">
          <div class="response-stat-value">${(playground.tokens * 0.001).toFixed(4)}</div>
          <div class="response-stat-label">预估成本</div>
        </div>
      </div>
    `;
  }

  // Render result
  container.innerHTML = `
    <pre class="playground-response-result">${JSON.stringify(playground.response?.result || [], null, 2)}</pre>
  `;

  // Render logs
  if (logsContainer) {
    logsContainer.innerHTML = (playground.logs || []).map(log => `
      <div class="log-entry">
        <span class="log-time">${log.time}</span>
        <span class="log-level ${log.level}">${log.level.toUpperCase()}</span>
        <span class="log-message">${log.message}</span>
      </div>
    `).join('');
  }
}

// Execute Playground
function executePlayground() {
  // Simulate execution
  const runBtn = document.getElementById('playgroundRunBtn');
  if (runBtn) {
    runBtn.disabled = true;
    runBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 执行中...';
  }

  setTimeout(() => {
    if (runBtn) {
      runBtn.disabled = false;
      runBtn.innerHTML = '<i class="fa-solid fa-play"></i> 执行';
    }
    showToast('MCP 调用执行成功', 'success');
  }, 1500);
}

// Initialize Monitor
function initMonitor() {
  renderHealthCards();
  renderHealthTable();
  renderRecentAlerts();
}

function renderHealthCards() {
  const monitor = mockData.monitor || {};
  const container = document.getElementById('healthCards');
  if (!container) return;

  const avgOnlineRate = monitor.serverHealth?.length
    ? (monitor.serverHealth.reduce((sum, s) => sum + s.onlineRate, 0) / monitor.serverHealth.length).toFixed(1)
    : 0;
  const avgLatency = monitor.serverHealth?.length
    ? Math.round(monitor.serverHealth.reduce((sum, s) => sum + s.avgLatency, 0) / monitor.serverHealth.filter(s => s.onlineRate > 0).length)
    : 0;
  const avgFailRate = monitor.serverHealth?.length
    ? (monitor.serverHealth.reduce((sum, s) => sum + s.failRate, 0) / monitor.serverHealth.length).toFixed(2)
    : 0;
  const totalCallsToday = monitor.serverHealth?.reduce((sum, s) => sum + s.callsToday, 0) || 0;

  container.innerHTML = `
    <div class="health-card">
      <div class="health-card-label">Server 在线率</div>
      <div class="health-card-value">${avgOnlineRate}%</div>
      <div class="health-card-trend up">
        <i class="fa-solid fa-arrow-up"></i> 正常
      </div>
    </div>
    <div class="health-card">
      <div class="health-card-label">平均响应时间</div>
      <div class="health-card-value">${avgLatency}ms</div>
      <div class="health-card-trend ${avgLatency < 200 ? 'up' : 'down'}">
        <i class="fa-solid fa-arrow-${avgLatency < 200 ? 'up' : 'down'}"></i> ${avgLatency < 200 ? '良好' : '需优化'}
      </div>
    </div>
    <div class="health-card">
      <div class="health-card-label">失败率</div>
      <div class="health-card-value">${avgFailRate}%</div>
      <div class="health-card-trend ${avgFailRate < 1 ? 'up' : 'down'}">
        <i class="fa-solid fa-arrow-${avgFailRate < 1 ? 'up' : 'down'}"></i> ${avgFailRate < 1 ? '正常' : '需关注'}
      </div>
    </div>
    <div class="health-card">
      <div class="health-card-label">今日调用量</div>
      <div class="health-card-value">${formatNumber(totalCallsToday)}</div>
      <div class="health-card-trend up">
        <i class="fa-solid fa-arrow-up"></i> 持续增长
      </div>
    </div>
  `;
}

function renderHealthTable() {
  const monitor = mockData.monitor || {};
  const container = document.getElementById('healthTableBody');
  if (!container) return;

  container.innerHTML = (monitor.serverHealth || []).map(server => `
    <tr>
      <td>
        <span class="health-status ${server.onlineRate > 0 ? server.onlineRate >= 80 ? 'healthy' : 'degraded' : 'offline'}">
          <span class="health-status-dot"></span>
          ${server.onlineRate > 0 ? server.onlineRate >= 80 ? '健康' : '降级' : '离线'}
        </span>
      </td>
      <td>
        <strong>${server.serverName}</strong>
      </td>
      <td>
        <div class="health-bar">
          <div class="health-bar-fill ${server.onlineRate >= 80 ? 'high' : server.onlineRate >= 50 ? 'medium' : 'low'}" style="width: ${server.onlineRate}%"></div>
        </div>
        <span style="margin-left: var(--space-2); font-size: var(--font-size-xs);">${server.onlineRate}%</span>
      </td>
      <td>${server.onlineRate > 0 ? server.avgLatency + 'ms' : '-'}</td>
      <td>${server.onlineRate > 0 ? server.failRate.toFixed(2) + '%' : '-'}</td>
      <td>${formatNumber(server.callsToday)}</td>
    </tr>
  `).join('');
}

function renderRecentAlerts() {
  const monitor = mockData.monitor || {};
  const container = document.getElementById('alertsList');
  if (!container) return;

  if (!monitor.recentAlerts || monitor.recentAlerts.length === 0) {
    container.innerHTML = '<div style="padding: var(--space-5); text-align: center; color: var(--color-text-muted);">暂无告警</div>';
    return;
  }

  container.innerHTML = monitor.recentAlerts.map(alert => `
    <div class="alert-item">
      <div class="alert-icon ${alert.level}">
        <i class="fa-solid fa-${alert.level === 'error' ? 'xmark-circle' : alert.level === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
      </div>
      <div class="alert-content">
        <div class="alert-title">${alert.server} - ${alert.level === 'error' ? '错误' : alert.level === 'warning' ? '警告' : '通知'}</div>
        <div class="alert-message">${alert.message}</div>
      </div>
      <div class="alert-time">${alert.time}</div>
    </div>
  `).join('');
}

// Initialize Relations Graph
function initRelations() {
  renderRelationsGraph();
}

function renderRelationsGraph() {
  const relations = mockData.relations || {};
  const canvas = document.getElementById('relationsCanvas');
  if (!canvas) return;

  const nodes = relations.nodes || [];
  const links = relations.links || [];

  // Simple force-directed layout simulation
  const positions = {};
  const centerX = 450;
  const centerY = 180;

  // Position nodes in a circle by type
  const typeGroups = {};
  nodes.forEach((node, i) => {
    if (!typeGroups[node.type]) typeGroups[node.type] = [];
    typeGroups[node.type].push({ ...node, index: i });
  });

  let angle = 0;
  const radius = 150;
  Object.keys(typeGroups).forEach(type => {
    const groupNodes = typeGroups[type];
    const groupAngleStep = (2 * Math.PI) / groupNodes.length;
    groupNodes.forEach((node, i) => {
      const groupAngle = angle + i * groupAngleStep;
      positions[node.id] = {
        x: centerX + radius * Math.cos(groupAngle),
        y: centerY + radius * Math.sin(groupAngle),
        node
      };
    });
    angle += Math.PI / 2;
  });

  // Build SVG for links
  let svgLinks = '';
  links.forEach(link => {
    const source = positions[link.source];
    const target = positions[link.target];
    if (source && target) {
      svgLinks += `<path class="relation-link" d="M${source.x},${source.y} L${target.x},${target.y}"/>`;
    }
  });

  // Render nodes
  let nodesHtml = '';
  nodes.forEach(node => {
    const pos = positions[node.id];
    if (pos) {
      nodesHtml += `
        <div class="relation-node ${node.type}" style="left: ${pos.x - 60}px; top: ${pos.y - 20}px;">
          <i class="fa-solid ${node.icon} relation-node-icon"></i>
          <span class="relation-node-label">${node.name}</span>
        </div>
      `;
    }
  });

  canvas.innerHTML = `
    <svg class="relation-canvas-svg">${svgLinks}</svg>
    ${nodesHtml}
  `;
}

// Initialize Capability Relations
function initCapabilityRelations() {
  renderCapabilityRelations();
}

function renderCapabilityRelations() {
  const container = document.getElementById('capabilityRelations');
  if (!container) return;

  const relations = mockData.capabilityRelations || [];

  container.innerHTML = relations.map(rel => `
    <div class="capability-relation-card">
      <div class="capability-relation-header">
        <div class="capability-relation-icon mcp">
          <i class="fa-solid fa-plug"></i>
        </div>
        <div class="capability-relation-info">
          <div class="capability-relation-name">${rel.mcpName}</div>
          <div class="capability-relation-desc">${rel.relatedCapabilities.length} 个能力 · ${rel.relatedPrompts.length} 个Prompt · ${rel.relatedWorkflows.length} 个Workflow</div>
        </div>
      </div>
      ${rel.relatedCapabilities.length > 0 ? `
        <div class="capability-relation-section">
          <div class="capability-relation-section-title">
            <i class="fa-solid fa-cube"></i> AI 能力
          </div>
          <div class="capability-relation-items">
            ${rel.relatedCapabilities.map(cap => `
              <div class="capability-relation-item">
                <div class="capability-relation-item-icon capability">
                  <i class="fa-solid ${cap.type === 'Prompt' ? 'fa-terminal' : cap.type === 'Workflow' ? 'fa-diagram-project' : 'fa-book'}"></i>
                </div>
                <span class="capability-relation-item-name">${cap.name}</span>
                <span class="capability-relation-item-count">${cap.count}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
      ${rel.relatedPrompts.length > 0 ? `
        <div class="capability-relation-section">
          <div class="capability-relation-section-title">
            <i class="fa-solid fa-terminal"></i> Prompt
          </div>
          <div class="capability-relation-items">
            ${rel.relatedPrompts.map(prompt => `
              <div class="capability-relation-item">
                <div class="capability-relation-item-icon prompt">
                  <i class="fa-solid fa-terminal"></i>
                </div>
                <span class="capability-relation-item-name">${prompt.name}</span>
                <span class="capability-relation-item-count">${prompt.count}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
      ${rel.relatedWorkflows.length > 0 ? `
        <div class="capability-relation-section">
          <div class="capability-relation-section-title">
            <i class="fa-solid fa-diagram-project"></i> Workflow
          </div>
          <div class="capability-relation-items">
            ${rel.relatedWorkflows.map(wf => `
              <div class="capability-relation-item">
                <div class="capability-relation-item-icon workflow">
                  <i class="fa-solid fa-diagram-project"></i>
                </div>
                <span class="capability-relation-item-name">${wf.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `).join('');
}

// Initialize Open Capabilities
function initOpenCapabilities() {
  renderOpenCapabilities();
}

function renderOpenCapabilities() {
  const container = document.getElementById('openCapabilities');
  if (!container) return;

  const protocols = mockData.openCapabilities?.protocols || [];

  container.innerHTML = protocols.map(protocol => `
    <div class="open-capability-card ${protocol.status === 'coming' ? 'coming' : ''}">
      <div class="open-capability-icon ${protocol.name.toLowerCase()}">
        <i class="fa-solid ${protocol.icon}"></i>
      </div>
      <div class="open-capability-name">${protocol.name}</div>
      <div class="open-capability-version">V${protocol.version}</div>
      <div class="open-capability-desc">${protocol.description}</div>
      <span class="open-capability-status ${protocol.status}">
        ${protocol.status === 'active' ? '可用' : '规划中'}
      </span>
    </div>
  `).join('');
}

// Show Tool Detail (Drawer)
function showToolDetail(toolId) {
  const tool = mockData.tools.find(t => t.id === toolId);
  if (!tool) return;

  const container = document.getElementById('toolDetailContent');
  if (!container) return;

  container.innerHTML = `
    <div class="mcp-detail-header">
      <div class="mcp-detail-icon">
        <i class="fa-solid ${tool.icon || 'fa-toolbox'}"></i>
      </div>
      <div class="mcp-detail-info">
        <div class="mcp-detail-name">${tool.displayName}</div>
        <div class="mcp-detail-desc">${tool.description}</div>
        <div class="mcp-detail-badges">
          <span class="badge badge-primary">${tool.category}</span>
          <span class="badge badge-${tool.status === 'active' ? 'success' : tool.status === 'degraded' ? 'warning' : 'default'}">${tool.status === 'active' ? '在线' : tool.status === 'degraded' ? '降级' : '离线'}</span>
          <span class="badge badge-default">${tool.serverName}</span>
        </div>
      </div>
    </div>
    <div class="mcp-detail-stats" style="padding: var(--space-5) var(--space-6); border-bottom: 1px solid var(--color-border);">
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${formatNumber(tool.calls)}</div>
        <div class="mcp-detail-stat-label">总调用</div>
      </div>
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${tool.successRate}%</div>
        <div class="mcp-detail-stat-label">成功率</div>
      </div>
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${tool.avgLatency}ms</div>
        <div class="mcp-detail-stat-label">平均耗时</div>
      </div>
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${tool.inputParams.length}</div>
        <div class="mcp-detail-stat-label">输入参数</div>
      </div>
    </div>
    <div class="mcp-detail-section">
      <div class="mcp-detail-section-title">
        <i class="fa-solid fa-arrow-right"></i> 输入参数
      </div>
      <div class="mcp-tools-list">
        ${tool.inputParams.map(p => `
          <div class="mcp-tool-item">
            <div class="mcp-tool-item-icon" style="background: ${p.required ? 'var(--color-warning-light)' : 'var(--color-bg-alt)'}; color: ${p.required ? 'var(--color-warning)' : 'var(--color-text-muted)'};">
              <i class="fa-solid ${p.required ? 'fa-asterisk' : 'fa-minus'}"></i>
            </div>
            <div class="mcp-tool-item-name">
              <strong>${p.name}</strong>
              <span style="color: var(--color-text-muted); margin-left: var(--space-2);">(${p.type})</span>
            </div>
          </div>
          <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-left: 44px; margin-bottom: var(--space-3);">${p.description}</div>
        `).join('')}
      </div>
    </div>
    <div class="mcp-detail-section">
      <div class="mcp-detail-section-title">
        <i class="fa-solid fa-arrow-left"></i> 输出 Schema
      </div>
      <div style="background: var(--color-bg); padding: var(--space-3); border-radius: var(--radius-md); font-family: var(--font-family-mono); font-size: var(--font-size-sm);">
        ${tool.outputSchema}
      </div>
    </div>
  `;

  openDrawer('toolDetailDrawer');
}

// Show Server Detail
function showServerDetail(serverId) {
  const server = mockData.servers.find(s => s.id === serverId);
  const tools = mockData.tools.filter(t => t.serverId === serverId);
  if (!server) return;

  const container = document.getElementById('serverDetailContent');
  if (!container) return;

  container.innerHTML = `
    <div class="mcp-detail-header">
      <div class="mcp-detail-icon">
        <i class="fa-solid fa-plug"></i>
      </div>
      <div class="mcp-detail-info">
        <div class="mcp-detail-name">${server.name}</div>
        <div class="mcp-detail-desc">${server.description}</div>
        <div class="mcp-detail-badges">
          <span class="badge badge-${server.health === 'healthy' ? 'success' : server.health === 'degraded' ? 'warning' : 'default'}">${server.health === 'healthy' ? '健康' : server.health === 'degraded' ? '降级' : '离线'}</span>
          <span class="badge badge-primary">v${server.version}</span>
          <span class="badge badge-info">${server.protocol}</span>
        </div>
      </div>
    </div>
    <div class="mcp-detail-stats" style="padding: var(--space-5) var(--space-6); border-bottom: 1px solid var(--color-border);">
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${formatNumber(server.calls)}</div>
        <div class="mcp-detail-stat-label">总调用</div>
      </div>
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${server.avgLatency}ms</div>
        <div class="mcp-detail-stat-label">平均耗时</div>
      </div>
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${server.onlineRate}%</div>
        <div class="mcp-detail-stat-label">在线率</div>
      </div>
      <div class="mcp-detail-stat">
        <div class="mcp-detail-stat-value">${server.toolCount}</div>
        <div class="mcp-detail-stat-label">Tools</div>
      </div>
    </div>
    <div class="mcp-detail-section">
      <div class="mcp-detail-section-title">
        <i class="fa-solid fa-info-circle"></i> 基本信息
      </div>
      <div class="mcp-info-grid">
        <div class="mcp-info-item">
          <div class="mcp-info-label">Server ID</div>
          <div class="mcp-info-value">${server.id}</div>
        </div>
        <div class="mcp-info-item">
          <div class="mcp-info-label">协议</div>
          <div class="mcp-info-value">${server.protocol}</div>
        </div>
        <div class="mcp-info-item">
          <div class="mcp-info-label">端点</div>
          <div class="mcp-info-value">${server.endpoint}</div>
        </div>
        <div class="mcp-info-item">
          <div class="mcp-info-label">负责人</div>
          <div class="mcp-info-value">${server.owner}</div>
        </div>
        <div class="mcp-info-item">
          <div class="mcp-info-label">更新时间</div>
          <div class="mcp-info-value">${server.updatedAt}</div>
        </div>
        <div class="mcp-info-item">
          <div class="mcp-info-label">标签</div>
          <div class="mcp-info-value">${server.tags?.join(', ') || '-'}</div>
        </div>
      </div>
    </div>
    <div class="mcp-detail-section">
      <div class="mcp-detail-section-title">
        <i class="fa-solid fa-toolbox"></i> 提供的 Tools (${tools.length})
      </div>
      <div class="mcp-tools-list">
        ${tools.slice(0, 8).map(tool => `
          <div class="mcp-tool-item">
            <div class="mcp-tool-item-icon" style="background: var(--color-primary-light); color: var(--color-primary);">
              <i class="fa-solid ${tool.icon || 'fa-toolbox'}"></i>
            </div>
            <div class="mcp-tool-item-name">${tool.displayName}</div>
            <div class="mcp-tool-item-calls">${formatNumber(tool.calls)} 调用</div>
          </div>
        `).join('')}
        ${tools.length > 8 ? `<div style="text-align: center; padding: var(--space-3); color: var(--color-text-muted); font-size: var(--font-size-sm);">还有 ${tools.length - 8} 个 Tools...</div>` : ''}
      </div>
    </div>
  `;

  openDrawer('serverDetailDrawer');
}

// Open/Close Drawer
function openDrawer(drawerId) {
  const drawer = document.getElementById(drawerId);
  const overlay = document.getElementById('drawerOverlay');
  if (drawer && overlay) {
    overlay.classList.add('show');
    drawer.classList.add('show');
  }
}

function closeDrawer(drawerId) {
  const drawer = document.getElementById(drawerId);
  const overlay = document.getElementById('drawerOverlay');
  if (drawer && overlay) {
    overlay.classList.remove('show');
    drawer.classList.remove('show');
  }
}

function closeAllDrawers() {
  document.querySelectorAll('.drawer').forEach(drawer => {
    drawer.classList.remove('show');
  });
  document.getElementById('drawerOverlay')?.classList.remove('show');
}

// Toast notification
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fa-solid fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'xmark-circle' : 'info-circle'}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Format number helper
function formatNumber(num) {
  if (num == null) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initMCPhub();

  // Drawer overlay click handler
  const overlay = document.getElementById('drawerOverlay');
  if (overlay) {
    overlay.addEventListener('click', closeAllDrawers);
  }
});

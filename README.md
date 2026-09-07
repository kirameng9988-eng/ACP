# AI能力开放平台 Demo

> 面向政企数据要素流通的 AI能力开放平台(创新创业大赛预研项目)

## 项目说明

纯前端演示系统:平台建设 AI能力(内部由 Agent + Skill/MCP/知识库/Prompt/模型实现),并通过 能力市场 → 开放服务 → 应用授权 供业务系统调用,由能力监控统一观测。

- 技术栈:HTML5 + CSS3 + Vanilla JS(ES6)
- 无需:Node.js / 数据库 / 后端 / 登录认证
- 数据:内联 MockData + 少量 mock/*.json + localStorage Store

## 快速启动

双击 `index.html` 即可运行;推荐本地 http 服务以保证 localStorage 跨页面一致:

```bash
cd ai-capability-open-platform-demo
python3 -m http.server 8642
```

## 项目结构

```text
ai-capability-open-platform-demo/
├── index.html                      # 系统入口(壳,默认进入能力市场)
├── pages/
│   ├── ai-build/                   # AI能力建设
│   │   ├── capability.html         # AI能力管理(核心对象)
│   │   ├── agent.html              # Agent管理(实现主体)
│   │   ├── skill.html / knowledge.html / mcp.html
│   │   └── component.html          # 组件管理(Prompt/模型)
│   ├── ai-open/                    # AI能力开放
│   │   ├── market.html             # 能力市场
│   │   ├── publish.html            # 能力发布中心
│   │   └── open.html               # 开放服务(MCP/API/SDK)
│   ├── ai-operate/monitor.html     # 能力监控
│   └── system/                     # 系统管理(用户/角色/应用/日志/配置)
├── assets/js/
│   ├── capability-registry.js      # CapabilityStore(能力唯一数据源)
│   ├── application-store.js        # 应用与授权申请
│   └── mock-loader.js / menu.js / sidebar.js / main.js ...
├── mock/                           # 少量 fetch 用 JSON
└── archive/                        # 归档历史演示页
```

## 功能模块

| 模块 | 说明 |
|---|---|
| 能力市场 | 浏览/搜索/收藏/申请使用/在线体验(读 CapabilityStore 已上架能力) |
| 能力管理 | 新建能力草稿、绑定实现 Agent、编辑资料、提交发布、下架 |
| 能力发布 | draft→submitted→published 审核流,历史流水 |
| 开放服务 | MCP/API/SDK 开放方式与在线调试 |
| Skill/MCP/知识库/组件 | 能力组件配置(模型/Prompt 在组件管理内) |
| 能力监控 | 运行状态/调用趋势/异常/Top 应用(与注册表联动) |
| 系统管理 | 用户/角色/应用/日志/配置;应用凭证与能力授权、申请审批 |

## 产品逻辑

- AI能力是平台唯一对外开放对象;Agent 是内部实现主体,1 能力 ↔ 1 Agent。
- 应用授权以 `capabilityId` 关联能力注册表;市场「申请使用」经应用管理审批后自动建应用并授权。
- 能力/Agent/Skill 等使用 localStorage 持久化;Store 变更通过 `acp-store-change` 事件联动刷新。

## 设计规范

- 企业级 AI Studio;现代、专业、简洁、卡片化、数据化。
- 禁止炫酷动画、霓虹风、大面积渐变;默认进入能力市场。

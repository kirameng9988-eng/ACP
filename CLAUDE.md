# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

AI能力开放平台 Demo — 面向政企数据要素流通的 AI 能力开放平台演示系统,用于创新创业大赛项目展示。

## 核心产品逻辑

AI能力组件(Skill / MCP / 知识库 / Prompt / 模型)→ Agent(内部实现主体)→ AI能力(唯一开放对象)→ 能力发布 → 能力市场 → 开放服务 → 业务应用授权调用 → 能力监控。

菜单信息架构(见 `assets/js/menu.js`):

- AI能力管理:能力市场、能力管理(capability.html)、能力发布、开放服务
- AI能力组件:Skill管理、MCP管理、知识库管理、组件管理(Prompt/模型)
- AI能力监控:能力监控
- 系统管理:用户/角色/应用/日志/配置(Tab 聚合)

## 快速启动

双击 `index.html` 即可运行(经本地 http 服务运行时 localStorage 跨页面一致,推荐 `python3 -m http.server`)。

## 技术栈与数据

- HTML5 + CSS3 + Vanilla JavaScript (ES6),无 Node.js/后端/数据库/登录认证。
- 数据分三层:
  1. 内联 `MockData`(`assets/js/mock-loader.js`);
  2. `mock/*.json`(模型/MCP/开放/发布等少量 fetch 用);
  3. localStorage Store:Agent/Skill(本地 CRUD)、`CapabilityStore`(能力注册表)、`ApplicationStore`/`ApplyStore`(应用与授权申请)。
- Store 变更通过 `window` 上 `acp-store-change` 事件联动市场、发布中心、监控等页面刷新。

## 架构

### 整体架构

壳页面 (`index.html`) + iframe 内容页:

- `index.html` — 主壳(顶部导航 + 侧边栏 + 面包屑),默认加载能力市场;
- 各功能页面在 `pages/*/` iframe 中加载,父子通过 `postMessage`(navigate / menuHighlight)通信;
- 侧边栏由 `sidebar.js` 按 `menu.js` 配置渲染并高亮。

### 目录结构

```text
ai-capability-open-platform-demo/
├── index.html                      # 系统入口(壳页面)
├── pages/
│   ├── ai-build/                   # AI能力建设
│   │   ├── capability.html         # AI能力管理(核心对象,绑定实现 Agent)
│   │   ├── agent.html              # Agent 管理(岗位执行体)
│   │   ├── skill.html              # Skill 管理
│   │   ├── knowledge.html          # 知识库管理
│   │   ├── component.html          # 组件管理(Prompt/模型 iframe)
│   │   └── mcp.html                # MCP Server/Tool 管理
│   ├── ai-open/                    # AI能力开放
│   │   ├── market.html             # 能力市场(默认首页)
│   │   ├── open.html               # 开放服务(MCP/API/SDK)
│   │   └── publish.html            # 能力发布中心(draft→submitted→published)
│   ├── ai-operate/                 # AI能力运营
│   │   └── monitor.html            # 能力监控(运行列表来自能力注册表)
│   └── system/                     # 系统管理
│       ├── admin.html              # Tab 聚合(user/role/app/logs/config)
│       └── app*.html               # 应用管理(凭证生成/能力授权/申请审批)
├── assets/
│   ├── css/                        # main.css 入口 + variables/layout/components + 页面样式
│   └── js/
│       ├── menu.js / sidebar.js / main.js
│       ├── mock-loader.js          # 内联 MockData
│       ├── capability-registry.js  # CapabilityStore(能力唯一数据源/状态机)
│       ├── application-store.js    # ApplicationStore / ApplyStore
│       └── [page].js               # 各页面逻辑
├── mock/                           # 少量 fetch 用 JSON(模型/MCP/开放/发布)
└── archive/                        # 归档历史演示页(不再参与主链路)
```

## 核心对象与状态机

- AI能力字段:名称/描述/分类/状态/版本/实现 Agent(agentId+agentVersion)/开放协议/申请模式/市场资料/发布记录/版本流水。
- 能力状态:`draft → submitted → published ⇄ offline`。
- Agent 在工作台发布后,自动通过 `CapabilityStore.ensureDraftForAgent` 生成/同步能力草稿。
- 应用授权:`ApplicationStore.authorizedCapabilities` 以 `capabilityId` 关联能力注册表;市场申请写入 `ApplyStore`,应用管理审批通过后自动建应用并授权。

## 常用操作

### 添加新能力页

1. 在 `pages/ai-build/` 下新建 HTML(参考 capability.html),引入对应 CSS/JS;
2. 在 `menu.js` 增加菜单节点;
3. 数据读写统一走 `CapabilityStore`(不要新建第二套能力 mock)。

### 组件数据

- 修改 `mock-loader.js` 的 `MockData`,或对应 `mock/*.json`;
- 模型/MCP/开放服务页面的 fetch 目标见各页面 JS。

### 样式

- `assets/css/variables.css` 集中主题变量;
- 新页面样式放独立 `[page].css`,由页面 HTML 显式引入。

## 设计规范

- 企业级 AI Studio;参考 Azure AI Studio / Coze Studio / Dify / DataWorks。
- 关键词:现代、专业、简洁、卡片化、数据化;禁止霓虹/大面积渐变。
- 主色(品牌紫):`#4F46E5`。
- 默认进入能力市场,无独立首页/运营总览。

## Git 版本管理

- 所有版本管理在内层 demo 仓库(外层 `96.ACP` 已 ignore 本目录)。
- 流程见仓库内 `.claude/skills/git-versioning/SKILL.md`(v0.x 递增 + 附注标签)。

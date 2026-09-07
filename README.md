# AI能力开放平台 Demo

> 面向政企数据要素流通的 AI能力开放平台（创新创业大赛预研项目）

## 项目说明

本项目为 **AI能力开放平台** Demo 前端演示系统，用于创新创业大赛项目展示。

- **技术栈**：HTML5 + CSS3 + Vanilla JavaScript（ES6）
- **无需**：Node.js / 数据库 / 后端 / 登录认证
- **数据**：全部采用 Mock 数据

## 快速启动

双击 `index.html` 即可运行。

## 项目结构

```
ai-capability-open-platform-demo/
├── index.html                      # 系统入口（欢迎页）
├── dashboard.html                  # 运营总览
├── pages/
│   ├── ai-build/                   # AI能力建设
│   │   ├── capability.html          # AI能力管理
│   │   ├── agent.html               # Agent管理
│   │   ├── skill.html               # Skill管理
│   │   ├── prompt.html              # Prompt管理
│   │   ├── knowledge.html           # 知识库管理
│   │   ├── model.html               # 模型管理
│   │   └── mcp.html                 # MCP管理
│   ├── ai-open/                    # AI能力开放
│   │   ├── market.html              # 能力市场
│   │   ├── publish.html             # 能力发布
│   │   ├── mcp.html                 # MCP服务
│   │   ├── api.html                 # Open API
│   │   └── sdk.html                 # SDK管理
│   ├── ai-operate/                 # AI能力运营
│   │   ├── monitor.html             # 能力监控
│   │   ├── analytics.html           # 调用分析
│   │   └── optimize.html            # 能力优化
│   └── system/                     # 系统管理
│       ├── user.html                # 用户管理
│       ├── role.html                # 角色管理
│       ├── config.html              # 系统配置
│       └── logs.html                # 日志管理
├── assets/
│   ├── css/                        # 样式文件
│   │   ├── variables.css            # CSS变量
│   │   ├── layout.css               # 布局
│   │   ├── components.css           # 组件
│   │   └── main.css                 # 入口
│   ├── js/                         # 脚本文件
│   │   ├── main.js                  # 公共逻辑
│   │   ├── sidebar.js               # 侧边栏
│   │   └── mock-loader.js           # Mock数据加载
│   └── ...
├── mock/                           # Mock数据
│   ├── dashboard.json
│   ├── capability.json
│   ├── prompt.json
│   ├── knowledge.json
│   ├── model.json
│   ├── mcp.json
│   ├── market.json
│   ├── publish.json
│   ├── monitor.json
│   ├── analytics.json
│   ├── optimize.json
│   └── system.json
└── README.md
```

## 功能模块

| 模块 | 说明 | 状态 |
|------|------|------|
| 运营总览 | 平台全局运营数据 | ✅ 已完成 |
| AI能力建设 | 能力管理/Agent/Skill/Prompt/知识库/模型/MCP | ✅ 已完成 |
| AI能力开放 | 市场/发布/MCP服务/API/SDK | ✅ 已完成 |
| AI能力运营 | 监控/分析/优化 | ✅ 已完成 |
| 系统管理 | 用户/角色/配置/日志 | ✅ 已完成 |

> 架构链路为 **MCP(工具) → Skill(任务能力) → Agent(岗位执行体) → AI能力(开放资产)**，不设固定步骤编排；原「能力编排 / Workflow」概念已整体移除。

## 设计规范

- **视觉定位**：企业级 AI Studio
- **参考产品**：Azure AI Studio / Coze Studio / Dify / DataWorks
- **设计关键词**：现代、专业、简洁、科技感、卡片化、数据化
- **禁止**：炫酷动画、霓虹风、赛博朋克、大面积渐变背景

## 开发规范

- 所有页面统一布局：Header + Sidebar + Content + Footer
- 业务数据统一写入 `mock/` 目录，页面动态加载
- 所有按钮可模拟操作，无需真实保存
- 重展示，轻交互

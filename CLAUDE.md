# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

AI能力开放平台 Demo — 面向政企数据要素流通的 AI 能力开放平台演示系统，用于创新创业大赛项目展示。

## 快速启动

双击 `index.html` 即可运行（无需 Node.js、无后端、无数据库）。

## 技术栈

- HTML5 + CSS3 + Vanilla JavaScript (ES6)
- 无 Node.js、无数据库、无后端、无登录认证
- 全部数据使用 `assets/js/mock-loader.js` 中的内联 MockData（**不是** `mock/` 目录下的 JSON 文件）

## 架构

### 整体架构

壳页面 (`index.html`) + iframe 内容页架构：
- `index.html` — 主壳：顶部导航栏 + 左侧可折叠侧边栏 + iframe 内容区
- 各功能页面（`pages/*/`）在 iframe 中加载
- 父子页面通过 `postMessage` 通信（如菜单高亮联动）

### 目录结构

```
ai-capability-open-platform-demo/
├── index.html                      # 系统入口（壳页面）
├── dashboard.html                  # 运营总览（默认内容页）
├── pages/
│   ├── ai-build/                   # AI能力建设
│   │   ├── capability.html         # AI能力管理
│   │   ├── agent.html              # Agent管理
│   │   ├── skill.html              # Skill管理
│   │   ├── prompt.html             # Prompt管理
│   │   ├── knowledge.html          # 知识库管理
│   │   ├── model.html              # 模型管理
│   │   └── mcp.html                # MCP管理
│   ├── ai-open/                    # AI能力开放
│   │   ├── market.html             # 能力市场（默认首页）
│   │   ├── open.html              # 开放概览
│   │   ├── publish.html           # 能力发布
│   │   ├── service.html           # MCP服务
│   │   └── ...
│   ├── ai-operate/                 # AI能力运营
│   │   ├── analytics.html         # 调用分析
│   │   ├── monitor.html           # 能力监控
│   │   └── optimize.html          # 能力优化
│   └── system/                     # 系统管理
│       ├── admin.html, user.html, role.html, ...
├── assets/
│   ├── css/                        # 模块化CSS
│   │   ├── variables.css           # CSS变量（颜色、间距等）
│   │   ├── layout.css             # 布局（header/sidebar/main）
│   │   ├── components.css         # 通用组件
│   │   ├── main.css               # 入口（@import 其他css）
│   │   └── [page].css             # 各页面专用样式
│   └── js/
│       ├── sidebar.js              # 侧边栏渲染与折叠逻辑
│       ├── menu.js                 # 菜单配置（菜单树定义）
│       ├── mock-loader.js          # Mock数据（内联常量 MockData）
│       ├── main.js                 # 壳页面主逻辑
│       ├── toast.js                # 通知提示
│       ├── modal.js                # 模态框
│       ├── table.js                # 表格组件
│       └── [page].js              # 各页面专用逻辑
└── mock/                           # 目录存在但未使用（数据在 mock-loader.js）
```

### CSS 组织

- `main.css` 是入口文件，通过 `@import` 引入 `variables.css`、`layout.css`、`components.css`
- 各页面专用样式文件（如 `dashboard.css`、`capability.css`）由各页面 HTML 自行引入
- CSS 变量集中定义在 `variables.css`，覆盖即可调整主题

### 数据流

1. 页面加载 → 直接从 `MockData` 常量读取（`mock-loader.js`）
2. JSON数据 → 页面 JS 渲染 DOM
3. 用户操作 → 更新本地状态（**无持久化**）

### 父子页面通信

壳页面监听 `message` 事件，`type: 'navigate'` 时切换 iframe src 并更新侧边栏高亮/面包屑：

```js
// index.html
window.addEventListener('message', (e) => {
  if (e.data?.type === 'navigate' && e.data.url) {
    iframe.src = e.data.url;
    setActiveMenu(filename);
    // 更新面包屑
  }
});
```

## 设计规范

- 视觉定位：企业级 AI Studio
- 参考产品：Azure AI Studio / Coze Studio / Dify / DataWorks
- 设计关键词：现代、专业、简洁、科技感、卡片化、数据化
- **禁止**：炫酷动画、霓虹风、赛博朋克、大面积渐变背景
- 主色（品牌紫）：`#4F46E5`

## 常用操作

### 添加新页面
1. 在 `pages/` 下创建 HTML 文件，引入对应 CSS 和 JS
2. 在 `menu.js` 中添加菜单配置节点（含 `page` 字段指向该 HTML）
3. 无需创建 mock JSON — 直接在 `mock-loader.js` 的 `MockData` 对象中添加数据

### 添加 Mock 数据
在 `assets/js/mock-loader.js` 的 `MockData` 对象中添加 key-value，页面通过 `loadMockData('key')` 或 `getMockDataSync('key')` 调用。

### 样式开发
修改 `assets/css/variables.css` 中的 CSS 变量可快速调整主题。

## 已知约束

- 弹窗/模态框的 CSS 需手动确保 `component.css`（组件样式）被引入，部分内容页弹窗掉页底问题排查方向：`component.css` 是否被显式 `<link>`
- `form.css` 不被自动聚合，需要时须显式引入

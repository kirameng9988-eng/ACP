/**
 * AI能力开放平台 - 统一菜单配置
 * 所有页面共享此配置
 */
window.MENU_CONFIG = {
  // 平台基础信息
  platform: {
    name: 'AI能力开放平台',
    logo: 'fa-brain'
  },

  // 菜单分组
  groups: [
    {
      // 运营总览 - 无分组标题，单一菜单
      title: null,
      items: [
        {
          name: '运营总览',
          icon: 'fa-chart-pie',
          url: 'dashboard.html',
          target: 'content-frame'
        }
      ]
    },
    {
      // AI能力建设
      title: 'AI能力建设',
      items: [
        {
          name: 'AI能力管理',
          icon: 'fa-robot',
          url: 'pages/ai-build/capability.html',
          target: 'content-frame'
        },
        {
          name: '能力编排',
          icon: 'fa-diagram-project',
          url: 'pages/ai-build/workflow.html',
          target: 'content-frame'
        },
        {
          name: 'Prompt管理',
          icon: 'fa-terminal',
          url: 'pages/ai-build/prompt.html',
          target: 'content-frame'
        },
        {
          name: '知识库管理',
          icon: 'fa-book',
          url: 'pages/ai-build/knowledge.html',
          target: 'content-frame'
        },
        {
          name: '模型管理',
          icon: 'fa-microchip',
          url: 'pages/ai-build/model.html',
          target: 'content-frame'
        },
        {
          name: 'MCP管理',
          icon: 'fa-plug',
          url: 'pages/ai-build/mcp.html',
          target: 'content-frame'
        }
      ]
    },
    {
      // AI能力开放
      title: 'AI能力开放',
      items: [
        {
          name: '能力市场',
          icon: 'fa-store',
          url: 'pages/ai-open/market.html',
          target: 'content-frame'
        },
        {
          name: '能力发布',
          icon: 'fa-rocket',
          url: 'pages/ai-open/publish.html',
          target: 'content-frame'
        },
        {
          name: 'MCP服务',
          icon: 'fa-server',
          url: 'pages/ai-open/mcp.html',
          target: 'content-frame'
        },
        {
          name: 'Open API',
          icon: 'fa-code',
          url: 'pages/ai-open/api.html',
          target: 'content-frame'
        },
        {
          name: 'SDK管理',
          icon: 'fa-box',
          url: 'pages/ai-open/sdk.html',
          target: 'content-frame'
        }
      ]
    },
    {
      // AI能力运营
      title: 'AI能力运营',
      items: [
        {
          name: '能力监控',
          icon: 'fa-desktop',
          url: 'pages/ai-operate/monitor.html',
          target: 'content-frame'
        },
        {
          name: '调用分析',
          icon: 'fa-chart-line',
          url: 'pages/ai-operate/analytics.html',
          target: 'content-frame'
        },
        {
          name: '能力优化',
          icon: 'fa-wand-magic-sparkles',
          url: 'pages/ai-operate/optimize.html',
          target: 'content-frame'
        }
      ]
    },
    {
      // 系统配置
      title: '系统配置',
      items: [
        {
          name: '用户管理',
          icon: 'fa-users',
          url: 'pages/system/user.html',
          target: 'content-frame'
        },
        {
          name: '角色管理',
          icon: 'fa-shield-halved',
          url: 'pages/system/role.html',
          target: 'content-frame'
        },
        {
          name: '系统配置',
          icon: 'fa-gear',
          url: 'pages/system/config.html',
          target: 'content-frame'
        },
        {
          name: '日志管理',
          icon: 'fa-file-lines',
          url: 'pages/system/logs.html',
          target: 'content-frame'
        }
      ]
    }
  ]
};

// 导出配置（支持模块化和直接使用）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = window.MENU_CONFIG;
}

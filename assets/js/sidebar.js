/* =====================================================
   AI Capability Open Platform - Sidebar Controller
   统一Sidebar渲染 + iframe联动高亮
   ===================================================== */

// 当前高亮的菜单项
let currentActiveItem = null;

/**
 * 从 menu.js 配置动态渲染侧边栏
 */
function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav || !window.MENU_CONFIG) return;

  let html = '';

  MENU_CONFIG.groups.forEach(group => {
    // 分组标题（如有）
    if (group.title) {
      html += `<div class="sidebar-group-title">${escapeHtml(group.title)}</div>`;
    }

    // 分组容器
    html += '<div class="sidebar-group">';

    // 菜单项
    group.items.forEach(item => {
      const activeClass = isItemActive(item.url) ? 'active' : '';
      html += `
        <a href="${escapeHtml(item.url)}"
           class="sidebar-item ${activeClass}"
           data-url="${escapeHtml(item.url)}"
           target="${escapeHtml(item.target || '_self')}">
          <span class="sidebar-item-icon">
            <i class="fa-solid ${escapeHtml(item.icon)}"></i>
          </span>
          ${escapeHtml(item.name)}
        </a>
      `;
    });

    html += '</div>';
  });

  nav.innerHTML = html;

  // 绑定点击事件
  nav.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', handleMenuClick);
  });

  // 初始化高亮
  updateActiveMenu();
}

/**
 * 判断菜单项是否应该高亮
 */
function isItemActive(url) {
  // 优先从 iframe 获取当前页面
  const iframe = document.getElementById('content-frame');
  if (iframe && iframe.src) {
    const iframePath = iframe.src.split('/').pop();
    const itemPath = url.split('/').pop();
    return iframePath === itemPath;
  }
  // 降级：从当前窗口 URL 判断（支持独立页面访问）
  const currentPath = window.location.pathname;
  const currentFile = currentPath.split('/').pop() || 'index.html';
  const itemFile = url.split('/').pop();
  return currentFile === itemFile;
}

/**
 * 菜单点击处理
 */
function handleMenuClick(e) {
  const item = e.currentTarget;
  const url = item.getAttribute('href');
  const target = item.getAttribute('target');

  // 更新高亮
  updateActiveMenu(item);

  // 如果是 iframe 内导航，不阻止默认行为
  // 如果 target 是 content-frame，浏览器会自动处理
}

/**
 * 更新当前高亮菜单
 */
function updateActiveMenu(activeItem) {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;

  // 移除所有高亮
  nav.querySelectorAll('.sidebar-item').forEach(item => {
    item.classList.remove('active');
  });

  // 设置新高亮
  const itemToActivate = activeItem || findActiveItem();
  if (itemToActivate) {
    itemToActivate.classList.add('active');
    currentActiveItem = itemToActivate;

    // 更新面包屑
    updateBreadcrumb(itemToActivate);
  }
}

/**
 * 查找当前应该高亮的菜单项
 */
function findActiveItem() {
  const iframe = document.getElementById('content-frame');
  let currentFile = 'dashboard.html'; // 默认

  if (iframe && iframe.src) {
    currentFile = iframe.src.split('/').pop();
  }

  const nav = document.getElementById('sidebar-nav');
  if (!nav) return null;

  // 精确匹配
  let match = nav.querySelector(`.sidebar-item[data-url="${currentFile}"]`);

  // 如果没找到，尝试模糊匹配（处理子目录路径）
  if (!match) {
    const currentUrl = iframe ? iframe.src : window.location.href;
    nav.querySelectorAll('.sidebar-item').forEach(item => {
      if (currentUrl.includes(item.getAttribute('data-url'))) {
        match = item;
      }
    });
  }

  return match;
}

/**
 * 更新面包屑
 */
function updateBreadcrumb(item) {
  const breadcrumbCurrent = document.getElementById('breadcrumb-current');
  if (!breadcrumbCurrent || !item) return;

  const text = item.textContent.trim();
  breadcrumbCurrent.textContent = text;
}

/**
 * HTML转义（防止XSS）
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * 监听 iframe 加载完成事件，更新高亮
 */
function setupIframeListener() {
  const iframe = document.getElementById('content-frame');
  if (!iframe) return;

  iframe.addEventListener('load', () => {
    updateActiveMenu();
  });

  // 监听 iframe 发来的消息（跨域情况下不生效，但同源可以）
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'menuHighlight') {
      const { url } = e.data;
      const nav = document.getElementById('sidebar-nav');
      if (nav) {
        const item = nav.querySelector(`.sidebar-item[data-url="${url}"]`);
        if (item) {
          updateActiveMenu(item);
        }
      }
    }
  });
}

/**
 * 初始化侧边栏
 */
function initSidebar() {
  // 渲染菜单
  renderSidebar();

  // 设置 iframe 监听
  setupIframeListener();

  // 绑定 header 下拉菜单
  initHeaderDropdown();
}

/**
 * Header 用户下拉菜单
 */
function initHeaderDropdown() {
  const userBlock = document.querySelector('.header-user');
  if (!userBlock) return;

  userBlock.addEventListener('click', (e) => {
    e.stopPropagation();
    const dropdown = userBlock.querySelector('.header-dropdown');
    if (dropdown) {
      dropdown.classList.toggle('show');
    }
  });

  document.addEventListener('click', () => {
    const dropdown = document.querySelector('.header-dropdown');
    if (dropdown) dropdown.classList.remove('show');
  });
}

// 兼容独立页面模式
if (typeof window !== 'undefined') {
  window.initSidebar = initSidebar;
  window.renderSidebar = renderSidebar;
  window.updateActiveMenu = updateActiveMenu;
}
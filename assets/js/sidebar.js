/* =====================================================
   AI Capability Open Platform - Sidebar Controller
   左侧菜单渲染 + 展开/折叠 + iframe联动
   ===================================================== */

// 存储折叠状态
const collapsedGroups = new Set();

// 缓存当前活动项（避免 iframe load 切换瞬态时丢失高亮）
let currentActiveKey = null;

/**
 * 规范化 URL 标识（取文件名作为匹配键）
 */
function getUrlKey(url) {
  if (!url) return '';
  return url.split('?')[0].split('#')[0].split('/').pop();
}

/**
 * 获取当前 iframe 加载的文件名
 * 注意：iframe.src 属性在某些情况下（如 history/replace）不会立即更新，
 * 应优先用 contentWindow.location 兜底
 */
function getCurrentIframeKey() {
  const iframe = document.getElementById('content-frame');
  if (iframe) {
    try {
      // 优先：iframe.contentWindow.location.pathname
      const loc = iframe.contentWindow && iframe.contentWindow.location;
      if (loc && loc.pathname) {
        return getUrlKey(loc.pathname);
      }
    } catch (e) {
      // 跨域时可能抛错，回落到 src
    }
    if (iframe.src) {
      return getUrlKey(iframe.src);
    }
  }
  return 'dashboard.html';
}

/**
 * 根据 URL 在菜单配置中查找活动项
 * 返回 { group, item, groupIndex, itemIndex } 或 null
 */
function findEntryByUrl(url) {
  if (!window.MENU_CONFIG || !url) return null;
  const urlKey = getUrlKey(url);
  for (let g = 0; g < window.MENU_CONFIG.groups.length; g++) {
    const group = window.MENU_CONFIG.groups[g];
    for (let i = 0; i < group.items.length; i++) {
      const item = group.items[i];
      if (getUrlKey(item.url) === urlKey) {
        return { group, item, groupIndex: g, itemIndex: i };
      }
    }
  }
  return null;
}

/**
 * 在菜单配置中查找当前活动项（基于 iframe URL）
 * 返回 { group, item, groupIndex, itemIndex } 或 null
 */
function findActiveEntry() {
  return findEntryByUrl(getCurrentIframeKey());
}

/**
 * 渲染侧边栏菜单
 */
function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav || !window.MENU_CONFIG) return;

  const active = findActiveEntry();
  currentActiveKey = active ? getUrlKey(active.item.url) : null;

  let html = '';

  window.MENU_CONFIG.groups.forEach((group, groupIndex) => {
    const hasSubItems = group.items && group.items.length > 1;
    const groupId = `group-${groupIndex}`;

    if (hasSubItems) {
      // 有二级菜单：渲染为可折叠分组
      // 当前分组包含活动项时强制展开
      const isForceExpand = active && active.groupIndex === groupIndex;
      const isExpanded = isForceExpand || !collapsedGroups.has(groupId);
      const isGroupActive = active && active.groupIndex === groupIndex;

      html += `
        <div class="sidebar-group ${isExpanded ? 'expanded' : ''}" data-group-id="${groupId}">
          <div class="sidebar-group-header ${isGroupActive ? 'active' : ''}" data-group-index="${groupIndex}">
            <div class="sidebar-group-left">
              <span class="sidebar-group-icon">
                <i class="fa-solid ${group.items[0].icon || 'fa-folder'}"></i>
              </span>
              <span>${escapeHtml(group.title || group.items[0].name)}</span>
            </div>
            <span class="sidebar-group-arrow">
              <i class="fa-solid fa-chevron-down"></i>
            </span>
          </div>
          <div class="sidebar-group-items">
            ${group.items.map((item, itemIndex) => {
              const isActive = active && active.groupIndex === groupIndex && active.itemIndex === itemIndex;
              return `
                <a href="${escapeHtml(item.url)}"
                   target="${item.target || 'content-frame'}"
                   class="sidebar-item-secondary ${isActive ? 'active' : ''}"
                   data-group-index="${groupIndex}"
                   data-item-index="${itemIndex}">
                  ${escapeHtml(item.name)}
                </a>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      // 单项菜单（如运营总览）
      const item = group.items[0];
      const isActive = active && active.groupIndex === groupIndex && active.itemIndex === 0;
      html += `
        <div class="sidebar-group">
          <a href="${escapeHtml(item.url)}"
             target="${item.target || 'content-frame'}"
             class="sidebar-item-single ${isActive ? 'active' : ''}">
            <span class="sidebar-group-icon">
              <i class="fa-solid ${item.icon || 'fa-chart-pie'}"></i>
            </span>
            <span>${escapeHtml(item.name)}</span>
          </a>
        </div>
      `;
    }
  });

  nav.innerHTML = html;

  // 绑定事件
  bindSidebarEvents();
  updateBreadcrumb();
}

/**
 * 绑定侧边栏事件
 */
function bindSidebarEvents() {
  const nav = document.getElementById('sidebar-nav');

  nav.querySelectorAll('.sidebar-group-header').forEach(header => {
    header.addEventListener('click', handleGroupClick);
  });

  nav.querySelectorAll('.sidebar-item-secondary').forEach(item => {
    item.addEventListener('click', handleItemClick);
  });

  nav.querySelectorAll('.sidebar-item-single').forEach(item => {
    item.addEventListener('click', handleItemClick);
  });
}

/**
 * 处理分组头部点击（展开/折叠）
 */
function handleGroupClick(e) {
  const header = e.currentTarget;
  const group = header.closest('.sidebar-group');
  const groupId = group.dataset.groupId;

  if (collapsedGroups.has(groupId)) {
    collapsedGroups.delete(groupId);
    group.classList.add('expanded');
  } else {
    collapsedGroups.add(groupId);
    group.classList.remove('expanded');
  }
}

/**
 * 处理菜单项点击 - 立即更新高亮与面包屑，并导航 iframe
 */
function handleItemClick(e) {
  const link = e.currentTarget;
  const url = link.getAttribute('href');
  if (url) {
    currentActiveKey = getUrlKey(url);
  }
  // 根据 URL 查找对应的 group/item，确保面包屑正确
  const activeEntry = findEntryByUrl(url);
  // 立即同步 UI（不等 iframe load）
  updateActiveState(link, activeEntry);

  // 显式导航 iframe（确保跨浏览器兼容性）
  const iframe = document.getElementById('content-frame');
  if (iframe && url) {
    // 通知 setupIframeListener 开始加载（通过自定义事件，避免闭包问题）
    window.dispatchEvent(new CustomEvent('iframe-navigating', { detail: { url } }));
    iframe.src = url;
  }
}

/**
 * 更新当前高亮状态
 * @param {HTMLElement} activeItem - 当前点击的菜单 DOM 元素
 * @param {Object} activeEntry - 可选，当前活动的 group/item 信息
 */
function updateActiveState(activeItem, activeEntry) {
  const nav = document.getElementById('sidebar-nav');

  // 移除所有高亮
  nav.querySelectorAll('.active').forEach(item => {
    item.classList.remove('active');
  });

  // 设置新高亮
  activeItem.classList.add('active');

  // 同时高亮父级分组头部
  const group = activeItem.closest('.sidebar-group');
  if (group) {
    const header = group.querySelector('.sidebar-group-header');
    if (header) {
      header.classList.add('active');
    }
  }

  // 立即更新面包屑（传入当前活动的 group/item，确保立即正确显示）
  updateBreadcrumb(activeEntry);
}

/**
 * 更新面包屑
 * @param {Object} activeEntry - 可选，传入则直接使用；不传则通过 iframe URL 自动计算
 * @param {Object} activeEntry.group
 * @param {Object} activeEntry.item
 */
function updateBreadcrumb(activeEntry) {
  const breadcrumb = document.getElementById('content-breadcrumb');
  if (!breadcrumb || !window.MENU_CONFIG) return;

  // 如果没有传入 activeEntry，则通过 iframe URL 自动计算
  if (!activeEntry) {
    activeEntry = findActiveEntry();
  }

  let html = '';

  if (activeEntry) {
    const { group, item } = activeEntry;
    if (group.title && group.title !== item.name) {
      html += `<span>${escapeHtml(group.title)}</span>`;
      html += '<span class="separator">/</span>';
    }
    html += `<span class="current">${escapeHtml(item.name)}</span>`;
  } else {
    // 默认显示运营总览
    html += '<span class="current">运营总览</span>';
  }

  breadcrumb.innerHTML = html;
}

/**
 * HTML转义
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * 设置iframe监听
 */
function setupIframeListener() {
  const iframe = document.getElementById('content-frame');
  if (!iframe) return;

  // 标记是否正在等待 iframe 加载完成
  let isLoading = false;

  // 监听 iframe-navigating 事件（handleItemClick 导航前触发）
  window.addEventListener('iframe-navigating', () => {
    isLoading = true;
  });

  iframe.addEventListener('load', () => {
    // iframe 加载完成后，重新渲染侧边栏以同步高亮与面包屑状态
    // 此时 getCurrentIframeKey() 才能返回正确的（新的）URL
    isLoading = false;
    renderSidebar();
  });

  // 监听iframe消息（某些子页面加载完成后会 postMessage）
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'menuHighlight') {
      // 仅在非加载状态时直接渲染，加载状态时让 load 事件处理
      if (!isLoading) {
        renderSidebar();
      }
    }
    if (e.data && e.data.type === 'navigate') {
      // 导航到指定页面
      const contentFrame = document.getElementById('content-frame');
      if (contentFrame && e.data.url) {
        contentFrame.src = e.data.url;
      }
    }
  });
}

/**
 * 初始化侧边栏
 */
function initSidebar() {
  renderSidebar();
  setupIframeListener();
}

// 导出到window
window.initSidebar = initSidebar;
window.renderSidebar = renderSidebar;
window.findActiveEntry = findActiveEntry;

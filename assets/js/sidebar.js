/* =====================================================
   AI Capability Open Platform - Sidebar Controller
   左侧菜单渲染 + 展开/折叠 + iframe联动
   ===================================================== */

// 存储折叠状态
const collapsedGroups = new Set();

/**
 * 渲染侧边栏菜单
 */
function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav || !window.MENU_CONFIG) return;

  let html = '';

  window.MENU_CONFIG.groups.forEach((group, groupIndex) => {
    const hasSubItems = group.items && group.items.length > 1;
    const groupId = `group-${groupIndex}`;

    if (hasSubItems) {
      // 有二级菜单：渲染为可折叠分组
      const isExpanded = !collapsedGroups.has(groupId);
      const activeIndex = findActiveItemIndex(group);

      html += `
        <div class="sidebar-group ${isExpanded ? 'expanded' : ''}" data-group-id="${groupId}">
          <div class="sidebar-group-header ${activeIndex >= 0 ? 'active' : ''}" data-group-index="${groupIndex}">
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
              const isActive = isItemActive(item.url);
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
      const isActive = isItemActive(item.url);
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

  // 绑定分组头部点击（展开/折叠）
  nav.querySelectorAll('.sidebar-group-header').forEach(header => {
    header.addEventListener('click', handleGroupClick);
  });

  // 绑定二级菜单项点击
  nav.querySelectorAll('.sidebar-item-secondary').forEach(item => {
    item.addEventListener('click', handleItemClick);
  });

  // 绑定单项菜单点击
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

  // 切换折叠状态
  if (collapsedGroups.has(groupId)) {
    collapsedGroups.delete(groupId);
    group.classList.add('expanded');
  } else {
    collapsedGroups.add(groupId);
    group.classList.remove('expanded');
  }
}

/**
 * 处理菜单项点击
 */
function handleItemClick(e) {
  // 更新高亮状态
  updateActiveState(e.currentTarget);
}

/**
 * 更新当前高亮状态
 */
function updateActiveState(activeItem) {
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

  // 更新面包屑
  updateBreadcrumb();
}

/**
 * 判断菜单项是否高亮
 */
function isItemActive(url) {
  const iframe = document.getElementById('content-frame');
  if (iframe && iframe.src) {
    const iframePath = iframe.src.split('/').pop();
    const itemPath = url.split('/').pop();
    return iframePath === itemPath;
  }
  const currentPath = window.location.pathname;
  const currentFile = currentPath.split('/').pop() || 'index.html';
  const itemFile = url.split('/').pop();
  return currentFile === itemFile;
}

/**
 * 查找当前活动项的索引
 */
function findActiveItemIndex(group) {
  if (!group.items) return -1;
  const iframe = document.getElementById('content-frame');
  let currentFile = 'dashboard.html';
  if (iframe && iframe.src) {
    currentFile = iframe.src.split('/').pop();
  }
  return group.items.findIndex(item => {
    const itemFile = item.url.split('/').pop();
    return itemFile === currentFile;
  });
}

/**
 * 更新面包屑
 */
function updateBreadcrumb() {
  const breadcrumb = document.getElementById('content-breadcrumb');
  if (!breadcrumb) return;

  const activeItem = document.querySelector('.sidebar-item-secondary.active, .sidebar-item-single.active');
  const activeGroup = document.querySelector('.sidebar-group-header.active');

  let html = '<span>AI能力开放平台</span>';

  if (activeGroup) {
    const groupName = activeGroup.querySelector('span:last-child')?.textContent;
    if (groupName && groupName !== '运营总览') {
      html += '<span class="separator">/</span>';
      html += `<span>${escapeHtml(groupName)}</span>`;
    }
  }

  if (activeItem) {
    const itemName = activeItem.textContent.trim();
    html += '<span class="separator">/</span>';
    html += `<span class="current">${escapeHtml(itemName)}</span>`;
  } else {
    html += '<span class="separator">/</span>';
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

  iframe.addEventListener('load', () => {
    renderSidebar(); // 重新渲染以更新高亮
  });

  // 监听iframe消息
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'menuHighlight') {
      renderSidebar();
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

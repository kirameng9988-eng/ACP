/* =====================================================
   AI Capability Open Platform - Page Utilities
   Page-level Operations & Layout Helpers
   ===================================================== */

const Page = {
  /**
   * Current page title
   */
  pageTitle: '',

  /**
   * Initialize page
   */
  init(options = {}) {
    const {
      title = '',
      subtitle = '',
      breadcrumbs = [],
      onReady = () => {}
    } = options;

    // Set page title
    if (title) {
      this.setTitle(title);
    }

    // Set breadcrumbs
    if (breadcrumbs.length) {
      this.setBreadcrumbs(breadcrumbs);
    }

    // Page ready callback
    if (typeof onReady === 'function') {
      document.addEventListener('DOMContentLoaded', onReady);
    }

    // Handle browser back/forward
    window.addEventListener('popstate', () => {
      this.onRouteChange();
    });
  },

  /**
   * Set page title
   */
  setTitle(title) {
    this.pageTitle = title;
    document.title = title ? `${title} - AI能力开放平台` : 'AI能力开放平台';

    const titleEl = document.querySelector('.page-title');
    if (titleEl) {
      titleEl.textContent = title;
    }
  },

  /**
   * Set page subtitle
   */
  setSubtitle(subtitle) {
    const subtitleEl = document.querySelector('.page-subtitle');
    if (subtitleEl) {
      subtitleEl.textContent = subtitle;
      subtitleEl.style.display = subtitle ? '' : 'none';
    }
  },

  /**
   * Set breadcrumbs
   */
  setBreadcrumbs(items = []) {
    const container = document.querySelector('.header-breadcrumb');
    if (!container) return;

    const html = items.map((item, index) => {
      const isLast = index === items.length - 1;
      const className = isLast ? 'current' : '';
      const separator = index < items.length - 1 ? '<span class="separator">/</span>' : '';

      if (isLast) {
        return `<span class="${className}">${item.text || item}</span>`;
      }

      return `<a href="${item.href || '#'}" class="${className}">${item.text || item}</a>${separator}`;
    }).join('');

    container.innerHTML = html;
  },

  /**
   * Add breadcrumb item
   */
  addBreadcrumb(item) {
    const container = document.querySelector('.header-breadcrumb');
    if (!container) return;

    const separator = document.createElement('span');
    separator.className = 'separator';
    separator.textContent = '/';

    const link = document.createElement('a');
    link.href = item.href || '#';
    link.className = '';
    link.textContent = item.text || item;

    container.appendChild(separator);
    container.appendChild(link);
  },

  /**
   * Set page header actions
   */
  setHeaderActions(actions = []) {
    const container = document.querySelector('.header-right');
    if (!container) return;

    // Keep avatar and dropdown
    const userSection = container.querySelector('.header-user');

    // Clear other content
    container.innerHTML = '';

    // Add actions
    actions.forEach(action => {
      const btn = document.createElement('button');
      btn.className = `btn btn-${action.type || 'default'}`;
      btn.textContent = action.text || '';
      btn.onclick = action.onClick || (() => {});

      if (action.icon) {
        btn.innerHTML = `<span>${action.icon}</span> ${btn.textContent}`;
      }

      if (action.id) {
        btn.id = action.id;
      }

      if (action.className) {
        btn.className += ` ${action.className}`;
      }

      container.appendChild(btn);
    });

    // Re-add user section
    if (userSection) {
      container.appendChild(userSection);
    }
  },

  /**
   * Show/hide page loading
   */
  loading(show = true) {
    let overlay = document.getElementById('page-loading');

    if (show) {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'page-loading';
        overlay.innerHTML = `
          <div class="loading-container" style="position: fixed; inset: 0; background: rgba(248, 250, 252, 0.9); z-index: 9999;">
            <div class="loading-spinner loading-spinner-lg"></div>
          </div>
        `;
        document.body.appendChild(overlay);
      }
      overlay.style.display = '';
    } else {
      if (overlay) {
        overlay.style.display = 'none';
      }
    }
  },

  /**
   * Route change handler
   */
  onRouteChange() {
    // Override in app to handle routing
    const event = new CustomEvent('pagechange', {
      detail: { path: window.location.pathname }
    });
    document.dispatchEvent(event);
  },

  /**
   * Navigate to URL
   */
  navigate(url, options = {}) {
    const { replace = false, animate = true } = options;

    if (animate) {
      // Fade out
      const content = document.querySelector('.app-content');
      if (content) {
        content.classList.add('animate-fadeOut');
        setTimeout(() => {
          replace ? window.location.replace(url) : (window.location.href = url);
        }, 200);
        return;
      }
    }

    replace ? window.location.replace(url) : (window.location.href = url);
  },

  /**
   * Refresh current page
   */
  refresh() {
    window.location.reload();
  },

  /**
   * Set active sidebar item
   */
  setActiveSidebarItem(selector) {
    // Remove all active states
    document.querySelectorAll('.sidebar-item, .sidebar-subitem').forEach(el => {
      el.classList.remove('active');
    });

    // Set active
    const active = document.querySelector(selector);
    if (active) {
      active.classList.add('active');

      // Expand parent submenu if exists
      const parentSubmenu = active.closest('.sidebar-submenu');
      if (parentSubmenu) {
        parentSubmenu.classList.add('open');
        const parentItem = parentSubmenu.previousElementSibling;
        if (parentItem) {
          parentItem.classList.add('submenu-open');
        }
      }
    }
  },

  /**
   * Expand sidebar group
   */
  expandSidebarGroup(groupTitle) {
    const group = document.querySelector(`.sidebar-group-title:contains("${groupTitle}")`);
    if (group) {
      const items = group.nextElementSibling;
      if (items) {
        items.classList.add('open');
      }
    }
  },

  /**
   * Set page toolbar
   */
  setToolbar(config = {}) {
    const toolbar = document.querySelector('.toolbar');
    if (!toolbar) return;

    const { title, leftActions = [], rightActions = [] } = config;

    // Set title
    if (title) {
      let titleEl = toolbar.querySelector('.toolbar-title');
      if (!titleEl) {
        titleEl = document.createElement('span');
        titleEl.className = 'toolbar-title';
        toolbar.insertBefore(titleEl, toolbar.firstChild);
      }
      titleEl.textContent = title;
    }

    // Set left actions
    const leftContainer = toolbar.querySelector('.toolbar-left') || toolbar;
    leftContainer.innerHTML = '';

    if (title) {
      const titleEl = document.createElement('span');
      titleEl.className = 'toolbar-title';
      titleEl.textContent = title;
      leftContainer.appendChild(titleEl);
    }

    leftActions.forEach(action => {
      leftContainer.appendChild(this._createToolbarButton(action));
    });

    // Set right actions
    let rightContainer = toolbar.querySelector('.toolbar-right');
    if (!rightContainer) {
      rightContainer = document.createElement('div');
      rightContainer.className = 'toolbar-right';
      toolbar.appendChild(rightContainer);
    }
    rightContainer.innerHTML = '';

    rightActions.forEach(action => {
      rightContainer.appendChild(this._createToolbarButton(action));
    });
  },

  /**
   * Create toolbar button element
   */
  _createToolbarButton(config) {
    const { type = 'default', text, icon, onClick, disabled = false } = config;

    const btn = document.createElement('button');
    btn.className = `btn btn-${type}`;
    btn.disabled = disabled;
    btn.innerHTML = icon ? `<span>${icon}</span> ${text}` : text;
    btn.onclick = onClick || (() => {});

    return btn;
  },

  /**
   * Show empty state in content area
   */
  showEmpty(options = {}) {
    const content = document.querySelector('.app-content');
    if (!content) return;

    const {
      icon = '📭',
      title = '暂无数据',
      description = '',
      actionText = '',
      onAction = () => {}
    } = options;

    content.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icon}</div>
        <div class="empty-state-title">${title}</div>
        ${description ? `<div class="empty-state-desc">${description}</div>` : ''}
        ${actionText ? `<button class="btn btn-primary">${actionText}</button>` : ''}
      </div>
    `;

    if (typeof onAction === 'function') {
      const btn = content.querySelector('button');
      if (btn) btn.addEventListener('click', onAction);
    }
  },

  /**
   * Set up scroll to top button
   */
  setupScrollToTop(buttonSelector = '.scroll-to-top') {
    const btn = document.querySelector(buttonSelector);
    if (!btn) return;

    const onScroll = Utils.throttle(() => {
      if (window.scrollY > 200) {
        btn.style.display = '';
      } else {
        btn.style.display = 'none';
      }
    }, 100);

    window.addEventListener('scroll', onScroll);

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Initial state
    btn.style.display = window.scrollY > 200 ? '' : 'none';
  },

  /**
   * Set page meta info
   */
  setMeta(key, value) {
    let meta = document.querySelector(`meta[name="${key}"]`);
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = key;
      document.head.appendChild(meta);
    }
    meta.content = value;
  },

  /**
   * Register page cleanup
   */
  onUnload(handler) {
    window.addEventListener('beforeunload', handler);
  }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Page;
}
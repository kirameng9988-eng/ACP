/* =====================================================
   AI Capability Open Platform - Component Utilities
   Reusable UI Component Logic
   ===================================================== */

const Component = {
  /**
   * Initialize all components with data-component attribute
   */
  init() {
    document.querySelectorAll('[data-component]').forEach(el => {
      const componentName = el.dataset.component;
      const handler = this[componentName];
      if (handler && typeof handler === 'function') {
        handler.call(this, el);
      }
    });
  },

  /**
   * Create element with classes and attributes
   */
  createElement(tag, options = {}) {
    const { classes = [], attrs = {}, children = [] } = options;
    const el = document.createElement(tag);

    classes.forEach(cls => el.classList.add(cls));

    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'className') {
        el.className = value;
      } else if (key.startsWith('data-')) {
        el.setAttribute(key, value);
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(el.style, value);
      } else {
        el[key] = value;
      }
    });

    children.forEach(child => {
      if (typeof child === 'string') {
        el.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        el.appendChild(child);
      }
    });

    return el;
  },

  /**
   * Show/hide element
   */
  toggle(el, show = true) {
    if (show) {
      el.classList.remove('hidden');
      el.style.display = '';
    } else {
      el.classList.add('hidden');
      el.style.display = 'none';
    }
  },

  /**
   * Add event listener with delegation support
   */
  on(el, event, selector, handler) {
    if (typeof selector === 'function') {
      handler = selector;
      el.addEventListener(event, handler);
    } else {
      el.addEventListener(event, e => {
        if (e.target.closest(selector)) {
          handler.call(el, e);
        }
      });
    }
    return () => el.removeEventListener(event, handler);
  },

  /**
   * Dropdown component
   */
  dropdown(el) {
    const trigger = el.querySelector('.dropdown-trigger');
    const menu = el.querySelector('.dropdown-menu');

    if (!trigger || !menu) return;

    const show = () => {
      menu.classList.add('show');
      el.classList.add('show');
    };

    const hide = () => {
      menu.classList.remove('show');
      el.classList.remove('show');
    };

    const toggle = () => {
      if (menu.classList.contains('show')) {
        hide();
      } else {
        show();
      }
    };

    trigger.addEventListener('click', e => {
      e.stopPropagation();
      toggle();
    });

    // Close on outside click
    const closeOnOutsideClick = e => {
      if (!el.contains(e.target)) {
        hide();
      }
    };

    // Close on escape
    const closeOnEscape = e => {
      if (e.key === 'Escape') {
        hide();
      }
    };

    document.addEventListener('click', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    // Cleanup function
    el._dropdownCleanup = () => {
      document.removeEventListener('click', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  },

  /**
   * Tabs component
   */
  tabs(el) {
    const tabItems = el.querySelectorAll('.tab-item');
    const panels = el.querySelectorAll('.tab-panel');

    if (!tabItems.length) return;

    const activate = index => {
      tabItems.forEach((item, i) => {
        if (i === index) {
          item.classList.add('active');
          item.setAttribute('aria-selected', 'true');
        } else {
          item.classList.remove('active');
          item.setAttribute('aria-selected', 'false');
        }
      });

      panels.forEach((panel, i) => {
        if (i === index) {
          panel.classList.add('active');
          panel.style.display = '';
        } else {
          panel.classList.remove('active');
          panel.style.display = 'none';
        }
      });
    };

    tabItems.forEach((item, index) => {
      item.addEventListener('click', () => {
        activate(index);
        // Trigger custom event
        el.dispatchEvent(new CustomEvent('tabchange', { detail: { index, item } }));
      });
    });

    // Initialize
    activate(0);
  },

  /**
   * Collapse component
   */
  collapse(el) {
    const items = el.querySelectorAll('.collapse-item');

    items.forEach(item => {
      const header = item.querySelector('.collapse-header');
      const content = item.querySelector('.collapse-content');

      if (!header || !content) return;

      header.addEventListener('click', () => {
        const isOpen = item.classList.contains('show');

        // Close all other items (accordion behavior - optional)
        if (el.classList.contains('collapse-accordion')) {
          items.forEach(other => {
            if (other !== item) {
              other.classList.remove('show');
            }
          });
        }

        item.classList.toggle('show', !isOpen);
      });
    });
  },

  /**
   * Tooltip component
   */
  tooltip(el) {
    const content = el.querySelector('.tooltip-content');
    if (!content) return;

    el.classList.add('tooltip');

    el.addEventListener('mouseenter', () => {
      content.style.opacity = '1';
      content.style.visibility = 'visible';
    });

    el.addEventListener('mouseleave', () => {
      content.style.opacity = '0';
      content.style.visibility = 'hidden';
    });
  },

  /**
   * Tag remove functionality
   */
  tag(el) {
    const removeBtn = el.querySelector('.tag-remove');
    if (!removeBtn) return;

    removeBtn.addEventListener('click', e => {
      e.stopPropagation();
      el.dispatchEvent(new CustomEvent('tagremove', {
        bubbles: true,
        detail: { tag: el }
      }));
      el.remove();
    });
  },

  /**
   * Search box clear button
   */
  searchBox(el) {
    const input = el.querySelector('.search-box-input');
    const clearBtn = el.querySelector('.search-box-clear');

    if (!input || !clearBtn) return;

    clearBtn.addEventListener('click', () => {
      input.value = '';
      input.focus();
      clearBtn.style.opacity = '0';
      el.dispatchEvent(new CustomEvent('searchclear', { bubbles: true }));
    });

    input.addEventListener('input', () => {
      clearBtn.style.opacity = input.value ? '1' : '0';
    });
  },

  /**
   * Form validation
   */
  validateForm(form) {
    const inputs = form.querySelectorAll('[required]');
    let isValid = true;

    inputs.forEach(input => {
      const value = input.value.trim();
      const errorEl = form.querySelector(`[data-error-for="${input.id}"]`);

      if (!value) {
        isValid = false;
        input.classList.add('error');
        if (errorEl) errorEl.style.display = '';
      } else {
        input.classList.remove('error');
        if (errorEl) errorEl.style.display = 'none';
      }
    });

    return isValid;
  },

  /**
   * Skeleton loading animation
   */
  skeleton(el) {
    el.classList.add('skeleton-pulse');
  },

  /**
   * Avatar group overflow
   */
  avatarGroup(el) {
    const max = parseInt(el.dataset.max || '4', 10);
    const avatars = el.querySelectorAll('.avatar');
    const overflow = avatars.length - max;

    if (overflow > 0) {
      for (let i = max; i < avatars.length; i++) {
        avatars[i].style.display = 'none';
      }

      const badge = this.createElement('span', {
        classes: ['avatar', 'avatar-overflow'],
        attrs: { textContent: `+${overflow}` }
      });
      el.appendChild(badge);
    }
  },

  /**
   * Copy to clipboard button
   */
  copyButton(el) {
    el.addEventListener('click', async () => {
      const target = document.querySelector(el.dataset.target);
      if (!target) return;

      const text = target.textContent || target.value;
      const success = await navigator.clipboard.writeText(text);

      const originalText = el.textContent;
      el.textContent = success ? '已复制' : '复制失败';
      el.disabled = true;

      setTimeout(() => {
        el.textContent = originalText;
        el.disabled = false;
      }, 2000);
    });
  },

  /**
   * Lazy load images
   */
  lazyImage(img) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const src = img.dataset.src;
            if (src) {
              img.src = src;
              img.removeAttribute('data-src');
            }
            obs.unobserve(img);
          }
        });
      }, { rootMargin: '50px' });

      observer.observe(img);
    } else {
      // Fallback
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    }
  }
};

// Auto-initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  Component.init();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Component;
}
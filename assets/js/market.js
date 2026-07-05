/* =====================================================
   AI Capability Marketplace - JavaScript
   Enterprise AI Marketplace Interactions
   ===================================================== */

const Market = {
  // State
  currentCategory: 'all',
  searchQuery: '',
  currentTab: 'guessYouLike',
  selectedCapability: null,

  // DOM Elements
  elements: {},

  // Initialize
  init() {
    this.loadMockData();
    this.cacheElements();
    this.bindEvents();
    this.render();
  },

  // Cache DOM elements
  cacheElements() {
    this.elements = {
      featuredCarousel: document.getElementById('featured-carousel'),
      categoryNav: document.getElementById('category-nav'),
      searchInput: document.getElementById('search-input'),
      searchBtn: document.getElementById('search-btn'),
      capabilityGrid: document.getElementById('capability-grid'),
      integrationGrid: document.getElementById('integration-grid'),
      recommendTabs: document.getElementById('recommend-tabs'),
      recommendGrid: document.getElementById('recommend-grid'),
      detailDrawer: document.getElementById('detail-drawer'),
      detailDrawerOverlay: document.getElementById('detail-drawer-overlay'),
      experienceModal: document.getElementById('experience-modal'),
      experienceModalOverlay: document.getElementById('experience-modal-overlay'),
      applyModal: document.getElementById('apply-modal'),
      applyModalOverlay: document.getElementById('apply-modal-overlay')
    };
  },

  // Load mock data
  loadMockData() {
    this.data = getMockDataSync('market') || MockData.market;
  },

  // Bind events
  bindEvents() {
    // Search
    const searchInput = this.elements.searchInput;
    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleSearch();
        }
      });
    }

    const searchBtn = this.elements.searchBtn;
    if (searchBtn) {
      searchBtn.addEventListener('click', () => this.handleSearch());
    }

    // Recommend tabs
    const recommendTabs = this.elements.recommendTabs;
    if (recommendTabs) {
      recommendTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.recommend-tab');
        if (tab) {
          this.handleTabChange(tab.dataset.tab);
        }
      });
    }

    // Detail drawer overlay close
    const detailOverlay = this.elements.detailDrawerOverlay;
    if (detailOverlay) {
      detailOverlay.addEventListener('click', () => this.closeDetailDrawer());
    }

    // Experience modal overlay close
    const expOverlay = this.elements.experienceModalOverlay;
    if (expOverlay) {
      expOverlay.addEventListener('click', () => this.closeExperienceModal());
    }

    // Apply modal overlay close
    const applyOverlay = this.elements.applyModalOverlay;
    if (applyOverlay) {
      applyOverlay.addEventListener('click', () => this.closeApplyModal());
    }

    // Global keyboard events
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeAllModals();
      }
    });
  },

  // Render all sections
  render() {
    this.renderFeatured();
    this.renderCategories();
    this.renderCapabilities();
    this.renderIntegration();
    this.renderRecommend();
  },

  // Render Featured Carousel
  renderFeatured() {
    const container = this.elements.featuredCarousel;
    if (!container || !this.data.featured) return;

    container.innerHTML = this.data.featured.map(item => `
      <div class="featured-card" data-id="${item.id}" style="--card-accent-color: ${item.color}">
        <div class="featured-card-header">
          <div class="featured-card-icon" style="background: ${item.color}">
            <i class="fa-solid ${item.icon}"></i>
          </div>
          <div class="featured-card-info">
            <div class="featured-card-name">${item.name}</div>
            <div class="featured-card-category">
              <i class="fa-solid fa-tag"></i>
              ${item.category}
            </div>
          </div>
        </div>
        <div class="featured-card-desc">${item.description}</div>
        <div class="featured-card-tags">
          ${item.tags.slice(0, 3).map(tag => `<span class="featured-card-tag">${tag}</span>`).join('')}
        </div>
        <div class="featured-card-footer">
          <div class="featured-card-stats">
            <div class="featured-card-stat">
              <i class="fa-solid fa-arrow-up-right"></i>
              ${this.formatNumber(item.calls)}次调用
            </div>
            <div class="featured-card-stat">
              <i class="fa-solid fa-user"></i>
              ${item.provider}
            </div>
          </div>
          <div class="featured-card-rating">
            <span class="stars">${this.renderStars(item.rating)}</span>
            ${item.rating}
          </div>
        </div>
      </div>
    `).join('');

    // Bind click events
    container.querySelectorAll('.featured-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        this.openDetailDrawer(id);
      });
    });
  },

  // Render Categories
  renderCategories() {
    const container = this.elements.categoryNav;
    if (!container || !this.data.categories) return;

    container.innerHTML = this.data.categories.map(cat => `
      <div class="category-item ${cat.id === this.currentCategory ? 'active' : ''}" data-id="${cat.id}">
        <i class="fa-solid ${cat.icon}"></i>
        <span>${cat.name}</span>
        <span class="count">${cat.count}</span>
      </div>
    `).join('');

    // Bind click events
    container.querySelectorAll('.category-item').forEach(item => {
      item.addEventListener('click', () => {
        this.handleCategoryChange(item.dataset.id);
      });
    });
  },

  // Render Capabilities Grid
  renderCapabilities() {
    const container = this.elements.capabilityGrid;
    if (!container || !this.data.capabilities) return;

    let filtered = this.data.capabilities;

    // Filter by category
    if (this.currentCategory !== 'all') {
      filtered = filtered.filter(cap => cap.categoryId === this.currentCategory);
    }

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(cap =>
        cap.name.toLowerCase().includes(query) ||
        cap.description.toLowerCase().includes(query) ||
        cap.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="market-empty">
          <div class="market-empty-icon">
            <i class="fa-solid fa-search"></i>
          </div>
          <div class="market-empty-title">未找到匹配的能力</div>
          <div class="market-empty-desc">尝试调整搜索条件或浏览其他分类</div>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(cap => `
      <div class="capability-card" data-id="${cap.id}">
        <div class="capability-card-header">
          <div class="capability-card-icon" style="background: ${cap.color}">
            <i class="fa-solid ${cap.icon}"></i>
          </div>
          <div class="capability-card-info">
            <div class="capability-card-name">
              ${cap.name}
              <span class="capability-card-type">${cap.type}</span>
            </div>
            <div class="capability-card-category">${cap.category}</div>
          </div>
        </div>
        <div class="capability-card-desc">${cap.description}</div>
        <div class="capability-card-tags">
          ${cap.tags.slice(0, 3).map(tag => `<span class="capability-card-tag">${tag}</span>`).join('')}
        </div>
        <div class="capability-card-meta">
          <div class="capability-card-meta-item">
            <i class="fa-solid fa-arrow-up-right"></i>
            ${this.formatNumber(cap.calls)}次
          </div>
          <div class="capability-card-meta-item">
            <i class="fa-solid fa-user"></i>
            ${cap.owner}
          </div>
          <div class="capability-card-meta-item">
            <i class="fa-solid fa-clock"></i>
            ${cap.updatedAt}
          </div>
          <div class="capability-card-meta-item">
            <i class="fa-solid fa-code"></i>
            v${cap.version}
          </div>
        </div>
        <div class="capability-card-footer">
          <div class="capability-card-rating">
            <span class="stars">${this.renderStars(cap.rating)}</span>
            <span class="rating-text">${cap.rating} (${cap.reviews})</span>
          </div>
          <div class="capability-card-actions">
            <button class="capability-card-btn secondary" onclick="event.stopPropagation(); Market.openDetailDrawer('${cap.id}')">查看详情</button>
            <button class="capability-card-btn primary" onclick="event.stopPropagation(); Market.openExperienceModal('${cap.id}')">立即体验</button>
          </div>
        </div>
      </div>
    `).join('');
  },

  // Render Integration Section
  renderIntegration() {
    const container = this.elements.integrationGrid;
    if (!container || !this.data.integration) return;

    container.innerHTML = this.data.integration.map(item => `
      <div class="integration-card ${item.status === 'coming' ? 'coming-soon' : ''}">
        <div class="integration-card-header">
          <div class="integration-card-icon" style="background: ${item.color}">
            <i class="fa-solid ${item.icon}"></i>
          </div>
          <div>
            <div class="integration-card-title">${item.name}</div>
            <div class="integration-card-subtitle">${item.fullName}</div>
          </div>
        </div>
        <div class="integration-card-desc">${item.description}</div>
        <div class="integration-card-scenario">
          <strong>适用场景：</strong>${item.scenario}
        </div>
        <div class="integration-card-footer">
          <div class="integration-card-status ${item.status}">
            <i class="fa-solid ${item.status === 'available' ? 'fa-circle-check' : 'fa-clock'}"></i>
            ${item.status === 'available' ? '已上线' : '敬请期待'}
          </div>
          ${item.status === 'available' ? `
            <div class="integration-card-doc">
              <i class="fa-solid fa-book"></i>
              查看文档
            </div>
          ` : ''}
        </div>
      </div>
    `).join('');
  },

  // Render Recommend Section
  renderRecommend() {
    const container = this.elements.recommendGrid;
    if (!container || !this.data.recommend) return;

    const data = this.data.recommend[this.currentTab];
    if (!data) return;

    const titleMap = {
      guessYouLike: '猜你喜欢',
      latestPublish: '最新发布',
      hotCalls: '热门调用'
    };

    container.innerHTML = `
      <div style="grid-column: 1 / -1; margin-bottom: var(--space-4);">
        <h3 style="font-size: var(--font-size-md); font-weight: var(--font-weight-semibold); color: var(--color-text-primary);">
          ${titleMap[this.currentTab]}
        </h3>
      </div>
      ${data.map(item => `
        <div class="recommend-card" data-id="${item.id}">
          <div class="recommend-card-icon" style="background: ${item.color}">
            <i class="fa-solid ${item.icon}"></i>
          </div>
          <div class="recommend-card-info">
            <div class="recommend-card-name">${item.name}</div>
            <div class="recommend-card-desc">${item.description}</div>
          </div>
          <div class="recommend-card-stats">
            <div class="recommend-card-rating">
              <span class="stars">${this.renderStars(item.rating)}</span>
              ${item.rating}
            </div>
            <div class="recommend-card-calls">
              ${item.calls > 0 ? this.formatNumber(item.calls) + '次调用' : '即将上线'}
            </div>
          </div>
        </div>
      `).join('')}
    `;

    // Bind click events
    container.querySelectorAll('.recommend-card').forEach(card => {
      card.addEventListener('click', () => {
        this.openDetailDrawer(card.dataset.id);
      });
    });
  },

  // Event Handlers
  handleSearch() {
    this.searchQuery = this.elements.searchInput.value.trim();
    this.renderCapabilities();
  },

  handleCategoryChange(categoryId) {
    this.currentCategory = categoryId;
    this.renderCategories();
    this.renderCapabilities();
  },

  handleTabChange(tabId) {
    this.currentTab = tabId;

    // Update active tab
    this.elements.recommendTabs.querySelectorAll('.recommend-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabId);
    });

    this.renderRecommend();
  },

  // Detail Drawer
  openDetailDrawer(capabilityId) {
    const capability = this.data.capabilities.find(c => c.id === capabilityId);
    if (!capability) return;

    this.selectedCapability = capability;
    const detail = capability.detail;

    // Populate drawer
    const titleIcon = document.querySelector('.detail-drawer-title-icon');
    if (titleIcon) {
      titleIcon.style.background = capability.color;
      titleIcon.innerHTML = `<i class="fa-solid ${capability.icon}"></i>`;
    }

    document.querySelector('.detail-drawer-title span').textContent = capability.name;

    const drawerBody = this.elements.detailDrawer.querySelector('.detail-drawer-body');
    drawerBody.innerHTML = `
      <div class="detail-section">
        <div class="detail-section-title"><i class="fa-solid fa-info-circle"></i>能力简介</div>
        <div class="detail-desc">${capability.description}</div>
      </div>

      <div class="detail-section">
        <div class="detail-section-title"><i class="fa-solid fa-chart-simple"></i>基本信息</div>
        <div class="detail-meta-grid">
          <div class="detail-meta-item">
            <div class="detail-meta-label">版本</div>
            <div class="detail-meta-value">v${capability.version}</div>
          </div>
          <div class="detail-meta-item">
            <div class="detail-meta-label">类型</div>
            <div class="detail-meta-value">${capability.type}</div>
          </div>
          <div class="detail-meta-item">
            <div class="detail-meta-label">负责人</div>
            <div class="detail-meta-value">${capability.owner}</div>
          </div>
          <div class="detail-meta-item">
            <div class="detail-meta-label">最近更新</div>
            <div class="detail-meta-value">${detail.lastUpdate}</div>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <div class="detail-section-title"><i class="fa-solid fa-tags"></i>标签</div>
        <div class="detail-tags">
          ${capability.tags.map(tag => `<span class="detail-tag">${tag}</span>`).join('')}
        </div>
      </div>

      <div class="detail-section">
        <div class="detail-section-title"><i class="fa-solid fa-arrow-right-to-bracket"></i>输入参数</div>
        <table class="detail-params-table">
          <thead>
            <tr>
              <th>参数名</th>
              <th>类型</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            ${detail.inputParams.map(param => `
              <tr>
                <td><span class="param-name">${param.name}</span>${param.required ? '<span class="param-required">*</span>' : ''}</td>
                <td>${param.type}</td>
                <td>${param.desc}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="detail-section">
        <div class="detail-section-title"><i class="fa-solid fa-arrow-left-from-bracket"></i>输出参数</div>
        <table class="detail-params-table">
          <thead>
            <tr>
              <th>参数名</th>
              <th>类型</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            ${detail.outputParams.map(param => `
              <tr>
                <td><span class="param-name">${param.name}</span></td>
                <td>${param.type}</td>
                <td>${param.desc}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="detail-section">
        <div class="detail-section-title"><i class="fa-solid fa-plug"></i>支持协议</div>
        <div class="detail-protocols">
          ${detail.protocols.map(protocol => `
            <div class="detail-protocol">
              <i class="fa-solid fa-check"></i>
              ${protocol}
            </div>
          `).join('')}
        </div>
      </div>

      ${detail.models.length > 0 ? `
        <div class="detail-section">
          <div class="detail-section-title"><i class="fa-solid fa-brain"></i>关联模型</div>
          <div class="detail-tags">
            ${detail.models.map(model => `<span class="detail-tag">${model}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      ${detail.knowledgeBases.length > 0 ? `
        <div class="detail-section">
          <div class="detail-section-title"><i class="fa-solid fa-book"></i>关联知识库</div>
          <div class="detail-tags">
            ${detail.knowledgeBases.map(kb => `<span class="detail-tag">${kb}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="detail-section">
        <div class="detail-section-title"><i class="fa-solid fa-code"></i>调用示例</div>
        <div class="detail-example-label">输入 / 输出</div>
        <div class="detail-example">${detail.example}</div>
      </div>
    `;

    // Show drawer
    this.elements.detailDrawerOverlay.classList.add('show');
    this.elements.detailDrawer.classList.add('show');
    document.body.style.overflow = 'hidden';
  },

  closeDetailDrawer() {
    this.elements.detailDrawerOverlay.classList.remove('show');
    this.elements.detailDrawer.classList.remove('show');
    document.body.style.overflow = '';
    this.selectedCapability = null;
  },

  // Experience Modal
  openExperienceModal(capabilityId) {
    const capability = this.data.capabilities.find(c => c.id === capabilityId);
    if (!capability) return;

    this.selectedCapability = capability;

    // Set modal title
    const titleIcon = document.querySelector('.experience-modal-title-icon');
    if (titleIcon) {
      titleIcon.style.background = capability.color;
      titleIcon.innerHTML = `<i class="fa-solid ${capability.icon}"></i>`;
    }
    document.querySelector('.experience-modal-title span').textContent = capability.name;

    // Set placeholder and examples
    const textarea = document.getElementById('experience-input');
    if (textarea && this.data.experience) {
      textarea.placeholder = this.data.experience.inputPlaceholder;
    }

    // Render example buttons
    const examplesContainer = document.getElementById('experience-examples');
    if (examplesContainer && this.data.experience) {
      examplesContainer.innerHTML = this.data.experience.examples.map(example => `
        <button class="experience-example-btn">${example}</button>
      `).join('');

      examplesContainer.querySelectorAll('.experience-example-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          textarea.value = btn.textContent;
        });
      });
    }

    // Reset result
    document.getElementById('experience-result').classList.remove('show');
    document.getElementById('experience-loading').classList.add('hidden');
    document.getElementById('experience-output').classList.add('hidden');

    // Show modal
    this.elements.experienceModalOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  },

  closeExperienceModal() {
    this.elements.experienceModalOverlay.classList.remove('show');
    document.body.style.overflow = '';
    this.selectedCapability = null;
  },

  runExperience() {
    const textarea = document.getElementById('experience-input');
    const input = textarea.value.trim();
    if (!input) {
      textarea.focus();
      return;
    }

    const loadingEl = document.getElementById('experience-loading');
    const outputEl = document.getElementById('experience-output');
    const resultEl = document.getElementById('experience-result');
    const runBtn = document.getElementById('experience-run-btn');

    // Show loading
    loadingEl.classList.remove('hidden');
    outputEl.classList.add('hidden');
    runBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
      loadingEl.classList.add('hidden');
      outputEl.classList.remove('hidden');
      resultEl.classList.add('show');
      runBtn.disabled = false;

      // Mock response
      outputEl.textContent = `根据您的输入，系统执行了以下分析：

✅ 数据集识别：销售数据集
✅ 自动分类：业务数据 > 销售统计
✅ 生成标签：["销售", "明细", "地区", "收入"]

📊 目录结构已生成：
/销售数据集/
  ├── 2024年/
  │   ├── Q1/
  │   ├── Q2/
  │   ├── Q3/
  │   └── Q4/
  └── 汇总/

建议：检测到 ${Math.floor(Math.random() * 100 + 50)} 条重复记录，是否需要清理？`;

      // Update stats
      document.getElementById('result-tokens').textContent = Math.floor(Math.random() * 500 + 200);
      document.getElementById('result-latency').textContent = (Math.random() * 0.5 + 0.1).toFixed(2) + 's';

    }, 1500);
  },

  // Apply Modal
  openApplyModal() {
    this.elements.applyModalOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';

    // Pre-fill capability name
    if (this.selectedCapability) {
      document.getElementById('apply-capability-name').value = this.selectedCapability.name;
    }
  },

  closeApplyModal() {
    this.elements.applyModalOverlay.classList.remove('show');
    document.body.style.overflow = '';
  },

  submitApply() {
    const form = document.getElementById('apply-form');
    const appName = document.getElementById('apply-app-name').value.trim();
    const useCase = document.getElementById('apply-use-case').value.trim();

    if (!appName || !useCase) {
      Modal.alert({
        title: '请填写完整信息',
        message: '应用名称和使用场景为必填项',
        type: 'warning'
      });
      return;
    }

    // Simulate submission
    Modal.alert({
      title: '申请已提交',
      message: '您的能力使用申请已提交，请等待审核。审核结果将通过站内信通知您。',
      type: 'success'
    });

    this.closeApplyModal();

    // Reset form
    form.reset();
  },

  // Close all modals
  closeAllModals() {
    this.closeDetailDrawer();
    this.closeExperienceModal();
    this.closeApplyModal();
  },

  // Utility functions
  formatNumber(num) {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + 'w';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  },

  renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let stars = '★'.repeat(fullStars);
    if (hasHalf) stars += '½';
    stars += '☆'.repeat(5 - fullStars - (hasHalf ? 1 : 0));
    return stars;
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  Market.init();
});

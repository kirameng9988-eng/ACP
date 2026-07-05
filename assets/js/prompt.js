/* =====================================================
   Prompt Studio JavaScript
   AI Capability Open Platform
   Sprint 04 - Interactive Prompt Management
   ===================================================== */

class PromptStudio {
  constructor() {
    this.data = null;
    this.currentPrompt = null;
    this.currentTab = 'system';
    this.isRunning = false;

    this.init();
  }

  async init() {
    try {
      await this.loadData();
      // Auto-select first prompt
      if (this.data?.promptList?.length > 0) {
        this.currentPrompt = this.data.promptList[0];
      }
      this.render();
      this.bindEvents();
    } catch (error) {
      console.error('Failed to initialize Prompt Studio:', error);
    }
  }

  async loadData() {
    try {
      const response = await fetch('../../mock/prompt.json');
      this.data = await response.json();
    } catch (error) {
      console.error('Failed to load prompt data:', error);
      this.showToast('加载数据失败', 'error');
    }
  }

  /* ---- Render Methods ---- */

  render() {
    this.renderOverview();
    this.renderPromptList();
    if (this.currentPrompt) {
      this.renderEditor();
      this.renderVariables();
      this.renderVersionHistory();
      this.renderTestArea();
    }
  }

  renderOverview() {
    const overview = this.data.overview;
    const container = document.getElementById('overviewStats');
    if (!container) return;

    container.innerHTML = `
      <div class="overview-stat">
        <div class="overview-stat-icon total"><i class="fa-solid fa-layer-group"></i></div>
        <div class="overview-stat-content">
          <div class="overview-stat-label">Prompt 总数</div>
          <div class="overview-stat-value">${overview.total}</div>
        </div>
      </div>
      <div class="overview-stat">
        <div class="overview-stat-icon published"><i class="fa-solid fa-check-circle"></i></div>
        <div class="overview-stat-content">
          <div class="overview-stat-label">已发布</div>
          <div class="overview-stat-value">${overview.published}</div>
        </div>
      </div>
      <div class="overview-stat">
        <div class="overview-stat-icon testing"><i class="fa-solid fa-flask"></i></div>
        <div class="overview-stat-content">
          <div class="overview-stat-label">测试中</div>
          <div class="overview-stat-value">${overview.testing}</div>
        </div>
      </div>
      <div class="overview-stat">
        <div class="overview-stat-icon draft"><i class="fa-solid fa-file-edit"></i></div>
        <div class="overview-stat-content">
          <div class="overview-stat-label">草稿</div>
          <div class="overview-stat-value">${overview.draft}</div>
        </div>
      </div>
      <div class="overview-stat">
        <div class="overview-stat-icon calls"><i class="fa-solid fa-chart-line"></i></div>
        <div class="overview-stat-content">
          <div class="overview-stat-label">总调用次数</div>
          <div class="overview-stat-value">${this.formatNumber(overview.totalCalls)}</div>
        </div>
      </div>
      <div class="overview-stat">
        <div class="overview-stat-icon models"><i class="fa-solid fa-microchip"></i></div>
        <div class="overview-stat-content">
          <div class="overview-stat-label">分类</div>
          <div class="overview-stat-value">${overview.categories.length}</div>
        </div>
      </div>
    `;
  }

  renderPromptList() {
    const container = document.getElementById('promptList');
    const prompts = this.data.promptList;

    container.innerHTML = prompts.map(prompt => `
      <div class="prompt-item ${this.currentPrompt?.id === prompt.id ? 'active' : ''}" data-id="${prompt.id}">
        <div class="prompt-item-header">
          <div class="prompt-item-name">${prompt.name}</div>
          <span class="prompt-item-status status-${prompt.status}">${this.getStatusText(prompt.status)}</span>
        </div>
        <div class="prompt-item-meta">
          <span class="prompt-item-category">${prompt.category}</span>
          <span class="prompt-item-version">v${prompt.version}</span>
          <span>·</span>
          <span>${prompt.calls}次调用</span>
        </div>
        <div class="prompt-item-tags">
          ${prompt.tags.slice(0, 3).map(tag => `<span class="prompt-item-tag">${tag}</span>`).join('')}
        </div>
      </div>
    `).join('');
  }

  renderEditor() {
    const detail = this.data.promptDetail;

    // Update header
    document.getElementById('editorTitle').textContent = detail.name;
    document.getElementById('editorBadge').textContent = `v${detail.version}`;

    // Render System Prompt
    const systemEditor = document.getElementById('systemPromptEditor');
    systemEditor.innerHTML = this.highlightVariables(detail.systemPrompt);

    // Render User Prompt
    const userEditor = document.getElementById('userPromptEditor');
    userEditor.innerHTML = this.highlightVariables(detail.userPrompt);

    // Render Assistant Prompt
    const assistantEditor = document.getElementById('assistantPromptEditor');
    assistantEditor.innerHTML = this.escapeHtml(detail.assistantPrompt);

    // Update model info
    document.getElementById('modelName').textContent = detail.model;
    document.getElementById('tempValue').textContent = detail.temperature;

    // Update version selector
    const versionSelect = document.getElementById('versionSelect');
    versionSelect.innerHTML = detail.versions.map(v =>
      `<option value="${v}" ${v === detail.version ? 'selected' : ''}>v${v}</option>`
    ).join('');

    // Update version count
    document.getElementById('versionCount').textContent = `${detail.versions.length} 个版本`;
  }

  renderVariables() {
    const variables = this.data.variables;
    const container = document.getElementById('variablesList');

    container.innerHTML = variables.map(v => `
      <div class="variable-item" data-id="${v.id}">
        <div class="variable-item-header">
          <div class="variable-name">
            ${v.name}
            ${v.required ? '<span class="required-dot"></span>' : ''}
          </div>
          <span class="variable-type-badge">${v.type}</span>
        </div>
        <div class="variable-item-meta">
          <div class="variable-default">
            默认值: <span class="variable-default-value">${v.defaultValue || '无'}</span>
          </div>
          <div class="variable-desc">${v.description}</div>
        </div>
      </div>
    `).join('');

    // Also render test inputs
    this.renderTestInputs();
  }

  renderTestInputs() {
    const variables = this.data.variables;
    const container = document.getElementById('testInputs');
    const testResult = this.data.testResult;

    container.innerHTML = variables.map(v => `
      <div class="test-variable">
        <label class="test-variable-label">
          ${v.name}
          ${v.required ? '<span class="required">*</span>' : ''}
        </label>
        ${v.type === 'select'
          ? `<select class="test-variable-input" data-var="${v.name}">
              <option value="">请选择</option>
              ${(v.options || []).map(opt => `<option value="${opt}">${opt}</option>`).join('')}
             </select>`
          : `<textarea class="test-variable-input" data-var="${v.name}"
              placeholder="输入 ${v.name}...">${testResult?.input?.[v.name] || ''}</textarea>`
        }
      </div>
    `).join('');
  }

  renderVersionHistory() {
    const versions = this.data.versionHistory;
    const container = document.getElementById('versionList');

    container.innerHTML = versions.map(v => `
      <div class="version-item ${v.isCurrent ? 'current' : ''}" data-version="${v.version}">
        <div class="version-indicator"></div>
        <div class="version-content">
          <div class="version-number">v${v.version}</div>
          <div class="version-meta">
            <span class="version-author">${v.updatedBy}</span>
            <span>·</span>
            <span>${v.updatedAt}</span>
            ${v.isCurrent ? '<span class="version-current-badge">当前</span>' : ''}
          </div>
          <div class="version-changes">${v.changes}</div>
        </div>
      </div>
    `).join('');
  }

  renderTestArea() {
    const result = this.data.testResult;

    // Render output
    const outputBody = document.getElementById('testOutputBody');

    if (result) {
      outputBody.innerHTML = this.highlightJson(result.output.result);
      document.getElementById('tokenCount').textContent = `${result.tokens.totalTokens}`;
      document.getElementById('latency').textContent = `${result.latency}ms`;
      document.getElementById('testVersion').textContent = `v${this.data.promptDetail.version}`;
    }
  }

  /* ---- Event Binding ---- */

  bindEvents() {
    // Prompt list selection
    document.getElementById('promptList')?.addEventListener('click', (e) => {
      const item = e.target.closest('.prompt-item');
      if (item) {
        const id = item.dataset.id;
        this.selectPrompt(id);
      }
    });

    // Editor tabs
    document.querySelectorAll('.editor-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.tab);
      });
    });

    // Version selector
    document.getElementById('versionSelect')?.addEventListener('change', (e) => {
      this.switchVersion(e.target.value);
    });

    // Temperature slider
    document.getElementById('tempSlider')?.addEventListener('input', (e) => {
      document.getElementById('tempValue').textContent = e.target.value;
    });

    // Run test button
    document.getElementById('runTest')?.addEventListener('click', () => {
      this.runTest();
    });

    // Model select
    document.getElementById('testModel')?.addEventListener('change', (e) => {
      document.getElementById('modelName').textContent = e.target.value;
    });

    // Filter selects
    document.getElementById('categoryFilter')?.addEventListener('change', () => {
      this.applyFilters();
    });

    document.getElementById('statusFilter')?.addEventListener('change', () => {
      this.applyFilters();
    });

    // Search
    document.getElementById('searchInput')?.addEventListener('input', (e) => {
      this.searchPrompts(e.target.value);
    });

    // New prompt button
    document.getElementById('newPrompt')?.addEventListener('click', () => {
      this.showToast('新建 Prompt 功能（Mock）', 'info');
    });

    // Import button
    document.getElementById('importPrompt')?.addEventListener('click', () => {
      this.showToast('导入 Prompt 功能（Mock）', 'info');
    });

    // Version items click
    document.getElementById('versionList')?.addEventListener('click', (e) => {
      const item = e.target.closest('.version-item');
      if (item) {
        this.showToast(`切换到版本 ${item.dataset.version}（Mock）`, 'info');
      }
    });

    // Add variable button
    document.getElementById('addVariable')?.addEventListener('click', () => {
      this.showToast('添加变量功能（Mock）', 'info');
    });
  }

  /* ---- Action Methods ---- */

  selectPrompt(id) {
    const prompt = this.data.promptList.find(p => p.id === id);
    if (prompt) {
      this.currentPrompt = prompt;
      this.renderPromptList();
      this.renderEditor();
      this.renderVariables();
      this.renderVersionHistory();
      this.renderTestArea();
    }
  }

  switchTab(tab) {
    this.currentTab = tab;
    document.querySelectorAll('.editor-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });
    document.querySelectorAll('.editor-pane').forEach(p => {
      p.classList.toggle('active', p.id === `${tab}PromptPane`);
    });
  }

  switchVersion(version) {
    this.showToast(`切换到版本 v${version}（Mock）`, 'info');
  }

  async runTest() {
    if (this.isRunning) return;

    this.isRunning = true;
    const btn = document.getElementById('runTest');
    btn.disabled = true;

    const outputBody = document.getElementById('testOutputBody');
    outputBody.innerHTML = `
      <div class="test-output-loading">
        <div class="spinner"></div>
        <span>正在运行测试...</span>
      </div>
    `;

    // Simulate API call
    await this.delay(1500);

    this.isRunning = false;
    btn.disabled = false;

    // Show mock result
    this.renderTestArea();
    this.showToast('测试完成（Mock 数据）', 'success');
  }

  applyFilters() {
    const category = document.getElementById('categoryFilter')?.value;
    const status = document.getElementById('statusFilter')?.value;

    let filtered = [...this.data.promptList];

    if (category) {
      filtered = filtered.filter(p => p.category === category);
    }

    if (status) {
      filtered = filtered.filter(p => p.status === status);
    }

    // Re-render list (simplified - shows filtered results)
    this.renderPromptListFiltered(filtered);
  }

  renderPromptListFiltered(prompts) {
    const container = document.getElementById('promptList');

    if (prompts.length === 0) {
      container.innerHTML = `
        <div class="empty-state-inline">
          <i class="fa-solid fa-search"></i>
          <h3>未找到匹配</h3>
          <p>尝试调整筛选条件</p>
        </div>
      `;
      return;
    }

    container.innerHTML = prompts.map(prompt => `
      <div class="prompt-item ${this.currentPrompt?.id === prompt.id ? 'active' : ''}" data-id="${prompt.id}">
        <div class="prompt-item-header">
          <div class="prompt-item-name">${prompt.name}</div>
          <span class="prompt-item-status status-${prompt.status}">${this.getStatusText(prompt.status)}</span>
        </div>
        <div class="prompt-item-meta">
          <span class="prompt-item-category">${prompt.category}</span>
          <span class="prompt-item-version">v${prompt.version}</span>
          <span>·</span>
          <span>${prompt.calls}次调用</span>
        </div>
        <div class="prompt-item-tags">
          ${prompt.tags.slice(0, 3).map(tag => `<span class="prompt-item-tag">${tag}</span>`).join('')}
        </div>
      </div>
    `).join('');
  }

  searchPrompts(query) {
    if (!query) {
      this.renderPromptList();
      return;
    }

    const filtered = this.data.promptList.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase()) ||
      p.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
    );

    this.renderPromptListFiltered(filtered);
  }

  /* ---- Utility Methods ---- */

  highlightVariables(text) {
    if (!text) return '';
    return this.escapeHtml(text).replace(
      /\{\{(\w+)\}\}/g,
      '<span class="variable">{{$1}}</span>'
    );
  }

  highlightJson(text) {
    try {
      const obj = JSON.parse(text);
      const formatted = JSON.stringify(obj, null, 2);
      return this.escapeHtml(formatted)
        .replace(/"([^"]+)":/g, '<span class="keyword">"$1"</span>:')
        .replace(/: "([^"]+)"/g, ': <span class="string">"$1"</span>');
    } catch {
      return this.escapeHtml(text);
    }
  }

  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  getStatusText(status) {
    const map = {
      published: '已发布',
      draft: '草稿',
      testing: '测试中'
    };
    return map[status] || status;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  showToast(message, type = 'info') {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }

    const icon = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      info: 'fa-info-circle'
    }[type] || 'fa-info-circle';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i>${message}`;
    toast.className = `toast toast-${type}`;

    // Show
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Hide
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

/* ---- Initialize on DOM Ready ---- */
document.addEventListener('DOMContentLoaded', () => {
  window.promptStudio = new PromptStudio();
});

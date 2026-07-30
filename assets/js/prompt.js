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

    // Pagination & filter state
    this.page = 1;
    this.pageSize = 6;
    this.filterCategory = '';
    this.filterStatus = '';
    this.searchQuery = '';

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
      const analytics = await loadMockData('analytics');
      if (analytics && analytics.promptStudio) {
        this.data = analytics.promptStudio;
      } else {
        console.error('Failed to load prompt data: analytics.promptStudio is null');
        this.showToast('加载数据失败', 'error');
      }
    } catch (error) {
      console.error('Failed to load prompt data:', error);
      this.showToast('加载数据失败', 'error');
    }
  }

  /* ---- Render Methods ---- */

  render() {
    this.renderOverview();
    this.renderPromptList();
    this.renderPagination();
    if (this.currentPrompt) {
      this.renderEditor();
      this.renderVariables();
      this.renderPerformanceStats();
      this.renderVersionHistory();
    } else {
      this.renderEmptyEditor();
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
          <div class="overview-stat-label">日调用次数</div>
          <div class="overview-stat-value">${this.formatNumber(overview.dailyCalls)}</div>
        </div>
      </div>
      <div class="overview-stat">
        <div class="overview-stat-icon latency"><i class="fa-solid fa-bolt"></i></div>
        <div class="overview-stat-content">
          <div class="overview-stat-label">平均延迟</div>
          <div class="overview-stat-value">${overview.avgLatency}ms</div>
        </div>
      </div>
    `;
  }

  getFilteredPrompts() {
    let list = [...(this.data?.promptList || [])];

    if (this.filterCategory) {
      list = list.filter(p => p.category === this.filterCategory);
    }
    if (this.filterStatus) {
      list = list.filter(p => p.status === this.filterStatus);
    }
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    return list;
  }

  renderPromptList() {
    const container = document.getElementById('promptList');
    if (!container) return;

    const allFiltered = this.getFilteredPrompts();
    const totalPages = Math.max(1, Math.ceil(allFiltered.length / this.pageSize));
    if (this.page > totalPages) this.page = totalPages;

    const start = (this.page - 1) * this.pageSize;
    const prompts = allFiltered.slice(start, start + this.pageSize);

    if (allFiltered.length === 0) {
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

  renderPagination() {
    const container = document.getElementById('promptPagination');
    if (!container) return;

    const total = this.getFilteredPrompts().length;
    const totalPages = Math.max(1, Math.ceil(total / this.pageSize));

    // Hide pagination when only one page
    if (totalPages <= 1) {
      container.innerHTML = `<span class="pagination-info">共 ${total} 条</span>`;
      return;
    }

    const start = (this.page - 1) * this.pageSize + 1;
    const end = Math.min(this.page * this.pageSize, total);

    let pagesHtml = '';
    // Prev
    pagesHtml += `<button class="pagination-item" data-page="prev" ${this.page === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>`;
    // Page numbers (simple: show all for small sets)
    for (let i = 1; i <= totalPages; i++) {
      pagesHtml += `<button class="pagination-item ${i === this.page ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    // Next
    pagesHtml += `<button class="pagination-item" data-page="next" ${this.page === totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>`;

    container.innerHTML = `
      <span class="pagination-info">${start}-${end} / 共 ${total} 条</span>
      <div class="pagination">${pagesHtml}</div>
    `;
  }

  goToPage(page) {
    const totalPages = Math.max(1, Math.ceil(this.getFilteredPrompts().length / this.pageSize));
    if (page === 'prev') page = this.page - 1;
    else if (page === 'next') page = this.page + 1;
    page = Number(page);
    if (isNaN(page) || page < 1 || page > totalPages || page === this.page) return;
    this.page = page;
    this.renderPromptList();
    this.renderPagination();
    // scroll list to top
    document.getElementById('promptList')?.scrollTo({ top: 0, behavior: 'smooth' });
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
    if (!container) return;

    container.innerHTML = variables.map(v => `
      <div class="variable-item" data-id="${v.id}">
        <div class="variable-item-header">
          <div class="variable-name">
            ${v.name}
            ${v.required ? '<span class="required-dot"></span>' : ''}
          </div>
          <span class="variable-type-badge">${v.type}</span>
        </div>
        <div class="variable-item-actions">
          <button class="btn-icon-sm" data-action="edit-var" data-var-id="${v.id}" title="编辑">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="btn-icon-sm" data-action="delete-var" data-var-id="${v.id}" title="删除">
            <i class="fa-solid fa-trash"></i>
          </button>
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

  renderPerformanceStats() {
    const detail = this.data.promptDetail;
    const container = document.getElementById('performanceStats');
    if (!container || !detail) return;

    const stats = [
      { label: '日调用次数', value: this.formatNumber(detail.dailyCalls || 0), icon: 'fa-chart-line', class: '' },
      { label: '活跃应用', value: detail.activeApps || 0, icon: 'fa-rocket', class: '' },
      { label: '成功率', value: (detail.successRate || 0) + '%', icon: 'fa-check-circle', class: detail.successRate >= 99 ? 'success' : 'warning' },
      { label: 'P99延迟', value: (detail.p99Latency || 0) + 'ms', icon: 'fa-gauge', class: '' },
      { label: 'Token消耗/日', value: this.formatNumber(detail.dailyTokens || 0), icon: 'fa-coins', class: '' }
    ];

    container.innerHTML = stats.map(s => `
      <div class="perf-stat-item">
        <div class="perf-stat-label">
          <i class="fa-solid ${s.icon}"></i>
          ${s.label}
        </div>
        <div class="perf-stat-value ${s.class}">${s.value}</div>
      </div>
    `).join('');
  }

  renderTestInputs(container) {
    const target = container || document.getElementById('testInputs');
    if (!target) return;
    const variables = this.data.variables || [];
    const testResult = this.data.testResult;

    target.innerHTML = variables.map(v => `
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
    if (!container) return;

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

  renderTestOutput(targetBody, targetMeta) {
    const result = this.data.testResult;
    if (!result || !targetBody) return;

    targetBody.innerHTML = this.highlightJson(result.output.result);
    if (targetMeta) {
      targetMeta.innerHTML = `
        <span class="test-output-stat tokens">
          <i class="fa-solid fa-hashtag"></i>
          <span>${result.tokens.totalTokens}</span> tokens
        </span>
        <span class="test-output-stat latency">
          <i class="fa-solid fa-clock"></i>
          <span>${result.latency}</span>ms
        </span>
        <span class="test-output-stat version">
          <i class="fa-solid fa-code-branch"></i>
          v${this.data.promptDetail.version}
        </span>
      `;
    }
  }

  /* ---- Test Drawer ---- */

  showTestDrawer() {
    if (!this.currentPrompt) {
      this.showToast('请先选择提示词', 'error');
      return;
    }

    const models = this.data.models || [];
    const detail = this.data.promptDetail || {};

    const content = `
      <div class="test-drawer-section">
        <div class="test-drawer-controls">
          <div class="test-control-group">
            <span class="test-control-label">测试模型</span>
            <select class="test-model-select" id="testModel">
              ${models.map(m => `<option value="${m}" ${m === detail.model ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="test-control-group">
            <span class="test-control-label">温度</span>
            <span class="test-control-value" id="testTempValue">${detail.temperature ?? 0.7}</span>
          </div>
          <div class="test-control-group">
            <span class="test-control-label">版本</span>
            <span class="test-control-value">v${detail.version}</span>
          </div>
        </div>
      </div>
      <div class="test-drawer-section">
        <div class="test-panel-title">
          <i class="fa-solid fa-keyboard"></i>
          输入参数
        </div>
        <div class="test-variables" id="testInputs"></div>
      </div>
      <div class="test-drawer-section">
        <div class="test-panel-title">
          <i class="fa-solid fa-terminal"></i>
          返回结果
        </div>
        <div class="test-output-area">
          <div class="test-output-header">
            <div class="test-output-meta" id="testOutputMeta">
              <span class="test-output-stat tokens"><i class="fa-solid fa-hashtag"></i> <span>0</span> tokens</span>
              <span class="test-output-stat latency"><i class="fa-solid fa-clock"></i> <span>0</span>ms</span>
              <span class="test-output-stat version"><i class="fa-solid fa-code-branch"></i> v${detail.version}</span>
            </div>
          </div>
          <div class="test-output-body" id="testOutputBody">
            <div class="empty-state-inline" style="padding: var(--space-6);">
              <i class="fa-solid fa-flask" style="font-size: 32px;"></i>
              <h3>准备就绪</h3>
              <p>填写参数后点击"运行测试"</p>
            </div>
          </div>
        </div>
      </div>
    `;

    const drawer = Drawer.create({
      id: 'testDrawer',
      title: '提示词测试',
      content: content,
      placement: 'right',
      size: 'lg',
      footer: `
        <button class="btn btn-secondary" data-action="close">关闭</button>
        <button class="btn btn-primary" id="drawerRunTest">
          <i class="fa-solid fa-play"></i> 运行测试
        </button>
      `
    });

    drawer.open();

    setTimeout(() => {
      this.renderTestInputs(document.getElementById('testInputs'));

      // Pre-fill output if a previous result exists
      this.renderTestOutput(
        document.getElementById('testOutputBody'),
        document.getElementById('testOutputMeta')
      );

      // Model select syncs temperature hint
      document.getElementById('testModel')?.addEventListener('change', (e) => {
        document.getElementById('modelName') && (document.getElementById('modelName').textContent = e.target.value);
      });

      // Run test inside drawer
      document.getElementById('drawerRunTest')?.addEventListener('click', () => {
        this.runTest(drawer);
      });
    }, 100);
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

    // Run test button (opens test drawer)
    document.getElementById('btnTest')?.addEventListener('click', () => {
      this.showTestDrawer();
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

    // Pagination clicks (event delegation)
    document.getElementById('promptPagination')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.pagination-item');
      if (btn && !btn.disabled) {
        this.goToPage(btn.dataset.page);
      }
    });

    // New prompt button
    document.getElementById('newPrompt')?.addEventListener('click', () => {
      this.showNewPromptDialog();
    });

    // Import button
    document.getElementById('importPrompt')?.addEventListener('click', () => {
      this.showImportDialog();
    });

    // Version items click
    document.getElementById('versionList')?.addEventListener('click', (e) => {
      const item = e.target.closest('.version-item');
      if (item && !item.classList.contains('current')) {
        const version = item.dataset.version;
        Modal.confirm({
          title: '确认回滚',
          message: `确定要回滚到版本 v${version} 吗？`,
          type: 'warning',
          confirmText: '确认回滚',
          onConfirm: () => {
            this.rollbackToVersion(version);
          }
        });
      }
    });

    // Add variable button
    document.getElementById('addVariable')?.addEventListener('click', () => {
      this.showAddVariableDialog();
    });

    // Variable list actions (edit/delete)
    document.getElementById('variablesList')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="edit-var"]');
      if (btn) {
        const varId = btn.dataset.varId;
        this.showEditVariableDialog(varId);
        return;
      }
      const delBtn = e.target.closest('[data-action="delete-var"]');
      if (delBtn) {
        const varId = delBtn.dataset.varId;
        Modal.confirm({
          title: '确认删除',
          message: '确定要删除这个变量吗？',
          type: 'danger',
          confirmText: '删除',
          onConfirm: () => {
            this.deleteVariable(varId);
          }
        });
      }
    });

    // Toolbar drawer buttons
    document.getElementById('btnVariables')?.addEventListener('click', () => {
      this.showVariablesDrawer();
    });

    document.getElementById('btnPerformance')?.addEventListener('click', () => {
      this.showPerformanceDrawer();
    });

    document.getElementById('btnVersion')?.addEventListener('click', () => {
      this.showVersionDrawer();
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
      this.renderPerformanceStats();
      this.renderVersionHistory();
    }
  }

  renderEmptyEditor() {
    document.getElementById('editorTitle').textContent = '选择 Prompt';
    document.getElementById('editorBadge').textContent = '';
    document.getElementById('modelName').textContent = '--';
    document.getElementById('tempValue').textContent = '0.7';

    const systemEditor = document.getElementById('systemPromptEditor');
    if (systemEditor) {
      systemEditor.innerHTML = `
        <div class="empty-state-inline">
          <i class="fa-solid fa-hand-pointer"></i>
          <h3>选择左侧 Prompt</h3>
          <p>从列表中选择一个 Prompt 开始编辑</p>
        </div>
      `;
    }

    const userEditor = document.getElementById('userPromptEditor');
    if (userEditor) userEditor.innerHTML = '';

    const assistantEditor = document.getElementById('assistantPromptEditor');
    if (assistantEditor) assistantEditor.innerHTML = '';

    document.getElementById('versionSelect').innerHTML = '<option value="">--</option>';
    document.getElementById('versionCount').textContent = '0 个版本';
  }

  /* ---- Drawer Methods ---- */

  showVariablesDrawer() {
    if (!this.currentPrompt) {
      this.showToast('请先选择 Prompt', 'error');
      return;
    }

    const variables = this.data.variables || [];

    const variablesHtml = variables.length === 0 ? `
      <div class="empty-state-inline" style="padding: var(--space-6);">
        <p style="font-size: var(--font-size-xs);">暂无变量</p>
      </div>
    ` : variables.map(v => `
      <div class="variable-item" data-id="${v.id}">
        <div class="variable-item-header">
          <div class="variable-name">
            ${this.escapeHtml(v.name)}
            ${v.required ? '<span class="required-dot"></span>' : ''}
          </div>
          <span class="variable-type-badge">${v.type}</span>
        </div>
        <div class="variable-item-actions">
          <button class="btn-icon-sm" data-action="edit-var" data-var-id="${v.id}" title="编辑">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="btn-icon-sm" data-action="delete-var" data-var-id="${v.id}" title="删除">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
        <div class="variable-item-meta">
          <div class="variable-default">
            默认值: <span class="variable-default-value">${v.defaultValue || '无'}</span>
          </div>
          <div class="variable-desc">${this.escapeHtml(v.description || '')}</div>
        </div>
      </div>
    `).join('');

    const content = `
      <div class="drawer-panel-section">
        <div class="variables-list">
          ${variablesHtml}
        </div>
      </div>
    `;

    const drawer = Drawer.create({
      id: 'variablesDrawer',
      title: '变量管理',
      content: content,
      placement: 'right',
      size: 'lg',
      footer: `
        <button class="btn btn-secondary" data-action="close">关闭</button>
        <button class="btn btn-primary" id="drawerAddVariable">
          <i class="fa-solid fa-plus"></i> 添加变量
        </button>
      `
    });

    drawer.open();

    // Bind drawer events
    setTimeout(() => {
      document.getElementById('drawerAddVariable')?.addEventListener('click', () => {
        drawer.close();
        this.showAddVariableDialog();
      });

      // Edit/delete in drawer
      document.getElementById('variablesDrawer')?.querySelector('.drawer-body')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="edit-var"]');
        if (btn) {
          const varId = btn.dataset.varId;
          drawer.close();
          this.showEditVariableDialog(varId);
          return;
        }
        const delBtn = e.target.closest('[data-action="delete-var"]');
        if (delBtn) {
          const varId = delBtn.dataset.varId;
          Modal.confirm({
            title: '确认删除',
            message: '确定要删除这个变量吗？',
            type: 'danger',
            confirmText: '删除',
            onConfirm: () => {
              this.deleteVariable(varId);
              drawer.close();
            }
          });
        }
      });
    }, 100);
  }

  showPerformanceDrawer() {
    if (!this.currentPrompt) {
      this.showToast('请先选择 Prompt', 'error');
      return;
    }

    const detail = this.data.promptDetail || {};
    const stats = [
      { label: '日调用次数', value: this.formatNumber(detail.dailyCalls || 0), icon: 'fa-chart-line' },
      { label: '活跃应用', value: detail.activeApps || 0, icon: 'fa-rocket' },
      { label: '成功率', value: (detail.successRate || 0) + '%', icon: 'fa-check-circle', class: detail.successRate >= 99 ? 'success' : 'warning' },
      { label: 'P99延迟', value: (detail.p99Latency || 0) + 'ms', icon: 'fa-gauge' },
      { label: 'Token消耗/日', value: this.formatNumber(detail.dailyTokens || 0), icon: 'fa-coins' }
    ];

    const content = `
      <div class="drawer-panel-section">
        <div class="performance-stats">
          ${stats.map(s => `
            <div class="perf-stat-item">
              <div class="perf-stat-label">
                <i class="fa-solid ${s.icon}"></i>
                ${s.label}
              </div>
              <div class="perf-stat-value ${s.class || ''}">${s.value}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const drawer = Drawer.create({
      id: 'performanceDrawer',
      title: '压力指标',
      content: content,
      placement: 'right',
      size: 'sm',
      footer: `
        <button class="btn btn-secondary" data-action="close">关闭</button>
      `
    });

    drawer.open();
  }

  showVersionDrawer() {
    if (!this.currentPrompt) {
      this.showToast('请先选择 Prompt', 'error');
      return;
    }

    const versions = this.data.versionHistory || [];

    const content = `
      <div class="drawer-panel-section">
        <div class="version-list">
          ${versions.map(v => `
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
                <div class="version-changes">${this.escapeHtml(v.changes || '')}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const drawer = Drawer.create({
      id: 'versionDrawer',
      title: '版本历史',
      content: content,
      placement: 'right',
      size: 'md',
      footer: `
        <button class="btn btn-secondary" data-action="close">关闭</button>
        <button class="btn btn-primary" id="drawerRollback" disabled>
          <i class="fa-solid fa-rotate-left"></i> 回滚到选中版本
        </button>
      `
    });

    drawer.open();

    // Bind version selection
    setTimeout(() => {
      const drawerBody = document.getElementById('versionDrawer')?.querySelector('.drawer-body');
      const rollbackBtn = document.getElementById('drawerRollback');

      drawerBody?.addEventListener('click', (e) => {
        const item = e.target.closest('.version-item');
        if (item && !item.classList.contains('current')) {
          // Deselect all
          drawerBody.querySelectorAll('.version-item').forEach(el => el.classList.remove('selected'));
          // Select this one
          item.classList.add('selected');
          rollbackBtn.disabled = false;
        }
      });

      rollbackBtn?.addEventListener('click', () => {
        const selected = drawerBody?.querySelector('.version-item.selected');
        if (selected) {
          const version = selected.dataset.version;
          Modal.confirm({
            title: '确认回滚',
            message: `确定要回滚到版本 v${version} 吗？`,
            type: 'warning',
            confirmText: '确认回滚',
            onConfirm: () => {
              this.rollbackToVersion(version);
              drawer.close();
            }
          });
        }
      });
    }, 100);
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

  async runTest(drawer) {
    if (this.isRunning) return;

    this.isRunning = true;
    const btn = document.getElementById('drawerRunTest');
    if (btn) btn.disabled = true;

    const outputBody = document.getElementById('testOutputBody');
    if (outputBody) {
      outputBody.innerHTML = `
        <div class="test-output-loading">
          <div class="spinner"></div>
          <span>正在运行测试...</span>
        </div>
      `;
    }

    // Simulate API call
    await this.delay(1500);

    this.isRunning = false;
    if (btn) btn.disabled = false;

    // Show mock result into drawer
    this.renderTestOutput(
      document.getElementById('testOutputBody'),
      document.getElementById('testOutputMeta')
    );
    this.showToast('测试完成（Mock 数据）', 'success');
  }

  applyFilters() {
    this.filterCategory = document.getElementById('categoryFilter')?.value || '';
    this.filterStatus = document.getElementById('statusFilter')?.value || '';
    this.page = 1;
    this.renderPromptList();
    this.renderPagination();
  }

  searchPrompts(query) {
    this.searchQuery = (query || '').trim();
    this.page = 1;
    this.renderPromptList();
    this.renderPagination();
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
    // Map type to Toast API format
    const typeMap = {
      success: 'success',
      error: 'danger',
      info: 'info',
      warning: 'warning'
    };
    const toastType = typeMap[type] || 'info';

    Toast.show({
      type: toastType,
      message: message,
      duration: 3000
    });
  }

  /* ---- Dialog Methods ---- */

  showNewPromptDialog() {
    const categories = this.data.categories || [];
    const models = this.data.models || [];

    const modal = Modal.create({
      id: 'newPromptDialog',
      title: '新建 Prompt',
      size: 'lg',
      content: `
        <div class="form-group">
          <label class="form-label form-label-required">Prompt 名称</label>
          <input type="text" class="form-input" id="newPromptName" placeholder="输入 Prompt 名称">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label form-label-required">所属分类</label>
            <select class="form-select" id="newPromptCategory">
              ${categories.map(c => `<option value="${c}">${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label form-label-required">绑定模型</label>
            <select class="form-select" id="newPromptModel">
              ${models.map(m => `<option value="${m}">${m}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">描述</label>
          <textarea class="form-textarea" id="newPromptDesc" rows="3" placeholder="输入 Prompt 描述"></textarea>
        </div>
      `,
      footer: `
        <button class="btn btn-secondary" data-action="close">取消</button>
        <button class="btn btn-primary" id="confirmNewPrompt">创建</button>
      `
    });

    modal.open();

    // Bind confirm button
    setTimeout(() => {
      document.getElementById('confirmNewPrompt')?.addEventListener('click', () => {
        const name = document.getElementById('newPromptName')?.value?.trim();
        const category = document.getElementById('newPromptCategory')?.value;
        const model = document.getElementById('newPromptModel')?.value;
        const desc = document.getElementById('newPromptDesc')?.value?.trim();

        if (!name) {
          this.showToast('请输入 Prompt 名称', 'error');
          return;
        }

        // Create new prompt object
        const newPrompt = {
          id: 'prompt-' + Date.now(),
          name: name,
          description: desc || '',
          category: category,
          tags: [],
          model: model,
          variables: [],
          status: 'draft',
          calls: 0,
          owner: '当前用户',
          createdAt: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString().split('T')[0],
          version: '1.0',
          versions: ['1.0']
        };

        // Add to list
        this.data.promptList.unshift(newPrompt);
        this.currentPrompt = newPrompt;

        // Update overview
        this.data.overview.draft = (this.data.overview.draft || 0) + 1;
        this.data.overview.total = (this.data.overview.total || 0) + 1;

        // Re-render
        this.render();

        modal.close();
        this.showToast('Prompt 创建成功', 'success');
      });
    }, 100);
  }

  showImportDialog() {
    const modal = Modal.create({
      id: 'importPromptDialog',
      title: '导入 Prompt',
      size: 'lg',
      content: `
        <div class="form-group">
          <label class="form-label">导入方式</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" name="importType" value="json" checked> JSON 文件
            </label>
            <label class="radio-label">
              <input type="radio" name="importType" value="text"> 文本粘贴
            </label>
          </div>
        </div>
        <div class="form-group" id="jsonImportSection">
          <label class="form-label">选择 JSON 文件</label>
          <div class="file-upload">
            <input type="file" class="file-input" id="importFile" accept=".json">
            <div class="file-upload-area">
              <i class="fa-solid fa-cloud-arrow-up"></i>
              <p>点击或拖拽文件到此处上传</p>
              <span class="file-hint">支持 .json 格式</span>
            </div>
          </div>
        </div>
        <div class="form-group" id="textImportSection" style="display: none;">
          <label class="form-label">粘贴 Prompt 内容</label>
          <textarea class="form-textarea" id="importText" rows="8" placeholder="粘贴 Prompt 内容..."></textarea>
        </div>
      `,
      footer: `
        <button class="btn btn-secondary" data-action="close">取消</button>
        <button class="btn btn-primary" id="confirmImport">导入</button>
      `
    });

    modal.open();

    // Handle radio toggle
    setTimeout(() => {
      document.querySelectorAll('input[name="importType"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
          const isJson = e.target.value === 'json';
          document.getElementById('jsonImportSection').style.display = isJson ? 'block' : 'none';
          document.getElementById('textImportSection').style.display = isJson ? 'none' : 'block';
        });
      });

      // File upload preview
      document.getElementById('importFile')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              JSON.parse(e.target.result);
              this.showToast(`已选择文件: ${file.name}`, 'success');
            } catch {
              this.showToast('JSON 格式错误', 'error');
            }
          };
          reader.readAsText(file);
        }
      });

      // Confirm import
      document.getElementById('confirmImport')?.addEventListener('click', () => {
        const importType = document.querySelector('input[name="importType"]:checked')?.value;

        if (importType === 'text') {
          const text = document.getElementById('importText')?.value?.trim();
          if (!text) {
            this.showToast('请输入 Prompt 内容', 'error');
            return;
          }

          // Parse as simple prompt
          const newPrompt = {
            id: 'prompt-' + Date.now(),
            name: text.substring(0, 30) + (text.length > 30 ? '...' : ''),
            description: '从文本导入',
            category: '数据问答',
            tags: ['导入'],
            model: 'GPT-4o',
            variables: [],
            status: 'draft',
            calls: 0,
            owner: '当前用户',
            createdAt: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0],
            version: '1.0',
            versions: ['1.0'],
            systemPrompt: text
          };

          this.data.promptList.unshift(newPrompt);
          this.data.overview.draft = (this.data.overview.draft || 0) + 1;
          this.data.overview.total = (this.data.overview.total || 0) + 1;
          this.currentPrompt = newPrompt;
          this.render();

          modal.close();
          this.showToast('Prompt 导入成功', 'success');
        } else {
          // JSON import - mock success
          modal.close();
        }
      });
    }, 100);
  }

  showAddVariableDialog() {
    if (!this.currentPrompt) {
      this.showToast('请先选择 Prompt', 'error');
      return;
    }

    const types = ['string', 'textarea', 'number', 'boolean', 'select', 'array', 'json'];
    const options = types.map(t => `<option value="${t}">${t}</option>`).join('');

    const modal = Modal.create({
      id: 'addVariableDialog',
      title: '添加变量',
      size: 'md',
      content: `
        <div class="form-group">
          <label class="form-label form-label-required">变量名称</label>
          <input type="text" class="form-input" id="varName" placeholder="输入变量名称">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label form-label-required">变量类型</label>
            <select class="form-select" id="varType">
              ${options}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">必填</label>
            <div class="toggle-wrapper">
              <input type="checkbox" id="varRequired" checked>
              <label class="toggle-label" for="varRequired"></label>
            </div>
          </div>
        </div>
        <div class="form-group" id="optionsGroup" style="display: none;">
          <label class="form-label">选项（逗号分隔）</label>
          <input type="text" class="form-input" id="varOptions" placeholder="选项1, 选项2, 选项3">
        </div>
        <div class="form-group">
          <label class="form-label">默认值</label>
          <input type="text" class="form-input" id="varDefault" placeholder="默认值（可选）">
        </div>
        <div class="form-group">
          <label class="form-label">描述</label>
          <textarea class="form-textarea" id="varDesc" rows="2" placeholder="变量描述（可选）"></textarea>
        </div>
      `,
      footer: `
        <button class="btn btn-secondary" data-action="close">取消</button>
        <button class="btn btn-primary" id="confirmAddVar">添加</button>
      `
    });

    modal.open();

    setTimeout(() => {
      // Show/hide options based on type
      document.getElementById('varType')?.addEventListener('change', (e) => {
        const showOptions = e.target.value === 'select';
        document.getElementById('optionsGroup').style.display = showOptions ? 'block' : 'none';
      });

      document.getElementById('confirmAddVar')?.addEventListener('click', () => {
        const name = document.getElementById('varName')?.value?.trim();
        const type = document.getElementById('varType')?.value;
        const required = document.getElementById('varRequired')?.checked;
        const options = document.getElementById('varOptions')?.value;
        const defaultVal = document.getElementById('varDefault')?.value;
        const desc = document.getElementById('varDesc')?.value?.trim();

        if (!name) {
          this.showToast('请输入变量名称', 'error');
          return;
        }

        const newVar = {
          id: 'var-' + Date.now(),
          name: name,
          type: type,
          required: required,
          defaultValue: defaultVal || '',
          description: desc || '',
          options: type === 'select' && options ? options.split(',').map(o => o.trim()) : []
        };

        // Add to current prompt's variables
        if (!this.currentPrompt.variables) {
          this.currentPrompt.variables = [];
        }
        this.currentPrompt.variables.push(newVar);

        // Re-render
        this.renderVariables();
        this.renderTestInputs();
        this.renderEditor();

        modal.close();
        this.showToast('变量添加成功', 'success');
      });
    }, 100);
  }

  showEditVariableDialog(varId) {
    if (!this.currentPrompt) {
      this.showToast('请先选择 Prompt', 'error');
      return;
    }

    const variable = this.currentPrompt.variables?.find(v => v.id === varId);
    if (!variable) {
      this.showToast('未找到变量', 'error');
      return;
    }

    const types = ['string', 'textarea', 'number', 'boolean', 'select', 'array', 'json'];

    const modal = Modal.create({
      id: 'editVariableDialog',
      title: '编辑变量',
      size: 'md',
      content: `
        <div class="form-group">
          <label class="form-label form-label-required">变量名称</label>
          <input type="text" class="form-input" id="editVarName" value="${this.escapeHtml(variable.name)}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label form-label-required">变量类型</label>
            <select class="form-select" id="editVarType">
              ${types.map(t => `<option value="${t}" ${t === variable.type ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">必填</label>
            <div class="toggle-wrapper">
              <input type="checkbox" id="editVarRequired" ${variable.required ? 'checked' : ''}>
              <label class="toggle-label" for="editVarRequired"></label>
            </div>
          </div>
        </div>
        <div class="form-group" id="editOptionsGroup" style="display: ${variable.type === 'select' ? 'block' : 'none'};">
          <label class="form-label">选项（逗号分隔）</label>
          <input type="text" class="form-input" id="editVarOptions" value="${variable.options?.join(', ') || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">默认值</label>
          <input type="text" class="form-input" id="editVarDefault" value="${this.escapeHtml(variable.defaultValue || '')}">
        </div>
        <div class="form-group">
          <label class="form-label">描述</label>
          <textarea class="form-textarea" id="editVarDesc" rows="2">${this.escapeHtml(variable.description || '')}</textarea>
        </div>
      `,
      footer: `
        <button class="btn btn-secondary" data-action="close">取消</button>
        <button class="btn btn-primary" id="confirmEditVar">保存</button>
      `
    });

    modal.open();

    setTimeout(() => {
      document.getElementById('editVarType')?.addEventListener('change', (e) => {
        const showOptions = e.target.value === 'select';
        document.getElementById('editOptionsGroup').style.display = showOptions ? 'block' : 'none';
      });

      document.getElementById('confirmEditVar')?.addEventListener('click', () => {
        const name = document.getElementById('editVarName')?.value?.trim();
        const type = document.getElementById('editVarType')?.value;
        const required = document.getElementById('editVarRequired')?.checked;
        const options = document.getElementById('editVarOptions')?.value;
        const defaultVal = document.getElementById('editVarDefault')?.value;
        const desc = document.getElementById('editVarDesc')?.value?.trim();

        if (!name) {
          this.showToast('请输入变量名称', 'error');
          return;
        }

        // Update variable
        variable.name = name;
        variable.type = type;
        variable.required = required;
        variable.defaultValue = defaultVal || '';
        variable.description = desc || '';
        variable.options = type === 'select' && options ? options.split(',').map(o => o.trim()) : [];

        // Re-render
        this.renderVariables();
        this.renderTestInputs();
        this.renderEditor();

        modal.close();
        this.showToast('变量保存成功', 'success');
      });
    }, 100);
  }

  deleteVariable(varId) {
    if (!this.currentPrompt?.variables) return;

    const index = this.currentPrompt.variables.findIndex(v => v.id === varId);
    if (index !== -1) {
      this.currentPrompt.variables.splice(index, 1);
      this.renderVariables();
      this.renderTestInputs();
      this.renderEditor();
      this.showToast('变量已删除', 'success');
    }
  }

  rollbackToVersion(version) {
    if (!this.currentPrompt || !this.data.promptDetail) return;

    // Find version in history
    const historyItem = this.data.versionHistory?.find(v => v.version === version);
    if (!historyItem) {
      this.showToast('未找到该版本', 'error');
      return;
    }

    // Update current version
    this.data.promptDetail.version = version;
    this.data.promptDetail.updatedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);

    // Update version list
    this.data.versionHistory?.forEach(v => {
      v.isCurrent = v.version === version;
    });

    // Re-render
    this.renderEditor();
    this.renderVersionHistory();

    this.showToast(`已回滚到版本 v${version}`, 'success');
  }
}

/* ---- Initialize on DOM Ready ---- */
document.addEventListener('DOMContentLoaded', () => {
  window.promptStudio = new PromptStudio();
});

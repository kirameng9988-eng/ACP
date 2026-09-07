/* =====================================================
   AI Capability Open Platform - 能力管理列表页
   数据源: CapabilityStore; 实现主体: AgentStore
   ===================================================== */
const CapabilityPage = {
  state: { keyword: '', category: '', status: '' },

  init() {
    this.cacheEls();
    this.bindEvents();
    this.refresh();
    window.addEventListener('acp-store-change', () => this.refresh());
  },

  cacheEls() {
    this.grid = document.getElementById('cap-grid');
    this.empty = document.getElementById('cap-empty');
    this.count = document.getElementById('cap-count');
    this.search = document.getElementById('cap-search');
    this.catFilter = document.getElementById('cap-category-filter');
    this.statusFilter = document.getElementById('cap-status-filter');
  },

  bindEvents() {
    document.getElementById('cap-create-btn').addEventListener('click', () => this.openCreate());
    document.getElementById('cap-agent-btn').addEventListener('click', () => {
      window.parent.postMessage({ type: 'navigate', url: 'pages/ai-build/agent.html' }, '*');
    });
    this.search.addEventListener('input', () => {
      this.state.keyword = this.search.value.trim().toLowerCase();
      this.render();
    });
    this.catFilter.addEventListener('change', () => { this.state.category = this.catFilter.value; this.render(); });
    this.statusFilter.addEventListener('change', () => { this.state.status = this.statusFilter.value; this.render(); });
  },

  categories() {
    const set = new Set(CapabilityStore.list().map(c => c.category).filter(Boolean));
    return Array.from(set);
  },

  filtered() {
    const { keyword, category, status } = this.state;
    return CapabilityStore.list().filter(c => {
      if (category && c.category !== category) return false;
      if (status && c.status !== status) return false;
      if (keyword) {
        const hit = (c.name + ' ' + (c.category || '') + ' ' + (c.owner || '') + ' ' + (c.description || '')).toLowerCase();
        if (!hit.includes(keyword)) return false;
      }
      return true;
    });
  },

  refresh() {
    // 分类下拉与列表同步刷新
    const cats = this.categories();
    this.catFilter.innerHTML = '<option value="">全部分类</option>' +
      cats.map(x => `<option value="${x}">${x}</option>`).join('');
    this.render();
  },

  render() {
    const list = this.filtered();
    this.count.textContent = `共 ${list.length} 个AI能力`;
    this.empty.style.display = list.length ? 'none' : '';
    this.grid.innerHTML = list.map(c => this.cardHtml(c)).join('');
  },

  statusMeta(s) {
    return {
      draft: { label: '草稿', cls: 'draft' },
      submitted: { label: '待审核', cls: 'warning' },
      published: { label: '已上架', cls: 'published' },
      offline: { label: '已下架', cls: 'stopped' }
    }[s] || { label: s, cls: 'draft' };
  },

  cardHtml(c) {
    const st = this.statusMeta(c.status);
    const agent = window.AgentStore && window.AgentStore.get(c.agentId);
    return `
      <div class="ag-card">
        <div class="ag-card-top">
          <div class="ag-avatar" style="--cat:${c.color || '#4F46E5'}"><i class="fa-solid ${c.icon || 'fa-cube'}"></i></div>
          <div class="ag-card-head">
            <div class="ag-name">${escapeHtml(c.name)}</div>
            <div class="ag-role"><i class="fa-solid fa-robot"></i>${agent ? escapeHtml(agent.name) : '未绑定Agent'}</div>
          </div>
          <span class="ag-status ${st.cls}"><span class="dot"></span>${st.label}</span>
        </div>
        <div class="ag-desc">${escapeHtml((c.description || '—').slice(0, 80))}</div>
        <div class="ag-caps">
          ${(c.protocols || []).map(p => `<span class="ag-cap-chip mcp">${escapeHtml(p)}</span>`).join('')}
          ${c.version ? `<span class="ag-cap-chip more">v${c.version}</span>` : ''}
        </div>
        <div class="ag-card-foot">
          <span class="ag-time"><i class="fa-regular fa-clock"></i>${(c.updatedAt || '').slice(0, 10)} 更新</span>
          <div class="ag-ops">
            <button class="ag-op-btn" onclick="CapabilityPage.openAgent('${c.id}')" title="配置实现Agent"><i class="fa-solid fa-user-tie"></i></button>
            ${c.status === 'published' || c.status === 'submitted' ? `
              <button class="ag-op-btn" onclick="CapabilityPage.openPublishCenter()" title="查看发布"><i class="fa-solid fa-rocket"></i></button>` : `
              <button class="ag-op-btn" onclick="CapabilityPage.submit('${c.id}')" title="提交发布"><i class="fa-solid fa-paper-plane"></i></button>`}
            <div class="ag-more">
              <button class="ag-op-btn" onclick="CapabilityPage.more('${c.id}')"><i class="fa-solid fa-ellipsis"></i></button>
              <div class="ag-more-menu" id="menu-${c.id}">
                <button class="ag-more-item" onclick="CapabilityPage.edit('${c.id}')"><i class="fa-regular fa-pen-to-square"></i>编辑资料</button>
                <button class="ag-more-item" onclick="CapabilityPage.openAgent('${c.id}')"><i class="fa-solid fa-user-tie"></i>实现Agent工作台</button>
                ${c.status === 'published' ? `<button class="ag-more-item" onclick="CapabilityPage.offline('${c.id}')"><i class="fa-solid fa-circle-down"></i>下架</button>` : ''}
                ${c.status === 'draft' ? `<button class="ag-more-item danger" onclick="CapabilityPage.del('${c.id}')"><i class="fa-regular fa-trash-can"></i>删除</button>` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  },

  more(id) {
    const menu = document.getElementById('menu-' + id);
    document.querySelectorAll('.ag-more-menu.show').forEach(m => { if (m !== menu) m.classList.remove('show'); });
    menu.classList.toggle('show');
  },

  openAgent(id) {
    const c = CapabilityStore.get(id);
    if (c && c.agentId) {
      window.parent.postMessage({ type: 'navigate', url: 'pages/ai-build/agent-workbench.html?id=' + encodeURIComponent(c.agentId) }, '*');
    } else {
      Toast.warning('该能力尚未绑定实现Agent,请先编辑绑定', '提示');
    }
  },

  openPublishCenter() {
    window.parent.postMessage({ type: 'navigate', url: 'pages/ai-open/publish.html' }, '*');
  },

  openCreate() {
    const agents = (window.AgentStore && AgentStore.list()) || [];
    const published = agents.filter(a => a.status === 'published');
    const options = published.length
      ? published.map(a => `<option value="${a.id}">${escapeHtml(a.name)} (v${a.version || '1.0'})</option>`).join('')
      : '<option value="">(暂无可发布的Agent,请先创建并发布Agent)</option>';
    const content = `
      <form id="cap-form">
        <div class="form-group"><label class="form-label form-label-required">能力名称</label>
          <input type="text" class="form-input" id="cap-name" placeholder="如:数据资源智能编目" required></div>
        <div class="form-group"><label class="form-label">能力描述</label>
          <textarea class="form-textarea" id="cap-desc" rows="2" placeholder="对外展示的一句话介绍"></textarea></div>
        <div class="form-group"><label class="form-label form-label-required">实现Agent</label>
          <select class="form-select" id="cap-agent">${options}</select>
          <div class="form-help">选择后,能力名称/描述将默认取Agent,市场以能力口径展示。</div></div>
      </form>`;
    const modal = Modal.create({
      title: '新建AI能力',
      content,
      footer: '<button class="btn btn-secondary" data-close="1">取消</button><button class="btn btn-primary" id="cap-save">创建</button>'
    });
    modal.open();
    modal.element.querySelector('[data-close="1"]').addEventListener('click', () => modal.close());
    modal.element.querySelector('#cap-save').addEventListener('click', () => {
      const name = document.getElementById('cap-name').value.trim();
      const desc = document.getElementById('cap-desc').value.trim();
      const agentId = document.getElementById('cap-agent').value;
      if (!name || !agentId) { Toast.warning('请填写名称并选择Agent', '提示'); return; }
      const agent = AgentStore.get(agentId);
      const draft = {
        id: CapabilityStore.genId(),
        code: 'cap-' + String(Date.now()),
        name,
        description: desc || agent.description,
        category: agent.category || '通用助手',
        tags: [],
        provider: agent.creator || '平台',
        owner: agent.creator || '林砚舟',
        status: 'draft',
        version: '',
        agentId: agent.id,
        agentName: agent.name,
        agentVersion: agent.version,
        protocols: ['MCP', 'OpenAPI', 'SDK'],
        applyMode: 'approval',
        icon: 'fa-robot',
        color: '#4F46E5',
        calls: 0, rating: 0, reviews: 0,
        detail: { inputParams: [], outputParams: [], example: '', docsUrl: '' },
        publishInfo: null,
        versionHistory: [],
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        updatedAt: ''
      };
      CapabilityStore.upsert(draft);
      modal.close();
      Toast.success('AI能力草稿已创建,可在发布中心提交上架', '创建成功');
    });
  },

  edit(id) {
    const c = CapabilityStore.get(id);
    if (!c) return;
    const content = `
      <form id="cap-edit-form">
        <div class="form-group"><label class="form-label form-label-required">能力名称</label>
          <input type="text" class="form-input" id="cap-name" value="${escapeHtml(c.name)}" required></div>
        <div class="form-group"><label class="form-label">能力描述</label>
          <textarea class="form-textarea" id="cap-desc" rows="2">${escapeHtml(c.description || '')}</textarea></div>
        <div class="form-group"><label class="form-label">开放协议</label>
          ${['MCP', 'OpenAPI', 'SDK'].map(p =>
            `<label style="display:inline-flex;align-items:center;gap:4px;margin-right:14px">
               <input type="checkbox" class="cap-protocol" value="${p}" ${(c.protocols||[]).includes(p)?'checked':''}> ${p}
             </label>`).join('')}
        </div>
      </form>`;
    const modal = Modal.create({ title: '编辑能力资料', content,
      footer: '<button class="btn btn-secondary" data-close="1">取消</button><button class="btn btn-primary" id="cap-save">保存</button>' });
    modal.open();
    modal.element.querySelector('[data-close="1"]').addEventListener('click', () => modal.close());
    modal.element.querySelector('#cap-save').addEventListener('click', () => {
      c.name = document.getElementById('cap-name').value.trim();
      c.description = document.getElementById('cap-desc').value.trim();
      c.protocols = Array.from(modal.element.querySelectorAll('.cap-protocol:checked')).map(x => x.value);
      if (!c.name) { Toast.warning('能力名称必填', '提示'); return; }
      CapabilityStore.upsert(c);
      modal.close();
      Toast.success('能力资料已更新', '保存成功');
    });
  },

  submit(id) {
    const content = `
      <div class="form-group"><label class="form-label form-label-required">发布说明</label>
        <textarea class="form-textarea" id="pub-note" rows="2" placeholder="说明本次发布内容"></textarea></div>
      <div class="form-group"><label class="form-label">发布环境</label>
        ${['生产', '预发布'].map(e =>
          `<label style="display:inline-flex;align-items:center;gap:4px;margin-right:14px">
             <input type="radio" name="pub-env" value="${e}" ${e === '生产' ? 'checked' : ''}> ${e}
           </label>`).join('')}
      </div>`;
    const modal = Modal.create({ title: '提交发布', content,
      footer: '<button class="btn btn-secondary" data-close="1">取消</button><button class="btn btn-primary" id="cap-submit">提交审核</button>' });
    modal.open();
    modal.element.querySelector('[data-close="1"]').addEventListener('click', () => modal.close());
    modal.element.querySelector('#cap-submit').addEventListener('click', () => {
      const note = (modal.element.querySelector('#pub-note') || {}).value || '';
      const env = modal.element.querySelector('input[name="pub-env"]:checked').value;
      const res = CapabilityStore.submitForPublish(id, { note, environments: [env] });
      if (!res.ok) { Toast.warning(res.msg, '无法提交'); return; }
      modal.close();
      Toast.success('已提交发布审核,请到能力发布中心完成上架', '提交成功');
    });
  },

  offline(id) {
    Modal.confirm({
      title: '下架能力',
      message: '下架后市场不再展示该能力,已授权应用不受影响。确定下架?',
      confirmText: '下架',
      onConfirm: () => { CapabilityStore.offline(id); Toast.success('能力已下架', '操作成功'); }
    });
  },

  del(id) {
    Modal.confirm({
      title: '删除草稿',
      message: '仅草稿可删除,删除后不可恢复。确定删除?',
      confirmText: '删除',
      onConfirm: () => { CapabilityStore.remove(id); Toast.success('草稿已删除', '操作成功'); }
    });
  }
};

window.CapabilityPage = CapabilityPage;

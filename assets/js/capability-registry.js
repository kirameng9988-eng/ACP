/* =====================================================
   AI Capability Open Platform - Capability Registry
   AI能力 = 平台唯一核心开放对象
   状态机: draft → submitted → published ⇄ offline
   所有页面(市场/发布中心/监控)共享此 Store
   ===================================================== */
(function () {
  'use strict';

  const STORE_KEY = 'acp_capability_store';
  const SEED_KEY = 'acp_capability_seed_v1';

  function emit(action, id) {
    window.dispatchEvent(new CustomEvent('acp-store-change', { detail: { store: 'capability', action, id } }));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    const seeded = seed();
    save(seeded);
    return seeded;
  }

  function save(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  /* 种子数据来源: 原 MockData.market.capabilities 前 6 条 + 推荐区 3 条, 去掉 type 字段 */
  function seed() {
    if (localStorage.getItem(SEED_KEY)) return [];
    localStorage.setItem(SEED_KEY, '1');
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const mk = (c) => ({
      id: c.id,
      code: 'cap-' + c.id.replace('cap-', ''),
      name: c.name,
      description: c.description,
      category: c.category || '其他',
      tags: c.tags || [],
      provider: c.provider || '数据治理组',
      owner: c.owner || '张明',
      status: 'published',
      version: c.version || '1.0.0',
      agentId: null,
      agentName: '',
      agentVersion: '',
      protocols: (c.detail && c.detail.protocols) || ['MCP', 'OpenAPI', 'SDK'],
      applyMode: 'approval',
      icon: c.icon || 'fa-cube',
      color: c.color || '#4F46E5',
      calls: c.calls || 0,
      rating: c.rating || 0,
      reviews: c.reviews || 0,
      detail: (c.detail && {
        inputParams: c.detail.inputParams || [],
        outputParams: c.detail.outputParams || [],
        example: (c.detail.example || '').slice(0, 200),
        docsUrl: ''
      }) || { inputParams: [], outputParams: [], example: '', docsUrl: '' },
      publishInfo: { note: '迁移自能力市场种子数据', environments: ['生产'], approver: '系统', time: now, result: 'approved' },
      versionHistory: [{ version: c.version || '1.0.0', time: now, note: '初始上架' }],
      createdAt: now,
      updatedAt: now
    });
    const raw = (typeof MockData !== 'undefined' && MockData.market) ? MockData.market : null;
    const caps = (raw && raw.capabilities) ? raw.capabilities : [];
    const picked = caps.slice(0, 6).concat(
      (raw && raw.recommend && raw.recommend.guessYouLike) ? raw.recommend.guessYouLike.slice(0, 2) : []
    );
    return picked.map(mk);
  }

  const CapabilityStore = {
    list: () => load(),
    get(id) { return load().find(c => c.id === id) || null; },
    listByStatus(status) { return load().filter(c => c.status === status); },
    listPublished() { return load().filter(c => c.status === 'published'); },
    upsert(cap) {
      const list = load();
      const i = list.findIndex(c => c.id === cap.id);
      cap.updatedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
      if (i >= 0) list[i] = cap; else list.unshift(cap);
      save(list);
      emit('upsert', cap.id);
      return cap;
    },
    remove(id) {
      const list = load().filter(c => c.id !== id);
      save(list);
      emit('remove', id);
    },
    genId() {
      return 'cap-' + String(Date.now()).slice(-6);
    },
    /* 由 Agent 发布时调用: 有绑定草稿则同步版本, 无绑定则创建草稿 */
    ensureDraftForAgent(agent) {
      const list = load();
      let cap = list.find(c => c.agentId === agent.id);
      if (!cap) {
        cap = {
          id: this.genId(),
          code: 'cap-' + String(Date.now()),
          name: agent.name,
          description: agent.description || '',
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
          calls: 0,
          rating: 0,
          reviews: 0,
          detail: { inputParams: [], outputParams: [], example: '', docsUrl: '' },
          publishInfo: null,
          versionHistory: [],
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          updatedAt: ''
        };
        list.unshift(cap);
      } else {
        cap.name = agent.name;
        cap.description = agent.description || cap.description;
        cap.agentName = agent.name;
        cap.agentVersion = agent.version;
        cap.category = agent.category || cap.category;
        if (cap.status === 'draft' || cap.status === 'offline') {
          cap.status = 'draft';
        }
      }
      save(list);
      emit('draftFromAgent', cap.id);
      return cap;
    },
    /* 提交发布: draft/offline -> submitted, 硬校验绑定 Agent 已发布 */
    submitForPublish(id, info) {
      const cap = this.get(id);
      if (!cap) return { ok: false, msg: '能力不存在' };
      if (cap.status !== 'draft' && cap.status !== 'offline') return { ok: false, msg: '当前状态不可提交' };
      const agent = window.AgentStore && window.AgentStore.get(cap.agentId);
      if (!agent || agent.status !== 'published') return { ok: false, msg: '实现 Agent 未发布,请先在工作台发布 Agent' };
      cap.status = 'submitted';
      cap.publishInfo = {
        note: (info && info.note) || '',
        environments: (info && info.environments) || ['生产'],
        approver: '',
        time: new Date().toISOString().slice(0, 16).replace('T', ' '),
        result: 'submitted'
      };
      this.upsert(cap);
      return { ok: true, cap };
    },
    /* 审核通过: submitted -> published, 生成能力版本流水 */
    approve(id, approver) {
      const cap = this.get(id);
      if (!cap || cap.status !== 'submitted') return { ok: false, msg: '状态错误' };
      const agent = window.AgentStore && window.AgentStore.get(cap.agentId);
      cap.status = 'published';
      cap.version = (agent && agent.version || 'v1.0').replace(/^v/, '');
      cap.agentVersion = agent ? agent.version : cap.agentVersion;
      cap.publishInfo = Object.assign({}, cap.publishInfo, {
        approver: approver || '林砚舟',
        time: new Date().toISOString().slice(0, 16).replace('T', ' '),
        result: 'approved'
      });
      cap.versionHistory = cap.versionHistory || [];
      cap.versionHistory.unshift({ version: cap.version, time: cap.publishInfo.time, note: cap.publishInfo.note || '发布上线' });
      this.upsert(cap);
      return { ok: true, cap };
    },
    /* 驳回: submitted -> draft */
    reject(id, reason) {
      const cap = this.get(id);
      if (!cap || cap.status !== 'submitted') return { ok: false, msg: '状态错误' };
      cap.status = 'draft';
      cap.publishInfo = Object.assign({}, cap.publishInfo, { result: 'rejected', reason: reason || '' });
      this.upsert(cap);
      return { ok: true, cap };
    },
    /* 下架: published -> offline */
    offline(id) {
      const cap = this.get(id);
      if (!cap || cap.status !== 'published') return { ok: false, msg: '状态错误' };
      cap.status = 'offline';
      this.upsert(cap);
      return { ok: true, cap };
    }
  };

  window.CapabilityStore = CapabilityStore;
})();

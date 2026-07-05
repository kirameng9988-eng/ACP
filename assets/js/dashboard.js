/* =====================================================
   Dashboard Page Script
   AI Capability Open Platform
   ===================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  await renderDashboard();
});

/**
 * Render all 8 sections of the dashboard
 */
async function renderDashboard() {
  const data = await loadMockData('dashboard');
  if (!data) {
    document.getElementById('app-content').innerHTML = '<div class="empty-state"><div class="empty-state-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="empty-state-title">数据加载失败</div></div>';
    return;
  }

  const html = `
    <!-- KPI Section -->
    <section class="section-gap">
      <div class="section-header">
        <h2 class="section-title">平台核心指标</h2>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card" data-kpi="totalCapabilities">
          <div class="kpi-icon kpi-icon-blue"><i class="fa-solid fa-cube"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">AI能力总数</div>
            <div class="kpi-value">${formatNumber(data.kpi.totalCapabilities.value)}</div>
            <div class="kpi-trend ${data.kpi.totalCapabilities.trend}">
              <i class="fa-solid fa-arrow-trend-${data.kpi.totalCapabilities.trend === 'up' ? 'up' : 'down'}"></i>
              ${data.kpi.totalCapabilities.change}% 较上月
            </div>
          </div>
        </div>
        <div class="kpi-card" data-kpi="activeCapabilities">
          <div class="kpi-icon kpi-icon-green"><i class="fa-solid fa-check-circle"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">已发布能力</div>
            <div class="kpi-value">${formatNumber(data.kpi.activeCapabilities.value)}</div>
            <div class="kpi-trend ${data.kpi.activeCapabilities.trend}">
              <i class="fa-solid fa-arrow-trend-${data.kpi.activeCapabilities.trend === 'up' ? 'up' : 'down'}"></i>
              ${data.kpi.activeCapabilities.change}% 较上月
            </div>
          </div>
        </div>
        <div class="kpi-card" data-kpi="totalCalls">
          <div class="kpi-icon kpi-icon-purple"><i class="fa-solid fa-phone-volume"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">累计调用次数</div>
            <div class="kpi-value">${formatNumber(data.kpi.totalCalls.value)}</div>
            <div class="kpi-trend ${data.kpi.totalCalls.trend}">
              <i class="fa-solid fa-arrow-trend-${data.kpi.totalCalls.trend === 'up' ? 'up' : 'down'}"></i>
              ${data.kpi.totalCalls.change}% 较上月
            </div>
          </div>
        </div>
        <div class="kpi-card" data-kpi="successRate">
          <div class="kpi-icon kpi-icon-orange"><i class="fa-solid fa-bolt"></i></div>
          <div class="kpi-content">
            <div class="kpi-label">调用成功率</div>
            <div class="kpi-value">${data.kpi.successRate.value}%</div>
            <div class="kpi-trend ${data.kpi.successRate.trend}">
              <i class="fa-solid fa-arrow-trend-${data.kpi.successRate.trend === 'up' ? 'up' : 'down'}"></i>
              ${data.kpi.successRate.change}% 较上月
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ③ Lifecycle Section -->
    <section class="section-gap">
      <div class="section-header">
        <h2 class="section-title">AI能力生命周期</h2>
        <p class="section-desc">从建设到优化，形成完整闭环</p>
      </div>
      <div class="lifecycle-container">
        <div class="lifecycle-flow">
          ${data.lifecycle.map((item, idx) => `
            <a href="${item.page}" class="lifecycle-node ${idx === 0 ? 'active' : ''}" data-stage="${item.stage}">
              <div class="lifecycle-icon"><i class="fa-solid ${item.icon}"></i></div>
              <div class="lifecycle-stage">${item.stage}</div>
              <div class="lifecycle-label">${item.label}</div>
              <div class="lifecycle-desc">${item.desc}</div>
            </a>
            ${idx < data.lifecycle.length - 1 ? '<div class="lifecycle-arrow"><i class="fa-solid fa-chevron-right"></i></div>' : ''}
          `).join('')}
        </div>
      </div>
    </section>

    <!-- ④ Categories Section -->
    <section class="section-gap">
      <div class="section-header">
        <h2 class="section-title">AI能力分类</h2>
        <p class="section-desc">六大能力类型，全面覆盖AI资产</p>
      </div>
      <div class="category-grid">
        ${data.categories.map(cat => `
          <a href="${cat.page}" class="category-card category-${cat.color}">
            <div class="category-icon-wrap">
              <div class="category-icon"><i class="fa-solid ${cat.icon}"></i></div>
              ${cat.status === 'coming' ? '<div class="category-badge">即将上线</div>' : ''}
            </div>
            <div class="category-label">${cat.label}</div>
            <div class="category-count">${cat.count} 个能力</div>
            <div class="category-growth ${cat.change > 0 ? 'up' : cat.change < 0 ? 'down' : 'neutral'}">
              ${cat.change > 0 ? '<i class="fa-solid fa-arrow-up"></i>' : cat.change < 0 ? '<i class="fa-solid fa-arrow-down"></i>' : '<i class="fa-solid fa-minus"></i>'}
              ${cat.change > 0 ? '+' : ''}${cat.change}% 本月
            </div>
          </a>
        `).join('')}
      </div>
    </section>

    <!-- ⑤ Latest Capability + ⑥ Latest Invocation (side by side) -->
    <section class="section-gap">
      <div class="two-col-grid">
        <!-- Latest Capability -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-clock-rotate-left"></i> 最近发布能力</div>
            <a href="pages/ai-build/capability.html" class="btn btn-secondary btn-sm">查看全部</a>
          </div>
          <div class="card-body" style="padding:0">
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>能力名称</th>
                    <th>分类</th>
                    <th>负责人</th>
                    <th>发布时间</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.latestCapability.map(cap => `
                    <tr>
                      <td><span class="font-medium text-primary">${cap.name}</span></td>
                      <td><span class="tag tag-gray">${cap.category}</span></td>
                      <td>${cap.owner}</td>
                      <td class="text-muted">${cap.time}</td>
                      <td><span class="tag ${cap.status === 'published' ? 'tag-success' : 'tag-warning'}">${cap.status === 'published' ? '已发布' : '草稿'}</span></td>
                      <td>
                        <div class="table-actions">
                          <button class="btn btn-ghost btn-sm" onclick="showCapabilityDetail('${cap.id}')" title="查看"><i class="fa-solid fa-eye"></i></button>
                          <button class="btn btn-ghost btn-sm" onclick="editCapability('${cap.id}')" title="编辑"><i class="fa-solid fa-pen"></i></button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Latest Invocation -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-list-check"></i> 最近调用情况</div>
            <a href="pages/ai-operate/analytics.html" class="btn btn-secondary btn-sm">查看全部</a>
          </div>
          <div class="card-body" style="padding:0">
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>调用应用</th>
                    <th>调用能力</th>
                    <th>Token</th>
                    <th>耗时</th>
                    <th>结果</th>
                    <th>调用时间</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.latestInvocation.map(inv => `
                    <tr>
                      <td><span class="font-medium text-primary">${inv.app}</span></td>
                      <td>${inv.capability}</td>
                      <td class="text-muted">${formatNumber(inv.tokens)}</td>
                      <td class="text-muted">${inv.latency}ms</td>
                      <td>
                        <span class="tag ${inv.result === 'success' ? 'tag-success' : 'tag-danger'}">
                          ${inv.result === 'success' ? '成功' : '失败'}
                        </span>
                      </td>
                      <td class="text-muted">${inv.time}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ⑦ Quick Access Section -->
    <section class="section-gap">
      <div class="section-header">
        <h2 class="section-title">快捷入口</h2>
        <p class="section-desc">快速访问常用功能</p>
      </div>
      <div class="quick-access-grid">
        ${data.quickAccess.map(item => `
          <a href="${item.page}" class="quick-access-card qa-${item.color}">
            <div class="qa-icon"><i class="fa-solid ${item.icon}"></i></div>
            <div class="qa-label">${item.label}</div>
            <div class="qa-desc">${item.desc}</div>
          </a>
        `).join('')}
      </div>
    </section>

    <!-- ⑧ Announcement Section -->
    <section class="section-gap">
      <div class="announcement-layout">
        <div class="card announcement-card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-bullhorn"></i> 平台公告</div>
          </div>
          <div class="card-body">
            <div class="announcement-version">
              <span class="announcement-version-label">当前版本</span>
              <span class="announcement-version-value">${data.announcement.version}</span>
            </div>
            <div class="announcement-divider"></div>
            <div class="announcement-updates">
              <div class="announcement-updates-title">最近更新</div>
              <ul class="announcement-list">
                ${data.announcement.updates.map(u => `
                  <li class="announcement-item">
                    <span class="announcement-tag">新增</span>
                    <span>${u.text}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
          </div>
        </div>

        <!-- Platform Stats Sidebar -->
        <div class="card platform-stats-card">
          <div class="card-header">
            <div class="card-title"><i class="fa-solid fa-chart-pie"></i> 平台运行状态</div>
          </div>
          <div class="card-body">
            <div class="stats-list">
              <div class="stats-item">
                <span class="stats-label">系统健康度</span>
                <span class="stats-value stats-value-success"><i class="fa-solid fa-circle-check"></i> 正常运行</span>
              </div>
              <div class="stats-item">
                <span class="stats-label">服务可用性</span>
                <span class="stats-value">99.97%</span>
              </div>
              <div class="stats-item">
                <span class="stats-label">平均响应</span>
                <span class="stats-value">230ms</span>
              </div>
              <div class="stats-item">
                <span class="stats-label">错误率</span>
                <span class="stats-value stats-value-success">0.12%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('app-content').innerHTML = html;
  const loadingEl = document.getElementById('dashboard-loading');
  if (loadingEl) loadingEl.style.display = 'none';
}

/* ---- Modal Functions ---- */

function showModal(title, bodyHtml, showFooter = true) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-footer').style.display = showFooter ? 'flex' : 'none';
  document.getElementById('modal-overlay').classList.add('show');
}

function hideModal() {
  document.getElementById('modal-overlay').classList.remove('show');
}

document.getElementById('modal-close').addEventListener('click', hideModal);
document.getElementById('modal-cancel').addEventListener('click', hideModal);
document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) hideModal();
});

function showCapabilityDetail(id) {
  const data = getMockDataSync('dashboard');
  const cap = data.latestCapability.find(c => c.id === id);
  if (!cap) return;
  showModal('能力详情', `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">能力名称</label>
        <div class="form-value">${cap.name}</div>
      </div>
      <div class="form-group">
        <label class="form-label">分类</label>
        <div class="form-value">${cap.category}</div>
      </div>
      <div class="form-group">
        <label class="form-label">负责人</label>
        <div class="form-value">${cap.owner}</div>
      </div>
      <div class="form-group">
        <label class="form-label">发布时间</label>
        <div class="form-value">${cap.time}</div>
      </div>
      <div class="form-group">
        <label class="form-label">状态</label>
        <div class="form-value"><span class="tag ${cap.status === 'published' ? 'tag-success' : 'tag-warning'}">${cap.status === 'published' ? '已发布' : '草稿'}</span></div>
      </div>
    </div>
  `, false);
}

function editCapability(id) {
  const data = getMockDataSync('dashboard');
  const cap = data.latestCapability.find(c => c.id === id);
  if (!cap) return;
  showModal('编辑能力', `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">能力名称</label>
        <input type="text" class="form-input" value="${cap.name}">
      </div>
      <div class="form-group">
        <label class="form-label">分类</label>
        <select class="form-select">
          <option>数据治理</option>
          <option>数据检索</option>
          <option selected>${cap.category}</option>
          <option>运营支持</option>
          <option>开发支持</option>
          <option>数据安全</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">负责人</label>
        <input type="text" class="form-input" value="${cap.owner}">
      </div>
      <div class="form-group">
        <label class="form-label">状态</label>
        <select class="form-select">
          <option ${cap.status === 'draft' ? 'selected' : ''}>草稿</option>
          <option ${cap.status === 'published' ? 'selected' : ''}>已发布</option>
        </select>
      </div>
    </div>
  `, true);
  document.getElementById('modal-confirm').onclick = () => {
    hideModal();
    showToast('保存成功', 'success');
  };
}

function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-times-circle' : 'fa-info-circle'}"></i><span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
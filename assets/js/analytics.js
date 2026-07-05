/* =====================================================
   Analytics Center Page Script
   AI Capability Open Platform
   Sprint 12 - BI Style Analytics Dashboard
   ===================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  await renderAnalytics();
});

/**
 * Main render function
 */
async function renderAnalytics() {
  const data = await loadMockData('analytics');
  if (!data) {
    document.getElementById('app-content').innerHTML = '<div class="empty-state"><div class="empty-state-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="empty-state-title">数据加载失败</div></div>';
    return;
  }

  const html = `
    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-item">
        <span class="filter-label"><i class="fa-solid fa-calendar"></i> 时间</span>
        <select class="filter-select" id="filter-time">
          <option value="7">近7天</option>
          <option value="30" selected>近30天</option>
          <option value="90">近90天</option>
        </select>
      </div>
      <div class="filter-item">
        <span class="filter-label"><i class="fa-solid fa-building"></i> 部门</span>
        <select class="filter-select" id="filter-dept">
          <option value="">全部部门</option>
          <option value="dept-001">运营部</option>
          <option value="dept-002">开发部</option>
          <option value="dept-003">数据治理部</option>
          <option value="dept-004">审批部</option>
          <option value="dept-005">数据开放部</option>
        </select>
      </div>
      <div class="filter-item">
        <span class="filter-label"><i class="fa-solid fa-cube"></i> 能力</span>
        <select class="filter-select" id="filter-capability">
          <option value="">全部能力</option>
          <option value="cap-001">智能编目</option>
          <option value="cap-002">找数寻源</option>
          <option value="cap-003">运营助手</option>
          <option value="cap-004">开发助手</option>
          <option value="cap-005">数据脱敏</option>
        </select>
      </div>
      <div class="filter-actions">
        <button class="btn btn-secondary btn-sm" onclick="resetFilters()"><i class="fa-solid fa-rotate-left"></i> 重置</button>
        <button class="btn btn-primary btn-sm" onclick="applyFilters()"><i class="fa-solid fa-filter"></i> 应用</button>
      </div>
    </div>

    <!-- KPI Overview -->
    <div class="kpi-overview-grid">
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon blue"><i class="fa-solid fa-brain"></i></div>
        <div class="kpi-overview-value">${formatNumber(data.overview.aiCapabilityCount)}</div>
        <div class="kpi-overview-label">AI能力数</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon green"><i class="fa-solid fa-phone-volume"></i></div>
        <div class="kpi-overview-value">${formatNumber(data.overview.totalCalls)}</div>
        <div class="kpi-overview-label">累计调用</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon purple"><i class="fa-solid fa-rocket"></i></div>
        <div class="kpi-overview-value">${formatNumber(data.overview.activeApps)}</div>
        <div class="kpi-overview-label">活跃应用</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon orange"><i class="fa-solid fa-building"></i></div>
        <div class="kpi-overview-value">${formatNumber(data.overview.serviceCompanies)}</div>
        <div class="kpi-overview-label">服务企业</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon cyan"><i class="fa-solid fa-coins"></i></div>
        <div class="kpi-overview-value">${formatBigNumber(data.overview.tokenConsumption)}</div>
        <div class="kpi-overview-label">Token消耗</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon indigo"><i class="fa-solid fa-check-circle"></i></div>
        <div class="kpi-overview-value">${data.overview.successRate}%</div>
        <div class="kpi-overview-label">综合成功率</div>
      </div>
    </div>

    <!-- Section 1: Capability Value Ranking -->
    <section class="analytics-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-trophy"></i> 能力价值排行</h2>
        <button class="btn btn-secondary btn-sm"><i class="fa-solid fa-download"></i> 导出</button>
      </div>
      <div class="analytics-card">
        <div class="analytics-card-header">
          <div class="analytics-card-title"><i class="fa-solid fa-ranking-star"></i> Top10 AI能力价值指数排行榜</div>
        </div>
        <div class="analytics-card-body" style="padding: 0">
          <table class="capability-ranking-table">
            <thead>
              <tr>
                <th style="width: 60px">排名</th>
                <th>能力名称</th>
                <th>调用次数</th>
                <th>覆盖应用</th>
                <th>用户评分</th>
                <th>价值指数</th>
                <th>增长率</th>
              </tr>
            </thead>
            <tbody>
              ${data.topCapability.map((cap, idx) => `
                <tr onclick="showCapabilityDetail('${cap.id}')" style="cursor: pointer">
                  <td><span class="rank-badge ${idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : 'normal'}">${idx + 1}</span></td>
                  <td><span class="font-medium text-primary">${cap.name}</span></td>
                  <td>${formatNumber(cap.calls)}</td>
                  <td>${cap.apps} 个</td>
                  <td><i class="fa-solid fa-star" style="color: #F59E0B"></i> ${cap.rating}</td>
                  <td>
                    <div class="value-index-bar">
                      <div class="value-index-progress">
                        <div class="value-index-fill" style="width: ${cap.valueIndex}%"></div>
                      </div>
                      <span>${cap.valueIndex}</span>
                    </div>
                  </td>
                  <td>
                    <span class="growth-rate ${cap.growthRate > 0 ? 'up' : 'down'}">
                      <i class="fa-solid fa-arrow-trend-${cap.growthRate > 0 ? 'up' : 'down'}"></i>
                      ${cap.growthRate > 0 ? '+' : ''}${cap.growthRate}%
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Section 2: Hot Capability Analysis + Section 3: Model Cost Analysis -->
    <section class="analytics-section">
      <div class="two-col-analytics">
        <!-- Hot Capability Bar Chart -->
        <div class="analytics-card">
          <div class="analytics-card-header">
            <div class="analytics-card-title"><i class="fa-solid fa-chart-bar"></i> 热门能力分析</div>
          </div>
          <div class="analytics-card-body">
            <div class="bar-chart-container">
              ${renderHotCapabilityBars(data.topCapability.slice(0, 4))}
            </div>
            <div style="display: flex; justify-content: center; gap: var(--space-6); margin-top: var(--space-4);">
              <div style="display: flex; align-items: center; gap: var(--space-2);">
                <span style="width: 12px; height: 12px; background: linear-gradient(90deg, #4F46E5, #8B5CF6); border-radius: 2px;"></span>
                <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">Prompt</span>
              </div>
              <div style="display: flex; align-items: center; gap: var(--space-2);">
                <span style="width: 12px; height: 12px; background: linear-gradient(90deg, #10B981, #34D399); border-radius: 2px;"></span>
                <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">Workflow</span>
              </div>
              <div style="display: flex; align-items: center; gap: var(--space-2);">
                <span style="width: 12px; height: 12px; background: linear-gradient(90deg, #06B6D4, #22D3EE); border-radius: 2px;"></span>
                <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">Knowledge</span>
              </div>
              <div style="display: flex; align-items: center; gap: var(--space-2);">
                <span style="width: 12px; height: 12px; background: linear-gradient(90deg, #F97316, #FB923C); border-radius: 2px;"></span>
                <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">MCP</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Model Cost Table -->
        <div class="analytics-card">
          <div class="analytics-card-header">
            <div class="analytics-card-title"><i class="fa-solid fa-coins"></i> 模型成本分析</div>
          </div>
          <div class="analytics-card-body" style="padding: 0">
            <table class="model-cost-table">
              <thead>
                <tr>
                  <th>模型</th>
                  <th>调用次数</th>
                  <th>Token</th>
                  <th>费用(元)</th>
                  <th>平均耗时</th>
                  <th>成本占比</th>
                </tr>
              </thead>
              <tbody>
                ${data.modelCost.map(model => `
                  <tr>
                    <td><span class="font-medium">${model.name}</span></td>
                    <td>${formatNumber(model.calls)}</td>
                    <td>${formatBigNumber(model.token)}</td>
                    <td>¥${formatDecimal(model.cost)}</td>
                    <td>${model.avgLatency}ms</td>
                    <td>
                      <div style="display: flex; align-items: center; gap: var(--space-2);">
                        <div class="cost-ratio-bar">
                          <div class="cost-ratio-fill" style="width: ${model.costRatio * 2}%"></div>
                        </div>
                        <span>${model.costRatio}%</span>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 4: Department Usage Analysis -->
    <section class="analytics-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-users-gear"></i> 部门使用分析</h2>
      </div>
      <div class="analytics-card">
        <div class="analytics-card-body">
          <div class="dept-analysis-grid">
            ${data.department.map(dept => `
              <div class="dept-item">
                <div class="dept-icon"><i class="fa-solid fa-building"></i></div>
                <div class="dept-name">${dept.name}</div>
                <div class="dept-calls">${formatNumber(dept.calls)}</div>
                <div class="dept-ratio">占比 ${dept.ratio}%</div>
                <div class="dept-growth ${dept.growth > 0 ? 'up' : 'down'}">
                  <i class="fa-solid fa-arrow-trend-${dept.growth > 0 ? 'up' : 'down'}"></i>
                  ${dept.growth > 0 ? '+' : ''}${dept.growth}%
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Section 5: Lifecycle Analysis -->
    <section class="analytics-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-layer-group"></i> AI能力生命周期分析</h2>
      </div>
      <div class="analytics-card">
        <div class="analytics-card-body">
          <div class="lifecycle-funnel">
            <div class="lifecycle-stage-item">
              <div class="lifecycle-stage-icon draft"><i class="fa-solid fa-pencil"></i></div>
              <div class="lifecycle-stage-count">${data.lifecycle.draft.count}</div>
              <div class="lifecycle-stage-name">${data.lifecycle.draft.label}</div>
            </div>
            <div class="lifecycle-arrow-icon"><i class="fa-solid fa-chevron-right"></i></div>
            <div class="lifecycle-stage-item">
              <div class="lifecycle-stage-icon testing"><i class="fa-solid fa-flask"></i></div>
              <div class="lifecycle-stage-count">${data.lifecycle.testing.count}</div>
              <div class="lifecycle-stage-name">${data.lifecycle.testing.label}</div>
            </div>
            <div class="lifecycle-arrow-icon"><i class="fa-solid fa-chevron-right"></i></div>
            <div class="lifecycle-stage-item">
              <div class="lifecycle-stage-icon published"><i class="fa-solid fa-rocket"></i></div>
              <div class="lifecycle-stage-count">${data.lifecycle.published.count}</div>
              <div class="lifecycle-stage-name">${data.lifecycle.published.label}</div>
            </div>
            <div class="lifecycle-arrow-icon"><i class="fa-solid fa-chevron-right"></i></div>
            <div class="lifecycle-stage-item">
              <div class="lifecycle-stage-icon hot"><i class="fa-solid fa-fire"></i></div>
              <div class="lifecycle-stage-count">${data.lifecycle.hot.count}</div>
              <div class="lifecycle-stage-name">${data.lifecycle.hot.label}</div>
            </div>
            <div class="lifecycle-arrow-icon"><i class="fa-solid fa-chevron-right"></i></div>
            <div class="lifecycle-stage-item">
              <div class="lifecycle-stage-icon declining"><i class="fa-solid fa-arrow-trend-down"></i></div>
              <div class="lifecycle-stage-count">${data.lifecycle.declining.count}</div>
              <div class="lifecycle-stage-name">${data.lifecycle.declining.label}</div>
            </div>
            <div class="lifecycle-arrow-icon"><i class="fa-solid fa-chevron-right"></i></div>
            <div class="lifecycle-stage-item">
              <div class="lifecycle-stage-icon archived"><i class="fa-solid fa-box-archive"></i></div>
              <div class="lifecycle-stage-count">${data.lifecycle.archived.count}</div>
              <div class="lifecycle-stage-name">${data.lifecycle.archived.label}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 6: Prompt Effect Analysis + Section 7: Knowledge Analysis -->
    <section class="analytics-section">
      <div class="two-col-analytics">
        <!-- Prompt Analysis -->
        <div class="analytics-card">
          <div class="analytics-card-header">
            <div class="analytics-card-title"><i class="fa-solid fa-terminal"></i> Prompt效果分析</div>
          </div>
          <div class="analytics-card-body">
            <div class="prompt-analysis-grid">
              ${data.prompt.map(p => `
                <div class="prompt-item">
                  <div class="prompt-item-name" title="${p.name}">${p.name}</div>
                  <div class="prompt-metrics">
                    <div class="prompt-metric">
                      <div class="prompt-metric-value">${p.hitRate}%</div>
                      <div class="prompt-metric-label">命中率</div>
                    </div>
                    <div class="prompt-metric">
                      <div class="prompt-metric-value">${p.successRate}%</div>
                      <div class="prompt-metric-label">成功率</div>
                    </div>
                    <div class="prompt-metric">
                      <div class="prompt-metric-value">${p.failRate}%</div>
                      <div class="prompt-metric-label">失败率</div>
                    </div>
                    <div class="prompt-metric">
                      <div class="prompt-metric-value"><i class="fa-solid fa-star" style="color: #F59E0B"></i> ${p.satisfaction}</div>
                      <div class="prompt-metric-label">满意度</div>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
            <div class="prompt-version-compare">
              <div class="version-compare-title">版本效果对比（当前 vs 上个版本）</div>
              <div class="version-bars">
                ${data.prompt.slice(0, 3).map(p => `
                  <div class="version-bar-item">
                    <div class="version-bar-label">${p.name.replace('Prompt', '')}</div>
                    <div class="version-bar-track" style="position: relative;">
                      <div class="version-bar-previous" style="width: ${p.previousSuccessRate}%;"></div>
                      <div class="version-bar-current" style="width: ${p.successRate}%;"></div>
                    </div>
                    <div class="version-bar-value">${p.currentVersion}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Knowledge Analysis -->
        <div class="analytics-card">
          <div class="analytics-card-header">
            <div class="analytics-card-title"><i class="fa-solid fa-book"></i> 知识库分析</div>
          </div>
          <div class="analytics-card-body">
            <div class="knowledge-stats-grid">
              <div class="knowledge-stat-item">
                <div class="knowledge-stat-value">${data.knowledge.ragHitRate}%</div>
                <div class="knowledge-stat-label">RAG命中率</div>
              </div>
              <div class="knowledge-stat-item">
                <div class="knowledge-stat-value">${formatNumber(data.knowledge.chunkHit)}</div>
                <div class="knowledge-stat-label">Chunk命中</div>
              </div>
              <div class="knowledge-stat-item">
                <div class="knowledge-stat-value">${formatNumber(data.knowledge.embeddingCount)}</div>
                <div class="knowledge-stat-label">Embedding数量</div>
              </div>
              <div class="knowledge-stat-item">
                <div class="knowledge-stat-value">${formatNumber(data.knowledge.citationCount)}</div>
                <div class="knowledge-stat-label">引用次数</div>
              </div>
              <div class="knowledge-stat-item">
                <div class="knowledge-stat-value">${data.knowledge.coverage}%</div>
                <div class="knowledge-stat-label">知识覆盖率</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 8: MCP Analysis -->
    <section class="analytics-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-plug"></i> MCP调用分析</h2>
      </div>
      <div class="analytics-card">
        <div class="analytics-card-body">
          <div class="mcp-analysis-tabs">
            <button class="mcp-tab active" onclick="switchMcpTab('calls', this)">调用排行</button>
            <button class="mcp-tab" onclick="switchMcpTab('tools', this)">Tool排行</button>
            <button class="mcp-tab" onclick="switchMcpTab('servers', this)">Server排行</button>
          </div>
          <div id="mcp-content-calls" class="mcp-tab-content active">
            <table class="mcp-ranking-table">
              <thead>
                <tr>
                  <th>MCP服务</th>
                  <th>调用次数</th>
                  <th>响应时间</th>
                  <th>失败率</th>
                </tr>
              </thead>
              <tbody>
                ${data.mcp.topCalls.map(mcp => `
                  <tr>
                    <td><span class="font-medium">${mcp.name}</span></td>
                    <td>${formatNumber(mcp.calls)}</td>
                    <td>${mcp.responseTime}ms</td>
                    <td>
                      <span class="fail-rate ${mcp.failRate < 0.1 ? 'low' : mcp.failRate < 0.2 ? 'medium' : 'high'}">
                        <i class="fa-solid fa-circle"></i>
                        ${(mcp.failRate * 100).toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div id="mcp-content-tools" class="mcp-tab-content" style="display: none;">
            <table class="mcp-ranking-table">
              <thead>
                <tr>
                  <th>Tool名称</th>
                  <th>调用次数</th>
                </tr>
              </thead>
              <tbody>
                ${data.mcp.toolRanking.map(tool => `
                  <tr>
                    <td><span class="font-medium text-primary">${tool.name}</span></td>
                    <td>${formatNumber(tool.calls)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div id="mcp-content-servers" class="mcp-tab-content" style="display: none;">
            <table class="mcp-ranking-table">
              <thead>
                <tr>
                  <th>Server名称</th>
                  <th>调用次数</th>
                </tr>
              </thead>
              <tbody>
                ${data.mcp.serverRanking.map(server => `
                  <tr>
                    <td><span class="font-medium text-primary">${server.name}</span></td>
                    <td>${formatNumber(server.calls)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 9: AI Operation Advice -->
    <section class="analytics-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-lightbulb"></i> AI运营建议</h2>
        <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">基于数据分析的优化推荐</span>
      </div>
      <div class="advice-grid">
        ${data.advice.map(advice => `
          <div class="advice-card">
            <div class="advice-icon-wrap ${advice.type}">
              <i class="fa-solid ${advice.icon}"></i>
            </div>
            <div class="advice-content">
              <div class="advice-title">${advice.title}</div>
              <div class="advice-desc">${advice.desc}</div>
              <span class="advice-priority ${advice.priority}">
                ${advice.priority === 'high' ? '高优先级' : advice.priority === 'medium' ? '中优先级' : '低优先级'}
              </span>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  document.getElementById('app-content').innerHTML = html;
  const loadingEl = document.getElementById('analytics-loading');
  if (loadingEl) loadingEl.style.display = 'none';
}

/**
 * Render hot capability bars with mock type distribution
 */
function renderHotCapabilityBars(capabilities) {
  const types = ['prompt', 'workflow', 'knowledge', 'mcp'];
  const colors = {
    prompt: { bg: 'linear-gradient(90deg, #4F46E5, #8B5CF6)', width: 85 },
    workflow: { bg: 'linear-gradient(90deg, #10B981, #34D399)', width: 72 },
    knowledge: { bg: 'linear-gradient(90deg, #06B6D4, #22D3EE)', width: 65 },
    mcp: { bg: 'linear-gradient(90deg, #F97316, #FB923C)', width: 58 }
  };

  return capabilities.map((cap, idx) => {
    const type = types[idx % 4];
    const style = colors[type];
    const percentage = Math.round((cap.calls / capabilities[0].calls) * 100);
    return `
      <div class="bar-chart-item">
        <div class="bar-chart-label">${cap.name}</div>
        <div class="bar-chart-bar-wrapper">
          <div class="bar-chart-bar">
            <div class="bar-chart-fill" style="width: ${percentage}%; background: ${style.bg};">
              ${percentage}%
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Switch MCP tab
 */
function switchMcpTab(tabName, btn) {
  // Update tab buttons
  document.querySelectorAll('.mcp-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  // Update tab content
  document.querySelectorAll('.mcp-tab-content').forEach(c => c.style.display = 'none');
  document.getElementById(`mcp-content-${tabName}`).style.display = 'block';
}

/**
 * Filter functions
 */
function resetFilters() {
  document.getElementById('filter-time').value = '30';
  document.getElementById('filter-dept').value = '';
  document.getElementById('filter-capability').value = '';
  showToast('筛选条件已重置', 'info');
}

function applyFilters() {
  const time = document.getElementById('filter-time').value;
  const dept = document.getElementById('filter-dept').value;
  const capability = document.getElementById('filter-capability').value;
  showToast('筛选条件已应用', 'success');
}

/**
 * Show capability detail
 */
function showCapabilityDetail(id) {
  const data = getMockDataSync('analytics');
  const cap = data.topCapability.find(c => c.id === id);
  if (!cap) return;
  showModal('能力详情', `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">能力名称</label>
        <div class="form-value">${cap.name}</div>
      </div>
      <div class="form-group">
        <label class="form-label">能力ID</label>
        <div class="form-value">${cap.id}</div>
      </div>
      <div class="form-group">
        <label class="form-label">调用次数</label>
        <div class="form-value">${formatNumber(cap.calls)}</div>
      </div>
      <div class="form-group">
        <label class="form-label">覆盖应用</label>
        <div class="form-value">${cap.apps} 个</div>
      </div>
      <div class="form-group">
        <label class="form-label">用户评分</label>
        <div class="form-value"><i class="fa-solid fa-star" style="color: #F59E0B"></i> ${cap.rating}</div>
      </div>
      <div class="form-group">
        <label class="form-label">价值指数</label>
        <div class="form-value">${cap.valueIndex}</div>
      </div>
      <div class="form-group" style="grid-column: span 2;">
        <label class="form-label">增长率</label>
        <div class="form-value">
          <span class="growth-rate ${cap.growthRate > 0 ? 'up' : 'down'}">
            <i class="fa-solid fa-arrow-trend-${cap.growthRate > 0 ? 'up' : 'down'}"></i>
            ${cap.growthRate > 0 ? '+' : ''}${cap.growthRate}%
          </span>
        </div>
      </div>
    </div>
  `, false);
}

/**
 * Modal functions
 */
function showModal(title, bodyHtml, showFooter = true) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-footer').style.display = showFooter ? 'flex' : 'none';
  document.getElementById('modal-overlay').classList.add('show');
}

function hideModal() {
  document.getElementById('modal-overlay').classList.remove('show');
}

document.addEventListener('click', (e) => {
  if (e.target.id === 'modal-overlay') hideModal();
});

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

/**
 * Format number with commas
 */
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Format big numbers with K/M suffix
 */
function formatBigNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

/**
 * Format decimal number
 */
function formatDecimal(num) {
  return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

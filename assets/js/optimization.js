/* =====================================================
   Optimization Center Page Script
   AI Capability Open Platform
   Sprint 13 - Optimization Center
   ===================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  initHeaderDropdown();
  highlightActiveMenu();
  await renderOptimization();
});

/**
 * Main render function
 */
async function renderOptimization() {
  const data = await loadMockData('optimize');
  if (!data) {
    document.getElementById('app-content').innerHTML = '<div class="empty-state"><div class="empty-state-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="empty-state-title">数据加载失败</div></div>';
    return;
  }

  const html = `
    <!-- Hero Banner -->
    <div class="optimization-hero">
      <div class="hero-slogan">让每一次调用，都推动 AI 能力持续进化。</div>
      <div class="hero-sub">Optimization Center · AI能力优化中心</div>
    </div>

    <!-- ① KPI Overview -->
    <div class="kpi-overview-grid">
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon orange"><i class="fa-solid fa-clock"></i></div>
        <div class="kpi-overview-value">${data.overview.pendingOptimization}</div>
        <div class="kpi-overview-label">待优化能力数</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon blue"><i class="fa-solid fa-list-check"></i></div>
        <div class="kpi-overview-value">${data.overview.optimizationTasks}</div>
        <div class="kpi-overview-label">优化任务数</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon green"><i class="fa-solid fa-check-double"></i></div>
        <div class="kpi-overview-value">${data.overview.completedThisMonth}</div>
        <div class="kpi-overview-label">本月完成优化</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon purple"><i class="fa-solid fa-arrow-trend-up"></i></div>
        <div class="kpi-overview-value">${data.overview.avgEffectImprovement}%</div>
        <div class="kpi-overview-label">平均效果提升</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon cyan"><i class="fa-solid fa-percent"></i></div>
        <div class="kpi-overview-value">${data.overview.successRate}%</div>
        <div class="kpi-overview-label">优化成功率</div>
      </div>
      <div class="kpi-overview-card">
        <div class="kpi-overview-icon indigo"><i class="fa-solid fa-rocket"></i></div>
        <div class="kpi-overview-value">${data.overview.totalVersionsPublished}</div>
        <div class="kpi-overview-label">累计发布新版本</div>
      </div>
    </div>

    <!-- ② Suggestions Center -->
    <section class="optimization-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-lightbulb"></i> 优化建议中心</h2>
        <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">基于数据分析的 AI 自动生成建议</span>
      </div>
      <div class="optimization-card">
        <div class="optimization-card-body" style="padding: 0">
          <table class="suggestions-table">
            <thead>
              <tr>
                <th>建议类型</th>
                <th>影响能力</th>
                <th>优先级</th>
                <th>建议原因</th>
                <th>预计收益</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              ${data.suggestions.map(sug => `
                <tr>
                  <td><span class="type-badge ${sug.type}">${sug.typeLabel}</span></td>
                  <td><span class="font-medium text-primary">${sug.capabilityName}</span></td>
                  <td><span class="priority-badge ${sug.priority}">${sug.priorityLabel}</span></td>
                  <td style="max-width: 280px; color: var(--color-text-secondary);">${sug.reason}</td>
                  <td style="color: var(--color-success); font-size: var(--font-size-xs);">${sug.expectedBenefit}</td>
                  <td><span class="status-badge ${sug.status}">${sug.statusLabel}</span></td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="showSuggestionDetail('${sug.id}')"><i class="fa-solid fa-eye"></i></button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ③ Tasks + Version Timeline -->
    <section class="optimization-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-list-check"></i> 优化任务管理</h2>
      </div>
      <div class="tasks-grid">
        ${data.tasks.map(task => `
          <div class="task-item">
            <div class="task-icon ${task.status}">
              <i class="fa-solid ${task.status === 'completed' ? 'fa-check' : task.status === 'in_progress' ? 'fa-spinner fa-spin' : 'fa-clock'}"></i>
            </div>
            <div class="task-content">
              <div class="task-name">${task.name}</div>
              <div class="task-meta">
                <span class="task-meta-item"><i class="fa-solid fa-cube"></i> ${task.capabilityName}</span>
                <span class="task-meta-item"><i class="fa-solid fa-user"></i> ${task.owner}</span>
                <span class="task-meta-item"><i class="fa-solid fa-calendar"></i> ${task.planEndDate}</span>
              </div>
            </div>
            <div class="task-progress-wrap">
              <div class="task-progress-bar">
                <div class="task-progress-fill ${task.status}" style="width: ${task.progress}%"></div>
              </div>
              <div class="task-progress-text">${task.progress}%</div>
            </div>
            <div class="task-actions">
              ${task.status === 'pending' ? `<button class="btn btn-primary btn-sm" onclick="startOptimization('${task.id}')"><i class="fa-solid fa-play"></i> 开始优化</button>` : ''}
              ${task.status === 'in_progress' ? `<button class="btn btn-secondary btn-sm" onclick="viewTaskDetail('${task.id}')"><i class="fa-solid fa-eye"></i> 查看</button>` : ''}
              ${task.status === 'completed' ? `<button class="btn btn-secondary btn-sm" onclick="viewTaskDetail('${task.id}')"><i class="fa-solid fa-eye"></i> 查看</button>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- ④ Version Timeline -->
    <section class="optimization-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-code-branch"></i> 版本演进</h2>
        <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">能力版本时间轴</span>
      </div>
      <div class="optimization-card">
        <div class="optimization-card-body">
          <div class="timeline-container">
            ${data.versions.map((ver, idx) => `
              <div class="timeline-item">
                <div class="timeline-icon"><i class="fa-solid fa-tag"></i></div>
                <div class="timeline-version">${ver.version}</div>
                <div class="timeline-capability">${ver.capabilityName}</div>
                <div class="timeline-date">${ver.publishedAt}</div>
                <div class="timeline-improvement">${ver.effectImprovement}</div>
                ${idx < data.versions.length - 1 ? '<div class="timeline-arrow"><i class="fa-solid fa-chevron-right"></i></div>' : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- ⑤ Comparison + ⑥ Insights -->
    <section class="optimization-section">
      <div class="two-col-analytics">
        <!-- Comparison -->
        <div>
          <div class="section-header-row">
            <h2 class="section-title-lg"><i class="fa-solid fa-code-compare"></i> 优化效果对比</h2>
          </div>
          <div class="comparison-grid">
            <div class="comparison-card">
              <div class="comparison-card-label before"><i class="fa-solid fa-arrow-left"></i> 优化前</div>
              <div class="comparison-metrics">
                <div class="comparison-metric">
                  <span class="comparison-metric-label">调用成功率</span>
                  <span class="comparison-metric-value">${data.comparison.before.successRate}%</span>
                </div>
                <div class="comparison-metric">
                  <span class="comparison-metric-label">响应时间</span>
                  <span class="comparison-metric-value">${data.comparison.before.responseTime}ms</span>
                </div>
                <div class="comparison-metric">
                  <span class="comparison-metric-label">满意度</span>
                  <span class="comparison-metric-value">${data.comparison.before.satisfaction}</span>
                </div>
                <div class="comparison-metric">
                  <span class="comparison-metric-label">单次调用成本</span>
                  <span class="comparison-metric-value">¥${data.comparison.before.costPerCall}</span>
                </div>
              </div>
            </div>
            <div class="comparison-card">
              <div class="comparison-card-label after"><i class="fa-solid fa-arrow-right"></i> 优化后</div>
              <div class="comparison-metrics">
                <div class="comparison-metric">
                  <span class="comparison-metric-label">调用成功率</span>
                  <span class="comparison-metric-value success">${data.comparison.after.successRate}%</span>
                </div>
                <div class="comparison-metric">
                  <span class="comparison-metric-label">响应时间</span>
                  <span class="comparison-metric-value success">${data.comparison.after.responseTime}ms</span>
                </div>
                <div class="comparison-metric">
                  <span class="comparison-metric-label">满意度</span>
                  <span class="comparison-metric-value success">${data.comparison.after.satisfaction}</span>
                </div>
                <div class="comparison-metric">
                  <span class="comparison-metric-label">单次调用成本</span>
                  <span class="comparison-metric-value success">¥${data.comparison.after.costPerCall}</span>
                </div>
              </div>
              <div class="comparison-improvement">
                <div class="improvement-item">
                  <span class="improvement-label">成功率提升</span>
                  <span class="improvement-value">${data.comparison.improvements.successRate}</span>
                </div>
                <div class="improvement-item">
                  <span class="improvement-label">响应时间降低</span>
                  <span class="improvement-value">${data.comparison.improvements.responseTime}</span>
                </div>
                <div class="improvement-item">
                  <span class="improvement-label">满意度提升</span>
                  <span class="improvement-value">${data.comparison.improvements.satisfaction}</span>
                </div>
                <div class="improvement-item">
                  <span class="improvement-label">成本降低</span>
                  <span class="improvement-value">${data.comparison.improvements.costPerCall}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Insights -->
        <div>
          <div class="section-header-row">
            <h2 class="section-title-lg"><i class="fa-solid fa-brain"></i> AI 运营洞察</h2>
          </div>
          <div class="insights-grid">
            ${data.insights.map(insight => `
              <div class="insight-card">
                <div class="insight-icon-wrap ${insight.type}">
                  <i class="fa-solid ${insight.icon}"></i>
                </div>
                <div class="insight-content">
                  <div class="insight-title">${insight.title}</div>
                  <div class="insight-desc">${insight.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- ⑦ Republish Flow -->
    <section class="optimization-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-rotate"></i> 重新发布</h2>
        <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">优化完成后的一键发布流程</span>
      </div>
      <div class="optimization-card">
        <div class="optimization-card-body">
          <div class="republish-flow">
            <div class="republish-step">
              <div class="republish-step-icon"><i class="fa-solid fa-check"></i></div>
              <div class="republish-step-label">优化完成</div>
              <div class="republish-step-desc">验证通过</div>
            </div>
            <div class="republish-arrow"><i class="fa-solid fa-arrow-right"></i></div>
            <div class="republish-step">
              <div class="republish-step-icon"><i class="fa-solid fa-code-branch"></i></div>
              <div class="republish-step-label">生成新版本</div>
              <div class="republish-step-desc">v2.6</div>
            </div>
            <div class="republish-arrow"><i class="fa-solid fa-arrow-right"></i></div>
            <div class="republish-step">
              <div class="republish-step-icon"><i class="fa-solid fa-rocket"></i></div>
              <div class="republish-step-label">重新发布</div>
              <div class="republish-step-desc">更新上线</div>
            </div>
            <div class="republish-arrow"><i class="fa-solid fa-arrow-right"></i></div>
            <div class="republish-step">
              <div class="republish-step-icon"><i class="fa-solid fa-store"></i></div>
              <div class="republish-step-label">能力市场更新</div>
              <div class="republish-step-desc">同步展示</div>
            </div>
            <div class="republish-arrow"><i class="fa-solid fa-arrow-right"></i></div>
            <div class="republish-step">
              <div class="republish-step-icon" style="background: #ECFDF5; color: #10B981;"><i class="fa-solid fa-check-circle"></i></div>
              <div class="republish-step-label">业务系统自动使用</div>
              <div class="republish-step-desc">最新版本</div>
            </div>
          </div>
          <div style="text-align: center; margin-top: var(--space-4);">
            <button class="btn btn-primary" onclick="handleRepublish()"><i class="fa-solid fa-rocket"></i> 一键发布新版本</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ⑧ History -->
    <section class="optimization-section">
      <div class="section-header-row">
        <h2 class="section-title-lg"><i class="fa-solid fa-history"></i> 优化历史</h2>
        <button class="btn btn-secondary btn-sm"><i class="fa-solid fa-download"></i> 导出</button>
      </div>
      <div class="optimization-card">
        <div class="optimization-card-body" style="padding: 0">
          <table class="history-table">
            <thead>
              <tr>
                <th>能力名称</th>
                <th>优化类型</th>
                <th>优化时间</th>
                <th>优化人</th>
                <th>结果</th>
                <th>版本号</th>
              </tr>
            </thead>
            <tbody>
              ${data.history.map(hist => `
                <tr>
                  <td><span class="font-medium text-primary">${hist.capabilityName}</span></td>
                  <td>${hist.optimizationType}</td>
                  <td>${hist.optimizedAt}</td>
                  <td>${hist.optimizer}</td>
                  <td><span class="result-badge ${hist.result === '成功' ? 'success' : 'failed'}">${hist.result}</span></td>
                  <td><span class="version-tag">${hist.version}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;

  document.getElementById('app-content').innerHTML = html;
}

/**
 * Show suggestion detail
 */
function showSuggestionDetail(id) {
  const data = getMockDataSync('optimize');
  const sug = data.suggestions.find(s => s.id === id);
  if (!sug) return;
  showModal('优化建议详情', `
    <div class="form-grid">
      <div class="form-group" style="grid-column: span 2;">
        <label class="form-label">建议类型</label>
        <div class="form-value"><span class="type-badge ${sug.type}">${sug.typeLabel}</span></div>
      </div>
      <div class="form-group">
        <label class="form-label">影响能力</label>
        <div class="form-value">${sug.capabilityName}</div>
      </div>
      <div class="form-group">
        <label class="form-label">优先级</label>
        <div class="form-value"><span class="priority-badge ${sug.priority}">${sug.priorityLabel}</span></div>
      </div>
      <div class="form-group" style="grid-column: span 2;">
        <label class="form-label">建议原因</label>
        <div class="form-value">${sug.reason}</div>
      </div>
      <div class="form-group" style="grid-column: span 2;">
        <label class="form-label">预计收益</label>
        <div class="form-value" style="color: var(--color-success);">${sug.expectedBenefit}</div>
      </div>
      <div class="form-group">
        <label class="form-label">状态</label>
        <div class="form-value"><span class="status-badge ${sug.status}">${sug.statusLabel}</span></div>
      </div>
      <div class="form-group">
        <label class="form-label">创建时间</label>
        <div class="form-value">${sug.createdAt}</div>
      </div>
    </div>
    <div style="margin-top: var(--space-5); display: flex; gap: var(--space-3);">
      <button class="btn btn-secondary" onclick="hideModal()">关闭</button>
      <button class="btn btn-primary" onclick="createTaskFromSuggestion('${sug.id}')"><i class="fa-solid fa-plus"></i> 创建优化任务</button>
    </div>
  `, false);
}

/**
 * Start optimization task
 */
function startOptimization(taskId) {
  showToast('优化任务已开始', 'success');
}

/**
 * View task detail
 */
function viewTaskDetail(taskId) {
  const data = getMockDataSync('optimize');
  const task = data.tasks.find(t => t.id === taskId);
  if (!task) return;
  showModal('任务详情', `
    <div class="form-grid">
      <div class="form-group" style="grid-column: span 2;">
        <label class="form-label">任务名称</label>
        <div class="form-value">${task.name}</div>
      </div>
      <div class="form-group">
        <label class="form-label">关联能力</label>
        <div class="form-value">${task.capabilityName}</div>
      </div>
      <div class="form-group">
        <label class="form-label">负责人</label>
        <div class="form-value">${task.owner}</div>
      </div>
      <div class="form-group">
        <label class="form-label">状态</label>
        <div class="form-value"><span class="status-badge ${task.status}">${task.statusLabel}</span></div>
      </div>
      <div class="form-group">
        <label class="form-label">计划完成</label>
        <div class="form-value">${task.planEndDate}</div>
      </div>
      <div class="form-group" style="grid-column: span 2;">
        <label class="form-label">当前进度</label>
        <div class="form-value">
          <div class="task-progress-bar" style="max-width: 300px; margin-bottom: var(--space-2);">
            <div class="task-progress-fill ${task.status}" style="width: ${task.progress}%"></div>
          </div>
          ${task.progress}%
        </div>
      </div>
    </div>
    <div style="margin-top: var(--space-5); display: flex; gap: var(--space-3);">
      <button class="btn btn-secondary" onclick="hideModal()">关闭</button>
    </div>
  `, false);
}

/**
 * Create task from suggestion
 */
function createTaskFromSuggestion(suggestionId) {
  hideModal();
  showToast('已创建优化任务', 'success');
}

/**
 * Handle republish
 */
function handleRepublish() {
  showModal('确认发布', `
    <div style="text-align: center; padding: var(--space-4) 0;">
      <div style="font-size: 48px; color: var(--color-success); margin-bottom: var(--space-4);">
        <i class="fa-solid fa-rocket"></i>
      </div>
      <div style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-2);">
        确认发布新版本？
      </div>
      <div style="color: var(--color-text-muted); font-size: var(--font-size-sm);">
        发布后，所有业务系统将自动使用最新版本。
      </div>
    </div>
  `, true);
  document.getElementById('modal-confirm').onclick = () => {
    hideModal();
    showToast('发布成功！', 'success');
  };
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
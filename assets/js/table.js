/* =====================================================
   AI Capability Open Platform - Table Utilities
   Data Table Operations & Pagination
   ===================================================== */

const Table = {
  /**
   * Create pagination controls
   */
  createPagination(options = {}) {
    const {
      page = 1,
      pageSize = 10,
      total = 0,
      onChange = () => {}
    } = options;

    const totalPages = Math.ceil(total / pageSize);
    const id = Utils.generateId('pagination');

    const container = document.createElement('div');
    container.className = 'table-pagination';
    container.id = id;

    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);

    let buttonsHtml = '';

    // Previous button
    buttonsHtml += `
      <button class="pagination-btn" data-action="prev" ${page === 1 ? 'disabled' : ''}>
        ‹
      </button>
    `;

    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    // First page
    if (startPage > 1) {
      buttonsHtml += `<button class="pagination-btn" data-page="1">1</button>`;
      if (startPage > 2) {
        buttonsHtml += `<span class="pagination-ellipsis">...</span>`;
      }
    }

    // Page range
    for (let i = startPage; i <= endPage; i++) {
      buttonsHtml += `
        <button class="pagination-btn ${i === page ? 'active' : ''}" data-page="${i}">
          ${i}
        </button>
      `;
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        buttonsHtml += `<span class="pagination-ellipsis">...</span>`;
      }
      buttonsHtml += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
    }

    // Next button
    buttonsHtml += `
      <button class="pagination-btn" data-action="next" ${page === totalPages ? 'disabled' : ''}>
        ›
      </button>
    `;

    container.innerHTML = `
      <div class="pagination-info">
        显示 ${start}-${end}，共 ${total} 条
      </div>
      <div class="pagination-controls">
        ${buttonsHtml}
      </div>
    `;

    // Event delegation
    container.addEventListener('click', e => {
      const btn = e.target.closest('.pagination-btn');
      if (!btn || btn.disabled) return;

      const action = btn.dataset.action;
      const newPage = btn.dataset.page
        ? parseInt(btn.dataset.page, 10)
        : page;

      if (action === 'prev' && page > 1) {
        onChange(page - 1);
      } else if (action === 'next' && page < totalPages) {
        onChange(page + 1);
      } else if (btn.dataset.page) {
        onChange(newPage);
      }
    });

    return container;
  },

  /**
   * Render empty state
   */
  renderEmpty(options = {}) {
    const {
      icon = '📭',
      title = '暂无数据',
      description = '',
      actionText = '',
      onAction = () => {}
    } = options;

    const wrapper = document.createElement('div');
    wrapper.className = 'table-empty';

    wrapper.innerHTML = `
      <div class="table-empty-icon">${icon}</div>
      <div class="table-empty-title">${title}</div>
      ${description ? `<div class="table-empty-desc">${description}</div>` : ''}
      ${actionText ? `<button class="btn btn-primary" data-action="empty-action">${actionText}</button>` : ''}
    `;

    if (actionText) {
      wrapper.querySelector('[data-action="empty-action"]').addEventListener('click', onAction);
    }

    return wrapper;
  },

  /**
   * Render loading state
   */
  renderLoading() {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-loading';

    wrapper.innerHTML = `
      <div class="table-loading-overlay">
        <div class="table-loading-spinner"></div>
      </div>
    `;

    return wrapper;
  },

  /**
   * Render skeleton rows
   */
  renderSkeleton(rows = 5, columns = 4) {
    const tbody = document.createElement('tbody');

    for (let i = 0; i < rows; i++) {
      const tr = document.createElement('tr');
      for (let j = 0; j < columns; j++) {
        const td = document.createElement('td');
        td.innerHTML = `<div class="skeleton skeleton-text" style="width: ${60 + Math.random() * 40}%"></div>`;
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }

    return tbody;
  },

  /**
   * Simple table sort
   */
  sort(table, columnIndex, direction = 'asc') {
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));

    const sorted = rows.sort((a, b) => {
      const aVal = a.cells[columnIndex]?.textContent.trim() || '';
      const bVal = b.cells[columnIndex]?.textContent.trim() || '';

      // Try numeric comparison
      const aNum = parseFloat(aVal);
      const bNum = parseFloat(bVal);

      if (!isNaN(aNum) && !isNaN(bNum)) {
        return direction === 'asc' ? aNum - bNum : bNum - aNum;
      }

      // String comparison
      return direction === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });

    sorted.forEach(row => tbody.appendChild(row));
  },

  /**
   * Get selected rows
   */
  getSelectedRows(table) {
    const checkboxes = table.querySelectorAll('tbody input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => {
      const row = cb.closest('tr');
      return row ? row.rowIndex : null;
    }).filter(Boolean);
  },

  /**
   * Select all rows
   */
  selectAll(table, checked) {
    const checkboxes = table.querySelectorAll('tbody input[type="checkbox"]');
    checkboxes.forEach(cb => {
      cb.checked = checked;
      const row = cb.closest('tr');
      if (row) {
        row.classList.toggle('selected', checked);
      }
    });
  },

  /**
   * Update table status cell
   */
  updateStatus(cell, status) {
    const statusMap = {
      draft: { text: '草稿', class: 'table-status-draft' },
      published: { text: '已发布', class: 'table-status-published' },
      running: { text: '运行中', class: 'table-status-running' },
      stopped: { text: '已停用', class: 'table-status-stopped' },
      success: { text: '成功', class: 'table-status-success' },
      failed: { text: '失败', class: 'table-status-failed' },
      pending: { text: '处理中', class: 'table-status-pending' },
      error: { text: '异常', class: 'table-status-error' }
    };

    const info = statusMap[status] || statusMap.draft;
    cell.className = `table-status ${info.class}`;
    cell.textContent = info.text;
  },

  /**
   * Export table to CSV
   */
  exportToCSV(table, filename = 'export.csv') {
    const rows = [];
    const headers = [];

    // Get headers
    table.querySelectorAll('thead th').forEach(th => {
      headers.push(th.textContent.trim());
    });

    // Get body rows
    table.querySelectorAll('tbody tr').forEach(tr => {
      const row = [];
      tr.querySelectorAll('td').forEach(td => {
        row.push(td.textContent.trim().replace(/,/g, ';'));
      });
      if (row.length) rows.push(row);
    });

    // Build CSV
    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Download
    Utils.downloadFile(csv, filename, 'text/csv');
  }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Table;
}
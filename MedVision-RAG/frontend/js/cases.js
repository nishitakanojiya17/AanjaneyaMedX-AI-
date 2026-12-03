/**
 * MedX AI — Case Management Module (Phase 5)
 */

import {
  getCases,
  saveCase,
  deleteCase,
  generateDemoId,
  pushNotification,
  showToast,
} from './storage-demo.js';

export function initCaseManagement(onCasesChanged) {
  const listEl = document.getElementById('casesGrid');
  const searchEl = document.getElementById('casesSearchInput');
  const statusEl = document.getElementById('casesStatusFilter');
  const sortEl = document.getElementById('casesSortSelect');
  const newCaseBtn = document.getElementById('openNewCaseModalBtn');

  const modal = document.getElementById('caseFormModal');
  const modalTitle = document.getElementById('caseFormModalTitle');
  const form = document.getElementById('caseForm');
  const closeBtn = document.getElementById('caseFormCloseBtn');
  const cancelBtn = document.getElementById('caseFormCancelBtn');

  if (!listEl) return;

  let editingCaseId = null;

  const openModal = (existingCase = null) => {
    editingCaseId = existingCase ? existingCase.id : null;
    if (modalTitle) {
      modalTitle.textContent = existingCase ? `Edit Demo Case (${existingCase.id})` : 'Create New Demo Case';
    }
    if (form) {
      form.caseTitle.value = existingCase?.caseTitle || '';
      form.patientName.value = existingCase?.patientName || '';
      form.patientAge.value = existingCase?.age || '';
      form.patientSex.value = existingCase?.sex || '';
      form.imageType.value = existingCase?.imageType || 'Chest X-ray (PA)';
      form.caseStatus.value = existingCase?.status || 'Draft';
      form.caseDesc.value = existingCase?.description || '';
      form.clinicalReport.value = existingCase?.clinicalReportText || '';
    }
    modal?.classList.add('is-open');
    modal?.setAttribute('aria-hidden', 'false');
  };

  const closeModal = () => {
    modal?.classList.remove('is-open');
    modal?.setAttribute('aria-hidden', 'true');
    editingCaseId = null;
  };

  newCaseBtn?.addEventListener('click', () => openModal(null));
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = form.caseTitle.value.trim();
    const patient = form.patientName.value.trim();
    if (!title || !patient) {
      showToast('Please enter both Case Title and Patient Display Name/Initials.', 'error');
      return;
    }

    const isNew = !editingCaseId;
    const caseId = editingCaseId || generateDemoId('CASE');
    const res = saveCase({
      id: caseId,
      caseTitle: title,
      patientName: patient,
      age: form.patientAge.value.trim(),
      sex: form.patientSex.value,
      imageType: form.imageType.value,
      status: form.caseStatus.value,
      description: form.caseDesc.value.trim(),
      clinicalReportText: form.clinicalReport.value.trim(),
    });

    if (!res.ok) {
      showToast(res.error || 'Failed to save case.', 'error');
      return;
    }

    if (isNew) {
      pushNotification(`New demo case created (${caseId})`, 'success');
      showToast(`Created demo case ${caseId}`, 'success');
    } else {
      showToast(`Updated demo case ${caseId}`, 'success');
    }

    closeModal();
    renderCases();
    onCasesChanged?.();
  });

  const renderCases = () => {
    const q = (searchEl?.value || '').trim().toLowerCase();
    const statusFilter = statusEl?.value || 'all';
    const sortBy = sortEl?.value || 'newest';

    let cases = getCases().filter((c) => {
      const matchQuery =
        !q ||
        c.id.toLowerCase().includes(q) ||
        (c.patientName || '').toLowerCase().includes(q) ||
        (c.caseTitle || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchQuery && matchStatus;
    });

    cases.sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'name') return (a.patientName || '').localeCompare(b.patientName || '');
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    if (cases.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state-box" style="grid-column: 1 / -1;">
          <span class="badge badge--demo-light">No Matching Cases</span>
          <h3 class="empty-state-box__title">No Demo Cases Found</h3>
          <p class="empty-state-box__desc">Create a new demo case or adjust your search and status filters.</p>
          <button type="button" class="btn btn--primary btn--sm" id="emptyCreateCaseBtn">Create Demo Case</button>
        </div>
      `;
      listEl.querySelector('#emptyCreateCaseBtn')?.addEventListener('click', () => openModal(null));
      return;
    }

    listEl.innerHTML = cases
      .map((c) => {
        const dateStr = new Date(c.createdAt).toLocaleDateString();
        const isCompleted = c.status === 'Completed';
        const thumb = c.imageThumbDataUrl
          ? `<img src="${c.imageThumbDataUrl}" alt="Thumbnail for ${escapeHtml(c.id)}" />`
          : `<span style="font-size:0.65rem; color:var(--cyan-300);">NO IMG</span>`;
        const badgeClass = isCompleted ? 'badge--teal' : 'badge--demo-light';
        const actionHref = isCompleted
          ? `upload.html?viewCase=${encodeURIComponent(c.id)}`
          : `upload.html?caseId=${encodeURIComponent(c.id)}`;
        const actionLabel = isCompleted ? 'View Results' : 'Upload / Analyze';

        return `
          <article class="case-card">
            <div>
              <div style="display:flex; gap:12px; align-items:flex-start; margin-bottom:12px;">
                <div class="case-thumb">${thumb}</div>
                <div style="min-width:0; flex:1;">
                  <div style="display:flex; justify-content:space-between; gap:6px; align-items:center; margin-bottom:4px;">
                    <span style="font-size:0.7rem; font-weight:700; color:var(--primary-700);">${escapeHtml(c.id)}</span>
                    <span class="badge ${badgeClass}">${escapeHtml(c.status)}</span>
                  </div>
                  <h3 style="font-size:var(--text-base); margin-bottom:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(c.caseTitle)}</h3>
                  <div style="font-size:var(--text-xs); color:var(--text-secondary);">
                    ${escapeHtml(c.patientName)}${c.age ? ` • ${escapeHtml(c.age)}y` : ''}${c.sex ? ` • ${escapeHtml(c.sex)}` : ''}
                  </div>
                </div>
              </div>
              <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:8px;">${escapeHtml(c.description || c.imageType)}</p>
              <div style="font-size:0.7rem; color:var(--text-muted);">Created: ${dateStr} • ${escapeHtml(c.imageType)}</div>
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:6px; padding-top:10px; border-top:1px solid var(--border-light);">
              <a href="${actionHref}" class="btn btn--primary btn--sm">${actionLabel}</a>
              <button type="button" class="btn btn--secondary btn--sm" data-edit-case="${escapeHtml(c.id)}">Edit</button>
              <button type="button" class="btn btn--ghost btn--sm" style="color:var(--error);" data-delete-case="${escapeHtml(c.id)}">Delete</button>
            </div>
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-edit-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = getCases().find((c) => c.id === btn.dataset.editCase);
        if (target) openModal(target);
      });
    });

    listEl.querySelectorAll('[data-delete-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.deleteCase;
        if (window.confirm(`Delete demo case ${id}? This removes it from browser localStorage.`)) {
          deleteCase(id);
          pushNotification(`Demo case deleted (${id})`, 'info');
          showToast(`Deleted case ${id}`, 'info');
          renderCases();
          onCasesChanged?.();
        }
      });
    });
  };

  searchEl?.addEventListener('input', renderCases);
  statusEl?.addEventListener('change', renderCases);
  sortEl?.addEventListener('change', renderCases);

  renderCases();
  return { renderCases };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

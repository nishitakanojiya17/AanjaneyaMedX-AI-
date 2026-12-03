/**
 * MedX AI — Interactive Case Comparison Module (Phase 5)
 * Side-by-side demonstration comparison of two completed demo cases.
 */

import { getCases } from './storage-demo.js';

export function initCaseComparison() {
  const selectA = document.getElementById('compareCaseA');
  const selectB = document.getElementById('compareCaseB');
  const container = document.getElementById('compareResultsContainer');

  if (!selectA || !selectB || !container) return;

  const renderComparison = () => {
    const completed = getCases().filter((c) => c.status === 'Completed');

    if (completed.length < 2) {
      selectA.innerHTML = '<option value="">Need 2 completed cases</option>';
      selectB.innerHTML = '<option value="">Need 2 completed cases</option>';
      container.innerHTML = `
        <div class="empty-state-box">
          <span class="badge badge--demo-light">Comparison Unavailable</span>
          <h3 class="empty-state-box__title">At Least Two Completed Demo Cases Required</h3>
          <p class="empty-state-box__desc">Complete two simulated analyses in the New Analysis workspace to compare them side by side.</p>
          <a href="upload.html" class="btn btn--primary btn--sm">Start New Analysis</a>
        </div>
      `;
      return;
    }

    const prevA = selectA.value || completed[0].id;
    const prevB = selectB.value || completed[1].id;

    const optionsHtml = completed
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.id)} — ${escapeHtml(c.patientName)}</option>`)
      .join('');

    selectA.innerHTML = optionsHtml;
    selectB.innerHTML = optionsHtml;
    selectA.value = completed.some((c) => c.id === prevA) ? prevA : completed[0].id;
    selectB.value = completed.some((c) => c.id === prevB) ? prevB : completed[1].id;

    const caseA = completed.find((c) => c.id === selectA.value);
    const caseB = completed.find((c) => c.id === selectB.value);
    if (!caseA || !caseB) return;

    const renderSide = (c, label) => `
      <div class="panel-card">
        <div class="panel-card__header">
          <div>
            <span class="badge badge--demo-light" style="margin-bottom:4px;">${label} • Demo</span>
            <h3 class="panel-card__title">${escapeHtml(c.caseTitle)}</h3>
            <div style="font-size:var(--text-xs); color:var(--text-muted);">${escapeHtml(c.id)} • ${escapeHtml(c.patientName)} • ${new Date(c.createdAt).toLocaleDateString()}</div>
          </div>
          ${c.imageThumbDataUrl ? `<div class="case-thumb"><img src="${c.imageThumbDataUrl}" alt="Thumbnail ${escapeHtml(c.id)}" /></div>` : ''}
        </div>
        <div style="display:flex; flex-direction:column; gap:10px; font-size:var(--text-xs); color:var(--text-secondary);">
          <div><strong style="color:var(--primary-900);">Simulated Findings:</strong><ul style="list-style:disc; padding-left:18px; margin-top:4px;">${(c.findingsSummary || ['Sample demo observation']).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul></div>
          <div><strong style="color:var(--primary-900);">Explanation Summary:</strong> ${escapeHtml(c.summaryText || 'Simulated explanation summary.')}</div>
          <div><strong style="color:var(--primary-900);">Available Evidence:</strong> ${escapeHtml(c.evidenceSummary || 'Illustrative image/report placeholders.')}</div>
        </div>
      </div>
    `;

    const sameImageType = caseA.imageType === caseB.imageType;
    container.innerHTML = `
      <div class="compare-grid" style="margin-bottom: var(--space-5);">
        ${renderSide(caseA, 'Case A')}
        ${renderSide(caseB, 'Case B')}
      </div>
      <div class="panel-card">
        <h3 class="panel-card__title" style="margin-bottom: 8px;">Structured Differences (Demo Only)</h3>
        <ul style="font-size:var(--text-xs); color:var(--text-secondary); list-style:disc; padding-left:18px; display:flex; flex-direction:column; gap:4px;">
          <li><strong>Image View Type:</strong> ${sameImageType ? `Both use ${escapeHtml(caseA.imageType)}` : `${escapeHtml(caseA.imageType)} vs. ${escapeHtml(caseB.imageType)}`}</li>
          <li><strong>Simulated Findings Count:</strong> ${(caseA.findingsSummary || []).length} vs. ${(caseB.findingsSummary || []).length} sample items</li>
          <li><strong>Note:</strong> Differences shown are illustrative metadata comparisons and do not indicate disease progression or treatment response.</li>
        </ul>
      </div>
    `;
  };

  selectA.addEventListener('change', renderComparison);
  selectB.addEventListener('change', renderComparison);
  renderComparison();

  return { renderComparison };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * MedX AI — Source Explorer & Source-to-Finding Mapping (Phase 4)
 */

import { explainabilityDemo } from './explainability-data.js';

export function initSourceExplorer() {
  const listEl = document.getElementById('advSourcesGrid');
  const mapTitle = document.getElementById('srcMapTitle');
  const mapConcept = document.getElementById('srcMapConcept');
  const mapFinding = document.getElementById('srcMapFinding');
  const mapExpl = document.getElementById('srcMapExpl');
  const mapNote = document.getElementById('srcMapNote');

  if (!listEl) return;

  const selectSource = (srcId) => {
    const src = explainabilityDemo.sources.find((s) => s.id === srcId);
    if (!src) return;

    listEl.querySelectorAll('[data-src-select]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.srcSelect === srcId);
    });

    if (mapTitle) mapTitle.textContent = `${src.title} (${src.organization})`;
    if (mapConcept) mapConcept.textContent = src.concept;
    if (mapFinding) mapFinding.textContent = src.findingId;
    if (mapExpl) mapExpl.textContent = src.explanationId;
    if (mapNote) mapNote.textContent = src.relationshipNote;
  };

  listEl.innerHTML = explainabilityDemo.sources
    .map(
      (s) => `
      <article class="panel-card">
        <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px;">
          <span class="badge badge--teal">${escapeHtml(s.badge)}</span>
          <span class="badge badge--demo-light">${escapeHtml(s.category)}</span>
        </div>
        <h3 style="font-size: var(--text-base); margin-bottom: 4px;">${escapeHtml(s.title)}</h3>
        <div style="font-size: var(--text-xs); font-weight: 600; color: var(--primary-700); margin-bottom: 8px;">${escapeHtml(s.organization)}</div>
        <p style="font-size: var(--text-xs); color: var(--text-secondary); margin-bottom: 12px;">${escapeHtml(s.description)}</p>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn--secondary btn--sm" data-src-select="${escapeHtml(s.id)}">Trace Mapping</button>
          <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm">Open External Link</a>
        </div>
      </article>
    `
    )
    .join('');

  listEl.querySelectorAll('[data-src-select]').forEach((btn) => {
    btn.addEventListener('click', () => selectSource(btn.dataset.srcSelect));
  });

  selectSource('SRC-01');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

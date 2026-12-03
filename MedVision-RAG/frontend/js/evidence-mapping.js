/**
 * MedX AI — Finding-to-Evidence Mapping & Traceability (Phase 4)
 */

import { explainabilityDemo } from './explainability-data.js';

export function initEvidenceMapping() {
  const findingsList = document.getElementById('evMapFindings');
  const connectedList = document.getElementById('evMapConnected');
  const traceChainsEl = document.getElementById('evTraceChains');
  const detailTitle = document.getElementById('evMapDetailTitle');
  const detailCategory = document.getElementById('evMapDetailCategory');
  const detailDesc = document.getElementById('evMapDetailDesc');
  const detailSource = document.getElementById('evMapDetailSource');

  if (!findingsList || !connectedList) return;

  const inspectItem = (itemId) => {
    const item = explainabilityDemo.evidenceItems[itemId];
    if (!item) return;

    if (detailTitle) detailTitle.textContent = `${item.id}: ${item.title}`;
    if (detailCategory) detailCategory.textContent = `${item.category} • ${item.evidenceType}`;
    if (detailDesc) detailDesc.textContent = item.description;
    if (detailSource) detailSource.textContent = `Source: ${item.source} • Linked Finding: ${item.findingId} • Demo Status: Simulated`;

    document.querySelectorAll('[data-ev-node-id]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.evNodeId === itemId);
    });
  };

  const selectFinding = (findingId) => {
    const f = explainabilityDemo.findings.find((item) => item.id === findingId);
    if (!f) return;

    findingsList.querySelectorAll('[data-map-finding]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mapFinding === findingId);
    });

    const ids = [f.imageEvidenceId, f.reportEvidenceId, f.knowledgeId, f.explanationId];
    connectedList.innerHTML = ids
      .map((id) => {
        const ev = explainabilityDemo.evidenceItems[id];
        if (!ev) return '';
        return `
          <button type="button" class="map-node-btn" data-ev-node-id="${escapeHtml(ev.id)}">
            <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:3px;">
              <span style="font-size: var(--text-xs); font-weight: 700; color: var(--primary-900);">${escapeHtml(ev.id)} — ${escapeHtml(ev.title)}</span>
              <span class="badge badge--demo-light" style="font-size:0.625rem;">${escapeHtml(ev.evidenceType)}</span>
            </div>
            <div style="font-size: 0.7rem; color: var(--text-secondary);">${escapeHtml(ev.category)}</div>
          </button>
        `;
      })
      .join('');

    connectedList.querySelectorAll('[data-ev-node-id]').forEach((btn) => {
      btn.addEventListener('click', () => inspectItem(btn.dataset.evNodeId));
    });

    inspectItem(f.imageEvidenceId);
  };

  // Render Findings List
  findingsList.innerHTML = explainabilityDemo.findings
    .map(
      (f) => `
      <button type="button" class="map-node-btn" data-map-finding="${escapeHtml(f.id)}">
        <div style="display:flex; justify-content:space-between; gap:8px;">
          <span style="font-size: var(--text-xs); font-weight: 700; color: var(--primary-900);">${escapeHtml(f.id)}: ${escapeHtml(f.title)}</span>
          <span class="badge badge--demo-light" style="font-size:0.625rem;">${escapeHtml(f.status)}</span>
        </div>
        <div style="font-size: 0.7rem; color: var(--text-secondary); margin-top:3px;">${escapeHtml(f.summary)}</div>
      </button>
    `
    )
    .join('');

  findingsList.querySelectorAll('[data-map-finding]').forEach((btn) => {
    btn.addEventListener('click', () => selectFinding(btn.dataset.mapFinding));
  });

  // Render Traceability Chains
  if (traceChainsEl) {
    traceChainsEl.innerHTML = explainabilityDemo.traceChains
      .map(
        (c) => `
        <div class="trace-chain">
          <button type="button" class="trace-pill" data-ev-node-id="${c.explanationId}">Explanation (${c.explanationId})</button>
          <span aria-hidden="true">&rarr;</span>
          <button type="button" class="trace-pill" data-trace-finding="${c.findingId}">Finding (${c.findingId})</button>
          <span aria-hidden="true">&rarr;</span>
          <button type="button" class="trace-pill" data-ev-node-id="${c.imageId}">Image (${c.imageId})</button>
          <span aria-hidden="true">+</span>
          <button type="button" class="trace-pill" data-ev-node-id="${c.reportId}">Report (${c.reportId})</button>
          <span aria-hidden="true">+</span>
          <button type="button" class="trace-pill" data-ev-node-id="${c.knowledgeId}">Knowledge (${c.knowledgeId})</button>
        </div>
      `
      )
      .join('');

    traceChainsEl.querySelectorAll('[data-ev-node-id]').forEach((btn) => {
      btn.addEventListener('click', () => inspectItem(btn.dataset.evNodeId));
    });
    traceChainsEl.querySelectorAll('[data-trace-finding]').forEach((btn) => {
      btn.addEventListener('click', () => selectFinding(btn.dataset.traceFinding));
    });
  }

  selectFinding('F-001');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

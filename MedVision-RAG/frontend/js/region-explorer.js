/**
 * MedX AI — Interactive Region Explorer (Phase 4)
 * Renders clickable & keyboard-accessible Region A, B, C overlays and details panel.
 */

import { explainabilityDemo } from './explainability-data.js';

export function initRegionExplorer() {
  const stage = document.getElementById('advStage');
  const listEl = document.getElementById('advRegionList');
  const detailTitle = document.getElementById('regionDetailTitle');
  const detailType = document.getElementById('regionDetailType');
  const detailDesc = document.getElementById('regionDetailDesc');
  const detailEv = document.getElementById('regionDetailEvidence');
  const detailLimit = document.getElementById('regionDetailLimitations');

  if (!stage || !listEl) return;

  // Clear existing region overlays
  stage.querySelectorAll('.adv-region-box').forEach((el) => el.remove());

  const selectRegion = (regionId) => {
    const region = explainabilityDemo.imageRegions.find((r) => r.id === regionId);
    if (!region) return;

    stage.querySelectorAll('.adv-region-box').forEach((box) => {
      box.classList.toggle('is-active', box.dataset.regionId === regionId);
      box.setAttribute('aria-pressed', String(box.dataset.regionId === regionId));
    });

    listEl.querySelectorAll('[data-region-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.regionBtn === regionId);
    });

    if (detailTitle) detailTitle.textContent = region.label;
    if (detailType) detailType.textContent = region.type;
    if (detailDesc) detailDesc.textContent = region.description;
    if (detailLimit) detailLimit.textContent = region.limitations;
    if (detailEv) {
      detailEv.innerHTML = region.associatedEvidence.map((e) => `<li>${escapeHtml(e)}</li>`).join('');
    }
  };

  // Create clickable SVG/DOM region boxes inside stage
  explainabilityDemo.imageRegions.forEach((r) => {
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'adv-region-box';
    box.dataset.regionId = r.id;
    box.setAttribute('aria-label', `Select ${r.label}`);
    box.setAttribute('aria-pressed', 'false');
    box.style.top = r.coords.top;
    box.style.left = r.coords.left;
    box.style.width = r.coords.width;
    box.style.height = r.coords.height;
    box.innerHTML = `<span class="adv-region-tag">${escapeHtml(r.id)}</span>`;
    box.addEventListener('click', (e) => {
      e.stopPropagation();
      selectRegion(r.id);
    });
    stage.appendChild(box);
  });

  // Render region selector list
  listEl.innerHTML = explainabilityDemo.imageRegions
    .map(
      (r) => `
      <button type="button" class="map-node-btn" data-region-btn="${escapeHtml(r.id)}">
        <div style="font-size: var(--text-xs); font-weight: 700; color: var(--primary-900);">${escapeHtml(r.label)}</div>
        <div style="font-size: 0.7rem; color: var(--text-muted);">${escapeHtml(r.type)}</div>
      </button>
    `
    )
    .join('');

  listEl.querySelectorAll('[data-region-btn]').forEach((btn) => {
    btn.addEventListener('click', () => selectRegion(btn.dataset.regionBtn));
  });

  // Select Region A by default
  selectRegion('Region A');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

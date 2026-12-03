/**
 * MedX AI — Multimodal Evidence Fusion & Contribution Visualization (Phase 4)
 */

import { explainabilityDemo } from './explainability-data.js';

export function initMultimodalFusion() {
  const barEl = document.getElementById('fusionStackedBar');
  const legendEl = document.getElementById('fusionLegend');
  const detailTitle = document.getElementById('fusionDetailTitle');
  const detailDesc = document.getElementById('fusionDetailDesc');

  const FUSION_DETAILS = {
    image: {
      title: 'Image Evidence (Chest X-ray)',
      desc: 'Provides spatial attention cues (e.g., Region A) from the simulated computer vision pipeline.',
    },
    report: {
      title: 'Report Evidence (Uploaded Document)',
      desc: 'Supplies extracted clinical phrasing (e.g., perihilar prominence) for direct alignment.',
    },
    knowledge: {
      title: 'Medical Knowledge Base (RAG)',
      desc: 'Retrieves plain-language definitions and anatomical context to clarify medical terms.',
    },
    fusion: {
      title: 'Multimodal Evidence Fusion',
      desc: 'Conceptually aligns visual regions, report text, and educational knowledge into one trace.',
    },
    explanation: {
      title: 'Demo Explanation Output',
      desc: 'Generates an understandable summary paired with explicit uncertainty and safety notes.',
    },
  };

  const selectFusionNode = (key) => {
    const info = FUSION_DETAILS[key];
    if (!info) return;
    document.querySelectorAll('[data-fusion-node]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fusionNode === key);
    });
    if (detailTitle) detailTitle.textContent = info.title;
    if (detailDesc) detailDesc.textContent = info.desc;
  };

  document.querySelectorAll('[data-fusion-node]').forEach((btn) => {
    btn.addEventListener('click', () => selectFusionNode(btn.dataset.fusionNode));
  });

  if (barEl) {
    barEl.innerHTML = explainabilityDemo.fusionDemo.contributions
      .map(
        (c) => `
        <div class="stacked-bar__seg" style="width: ${c.pct}%; background-color: ${c.color};" title="${escapeHtml(c.label)}: ${c.pct}% (Illustrative Demo Value)">
          ${c.pct}%
        </div>
      `
      )
      .join('');
  }

  if (legendEl) {
    legendEl.innerHTML = explainabilityDemo.fusionDemo.contributions
      .map(
        (c) => `
        <div style="display:flex; align-items:center; gap:8px; font-size:var(--text-xs); color:var(--text-secondary);">
          <span style="width:12px; height:12px; border-radius:3px; background:${c.color}; display:inline-block; flex-shrink:0;"></span>
          <span><strong>${escapeHtml(c.label)}:</strong> ${c.pct}% (Illustrative)</span>
        </div>
      `
      )
      .join('');
  }

  selectFusionNode('fusion');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

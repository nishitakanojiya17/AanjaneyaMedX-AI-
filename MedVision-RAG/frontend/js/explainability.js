/**
 * MedX AI — Phase 4 Explainability Center Coordinator
 * Wires sub-navigation, reusable accessible tooltips, and all Phase 4 modules.
 */

import { explainabilityDemo } from './explainability-data.js';
import { initAdvancedGradcamViewer } from './gradcam-viewer.js';
import { initRegionExplorer } from './region-explorer.js';
import { initEvidenceMapping } from './evidence-mapping.js';
import { initKnowledgeGraph } from './knowledge-graph.js';
import { initMultimodalFusion } from './multimodal-fusion.js';
import { initModelTransparency } from './transparency.js';
import { initSourceExplorer } from './source-explorer.js';
import { exportEvidenceSummary } from './evidence-export.js';

export function initExplainabilityCenter(xrayPreviewUrl) {
  // 1. Sub-navigation inside Explainability Center
  const subBtns = document.querySelectorAll('[data-explain-tab]');
  const subPanels = document.querySelectorAll('[data-explain-panel]');

  subBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.explainTab;
      subBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      subPanels.forEach((p) => {
        p.hidden = p.dataset.explainPanel !== target;
      });
    });
  });

  // 2. Initialize all Phase 4 sub-modules
  initAdvancedGradcamViewer(xrayPreviewUrl);
  initRegionExplorer();
  initEvidenceMapping();
  initKnowledgeGraph();
  initMultimodalFusion();
  initModelTransparency();
  initSourceExplorer();

  // 3. Export Evidence Summary
  document.getElementById('exportEvidenceSummaryBtn')?.addEventListener('click', exportEvidenceSummary);

  // 4. Accessible Reusable Tooltip System
  initExplainabilityTooltips();
}

function initExplainabilityTooltips() {
  const popover = document.getElementById('explainTooltipPopover');
  const popTitle = document.getElementById('tooltipPopTitle');
  const popSimple = document.getElementById('tooltipPopSimple');
  const popTech = document.getElementById('tooltipPopTech');
  if (!popover) return;

  const showTooltip = (trigger) => {
    const key = trigger.dataset.tooltip;
    const entry = explainabilityDemo.tooltips[key];
    if (!entry) return;

    if (popTitle) popTitle.textContent = key;
    if (popSimple) popSimple.textContent = entry.simple;
    if (popTech) popTech.textContent = entry.technical;

    const rect = trigger.getBoundingClientRect();
    popover.hidden = false;
    const top = Math.min(window.innerHeight - 170, rect.bottom + 8);
    const left = Math.max(12, Math.min(window.innerWidth - 332, rect.left));
    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
  };

  const hideTooltip = () => {
    popover.hidden = true;
  };

  document.querySelectorAll('[data-tooltip]').forEach((trigger) => {
    trigger.addEventListener('mouseenter', () => showTooltip(trigger));
    trigger.addEventListener('focus', () => showTooltip(trigger));
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (popover.hidden) showTooltip(trigger);
      else hideTooltip();
    });
    trigger.addEventListener('mouseleave', hideTooltip);
    trigger.addEventListener('blur', hideTooltip);
  });

  document.addEventListener('click', hideTooltip);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideTooltip();
  });
}

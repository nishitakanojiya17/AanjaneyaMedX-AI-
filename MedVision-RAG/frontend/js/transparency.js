/**
 * MedX AI — Model Transparency & Qualitative Scorecard (Phase 4)
 */

import { explainabilityDemo } from './explainability-data.js';

export function initModelTransparency() {
  const componentsEl = document.getElementById('transparencyComponents');
  const scorecardEl = document.getElementById('transparencyScorecard');

  if (componentsEl) {
    componentsEl.innerHTML = explainabilityDemo.modelTransparency.components
      .map(
        (c, idx) => `
        <article class="panel-card" style="padding: var(--space-5);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <h3 style="font-size: var(--text-base);">${escapeHtml(c.name)}</h3>
            <span class="badge ${c.status === 'Available in Demo' ? 'badge--teal' : 'badge--demo-light'}">${escapeHtml(c.status)}</span>
          </div>
          <p style="font-size: var(--text-xs); color: var(--text-secondary); margin-bottom: 10px;">${escapeHtml(c.purpose)}</p>
          <button type="button" class="btn btn--secondary btn--sm" data-trans-toggle="${idx}" aria-expanded="false">Details</button>
          <div id="trans-body-${idx}" hidden style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border-light); font-size: var(--text-xs); color: var(--text-secondary); display: flex; flex-direction: column; gap: 4px;">
            <div><strong>Input:</strong> ${escapeHtml(c.input)}</div>
            <div><strong>Output:</strong> ${escapeHtml(c.output)}</div>
            <div><strong>Limitations:</strong> ${escapeHtml(c.limitations)}</div>
          </div>
        </article>
      `
      )
      .join('');

    componentsEl.querySelectorAll('[data-trans-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const body = document.getElementById(`trans-body-${btn.dataset.transToggle}`);
        if (!body) return;
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        btn.textContent = expanded ? 'Details' : 'Hide';
        body.hidden = expanded;
      });
    });
  }

  if (scorecardEl) {
    scorecardEl.innerHTML = explainabilityDemo.modelTransparency.scorecard
      .map((row) => {
        let badgeStyle = 'background: var(--surface-soft); color: var(--text-secondary);';
        if (row.status === 'Available in Demo') badgeStyle = 'background: var(--success-soft); color: var(--teal-500);';
        if (row.status === 'Simulated') badgeStyle = 'background: var(--surface-cyan); color: var(--primary-700);';
        return `
          <tr>
            <td>${escapeHtml(row.category)}</td>
            <td><span class="badge" style="${badgeStyle}">${escapeHtml(row.status)}</span></td>
          </tr>
        `;
      })
      .join('');
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

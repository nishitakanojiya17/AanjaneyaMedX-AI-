/**
 * MedX AI — Evidence Summary Export (Phase 4)
 * Generates a print-friendly DEMONSTRATION EVIDENCE SUMMARY HTML file.
 */

import { demoAnalysis, recordDemoActivity } from './analysis-engine-demo.js';
import { explainabilityDemo } from './explainability-data.js';

export function exportEvidenceSummary() {
  const sessionId = demoAnalysis.sessionId || 'DEMO-SESSION';

  const chainsHtml = explainabilityDemo.traceChains
    .map(
      (c) => `
      <li>
        <strong>${escapeHtml(c.explanationId)}</strong> &rarr;
        Finding <strong>${escapeHtml(c.findingId)}</strong> &rarr;
        Image (<strong>${escapeHtml(c.imageId)}</strong>) +
        Report (<strong>${escapeHtml(c.reportId)}</strong>) +
        Knowledge (<strong>${escapeHtml(c.knowledgeId)}</strong>)
        [${escapeHtml(c.sourceTitle)}]
      </li>`
    )
    .join('');

  const regionsHtml = explainabilityDemo.imageRegions
    .map(
      (r) => `<li><strong>${escapeHtml(r.label)}:</strong> ${escapeHtml(r.description)} <em>(${escapeHtml(r.limitations)})</em></li>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>MedX AI — Demonstration Evidence Summary (${escapeHtml(sessionId)})</title>
  <style>
    body { font-family: Inter, Arial, sans-serif; color: #0B2239; max-width: 840px; margin: 32px auto; padding: 0 20px; line-height: 1.6; }
    .banner { background: #FFF6E5; border: 1px solid #E59A23; padding: 14px 16px; border-radius: 8px; font-size: 13px; margin-bottom: 24px; }
    h1 { color: #073B63; margin-bottom: 4px; }
    h2 { color: #0B628F; margin-top: 24px; border-bottom: 1px solid #d9e6f0; padding-bottom: 6px; }
    .meta { color: #536779; font-size: 13px; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div class="banner"><strong>DEMONSTRATION EVIDENCE SUMMARY — NOT A MEDICAL REPORT:</strong> ${escapeHtml(explainabilityDemo.disclaimer)}</div>
  <h1>MedX AI — Explainability &amp; Evidence Summary</h1>
  <div class="meta">Demo Session ID: ${escapeHtml(sessionId)} | Exported: ${new Date().toLocaleString()}</div>

  <h2>1. Illustrative Image Regions</h2>
  <ul>${regionsHtml}</ul>

  <h2>2. Finding-to-Evidence Traceability Chains (Simulated)</h2>
  <ul>${chainsHtml}</ul>

  <h2>3. Knowledge Graph Relationships</h2>
  <ul>${explainabilityDemo.knowledgeEdges.map((e) => `<li>${escapeHtml(e.from)} &rarr; ${escapeHtml(e.rel)} &rarr; ${escapeHtml(e.to)}</li>`).join('')}</ul>

  <h2>4. Educational Sources (Not Validated Clinical Citations)</h2>
  <ul>${explainabilityDemo.sources.map((s) => `<li><strong>${escapeHtml(s.title)}</strong> (${escapeHtml(s.organization)}) — ${escapeHtml(s.url)}</li>`).join('')}</ul>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `MedX-AI-Evidence-Summary-${sessionId}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  recordDemoActivity(`Evidence summary exported (${sessionId})`, 'Exported');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

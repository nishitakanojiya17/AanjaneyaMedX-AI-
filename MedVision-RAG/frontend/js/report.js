/**
 * MedX AI — Demo Report Generator (Phase 3)
 * Creates a downloadable HTML summary from simulated analysis data.
 */

import { demoAnalysis, recordDemoActivity } from './analysis-engine-demo.js';
import { getLanguage, t } from './i18n.js';

export function downloadDemoReport() {
  const lang = getLanguage();
  const isHi = lang === 'hi';
  const sessionId = demoAnalysis.sessionId || 'DEMO-SESSION';
  const filesList = demoAnalysis.files
    .map((f) => `<li><strong>${escapeHtml(f.type)}:</strong> ${escapeHtml(f.name)} (${escapeHtml(f.size)})</li>`)
    .join('');

  const findingsHtml = demoAnalysis.findings
    .map(
      (f) => `
      <div style="border: 1px solid #d5e3ee; border-radius: 10px; padding: 14px; margin-bottom: 12px;">
        <h3 style="margin: 0 0 6px; color: #073B63;">${escapeHtml(f.title)} <span style="font-size: 12px; color: #0B628F;">(${f.confidence}% Demo Indicator)</span></h3>
        <p style="margin: 0 0 6px;"><strong>Patient Explanation:</strong> ${escapeHtml(f.patientExplanation)}</p>
        <p style="margin: 0; font-size: 13px; color: #536779;"><strong>Limitations:</strong> ${escapeHtml(f.limitations)}</p>
      </div>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <title>MedX AI — ${escapeHtml(sessionId)}</title>
  <style>
    body { font-family: Inter, 'Noto Sans Devanagari', Arial, sans-serif; color: #0B2239; max-width: 820px; margin: 32px auto; padding: 0 20px; line-height: 1.65; }
    .banner { background: #FFF6E5; border: 1px solid #E59A23; padding: 12px 16px; border-radius: 8px; font-size: 13px; margin-bottom: 24px; font-weight: 700; }
    h1 { color: #073B63; margin-bottom: 4px; }
    .meta { color: #536779; font-size: 13px; margin-bottom: 24px; }
  </style>
</head>
<body>
  <div class="banner">${escapeHtml(t('demoReportBanner'))}</div>
  <h1>MedX AI — ${isHi ? 'सिम्युलेटेड विश्लेषण सारांश' : 'Simulated Analysis Summary'}</h1>
  <div class="meta">${isHi ? 'सत्र आईडी' : 'Session ID'}: ${escapeHtml(sessionId)} | ${isHi ? 'दिनांक' : 'Generated'}: ${new Date().toLocaleString()}</div>
  <h2>${isHi ? 'समीक्षित फ़ाइलें' : 'Files Reviewed'}</h2>
  <ul>${filesList}</ul>
  <h2>${isHi ? 'समग्र सारांश (सिम्युलेटेड)' : 'Overall Summary (Simulated)'}</h2>
  <p>${escapeHtml(demoAnalysis.summary.patient.overall)}</p>
  <h2>${isHi ? 'नमूना निष्कर्ष' : 'Sample Findings'}</h2>
  ${findingsHtml}
  <h2>${isHi ? 'सामान्य सावधानियाँ' : 'General Precautions'}</h2>
  <ul>${demoAnalysis.precautions.map((p) => `<li><strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.desc)}</li>`).join('')}</ul>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `MedX-AI-Demo-Report-${sessionId}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  recordDemoActivity(`Demo report generated (${sessionId})`, 'Exported');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

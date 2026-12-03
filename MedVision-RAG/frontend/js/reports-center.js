/**
 * MedX AI — Report Management Center Module (Phase 5)
 */

import {
  getReports,
  saveReport,
  deleteReport,
  pushNotification,
  showToast,
} from './storage-demo.js';
import { getLanguage, t } from './i18n.js';

export function initReportCenter(onReportsChanged) {
  const listEl = document.getElementById('reportsCenterGrid');
  const searchEl = document.getElementById('reportsSearchInput');
  const previewModal = document.getElementById('reportPreviewModal');
  const previewBody = document.getElementById('reportPreviewBody');
  const previewClose = document.getElementById('reportPreviewClose');
  const previewPrintBtn = document.getElementById('reportPreviewPrintBtn');
  const previewDownloadBtn = document.getElementById('reportPreviewDownloadBtn');

  if (!listEl) return;

  let activePreviewReport = null;

  const buildReportHtmlDoc = (r) => {
    const lang = getLanguage();
    const isHi = lang === 'hi';
    const bannerText = t('demoReportBanner');
    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(r.title)}</title>
  <style>
    body { font-family: Inter, 'Noto Sans Devanagari', Arial, sans-serif; color: #0B2239; max-width: 820px; margin: 32px auto; padding: 0 20px; line-height: 1.65; }
    .brand-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; padding-bottom: 12px; border-bottom: 2px solid #073B63; }
    .banner { background: #FFF6E5; border: 2px solid #E59A23; padding: 14px 16px; border-radius: 8px; font-size: 13px; margin-bottom: 24px; font-weight: 700; }
    h1 { color: #073B63; margin-bottom: 4px; }
    .meta { color: #536779; font-size: 13px; margin-bottom: 20px; }
    img.preview { max-width: 220px; border-radius: 8px; border: 1px solid #d5e3ee; }
  </style>
</head>
<body>
  <div class="brand-bar">
    <strong style="font-size: 20px; color: #073B63;">MedX AI <span style="color:#19B5D8;">• MedVision-RAG</span></strong>
    <span style="font-size: 12px; color: #536779;">${isHi ? 'प्रदर्शन रिपोर्ट' : 'Demonstration Report'}</span>
  </div>
  <div class="banner">${escapeHtml(bannerText)}</div>
  <h1>${escapeHtml(r.title)}</h1>
  <div class="meta">${isHi ? 'रिपोर्ट आईडी' : 'Report ID'}: ${escapeHtml(r.id)} | ${isHi ? 'केस आईडी' : 'Case ID'}: ${escapeHtml(r.caseId)} | ${isHi ? 'रोगी' : 'Patient Display'}: ${escapeHtml(r.patientName)} | ${isHi ? 'दिनांक' : 'Date'}: ${new Date(r.createdAt).toLocaleString()}</div>
  ${r.imageThumbDataUrl ? `<h2>${isHi ? 'अपलोड की गई छवि पूर्वावलोकन (डेमो)' : 'Uploaded Image Preview (Demo)'}</h2><img class="preview" src="${r.imageThumbDataUrl}" alt="Demo X-ray thumbnail" />` : ''}
  <h2>${isHi ? 'व्याख्यात्मकता सारांश (सिम्युलेटेड)' : 'Explainability Summary (Simulated)'}</h2>
  <p>${escapeHtml(r.summary)}</p>
  <h2>${isHi ? 'सिम्युलेटेड निष्कर्ष' : 'Simulated Findings'}</h2>
  <ul>${(r.findings || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
  <h2>${isHi ? 'साक्ष्य संदर्भ' : 'Evidence References'}</h2>
  <p>${escapeHtml(r.evidenceRef || 'Simulated multimodal evidence placeholders')}</p>
  <h2>${isHi ? 'सीमाएँ और सुरक्षा अस्वीकरण' : 'Limitations & Safety Disclaimer'}</h2>
  <p>${escapeHtml(r.limitations || 'MedX AI is an educational research prototype and does not provide medical diagnoses.')}</p>
</body>
</html>`;
  };

  const exportHtmlReport = (r) => {
    try {
      const html = buildReportHtmlDoc(r);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `MedX-AI-${r.caseId}-${r.id}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      pushNotification(`Demo report exported (${r.id})`, 'success');
      showToast(`Exported ${r.id}`, 'success');
    } catch {
      showToast('Export failed. Please try again.', 'error');
    }
  };

  const printReport = (r) => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      window.print();
      return;
    }
    win.document.write(buildReportHtmlDoc(r));
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  const openPreview = (r) => {
    activePreviewReport = r;
    if (previewBody) {
      previewBody.innerHTML = `
        <div class="results-disclaimer" style="margin-bottom: 16px;">
          <strong>DEMONSTRATION REPORT — NOT A MEDICAL DIAGNOSIS.</strong>
        </div>
        <div style="display:flex; gap:16px; align-items:flex-start; flex-wrap:wrap; margin-bottom:16px;">
          ${r.imageThumbDataUrl ? `<div class="case-thumb" style="width:90px; height:100px;"><img src="${r.imageThumbDataUrl}" alt="Report preview image" /></div>` : ''}
          <div style="flex:1; min-width:200px;">
            <div style="font-size:var(--text-xs); color:var(--text-muted);">${escapeHtml(r.id)} • Case ${escapeHtml(r.caseId)}</div>
            <h3 style="font-size:var(--text-lg); margin-bottom:4px;">${escapeHtml(r.title)}</h3>
            <div style="font-size:var(--text-xs); color:var(--text-secondary);">Patient: ${escapeHtml(r.patientName)} • ${new Date(r.createdAt).toLocaleString()}</div>
          </div>
        </div>
        <div style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:12px;">
          <strong style="color:var(--primary-900);">Summary:</strong> ${escapeHtml(r.summary)}
        </div>
        <div style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:12px;">
          <strong style="color:var(--primary-900);">Simulated Findings:</strong>
          <ul style="list-style:disc; padding-left:18px; margin-top:4px;">${(r.findings || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
        </div>
        <div style="font-size:0.72rem; color:var(--text-muted);">
          <strong>Evidence:</strong> ${escapeHtml(r.evidenceRef || 'Simulated')} <br />
          <strong>Limitations:</strong> ${escapeHtml(r.limitations || 'Simulated demo output only.')}
        </div>
      `;
    }
    previewModal?.classList.add('is-open');
    previewModal?.setAttribute('aria-hidden', 'false');
  };

  const closePreview = () => {
    previewModal?.classList.remove('is-open');
    previewModal?.setAttribute('aria-hidden', 'true');
  };

  previewClose?.addEventListener('click', closePreview);
  previewModal?.addEventListener('click', (e) => {
    if (e.target === previewModal) closePreview();
  });
  previewPrintBtn?.addEventListener('click', () => activePreviewReport && printReport(activePreviewReport));
  previewDownloadBtn?.addEventListener('click', () => activePreviewReport && exportHtmlReport(activePreviewReport));

  const renderReports = () => {
    const q = (searchEl?.value || '').trim().toLowerCase();
    const reports = getReports().filter(
      (r) => !q || r.title.toLowerCase().includes(q) || r.caseId.toLowerCase().includes(q)
    );

    if (reports.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state-box" style="grid-column: 1 / -1;">
          <span class="badge badge--demo-light">No Saved Reports</span>
          <h3 class="empty-state-box__title">No Demo Reports Available</h3>
          <p class="empty-state-box__desc">Run a simulated analysis and click "Save Demo Report" in the Results Dashboard to store it here.</p>
          <a href="upload.html" class="btn btn--primary btn--sm">Start New Analysis</a>
        </div>
      `;
      return;
    }

    listEl.innerHTML = reports
      .map(
        (r) => `
        <article class="case-card">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="font-size:0.7rem; font-weight:700; color:var(--primary-700);">${escapeHtml(r.id)} • ${escapeHtml(r.caseId)}</span>
              <span class="badge badge--demo-light">Demo Report</span>
            </div>
            <h3 style="font-size:var(--text-base); margin-bottom:4px;">${escapeHtml(r.title)}</h3>
            <div style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:8px;">
              Patient: ${escapeHtml(r.patientName)} • ${new Date(r.createdAt).toLocaleDateString()}
            </div>
            <p style="font-size:var(--text-xs); color:var(--text-secondary);">${escapeHtml(r.summary)}</p>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:6px; padding-top:10px; border-top:1px solid var(--border-light);">
            <button type="button" class="btn btn--primary btn--sm" data-rep-preview="${escapeHtml(r.id)}">Preview</button>
            <a href="upload.html?viewCase=${encodeURIComponent(r.caseId)}" class="btn btn--secondary btn--sm">Open Analysis</a>
            <button type="button" class="btn btn--secondary btn--sm" data-rep-rename="${escapeHtml(r.id)}">Rename</button>
            <button type="button" class="btn btn--ghost btn--sm" style="color:var(--error);" data-rep-delete="${escapeHtml(r.id)}">Delete</button>
          </div>
        </article>
      `
      )
      .join('');

    listEl.querySelectorAll('[data-rep-preview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rep = getReports().find((r) => r.id === btn.dataset.repPreview);
        if (rep) openPreview(rep);
      });
    });

    listEl.querySelectorAll('[data-rep-rename]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rep = getReports().find((r) => r.id === btn.dataset.repRename);
        if (!rep) return;
        const nextTitle = window.prompt('Rename demo report:', rep.title);
        if (nextTitle && nextTitle.trim()) {
          saveReport({ ...rep, title: nextTitle.trim() });
          showToast('Report renamed', 'success');
          renderReports();
          onReportsChanged?.();
        }
      });
    });

    listEl.querySelectorAll('[data-rep-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.repDelete;
        if (window.confirm(`Delete demo report ${id}?`)) {
          deleteReport(id);
          showToast(`Deleted report ${id}`, 'info');
          renderReports();
          onReportsChanged?.();
        }
      });
    });
  };

  searchEl?.addEventListener('input', renderReports);
  renderReports();
  return { renderReports };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

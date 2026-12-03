/**
 * MedX AI — Results Dashboard Controller (Phase 3)
 * Renders Patient Mode & Technical Mode, tabs, filters, findings accordion,
 * evidence explorer, glossary modal, precautions, and report generation.
 */

import { demoAnalysis, recordDemoActivity } from './analysis-engine-demo.js';
import { initImageViewer, highlightViewerRegion } from './image-viewer.js';
import { initDemoChat } from './chat-demo.js';
import { downloadDemoReport } from './report.js';
import { initExplainabilityCenter } from './explainability.js';
import {
  getUserProfile,
  saveReport,
  generateDemoId,
  createThumbnailDataUrl,
  pushNotification,
  showToast,
} from './storage-demo.js';

export function initResultsDashboard({ activeCase = null, files, onStartNewAnalysis }) {
  const userProfile = getUserProfile();
  let currentMode = userProfile.preferredMode === 'technical' ? 'technical' : 'patient';
  let findingFilter = 'all';
  let findingSearch = '';
  let evidenceFilter = 'all';

  recordDemoActivity(`Results viewed (${demoAnalysis.sessionId})`, 'Viewed');

  // Header metadata
  const sessionEl = document.getElementById('resSessionId');
  const dateEl = document.getElementById('resDate');
  const filesEl = document.getElementById('resFilesCount');
  if (sessionEl) sessionEl.textContent = demoAnalysis.sessionId;
  if (dateEl) dateEl.textContent = `${new Date().toLocaleDateString()} • ${demoAnalysis.completedAt || ''}`;
  if (filesEl) filesEl.textContent = `${demoAnalysis.files.length || 2} Files`;

  // Mode Segmented Control (Patient Mode vs Technical Mode)
  const modeButtons = document.querySelectorAll('[data-result-mode]');
  const renderModeDependentContent = () => {
    const s = demoAnalysis.summary[currentMode];
    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('sumOverall', s.overall);
    setEl('sumImage', s.image);
    setEl('sumReport', s.report);
    setEl('sumEvidence', s.evidence);

    const exp = demoAnalysis.explanations[currentMode];
    setEl('expWhatItMeans', exp.whatItMeans);
    setEl('expWhyItMatters', exp.whyItMatters);
    setEl('expWhatToKnow', exp.whatYouShouldKnow);

    const doctorList = document.getElementById('expDoctorList');
    if (doctorList) {
      doctorList.innerHTML = exp.discussWithDoctor.map((q) => `<li>${escapeHtml(q)}</li>`).join('');
    }

    const modeBadge = document.getElementById('modeStatusLabel');
    if (modeBadge) {
      modeBadge.textContent =
        currentMode === 'patient'
          ? 'Patient Mode: Plain-language explanations'
          : 'Technical Mode: Detailed terminology & pipeline view (Demo only)';
    }

    const techPanel = document.getElementById('technicalSpecsPanel');
    if (techPanel) {
      techPanel.hidden = currentMode !== 'technical';
    }

    renderFindings();
  };

  modeButtons.forEach((btn) => {
    const isCurrent = btn.dataset.resultMode === currentMode;
    btn.classList.toggle('is-active', isCurrent);
    btn.setAttribute('aria-pressed', String(isCurrent));
    btn.addEventListener('click', () => {
      modeButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      currentMode = btn.dataset.resultMode || 'patient';
      renderModeDependentContent();
    });
  });

  // Result Navigation Tabs + Keyboard Arrow Navigation
  const tabBtns = Array.from(document.querySelectorAll('[data-res-tab]'));
  const tabPanels = document.querySelectorAll('[data-res-panel]');
  const activateTab = (btn) => {
    const target = btn.dataset.resTab;
    tabBtns.forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    tabPanels.forEach((p) => {
      p.hidden = p.dataset.resPanel !== target;
    });
  };

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabBtns[(idx + 1) % tabBtns.length];
        next.focus();
        activateTab(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
        prev.focus();
        activateTab(prev);
      }
    });
  });

  // Circular Confidence Rings + Bars
  const ringsContainer = document.getElementById('confidenceRings');
  if (ringsContainer) {
    const circumference = 2 * Math.PI * 26;
    ringsContainer.innerHTML = demoAnalysis.confidence
      .map((c) => {
        const offset = circumference - (c.value / 100) * circumference;
        return `
          <div class="conf-ring-card">
            <svg class="conf-ring-svg" viewBox="0 0 64 64" aria-hidden="true">
              <circle class="conf-ring-bg" cx="32" cy="32" r="26"></circle>
              <circle class="conf-ring-fg" cx="32" cy="32" r="26"
                stroke-dasharray="${circumference.toFixed(1)}"
                stroke-dashoffset="${offset.toFixed(1)}"></circle>
            </svg>
            <div class="conf-ring-val">${c.value}%</div>
            <div class="conf-ring-label">${escapeHtml(c.label.replace(' (Demo)', ''))}</div>
          </div>
        `;
      })
      .join('');
  }

  const confContainer = document.getElementById('confidenceList');
  if (confContainer) {
    confContainer.innerHTML = demoAnalysis.confidence
      .map(
        (c) => `
        <div class="conf-row">
          <div class="conf-row__top">
            <span>${escapeHtml(c.label)}</span>
            <strong>${c.value}%</strong>
          </div>
          <div class="conf-row__bar" role="progressbar" aria-valuenow="${c.value}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(c.label)}">
            <div class="conf-row__fill" style="width: ${c.value}%"></div>
          </div>
        </div>
      `
      )
      .join('');
  }

  // Findings Render, Filter, Search, Accordion
  const findingsContainer = document.getElementById('findingsList');
  const renderFindings = () => {
    if (!findingsContainer) return;
    const filtered = demoAnalysis.findings.filter((f) => {
      const matchType = findingFilter === 'all' || f.evidenceType === findingFilter;
      const q = findingSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.shortSummary.toLowerCase().includes(q) ||
        f.patientExplanation.toLowerCase().includes(q);
      return matchType && matchSearch;
    });

    if (filtered.length === 0) {
      findingsContainer.innerHTML = `<div class="empty-state-box"><p class="empty-state-box__desc" style="margin-bottom:0;">No demo findings match your current filter or search.</p></div>`;
      return;
    }

    findingsContainer.innerHTML = filtered
      .map(
        (f) => `
        <article class="finding-card finding-card--${escapeHtml(f.evidenceType)}">
          <div class="finding-card__top">
            <div style="max-width: 640px;">
              <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
                <span class="badge badge--demo-light">${escapeHtml(f.status)}</span>
                <span class="badge badge--teal">${escapeHtml(f.evidenceLabel)}</span>
                <span class="badge" style="background: var(--info-soft); color: var(--info);">${f.confidence}% Demo Indicator</span>
              </div>
              <h3 class="finding-card__title">${escapeHtml(f.title)}</h3>
              <p class="finding-card__summary">${escapeHtml(f.shortSummary)}</p>
            </div>
            <button type="button" class="btn btn--secondary btn--sm" data-toggle-finding="${f.id}" aria-expanded="false">
              Details
            </button>
          </div>

          <div class="finding-card__body" id="finding-body-${f.id}" hidden>
            <div class="finding-detail-block">
              <h4>${currentMode === 'patient' ? 'Plain-Language Explanation' : 'Technical Explanation'}</h4>
              <p>${escapeHtml(currentMode === 'patient' ? f.patientExplanation : f.technicalExplanation)}</p>
            </div>
            <div class="finding-detail-block">
              <h4>Associated Evidence</h4>
              <p>${escapeHtml(f.associatedEvidence)}</p>
            </div>
            <div class="finding-detail-block">
              <h4>Limitations</h4>
              <p>${escapeHtml(f.limitations)}</p>
            </div>
            <div class="finding-detail-block">
              <h4>Uncertainty</h4>
              <p>${escapeHtml(f.uncertainty)}</p>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    findingsContainer.querySelectorAll('[data-toggle-finding]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const body = document.getElementById(`finding-body-${btn.dataset.toggleFinding}`);
        if (!body) return;
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        btn.textContent = expanded ? 'Details' : 'Hide Details';
        body.hidden = expanded;
      });
    });
  };

  document.querySelectorAll('[data-finding-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-finding-filter]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      findingFilter = btn.dataset.findingFilter || 'all';
      renderFindings();
    });
  });

  document.getElementById('findingSearchInput')?.addEventListener('input', (e) => {
    findingSearch = e.target.value || '';
    renderFindings();
  });

  // Image Viewer & Interactive Image Evidence Cards
  initImageViewer(files.xrayPreviewUrl);
  const imgEvGrid = document.getElementById('imageEvidenceList');
  if (imgEvGrid) {
    imgEvGrid.innerHTML = demoAnalysis.imageEvidence
      .map(
        (item) => `
        <button type="button" class="panel-card image-ev-card" data-region-card="${escapeHtml(item.id)}" style="padding: var(--space-5); text-align: left; width: 100%;">
          <span class="badge badge--demo-light" style="margin-bottom: 8px;">${escapeHtml(item.badge)}</span>
          <h3 style="font-size: var(--text-base); margin-bottom: 6px;">${escapeHtml(item.title)}</h3>
          <p style="font-size: var(--text-xs); color: var(--text-secondary);">${escapeHtml(item.description)}</p>
        </button>
      `
      )
      .join('');

    imgEvGrid.querySelectorAll('[data-region-card]').forEach((card) => {
      card.addEventListener('click', () => {
        const isAlready = card.classList.contains('is-active');
        imgEvGrid.querySelectorAll('[data-region-card]').forEach((c) => c.classList.remove('is-active'));
        if (isAlready) {
          highlightViewerRegion(null);
        } else {
          card.classList.add('is-active');
          highlightViewerRegion(card.dataset.regionCard);
        }
      });
    });
  }

  // Report Evidence Tab
  const reportFileLabel = document.getElementById('repSourceFile');
  const reportSampleEl = document.getElementById('repSampleText');
  const reportHighlightsEl = document.getElementById('repHighlights');
  const copyReportBtn = document.getElementById('copyReportTextBtn');
  if (reportFileLabel) reportFileLabel.textContent = files.reportName || 'Uploaded_Report.pdf';
  if (reportSampleEl) reportSampleEl.textContent = demoAnalysis.reportEvidence.sampleText;
  if (reportHighlightsEl) {
    reportHighlightsEl.innerHTML = demoAnalysis.reportEvidence.highlightedStatements
      .map(
        (st) => `
        <div class="highlight-statement">
          <div style="font-size: var(--text-sm); font-weight: 600; color: var(--primary-900);">"${escapeHtml(st.text)}"</div>
          <div style="font-size: var(--text-xs); color: var(--primary-700); margin-top: 2px;">${escapeHtml(st.note)}</div>
        </div>
      `
      )
      .join('');
  }
  copyReportBtn?.addEventListener('click', () => {
    navigator.clipboard?.writeText(demoAnalysis.reportEvidence.sampleText).then(() => {
      copyReportBtn.textContent = 'Copied!';
      setTimeout(() => (copyReportBtn.textContent = 'Copy Sample Text'), 1500);
    });
  });

  // Evidence Explorer Tab
  const evidenceGrid = document.getElementById('evidenceCardsGrid');
  const renderEvidenceCards = () => {
    if (!evidenceGrid) return;
    const list = demoAnalysis.evidenceItems.filter(
      (ev) => evidenceFilter === 'all' || ev.category === evidenceFilter
    );
    evidenceGrid.innerHTML = list
      .map(
        (ev) => `
        <article class="panel-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <span class="badge badge--teal">${escapeHtml(ev.type)}</span>
            <span class="badge badge--demo-light">${escapeHtml(ev.confidence)}</span>
          </div>
          <h3 style="font-size: var(--text-base); margin-bottom: 6px;">${escapeHtml(ev.finding)}</h3>
          <p style="font-size: var(--text-sm); color: var(--text-secondary); margin-bottom: 10px;">${escapeHtml(ev.explanation)}</p>
          <div style="font-size: var(--text-xs); color: var(--text-muted);">Source: ${escapeHtml(ev.source)} • ${escapeHtml(ev.reference)}</div>
        </article>
      `
      )
      .join('');
  };

  document.querySelectorAll('[data-evidence-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-evidence-filter]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      evidenceFilter = btn.dataset.evidenceFilter || 'all';
      renderEvidenceCards();
    });
  });

  // Interactive Diagram Nodes
  document.querySelectorAll('[data-diagram-filter]').forEach((node) => {
    node.addEventListener('click', () => {
      const cat = node.dataset.diagramFilter || 'all';
      evidenceFilter = cat;
      document.querySelectorAll('[data-evidence-filter]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.evidenceFilter === cat);
      });
      document.querySelectorAll('[data-diagram-filter]').forEach((n) => {
        n.classList.toggle('is-active', n === node);
      });
      renderEvidenceCards();
    });
  });

  // Medical Sources
  const sourcesGrid = document.getElementById('medicalSourcesGrid');
  if (sourcesGrid) {
    sourcesGrid.innerHTML = demoAnalysis.sources
      .map(
        (src) => `
        <article class="panel-card">
          <span class="badge badge--demo-light" style="margin-bottom: 8px;">${escapeHtml(src.type)}</span>
          <h3 style="font-size: var(--text-base); margin-bottom: 4px;">${escapeHtml(src.title)}</h3>
          <div style="font-size: var(--text-xs); font-weight: 600; color: var(--primary-700); margin-bottom: 8px;">${escapeHtml(src.organization)}</div>
          <p style="font-size: var(--text-xs); color: var(--text-secondary); margin-bottom: 10px;">${escapeHtml(src.description)}</p>
          <div style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 12px;">${escapeHtml(src.note)}</div>
          <a href="${src.url}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">Open External Source</a>
        </article>
      `
      )
      .join('');
  }

  // Medical Terminology Glossary Modal
  const glossaryChipsEl = document.getElementById('glossaryChips');
  const glossaryModal = document.getElementById('glossaryModal');
  const glossaryTitle = document.getElementById('glossaryModalTitle');
  const glossarySimple = document.getElementById('glossarySimple');
  const glossaryTech = document.getElementById('glossaryTech');
  const glossaryUsage = document.getElementById('glossaryUsage');

  if (glossaryChipsEl) {
    glossaryChipsEl.innerHTML = Object.keys(demoAnalysis.glossary)
      .map((term) => `<button type="button" class="glossary-chip" data-glossary-term="${escapeHtml(term)}">${escapeHtml(term)}</button>`)
      .join('');

    glossaryChipsEl.querySelectorAll('[data-glossary-term]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const term = btn.dataset.glossaryTerm;
        const entry = demoAnalysis.glossary[term];
        if (!entry || !glossaryModal) return;
        if (glossaryTitle) glossaryTitle.textContent = term;
        if (glossarySimple) glossarySimple.textContent = entry.simple;
        if (glossaryTech) glossaryTech.textContent = entry.technical;
        if (glossaryUsage) glossaryUsage.textContent = entry.usage;
        glossaryModal.classList.add('is-open');
        glossaryModal.setAttribute('aria-hidden', 'false');
      });
    });
  }

  const closeGlossary = () => {
    glossaryModal?.classList.remove('is-open');
    glossaryModal?.setAttribute('aria-hidden', 'true');
  };

  document.getElementById('glossaryCloseBtn')?.addEventListener('click', closeGlossary);
  glossaryModal?.addEventListener('click', (e) => {
    if (e.target === glossaryModal) closeGlossary();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && glossaryModal?.classList.contains('is-open')) {
      closeGlossary();
    }
  });

  // Precautions & Risk Awareness
  const precautionsGrid = document.getElementById('precautionsGrid');
  if (precautionsGrid) {
    precautionsGrid.innerHTML = demoAnalysis.precautions
      .map(
        (p) => `
        <div class="panel-card">
          <h3 style="font-size: var(--text-base); margin-bottom: 6px;">${escapeHtml(p.title)}</h3>
          <p style="font-size: var(--text-sm); color: var(--text-secondary);">${escapeHtml(p.desc)}</p>
        </div>
      `
      )
      .join('');
  }

  const riskGrid = document.getElementById('riskAwarenessGrid');
  if (riskGrid) {
    riskGrid.innerHTML = demoAnalysis.riskAwareness
      .map(
        (r) => `
        <div class="panel-card">
          <span class="badge badge--demo-light" style="margin-bottom: 8px;">Illustrative Educational Example</span>
          <h3 style="font-size: var(--text-base); margin-bottom: 6px;">${escapeHtml(r.title)}</h3>
          <p style="font-size: var(--text-sm); color: var(--text-secondary);">${escapeHtml(r.desc)}</p>
        </div>
      `
      )
      .join('');
  }

  // Save Demo Report to Report Center (localStorage)
  document.getElementById('saveDemoReportBtn')?.addEventListener('click', async () => {
    const repId = generateDemoId('REP');
    const thumb = await createThumbnailDataUrl(files.xrayPreviewUrl);
    const res = saveReport({
      id: repId,
      caseId: activeCase?.id || demoAnalysis.sessionId || 'DEMO-CASE',
      title: activeCase?.caseTitle ? `${activeCase.caseTitle} — Demo Report` : `Simulated Analysis Report (${demoAnalysis.sessionId})`,
      patientName: activeCase?.patientName || 'Demo Patient',
      imageThumbDataUrl: thumb,
      summary: demoAnalysis.summary[currentMode].overall,
      findings: demoAnalysis.findings.map((f) => `${f.title} (${f.confidence}% Demo)`),
      evidenceRef: 'IMG-001, REP-001, KN-001 (Simulated)',
      limitations: demoAnalysis.disclaimer,
    });
    if (!res.ok) {
      showToast(res.error || 'Could not save report.', 'error');
      return;
    }
    pushNotification(`Demo report saved (${repId})`, 'success');
    showToast(`Saved ${repId} to Report Center`, 'success');
  });

  // Report Download & Print
  document.getElementById('downloadDemoReportBtn')?.addEventListener('click', downloadDemoReport);
  document.getElementById('printDemoReportBtn')?.addEventListener('click', () => window.print());

  // Start New Analysis with confirmation
  document.getElementById('startNewAnalysisBtn')?.addEventListener('click', () => {
    if (window.confirm('Start a new analysis? This will reset the current simulated results and return to the upload workspace.')) {
      onStartNewAnalysis?.();
    }
  });

  renderModeDependentContent();
  renderEvidenceCards();
  initDemoChat();
  initExplainabilityCenter(files.xrayPreviewUrl);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * MedX AI — File Upload Workspace Engine (Phase 2)
 * Handles drag-and-drop, validation, in-memory preview, simulated upload progress,
 * remove/retry actions, and Analyze button state gating.
 * Never persists medical files to localStorage, sessionStorage, or cookies.
 */

import { startProcessingSimulation } from './processing.js';
import { initResultsDashboard } from './results.js';
import { demoAnalysis } from './analysis-engine-demo.js';
import {
  getCases,
  getCaseById,
  saveCase,
  generateDemoId,
  createThumbnailDataUrl,
  pushNotification,
  showToast,
} from './storage-demo.js';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB configurable limit

const ZONE_CONFIG = {
  xray: {
    label: 'Chest X-ray',
    allowedExtensions: ['.jpg', '.jpeg', '.png'],
    allowedMimeTypes: ['image/jpeg', 'image/png'],
    invalidMsg: 'Unsupported file type. Please upload a JPG or PNG image.',
  },
  report: {
    label: 'Medical Report',
    allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png'],
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    invalidMsg: 'Unsupported file type. Please upload a JPG, PNG or PDF.',
  },
};

export function initUploadWorkspace() {
  // In-memory only state
  const uploadState = {
    xray: { status: 'UPLOAD_EMPTY', file: null, previewUrl: null, timer: null },
    report: { status: 'UPLOAD_EMPTY', file: null, previewUrl: null, timer: null },
  };

  const analyzeBtn = document.getElementById('analyzeBtn');
  const analyzeHint = document.getElementById('analyzeHint');
  const checkXray = document.getElementById('checkXray');
  const checkXrayIcon = document.getElementById('checkXrayIcon');
  const checkReport = document.getElementById('checkReport');
  const checkReportIcon = document.getElementById('checkReportIcon');
  const stepUpload = document.getElementById('stepUpload');
  const stepReview = document.getElementById('stepReview');
  const stepReviewStatus = document.getElementById('stepReviewStatus');

  const readyModal = document.getElementById('uploadReadyModal');
  const readyMeta = document.getElementById('uploadReadyMeta');
  const readyClose = document.getElementById('uploadReadyClose');
  const readyDismiss = document.getElementById('uploadReadyDismiss');

  const skipReportCheck = document.getElementById('skipReportCheck');
  const caseSelect = document.getElementById('activeCaseSelect');
  const quickPatientInput = document.getElementById('quickPatientName');
  const quickTitleInput = document.getElementById('quickCaseTitle');

  const updateSummaryAndAnalyzeButton = () => {
    const xrayReady = uploadState.xray.status === 'UPLOAD_READY';
    const reportReady = uploadState.report.status === 'UPLOAD_READY' || Boolean(skipReportCheck?.checked);
    const bothReady = xrayReady && reportReady;

    if (checkXray && checkXrayIcon) {
      checkXray.classList.toggle('is-ready', xrayReady);
      checkXrayIcon.textContent = xrayReady ? '✓' : '○';
    }

    if (checkReport && checkReportIcon) {
      checkReport.classList.toggle('is-ready', reportReady);
      checkReportIcon.textContent = reportReady ? '✓' : '○';
    }

    if (stepUpload && stepReview && stepReviewStatus) {
      stepUpload.classList.toggle('is-complete', bothReady);
      stepUpload.classList.toggle('is-active', !bothReady);
      stepReview.classList.toggle('is-active', bothReady);
      stepReviewStatus.textContent = bothReady ? 'Ready for Phase 3' : 'Waiting for files';
    }

    if (analyzeBtn) {
      analyzeBtn.disabled = !bothReady;
    }

    if (analyzeHint) {
      analyzeHint.textContent = bothReady
        ? 'Both files validated. Ready to proceed to analysis.'
        : 'Upload both required files to start the analysis.';
    }
  };

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getExtension = (filename) => {
    const idx = filename.lastIndexOf('.');
    return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
  };

  const validateFile = (zoneKey, file) => {
    const cfg = ZONE_CONFIG[zoneKey];
    if (!file) return 'No file selected.';
    if (file.size === 0) return 'The selected file appears to be empty.';
    if (file.size > MAX_FILE_SIZE_BYTES) return 'File size exceeds the 10 MB limit.';

    const ext = getExtension(file.name);
    const extValid = cfg.allowedExtensions.includes(ext);
    const mimeValid = file.type ? cfg.allowedMimeTypes.includes(file.type) : true;

    if (!extValid || !mimeValid) {
      return cfg.invalidMsg;
    }

    return null;
  };

  const clearZonePreviewUrl = (zoneKey) => {
    const prevUrl = uploadState[zoneKey].previewUrl;
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
      uploadState[zoneKey].previewUrl = null;
    }
  };

  const setupZone = (zoneKey, ids) => {
    const dropzone = document.getElementById(ids.dropzone);
    const input = document.getElementById(ids.input);
    const chooseBtn = document.getElementById(ids.chooseBtn);
    const statusBox = document.getElementById(ids.statusBox);

    if (!dropzone || !input || !statusBox) return;

    const renderError = (message, allowRetry = false) => {
      statusBox.className = 'file-status-box is-visible is-error';
      statusBox.innerHTML = `
        <div style="font-size: var(--text-sm); font-weight: 700; color: var(--error); margin-bottom: 4px;">Upload Error</div>
        <p style="font-size: var(--text-xs); color: var(--text-primary); margin-bottom: 10px;">${escapeHtml(message)}</p>
        <div class="file-actions">
          ${allowRetry ? '<button type="button" class="btn btn--secondary btn--sm" data-action="retry">Retry</button>' : ''}
          <button type="button" class="btn btn--ghost btn--sm" data-action="remove">Remove File</button>
        </div>
      `;

      statusBox.querySelector('[data-action="remove"]')?.addEventListener('click', resetZone);
      statusBox.querySelector('[data-action="retry"]')?.addEventListener('click', () => {
        if (uploadState[zoneKey].file) {
          startSimulatedUpload(uploadState[zoneKey].file);
        }
      });
    };

    const resetZone = () => {
      if (uploadState[zoneKey].timer) {
        clearInterval(uploadState[zoneKey].timer);
        uploadState[zoneKey].timer = null;
      }
      clearZonePreviewUrl(zoneKey);
      uploadState[zoneKey].file = null;
      uploadState[zoneKey].status = 'UPLOAD_EMPTY';
      input.value = '';
      statusBox.className = 'file-status-box';
      statusBox.innerHTML = '';
      updateSummaryAndAnalyzeButton();
    };

    const startSimulatedUpload = (file) => {
      if (uploadState[zoneKey].timer) clearInterval(uploadState[zoneKey].timer);
      clearZonePreviewUrl(zoneKey);

      const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png)$/i.test(file.name);
      const previewUrl = isImage ? URL.createObjectURL(file) : null;
      uploadState[zoneKey].file = file;
      uploadState[zoneKey].previewUrl = previewUrl;
      uploadState[zoneKey].status = 'UPLOADING';
      updateSummaryAndAnalyzeButton();

      const extLabel = getExtension(file.name).replace('.', '').toUpperCase() || 'FILE';
      const sizeLabel = formatBytes(file.size);
      const thumbHtml = previewUrl
        ? `<img src="${previewUrl}" alt="Preview of ${escapeHtml(file.name)}" />`
        : `<span style="font-size: 0.7rem; font-weight: 800; color: var(--primary-700);">${escapeHtml(extLabel)}</span>`;

      statusBox.className = 'file-status-box is-visible';
      statusBox.innerHTML = `
        <div class="file-preview-row">
          <div class="file-thumb">${thumbHtml}</div>
          <div class="file-meta">
            <div class="file-meta__name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</div>
            <div class="file-meta__sub">${escapeHtml(extLabel)} • ${escapeHtml(sizeLabel)} • <span data-status-text>Uploading 0%</span></div>
          </div>
        </div>
        <div class="file-progress">
          <div class="file-progress__bar"><div class="file-progress__fill" data-progress-fill></div></div>
        </div>
        <div class="file-actions">
          <button type="button" class="btn btn--ghost btn--sm" data-action="remove">Remove File</button>
        </div>
      `;

      statusBox.querySelector('[data-action="remove"]')?.addEventListener('click', resetZone);

      const fillEl = statusBox.querySelector('[data-progress-fill]');
      const statusTextEl = statusBox.querySelector('[data-status-text]');
      let progress = 0;

      uploadState[zoneKey].timer = setInterval(() => {
        progress = Math.min(progress + 20, 100);
        if (fillEl) fillEl.style.width = `${progress}%`;
        if (statusTextEl) {
          statusTextEl.textContent = progress < 100 ? `Uploading ${progress}%` : '✓ Upload Successful';
        }

        if (progress >= 100) {
          clearInterval(uploadState[zoneKey].timer);
          uploadState[zoneKey].timer = null;
          uploadState[zoneKey].status = 'UPLOAD_READY';
          statusBox.classList.add('is-success');
          updateSummaryAndAnalyzeButton();
        }
      }, 110);
    };

    const handleFileSelection = (file) => {
      const error = validateFile(zoneKey, file);
      if (error) {
        uploadState[zoneKey].status = 'INVALID_FILE';
        uploadState[zoneKey].file = null;
        clearZonePreviewUrl(zoneKey);
        renderError(error, false);
        updateSummaryAndAnalyzeButton();
        return;
      }
      startSimulatedUpload(file);
    };

    // Click to browse
    chooseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      input.click();
    });

    dropzone.addEventListener('click', () => input.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });

    input.addEventListener('change', () => {
      if (input.files && input.files[0]) {
        handleFileSelection(input.files[0]);
      }
    });

    // Drag and Drop events
    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('is-dragover');
      });
    });

    dropzone.addEventListener('drop', (e) => {
      const droppedFiles = e.dataTransfer?.files;
      if (droppedFiles && droppedFiles[0]) {
        handleFileSelection(droppedFiles[0]);
      }
    });
  };

  setupZone('xray', {
    dropzone: 'xrayDropzone',
    input: 'xrayInput',
    chooseBtn: 'xrayChooseBtn',
    statusBox: 'xrayStatusBox',
  });

  setupZone('report', {
    dropzone: 'reportDropzone',
    input: 'reportInput',
    chooseBtn: 'reportChooseBtn',
    statusBox: 'reportStatusBox',
  });

  skipReportCheck?.addEventListener('change', updateSummaryAndAnalyzeButton);

  // Populate Demo Case Selector
  const populateCaseSelector = () => {
    if (!caseSelect) return;
    const cases = getCases().filter((c) => c.status !== 'Archived');
    caseSelect.innerHTML =
      '<option value="__new__">+ Create New Demo Case Profile</option>' +
      cases
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.id)} — ${escapeHtml(c.patientName)} (${escapeHtml(c.status)})</option>`)
        .join('');
  };
  populateCaseSelector();

  const urlParams = new URLSearchParams(window.location.search);
  const paramCaseId = urlParams.get('caseId');
  const viewCaseId = urlParams.get('viewCase');
  if (paramCaseId && caseSelect) {
    caseSelect.value = paramCaseId;
    const existing = getCaseById(paramCaseId);
    if (existing) {
      if (quickPatientInput) quickPatientInput.value = existing.patientName || '';
      if (quickTitleInput) quickTitleInput.value = existing.caseTitle || '';
    }
  }

  const uploadWorkspaceView = document.getElementById('uploadWorkspaceView');
  const processingView = document.getElementById('processingView');
  const resultsView = document.getElementById('resultsView');
  const stepAnalyze = document.getElementById('stepAnalyze');
  const stepAnalyzeStatus = document.getElementById('stepAnalyzeStatus');
  const stepResults = document.getElementById('stepResults');
  const stepResultsStatus = document.getElementById('stepResultsStatus');
  const procFilesModal = document.getElementById('procFilesModal');

  const showView = (viewName) => {
    if (uploadWorkspaceView) uploadWorkspaceView.hidden = viewName !== 'upload';
    if (processingView) processingView.hidden = viewName !== 'processing';
    if (resultsView) resultsView.hidden = viewName !== 'results';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProcFilesModal = () => {
    procFilesModal?.classList.remove('is-open');
    procFilesModal?.setAttribute('aria-hidden', 'true');
  };

  document.getElementById('procFilesClose')?.addEventListener('click', closeProcFilesModal);
  procFilesModal?.addEventListener('click', (e) => {
    if (e.target === procFilesModal) closeProcFilesModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && procFilesModal?.classList.contains('is-open')) {
      closeProcFilesModal();
    }
  });

  const resetAllUploads = () => {
    ['xray', 'report'].forEach((k) => {
      if (uploadState[k].timer) clearInterval(uploadState[k].timer);
      clearZonePreviewUrl(k);
      uploadState[k].file = null;
      uploadState[k].status = 'UPLOAD_EMPTY';
    });
    const xInput = document.getElementById('xrayInput');
    const rInput = document.getElementById('reportInput');
    const xBox = document.getElementById('xrayStatusBox');
    const rBox = document.getElementById('reportStatusBox');
    if (xInput) xInput.value = '';
    if (rInput) rInput.value = '';
    if (xBox) { xBox.className = 'file-status-box'; xBox.innerHTML = ''; }
    if (rBox) { rBox.className = 'file-status-box'; rBox.innerHTML = ''; }
    if (stepAnalyze) { stepAnalyze.classList.add('is-locked'); stepAnalyze.classList.remove('is-active', 'is-complete'); }
    if (stepAnalyzeStatus) stepAnalyzeStatus.textContent = 'Locked';
    if (stepResults) { stepResults.classList.add('is-locked'); stepResults.classList.remove('is-active', 'is-complete'); }
    if (stepResultsStatus) stepResultsStatus.textContent = 'Locked';
    updateSummaryAndAnalyzeButton();
    showView('upload');
  };

  // Revisit an already completed demo case directly
  if (viewCaseId) {
    const savedCase = getCaseById(viewCaseId);
    if (!savedCase) {
      showToast(`Case ${viewCaseId} was not found or was deleted.`, 'error');
    } else {
      demoAnalysis.sessionId = savedCase.id;
      demoAnalysis.completedAt = new Date(savedCase.updatedAt || savedCase.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      demoAnalysis.files = [
        { type: 'Chest X-ray', name: savedCase.imageName || 'demo-xray.png', size: 'Saved Demo' },
        { type: 'Medical Report', name: savedCase.reportName || 'Optional clinical note', size: 'Saved Demo' },
      ];
      if (stepUpload) { stepUpload.classList.add('is-complete'); stepUpload.classList.remove('is-active'); }
      if (stepReview) { stepReview.classList.add('is-complete'); }
      if (stepAnalyze) { stepAnalyze.classList.remove('is-locked'); stepAnalyze.classList.add('is-complete'); }
      if (stepAnalyzeStatus) stepAnalyzeStatus.textContent = 'Complete';
      if (stepResults) { stepResults.classList.remove('is-locked'); stepResults.classList.add('is-active'); }
      if (stepResultsStatus) stepResultsStatus.textContent = 'Revisited';
      showView('results');
      initResultsDashboard({
        activeCase: savedCase,
        files: {
          xrayName: savedCase.imageName || 'demo-xray.png',
          xrayPreviewUrl: savedCase.imageThumbDataUrl || null,
          reportName: savedCase.reportName || 'Optional clinical note',
        },
        onStartNewAnalysis: resetAllUploads,
      });
      return;
    }
  }

  analyzeBtn?.addEventListener('click', () => {
    const reportReady = uploadState.report.status === 'UPLOAD_READY' || Boolean(skipReportCheck?.checked);
    if (uploadState.xray.status !== 'UPLOAD_READY' || !reportReady) {
      return;
    }

    const selectedCaseId = caseSelect?.value;
    const isNewCase = !selectedCaseId || selectedCaseId === '__new__';
    const activeCaseId = isNewCase ? generateDemoId('CASE') : selectedCaseId;
    const existingCase = isNewCase ? null : getCaseById(activeCaseId);
    const patientName = (quickPatientInput?.value || '').trim() || existingCase?.patientName || 'Demo Patient';
    const caseTitle = (quickTitleInput?.value || '').trim() || existingCase?.caseTitle || `Chest X-ray Analysis (${activeCaseId})`;

    const fileBundle = {
      xrayName: uploadState.xray.file?.name || 'chest-xray.png',
      xraySize: formatBytes(uploadState.xray.file?.size || 0),
      xrayPreviewUrl: uploadState.xray.previewUrl,
      reportName: uploadState.report.file?.name || 'Optional report skipped',
      reportSize: uploadState.report.file ? formatBytes(uploadState.report.file.size) : '—',
    };

    pushNotification(`Files uploaded for ${activeCaseId}`, 'info');

    if (stepReview) { stepReview.classList.remove('is-active'); stepReview.classList.add('is-complete'); }
    if (stepAnalyze) { stepAnalyze.classList.remove('is-locked'); stepAnalyze.classList.add('is-active'); }
    if (stepAnalyzeStatus) stepAnalyzeStatus.textContent = 'Running Demo';

    showView('processing');

    startProcessingSimulation({
      files: fileBundle,
      onComplete: async () => {
        const thumbDataUrl = await createThumbnailDataUrl(fileBundle.xrayPreviewUrl);
        const savedObj = {
          id: activeCaseId,
          caseTitle,
          description: existingCase?.description || 'Simulated multimodal chest X-ray analysis.',
          patientName,
          age: existingCase?.age || '',
          sex: existingCase?.sex || '',
          imageType: existingCase?.imageType || 'Chest X-ray (PA)',
          clinicalReportText: existingCase?.clinicalReportText || '',
          imageName: fileBundle.xrayName,
          reportName: fileBundle.reportName,
          imageThumbDataUrl: thumbDataUrl,
          status: 'Completed',
          summaryText: demoAnalysis.summary.patient.overall,
          findingsSummary: demoAnalysis.findings.map((f) => `${f.title} (${f.confidence}% Demo)`),
          evidenceSummary: 'Image Evidence (IMG-001) + Report Evidence (REP-001) + Knowledge (KN-001)',
        };
        saveCase(savedObj);
        demoAnalysis.sessionId = activeCaseId;
        pushNotification(`Simulated analysis completed (${activeCaseId})`, 'success');

        if (stepAnalyze) { stepAnalyze.classList.remove('is-active'); stepAnalyze.classList.add('is-complete'); }
        if (stepAnalyzeStatus) stepAnalyzeStatus.textContent = 'Complete';
        if (stepResults) { stepResults.classList.remove('is-locked'); stepResults.classList.add('is-active'); }
        if (stepResultsStatus) stepResultsStatus.textContent = 'Available';
        showView('results');
        initResultsDashboard({
          activeCase: savedObj,
          files: fileBundle,
          onStartNewAnalysis: resetAllUploads,
        });
      },
      onCancel: () => {
        if (stepAnalyze) { stepAnalyze.classList.add('is-locked'); stepAnalyze.classList.remove('is-active'); }
        if (stepAnalyzeStatus) stepAnalyzeStatus.textContent = 'Locked';
        updateSummaryAndAnalyzeButton();
        showView('upload');
      },
      onResetDemo: resetAllUploads,
    });
  });

  updateSummaryAndAnalyzeButton();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

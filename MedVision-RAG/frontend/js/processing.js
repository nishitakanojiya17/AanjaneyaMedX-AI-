/**
 * MedX AI — AI Processing Simulation Controller (Phase 3)
 * Runs the 8-step sequential demonstration workflow (~9.6s total).
 */

import {
  ANALYSIS_STATES,
  demoAnalysis,
  recordDemoAnalysisCompleted,
} from './analysis-engine-demo.js';

const PROCESSING_STEPS = [
  { title: 'Validating Uploaded Files', desc: 'Checking file format and availability.', node: 'vision' },
  { title: 'Processing Medical Image', desc: 'Preparing the chest X-ray for the demonstration workflow.', node: 'vision' },
  { title: 'Visual Analysis', desc: 'Simulating the identification of image regions for demonstration purposes.', node: 'vision' },
  { title: 'Understanding Medical Report', desc: 'Simulating document extraction and medical terminology processing.', node: 'report' },
  { title: 'Retrieving Medical Knowledge', desc: 'Demonstrating the conceptual retrieval of relevant medical information.', node: 'rag' },
  { title: 'Connecting Evidence', desc: 'Demonstrating the connection between image evidence, report evidence and medical information.', node: 'fusion' },
  { title: 'Preparing Patient-Friendly Explanation', desc: 'Simulating the generation of an understandable explanation.', node: 'fusion' },
  { title: 'Preparing Results Dashboard', desc: 'Organizing the demonstration findings and visualizations.', node: 'fusion' },
];

export function startProcessingSimulation({ files, onComplete, onCancel, onResetDemo }) {
  let state = ANALYSIS_STATES.PROCESSING;
  let timerId = null;
  let currentStepIdx = 0;

  const progressFill = document.getElementById('procProgressFill');
  const progressPct = document.getElementById('procProgressPct');
  const currentStepTitle = document.getElementById('procCurrentStepTitle');
  const stepsCounter = document.getElementById('procStepsCounter');
  const etaText = document.getElementById('procEtaText');
  const stepsListEl = document.getElementById('procStepsList');
  const xrayContainer = document.getElementById('procXrayFrame');
  const completionCard = document.getElementById('procCompletionCard');
  const errorCard = document.getElementById('procErrorCard');
  const completionMeta = document.getElementById('procCompletionMeta');
  const viewResultsBtn = document.getElementById('procViewResultsBtn');
  const cancelBtn = document.getElementById('procCancelBtn');
  const viewFilesBtn = document.getElementById('procViewFilesBtn');

  if (completionCard) completionCard.hidden = true;
  if (errorCard) errorCard.hidden = true;

  // Render uploaded X-ray thumbnail or fallback SVG in central scanner
  if (xrayContainer) {
    const existingImg = xrayContainer.querySelector('img');
    if (existingImg) existingImg.remove();
    if (files.xrayPreviewUrl) {
      const img = document.createElement('img');
      img.src = files.xrayPreviewUrl;
      img.alt = 'Uploaded chest X-ray preview';
      xrayContainer.appendChild(img);
    }
  }

  // Render 8 steps
  if (stepsListEl) {
    stepsListEl.innerHTML = PROCESSING_STEPS.map(
      (step, idx) => `
      <div class="proc-step" data-proc-step="${idx}">
        <div class="proc-step__left">
          <span class="proc-step__icon" data-step-icon>${idx + 1}</span>
          <div>
            <div class="proc-step__title">${step.title}</div>
            <div class="proc-step__desc">${step.desc}</div>
          </div>
        </div>
        <span class="proc-step__status" data-step-status>Pending</span>
      </div>
    `
    ).join('');
  }

  const updateUIForStep = (idx, pct) => {
    if (progressFill) progressFill.style.width = `${pct}%`;
    const barWrap = progressFill?.parentElement;
    if (barWrap) barWrap.setAttribute('aria-valuenow', String(pct));
    if (progressPct) progressPct.textContent = `${pct}%`;
    if (stepsCounter) stepsCounter.textContent = `${Math.min(idx, 8)} of 8 Steps Completed`;
    if (etaText) {
      const remaining = Math.max(0, Math.ceil(((100 - pct) / 100) * 9));
      etaText.textContent = pct >= 100 ? 'Complete' : `~${remaining}s remaining (simulated)`;
    }

    const activeStep = PROCESSING_STEPS[Math.min(idx, PROCESSING_STEPS.length - 1)];
    if (currentStepTitle && activeStep) {
      currentStepTitle.textContent = pct >= 100 ? 'Simulation Complete' : activeStep.title;
    }

    // Highlight node pills
    document.querySelectorAll('[data-proc-node]').forEach((pill) => {
      pill.classList.toggle('is-active', activeStep && pill.dataset.procNode === activeStep.node);
    });

    // Update step rows
    document.querySelectorAll('[data-proc-step]').forEach((row) => {
      const rIdx = Number(row.dataset.procStep);
      const iconEl = row.querySelector('[data-step-icon]');
      const statusEl = row.querySelector('[data-step-status]');

      row.classList.remove('is-active', 'is-done');
      if (rIdx < idx || pct >= 100) {
        row.classList.add('is-done');
        if (iconEl) iconEl.textContent = '✓';
        if (statusEl) statusEl.textContent = 'Completed';
      } else if (rIdx === idx) {
        row.classList.add('is-active');
        if (iconEl) iconEl.textContent = '●';
        if (statusEl) statusEl.textContent = 'Processing...';
      } else {
        if (iconEl) iconEl.textContent = String(rIdx + 1);
        if (statusEl) statusEl.textContent = 'Pending';
      }
    });
  };

  const finishSimulation = () => {
    state = ANALYSIS_STATES.COMPLETED;
    updateUIForStep(8, 100);

    const sessionId = `DEMO-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const completedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    demoAnalysis.sessionId = sessionId;
    demoAnalysis.completedAt = completedAt;
    demoAnalysis.files = [
      { type: 'Chest X-ray', name: files.xrayName, size: files.xraySize },
      { type: 'Medical Report', name: files.reportName, size: files.reportSize },
    ];

    recordDemoAnalysisCompleted([files.xrayName, files.reportName]);

    if (completionMeta) {
      completionMeta.innerHTML = `
        <span>Session ID: <strong>${sessionId}</strong></span>
        <span>•</span>
        <span>Files: <strong>2</strong></span>
        <span>•</span>
        <span>Completed: <strong>${completedAt}</strong></span>
      `;
    }

    if (completionCard) completionCard.hidden = false;
  };

  const runLoop = () => {
    currentStepIdx = 0;
    updateUIForStep(0, 8);

    timerId = setInterval(() => {
      if (state !== ANALYSIS_STATES.PROCESSING) {
        clearInterval(timerId);
        return;
      }
      currentStepIdx += 1;
      if (currentStepIdx >= PROCESSING_STEPS.length) {
        clearInterval(timerId);
        finishSimulation();
        return;
      }
      const pct = Math.min(95, Math.round(((currentStepIdx + 0.5) / PROCESSING_STEPS.length) * 100));
      updateUIForStep(currentStepIdx, pct);
    }, 1150);
  };

  runLoop();

  // Controls
  if (viewResultsBtn) {
    viewResultsBtn.onclick = () => {
      if (state !== ANALYSIS_STATES.COMPLETED) return;
      onComplete?.();
    };
  }

  if (cancelBtn) {
    cancelBtn.onclick = () => {
      if (state === ANALYSIS_STATES.COMPLETED) {
        onCancel?.();
        return;
      }
      if (window.confirm('Cancel the current analysis simulation and return to the upload workspace?')) {
        clearInterval(timerId);
        state = ANALYSIS_STATES.IDLE;
        onCancel?.();
      }
    };
  }

  if (viewFilesBtn) {
    viewFilesBtn.onclick = () => {
      const modal = document.getElementById('procFilesModal');
      const body = document.getElementById('procFilesModalBody');
      if (body) {
        body.innerHTML = `
          <strong>Chest X-ray:</strong> ${escapeHtml(files.xrayName)} (${escapeHtml(files.xraySize)})<br />
          <strong>Medical Report:</strong> ${escapeHtml(files.reportName)} (${escapeHtml(files.reportSize)})
        `;
      }
      modal?.classList.add('is-open');
      modal?.setAttribute('aria-hidden', 'false');
    };
  }

  // Error recovery buttons if triggered
  document.getElementById('procRetryBtn')?.addEventListener('click', () => {
    if (errorCard) errorCard.hidden = true;
    state = ANALYSIS_STATES.PROCESSING;
    runLoop();
  });

  document.getElementById('procReturnUploadsBtn')?.addEventListener('click', () => {
    clearInterval(timerId);
    onCancel?.();
  });

  document.getElementById('procResetDemoBtn')?.addEventListener('click', () => {
    clearInterval(timerId);
    onResetDemo?.();
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

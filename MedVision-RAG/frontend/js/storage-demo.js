/**
 * MedX AI — Phase 5: Frontend Demo Persistence & Utilities (localStorage)
 * Safe JSON storage for demo cases, saved reports, profile preferences, and notifications.
 * Strictly frontend-only demo data — never sends data externally.
 */

const KEYS = {
  CASES: 'medx_p5_cases',
  REPORTS: 'medx_p5_reports',
  PROFILE: 'medx_p5_profile',
  NOTIFICATIONS: 'medx_p5_notifications',
  SEEDED: 'medx_p5_seeded_v1',
};

const SAMPLE_XRAY_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 180" fill="none"><rect width="160" height="180" rx="12" fill="#061E32"/><rect x="74" y="16" width="12" height="142" rx="6" fill="#73DDF0" fill-opacity="0.24"/><path d="M70 34 C40 34, 22 60, 18 98 C15 126, 28 144, 46 148 C62 152, 70 138, 70 118 Z" fill="#19B5D8" fill-opacity="0.18" stroke="#73DDF0" stroke-width="2"/><path d="M90 34 C120 34, 138 60, 142 98 C145 126, 132 144, 114 148 C98 152, 90 138, 90 118 Z" fill="#19B5D8" fill-opacity="0.18" stroke="#73DDF0" stroke-width="2"/><circle cx="96" cy="104" r="24" fill="#F59E0B" fill-opacity="0.28"/></svg>`
  );

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Unable to save to browser localStorage (storage may be full or restricted).' };
  }
}

export function generateDemoId(prefix = 'CASE') {
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = String(Date.now()).slice(-4);
  return `${prefix}-${num}${rand}`;
}

export function ensureDemoSeeded() {
  if (localStorage.getItem(KEYS.SEEDED) === '1') return;

  const now = Date.now();
  const yesterday = new Date(now - 86400000).toISOString();
  const twoDaysAgo = new Date(now - 2 * 86400000).toISOString();

  const sampleCases = [
    {
      id: 'CASE-1042',
      caseTitle: 'Cardiothoracic Silhouette Walkthrough (Demo)',
      description: 'Sample PA chest radiograph paired with an educational radiology report excerpt.',
      patientName: 'Demo Patient A',
      age: '48',
      sex: 'Female',
      imageType: 'Chest X-ray (PA)',
      clinicalReportText: 'Mild bilateral perihilar interstitial prominence. Cardiac silhouette appears mildly prominent. No focal consolidation.',
      imageName: 'sample-chest-pa.png',
      reportName: 'sample-radiology-note.pdf',
      imageThumbDataUrl: SAMPLE_XRAY_SVG,
      status: 'Completed',
      createdAt: twoDaysAgo,
      updatedAt: twoDaysAgo,
      summaryText: 'Simulated walkthrough demonstrating central thoracic focus (Region A) and plain-language report translation.',
      findingsSummary: ['Cardiothoracic Silhouette Observation (82% Demo)', 'Perihilar Interstitial Prominence (94% Demo)'],
      evidenceSummary: 'Image Evidence (IMG-001) + Report Evidence (REP-001) + Educational Glossary (KN-001)',
    },
    {
      id: 'CASE-1089',
      caseTitle: 'Baseline Clear Lung Fields Example (Demo)',
      description: 'Second demonstration case for side-by-side comparison and report center testing.',
      patientName: 'Demo Patient B',
      age: '35',
      sex: 'Male',
      imageType: 'Chest X-ray (AP)',
      clinicalReportText: 'Clear lung fields bilaterally. No pleural effusion or pneumothorax noted in sample text.',
      imageName: 'sample-chest-ap.png',
      reportName: 'Optional clinical note',
      imageThumbDataUrl: SAMPLE_XRAY_SVG,
      status: 'Completed',
      createdAt: yesterday,
      updatedAt: yesterday,
      summaryText: 'Illustrative baseline demonstration showing negation-scoped terminology ("no focal consolidation") and uncertainty notes.',
      findingsSummary: ['Clear Lung Fields & Educational Context (88% Demo)'],
      evidenceSummary: 'Image Evidence (IMG-002) + Educational Context (KN-002)',
    },
    {
      id: 'CASE-1104',
      caseTitle: 'Pending Upload Draft (Demo)',
      description: 'Draft demo case ready for file upload in the New Analysis workspace.',
      patientName: 'Demo Patient C',
      age: '',
      sex: '',
      imageType: 'Chest X-ray (PA)',
      clinicalReportText: '',
      imageName: '',
      reportName: '',
      imageThumbDataUrl: '',
      status: 'Draft',
      createdAt: new Date(now - 3600000).toISOString(),
      updatedAt: new Date(now - 3600000).toISOString(),
      summaryText: '',
      findingsSummary: [],
      evidenceSummary: '',
    },
  ];

  const sampleReports = [
    {
      id: 'REP-5001',
      caseId: 'CASE-1042',
      title: 'Cardiothoracic Silhouette Walkthrough — Demo Report',
      patientName: 'Demo Patient A',
      createdAt: twoDaysAgo,
      imageThumbDataUrl: SAMPLE_XRAY_SVG,
      summary: 'Simulated walkthrough demonstrating central thoracic focus (Region A) and plain-language report translation.',
      findings: ['Cardiothoracic Silhouette Observation (82% Demo)', 'Perihilar Interstitial Prominence (94% Demo)'],
      evidenceRef: 'IMG-001, REP-001, KN-001 (Simulated)',
      limitations: 'Frontend prototype demonstration only. Not a clinical measurement or medical diagnosis.',
    },
  ];

  safeWrite(KEYS.CASES, sampleCases);
  safeWrite(KEYS.REPORTS, sampleReports);
  if (!localStorage.getItem(KEYS.PROFILE)) {
    safeWrite(KEYS.PROFILE, {
      displayName: 'Demo User',
      role: 'Researcher',
      preferredMode: 'patient',
      notifyEvents: true,
    });
  }
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
    safeWrite(KEYS.NOTIFICATIONS, [
      {
        id: 'NOTIF-INIT',
        title: 'Demo workspace initialized with sample cases',
        type: 'info',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
      },
    ]);
  }
  localStorage.setItem(KEYS.SEEDED, '1');
}

/* Cases CRUD */
export function getCases() {
  ensureDemoSeeded();
  return safeRead(KEYS.CASES, []);
}

export function getCaseById(id) {
  return getCases().find((c) => c.id === id) || null;
}

export function saveCase(caseObj) {
  const cases = getCases();
  const idx = cases.findIndex((c) => c.id === caseObj.id);
  const nowIso = new Date().toISOString();
  if (idx >= 0) {
    cases[idx] = { ...cases[idx], ...caseObj, updatedAt: nowIso };
  } else {
    cases.unshift({
      ...caseObj,
      id: caseObj.id || generateDemoId('CASE'),
      createdAt: caseObj.createdAt || nowIso,
      updatedAt: nowIso,
    });
  }
  return safeWrite(KEYS.CASES, cases);
}

export function deleteCase(id) {
  const cases = getCases().filter((c) => c.id !== id);
  return safeWrite(KEYS.CASES, cases);
}

/* Reports CRUD */
export function getReports() {
  ensureDemoSeeded();
  return safeRead(KEYS.REPORTS, []);
}

export function saveReport(reportObj) {
  const reports = getReports();
  const idx = reports.findIndex((r) => r.id === reportObj.id);
  if (idx >= 0) {
    reports[idx] = { ...reports[idx], ...reportObj };
  } else {
    reports.unshift({
      ...reportObj,
      id: reportObj.id || generateDemoId('REP'),
      createdAt: reportObj.createdAt || new Date().toISOString(),
    });
  }
  return safeWrite(KEYS.REPORTS, reports);
}

export function deleteReport(id) {
  const reports = getReports().filter((r) => r.id !== id);
  return safeWrite(KEYS.REPORTS, reports);
}

/* Profile & Preferences */
export function getUserProfile() {
  ensureDemoSeeded();
  return safeRead(KEYS.PROFILE, {
    displayName: 'Demo User',
    role: 'Researcher',
    preferredMode: 'patient',
    notifyEvents: true,
  });
}

export function saveUserProfile(profile) {
  return safeWrite(KEYS.PROFILE, profile);
}

/* Notifications */
export function getNotifications() {
  ensureDemoSeeded();
  return safeRead(KEYS.NOTIFICATIONS, []);
}

export function pushNotification(title, type = 'info') {
  const profile = getUserProfile();
  if (profile.notifyEvents === false) return;
  const list = getNotifications();
  list.unshift({
    id: generateDemoId('NTF'),
    title,
    type,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
  });
  safeWrite(KEYS.NOTIFICATIONS, list.slice(0, 20));
  window.dispatchEvent(new CustomEvent('medx:notifications-updated'));
}

export function markAllNotificationsRead() {
  const list = getNotifications().map((n) => ({ ...n, read: true }));
  safeWrite(KEYS.NOTIFICATIONS, list);
  window.dispatchEvent(new CustomEvent('medx:notifications-updated'));
}

export function clearNotifications() {
  safeWrite(KEYS.NOTIFICATIONS, []);
  window.dispatchEvent(new CustomEvent('medx:notifications-updated'));
}

export function clearAllDemoData() {
  try {
    localStorage.removeItem(KEYS.CASES);
    localStorage.removeItem(KEYS.REPORTS);
    localStorage.removeItem(KEYS.NOTIFICATIONS);
    localStorage.setItem(KEYS.SEEDED, '1'); // Keep seeded flag so it stays empty until user restores
    safeWrite(KEYS.CASES, []);
    safeWrite(KEYS.REPORTS, []);
    safeWrite(KEYS.NOTIFICATIONS, []);
    window.dispatchEvent(new CustomEvent('medx:notifications-updated'));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function restoreSampleDemoData() {
  localStorage.removeItem(KEYS.SEEDED);
  ensureDemoSeeded();
  window.dispatchEvent(new CustomEvent('medx:notifications-updated'));
}

/* Compress image File/ObjectURL to lightweight thumbnail for localStorage */
export function createThumbnailDataUrl(fileOrUrl) {
  return new Promise((resolve) => {
    if (!fileOrUrl) {
      resolve(SAMPLE_XRAY_SVG);
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxDim = 220;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      } catch {
        resolve(SAMPLE_XRAY_SVG);
      }
    };
    img.onerror = () => resolve(SAMPLE_XRAY_SVG);
    if (typeof fileOrUrl === 'string') {
      img.src = fileOrUrl;
    } else {
      img.src = URL.createObjectURL(fileOrUrl);
    }
  });
}

/* Toast Notification UI */
export function showToast(message, type = 'info') {
  let container = document.getElementById('medxToastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'medxToastContainer';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('is-visible'));
  setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 250);
  }, 3400);
}

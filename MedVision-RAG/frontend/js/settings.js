/**
 * MedX AI — User Profile & Preferences Module (Phase 5)
 */

import {
  getUserProfile,
  saveUserProfile,
  clearAllDemoData,
  restoreSampleDemoData,
  showToast,
} from './storage-demo.js';
import { getLanguage, setLanguage } from './i18n.js';

export function initSettingsPanel(onDataReset) {
  const form = document.getElementById('profileSettingsForm');
  const clearBtn = document.getElementById('clearDemoDataBtn');
  const restoreBtn = document.getElementById('restoreDemoDataBtn');

  if (!form) return;

  const hydrateForm = () => {
    const p = getUserProfile();
    form.displayName.value = p.displayName || 'Demo User';
    form.demoRole.value = p.role || 'Researcher';
    if (form.preferredLang) form.preferredLang.value = getLanguage();
    form.preferredMode.value = p.preferredMode || 'patient';
    form.notifyEvents.checked = p.notifyEvents !== false;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const displayName = form.displayName.value.trim() || 'Demo User';
    if (form.preferredLang) {
      setLanguage(form.preferredLang.value);
    }
    const res = saveUserProfile({
      displayName,
      role: form.demoRole.value,
      preferredMode: form.preferredMode.value,
      notifyEvents: form.notifyEvents.checked,
    });

    if (!res.ok) {
      showToast(res.error || 'Could not save preferences.', 'error');
      return;
    }

    window.dispatchEvent(new CustomEvent('medx:profile-updated'));
    showToast('Preferences saved to browser localStorage', 'success');
  });

  clearBtn?.addEventListener('click', () => {
    if (window.confirm('Clear all demo cases, saved reports, and notifications from browser localStorage?')) {
      clearAllDemoData();
      showToast('All demo data cleared', 'info');
      onDataReset?.();
    }
  });

  restoreBtn?.addEventListener('click', () => {
    restoreSampleDemoData();
    hydrateForm();
    showToast('Sample demo cases and reports restored', 'success');
    onDataReset?.();
  });

  window.addEventListener('medx:language-changed', () => {
    if (form.preferredLang) form.preferredLang.value = getLanguage();
  });

  hydrateForm();
}

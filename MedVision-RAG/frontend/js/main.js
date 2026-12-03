/**
 * MedX AI — Main Application Entry Point
 */

import { initNavigation } from './navigation.js';
import { initAnimations } from './animations.js';
import { initInteractions } from './interactions.js';
import { initLanguageSwitcher } from './i18n.js';

document.addEventListener('DOMContentLoaded', () => {
  initLanguageSwitcher();
  initNavigation();
  initAnimations();
  initInteractions();

  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

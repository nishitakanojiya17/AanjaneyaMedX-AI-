/**
 * MedX AI — Application Shell Module (Phase 2 + Phase 5 Enhancements)
 * Handles auth guard, sidebar collapse, mobile drawer, header dropdowns,
 * live notifications center, profile display, and logout.
 */

import { requireDemoAuth, logoutDemoSession } from './auth.js';
import { initLanguageSwitcher } from './i18n.js';
import {
  getNotifications,
  markAllNotificationsRead,
  clearNotifications,
  getUserProfile,
} from './storage-demo.js';

export function initAppShell() {
  if (!requireDemoAuth()) return false;
  initLanguageSwitcher();

  const shell = document.getElementById('appShell');
  const collapseBtn = document.getElementById('sidebarCollapseBtn');
  const mobileMenuBtn = document.getElementById('appMobileMenuBtn');
  const sidebar = document.getElementById('appSidebar');

  // Hydrate profile name & role in sidebar and header
  const syncProfileLabels = () => {
    const profile = getUserProfile();
    document.querySelectorAll('[data-profile-name]').forEach((el) => {
      el.textContent = profile.displayName || 'Demo User';
    });
    document.querySelectorAll('[data-profile-role]').forEach((el) => {
      el.textContent = `${profile.role || 'Demo'} Account`;
    });
  };
  syncProfileLabels();
  window.addEventListener('medx:profile-updated', syncProfileLabels);

  // Desktop Sidebar Collapse
  if (collapseBtn && shell) {
    collapseBtn.addEventListener('click', () => {
      const collapsed = shell.classList.toggle('is-sidebar-collapsed');
      collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    });
  }

  // Mobile Sidebar Drawer
  if (mobileMenuBtn && shell) {
    mobileMenuBtn.addEventListener('click', () => {
      const open = shell.classList.toggle('is-mobile-sidebar-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  if (sidebar && shell) {
    sidebar.querySelectorAll('a, button.sidebar-nav__item').forEach((item) => {
      item.addEventListener('click', () => {
        if (window.innerWidth <= 820) {
          shell.classList.remove('is-mobile-sidebar-open');
          mobileMenuBtn?.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // Live Notifications Renderer
  const renderNotificationsDropdown = () => {
    const menu = document.getElementById('notificationsMenu');
    const btn = document.getElementById('notificationsBtn');
    if (!menu || !btn) return;

    const list = getNotifications();
    const unreadCount = list.filter((n) => !n.read).length;

    let badge = btn.querySelector('.notif-badge');
    if (unreadCount > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'notif-badge';
        btn.appendChild(badge);
      }
      badge.textContent = String(unreadCount);
    } else if (badge) {
      badge.remove();
    }

    const itemsHtml =
      list.length === 0
        ? '<div style="padding:14px; text-align:center; font-size:var(--text-xs); color:var(--text-muted);">No notifications yet.</div>'
        : list
            .map(
              (n) => `
          <div class="notif-item ${n.read ? '' : 'is-unread'}">
            <div style="font-weight:600; color:var(--primary-900);">${escapeHtml(n.title)}</div>
            <div style="font-size:0.68rem; color:var(--text-muted);">${escapeHtml(n.time)}</div>
          </div>
        `
            )
            .join('');

    menu.innerHTML = `
      <div class="dropdown-menu__header" style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size: var(--text-xs); font-weight: 700; color: var(--primary-900);">Notifications (${unreadCount})</span>
        <div style="display:flex; gap:8px;">
          <button type="button" id="notifMarkReadBtn" style="font-size:0.7rem; color:var(--primary-600); font-weight:600;">Mark read</button>
          <button type="button" id="notifClearBtn" style="font-size:0.7rem; color:var(--text-muted);">Clear</button>
        </div>
      </div>
      <div class="notif-list">${itemsHtml}</div>
    `;

    menu.querySelector('#notifMarkReadBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      markAllNotificationsRead();
    });
    menu.querySelector('#notifClearBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      clearNotifications();
    });
  };

  renderNotificationsDropdown();
  window.addEventListener('medx:notifications-updated', renderNotificationsDropdown);

  // Header & Profile Dropdowns
  const dropdownPairs = [
    { triggerId: 'notificationsBtn', menuId: 'notificationsMenu' },
    { triggerId: 'helpHeaderBtn', menuId: 'helpHeaderMenu' },
    { triggerId: 'headerProfileBtn', menuId: 'headerProfileMenu' },
    { triggerId: 'sidebarProfileBtn', menuId: 'sidebarProfileMenu' },
  ];

  const closeAllDropdowns = () => {
    dropdownPairs.forEach(({ triggerId, menuId }) => {
      document.getElementById(menuId)?.classList.remove('is-open');
      document.getElementById(triggerId)?.setAttribute('aria-expanded', 'false');
    });
  };

  dropdownPairs.forEach(({ triggerId, menuId }) => {
    const trigger = document.getElementById(triggerId);
    const menu = document.getElementById(menuId);
    if (!trigger || !menu) return;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !menu.classList.contains('is-open');
      closeAllDropdowns();
      if (willOpen) {
        menu.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', closeAllDropdowns);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllDropdowns();
  });

  // Logout Buttons — use Flask route when available, else demo session logout
  document.querySelectorAll('[data-logout-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.MEDX_ROUTES && window.MEDX_ROUTES.logout) {
        window.location.href = window.MEDX_ROUTES.logout;
      } else {
        logoutDemoSession();
      }
    });
  });

  return true;
}

export function initDashboardViews() {
  const navButtons = document.querySelectorAll('[data-dash-view]');
  const viewPanels = document.querySelectorAll('[data-view-panel]');
  const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
  const viewTitles = {
    home: 'Dashboard',
    cases: 'Case Management',
    reports: 'Report Center',
    compare: 'Case Comparison',
    settings: 'Settings & Profile',
    help: 'Help & Support',
  };

  const activateView = (viewKey) => {
    if (!viewTitles[viewKey]) return;
    navButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.dashView === viewKey);
    });
    viewPanels.forEach((panel) => {
      panel.hidden = panel.dataset.viewPanel !== viewKey;
    });
    if (breadcrumbCurrent) {
      breadcrumbCurrent.textContent = viewTitles[viewKey];
    }
  };

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.dashView;
      activateView(view);
      window.location.hash = view === 'home' ? '' : `#${view}`;
    });
  });

  const handleHash = () => {
    const initialHash = window.location.hash.replace('#', '');
    if (initialHash && viewTitles[initialHash]) {
      activateView(initialHash);
    }
  };
  handleHash();
  window.addEventListener('hashchange', handleHash);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

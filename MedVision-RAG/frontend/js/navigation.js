/**
 * MedX AI — Navigation Module
 * Handles sticky navbar scroll state, active section tracking, and mobile drawer.
 */

export function initNavigation() {
  const navbar = document.getElementById('navbar');
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const desktopLinks = document.querySelectorAll('[data-nav-link]');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  if (!navbar) return;

  // 1. Sticky Navbar Scroll State
  const updateNavbarScroll = () => {
    if (window.scrollY > 24) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  };

  updateNavbarScroll();
  window.addEventListener('scroll', updateNavbarScroll, { passive: true });

  // 2. Mobile Drawer Toggle
  const setMobileMenuState = (open) => {
    if (!toggleBtn || !mobileMenu) return;
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (toggleBtn && mobileMenu) {
    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenuState(!isExpanded);
    });

    // Close menu on link click or Phase 2 trigger inside drawer
    mobileMenu.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => setMobileMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMobileMenuState(false);
        toggleBtn.focus();
      }
    });
  }

  // 3. Active Section Indicator via IntersectionObserver
  const sectionIds = ['home', 'features', 'how-it-works', 'technology', 'safety'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveLink = (id) => {
    const targetHash = `#${id}`;
    desktopLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === targetHash);
    });
    mobileLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === targetHash);
    });
  };

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

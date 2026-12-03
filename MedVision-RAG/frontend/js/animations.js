/**
 * MedX AI — Animations & Parallax Module
 * Handles hero entrance sequence, confidence counter, scroll reveals, and subtle desktop parallax.
 */

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroStage = document.getElementById('heroStage');
  const confidenceFill = document.getElementById('heroConfidenceFill');
  const confidenceValue = document.getElementById('heroConfidenceValue');

  // 1. Hero Entrance Sequence
  if (heroStage) {
    if (prefersReducedMotion) {
      heroStage.classList.add('is-animated', 'is-gradcam-ready');
      if (confidenceFill) confidenceFill.style.width = '87%';
      if (confidenceValue) confidenceValue.textContent = '87%';
    } else {
      requestAnimationFrame(() => {
        heroStage.classList.add('is-animated');
      });

      // Animate confidence bar & counter (0 -> 87%)
      setTimeout(() => {
        if (confidenceFill) confidenceFill.style.width = '87%';
        animateCounter(confidenceValue, 0, 87, 1100, '%');
      }, 750);

      // Fade in Grad-CAM overlay
      setTimeout(() => {
        heroStage.classList.add('is-gradcam-ready');
      }, 1250);
    }
  }

  // 2. Scroll-Triggered Reveals
  const revealTargets = document.querySelectorAll('.reveal, [data-stagger]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // 3. Subtle Mouse-Based Parallax (Desktop Only, max ~12px)
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  if (!prefersReducedMotion && !isTouchDevice && heroStage) {
    const xrayCard = document.getElementById('heroXrayCard');
    const floatCards = heroStage.querySelectorAll('[data-parallax]');

    heroStage.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 1120) return;

      const rect = heroStage.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;

      if (xrayCard) {
        const rotateY = relX * 6;
        const rotateX = -relY * 6;
        xrayCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }

      floatCards.forEach((card) => {
        const factor = parseFloat(card.dataset.parallax || '1');
        const moveX = relX * 12 * factor;
        const moveY = relY * 12 * factor;
        card.style.marginLeft = `${moveX.toFixed(1)}px`;
        card.style.marginTop = `${moveY.toFixed(1)}px`;
      });
    });

    heroStage.addEventListener('mouseleave', () => {
      if (xrayCard) xrayCard.style.transform = '';
      floatCards.forEach((card) => {
        card.style.marginLeft = '';
        card.style.marginTop = '';
      });
    });
  }
}

function animateCounter(el, start, end, duration, suffix = '') {
  if (!el) return;
  const startTime = performance.now();

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (end - start) * eased);
    el.textContent = `${current}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
}

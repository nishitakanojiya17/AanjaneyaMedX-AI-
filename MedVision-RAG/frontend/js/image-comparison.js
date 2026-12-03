/**
 * MedX AI — Draggable Split Comparison Divider (Phase 4)
 * Supports mouse and touch dragging for Original vs. Overlay comparison.
 */

export function initSplitComparison({ viewport, divider, onChange }) {
  if (!viewport || !divider) return;

  let dragging = false;

  const updateFromClientX = (clientX) => {
    const rect = viewport.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(5, Math.min(95, Math.round(rawPct)));
    onChange?.(clamped);
  };

  divider.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    dragging = true;
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  window.addEventListener('mouseup', () => {
    dragging = false;
  });

  // Touch support
  divider.addEventListener(
    'touchstart',
    (e) => {
      e.stopPropagation();
      dragging = true;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (!dragging || !e.touches[0]) return;
      updateFromClientX(e.touches[0].clientX);
    },
    { passive: true }
  );

  window.addEventListener('touchend', () => {
    dragging = false;
  });
}

/**
 * MedX AI — Advanced Grad-CAM Viewer (Phase 4)
 * Modes: original | heatmap | overlay | split
 * Controls: Opacity, Intensity, Color Scheme, Brightness, Contrast, Zoom, Pan, Fullscreen, Reset
 */

import { initSplitComparison } from './image-comparison.js';

export function initAdvancedGradcamViewer(xrayPreviewUrl) {
  const viewport = document.getElementById('advViewport');
  const stage = document.getElementById('advStage');
  const baseLayer = document.getElementById('advBaseLayer');
  const overlayLayer = document.getElementById('advOverlayLayer');
  const heatmapBg = document.getElementById('advHeatmapBg');
  const splitDivider = document.getElementById('advSplitDivider');
  const zoomLabel = document.getElementById('advZoomLabel');

  if (!viewport || !stage || !baseLayer || !overlayLayer || !heatmapBg) return;

  const state = {
    mode: 'overlay',
    opacity: 72,
    intensity: 85,
    scheme: 'classic',
    brightness: 100,
    contrast: 100,
    zoom: 1,
    panX: 0,
    panY: 0,
    splitPct: 50,
  };

  // Render uploaded image or fallback SVG inside both base and overlay layers
  const populateLayerMedia = (container) => {
    container.querySelectorAll('.adv-media').forEach((el) => el.remove());
    if (xrayPreviewUrl) {
      const img = document.createElement('img');
      img.src = xrayPreviewUrl;
      img.alt = 'Chest X-ray radiograph';
      img.className = 'adv-media';
      container.prepend(img);
    } else {
      const svgWrap = document.createElement('div');
      svgWrap.className = 'adv-media';
      svgWrap.innerHTML = `
        <svg width="260" height="290" viewBox="0 0 100 110" fill="none" role="img" aria-label="Sample chest X-ray">
          <rect x="46" y="10" width="8" height="86" rx="4" fill="#73DDF0" fill-opacity="0.22" />
          <path d="M44 24 C26 24, 14 40, 12 64 C10 82, 18 92, 28 94 C38 96, 44 88, 44 76 Z" fill="#19B5D8" fill-opacity="0.16" stroke="#73DDF0" stroke-width="1.5" />
          <path d="M56 24 C74 24, 86 40, 88 64 C90 82, 82 92, 72 94 C62 96, 56 88, 56 76 Z" fill="#19B5D8" fill-opacity="0.16" stroke="#73DDF0" stroke-width="1.5" />
        </svg>
      `;
      container.prepend(svgWrap);
    }
  };

  populateLayerMedia(baseLayer);

  const render = () => {
    // Filter for brightness & contrast
    const filterCss = `brightness(${state.brightness}%) contrast(${state.contrast}%)`;
    baseLayer.style.filter = filterCss;

    // Heatmap scheme & intensity
    heatmapBg.dataset.scheme = state.scheme;
    const effectiveOpacity = (state.opacity / 100) * (state.intensity / 100);

    overlayLayer.classList.toggle('is-split', state.mode === 'split');
    splitDivider?.classList.toggle('is-visible', state.mode === 'split');

    if (state.mode === 'original') {
      overlayLayer.style.opacity = '0';
      baseLayer.style.opacity = '1';
      overlayLayer.style.clipPath = '';
    } else if (state.mode === 'heatmap') {
      overlayLayer.style.opacity = String(Math.max(0.35, effectiveOpacity));
      baseLayer.style.opacity = '0.2';
      overlayLayer.style.clipPath = '';
    } else if (state.mode === 'split') {
      overlayLayer.style.opacity = String(effectiveOpacity);
      baseLayer.style.opacity = '1';
      overlayLayer.style.clipPath = `inset(0 0 0 ${state.splitPct}%)`;
      if (splitDivider) splitDivider.style.left = `${state.splitPct}%`;
    } else {
      overlayLayer.style.opacity = String(effectiveOpacity);
      baseLayer.style.opacity = '1';
      overlayLayer.style.clipPath = '';
    }

    // Zoom & pan
    stage.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom.toFixed(2)})`;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;
  };

  // Mode buttons
  document.querySelectorAll('[data-adv-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-adv-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.mode = btn.dataset.advMode || 'overlay';
      render();
    });
  });

  // Sliders & scheme select
  const bindSlider = (id, key, labelId, suffix = '%') => {
    const el = document.getElementById(id);
    const lbl = document.getElementById(labelId);
    if (!el) return;
    el.addEventListener('input', () => {
      state[key] = Number(el.value);
      if (lbl) lbl.textContent = `${state[key]}${suffix}`;
      render();
    });
  };

  bindSlider('advOpacitySlider', 'opacity', 'advOpacityVal');
  bindSlider('advIntensitySlider', 'intensity', 'advIntensityVal');
  bindSlider('advBrightnessSlider', 'brightness', 'advBrightnessVal');
  bindSlider('advContrastSlider', 'contrast', 'advContrastVal');

  document.getElementById('advSchemeSelect')?.addEventListener('change', (e) => {
    state.scheme = e.target.value;
    render();
  });

  // Reset Controls
  document.getElementById('advResetControlsBtn')?.addEventListener('click', () => {
    state.opacity = 72;
    state.intensity = 85;
    state.scheme = 'classic';
    state.brightness = 100;
    state.contrast = 100;
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    state.splitPct = 50;

    const setVal = (id, val, lblId, suffix = '%') => {
      const el = document.getElementById(id);
      const lbl = document.getElementById(lblId);
      if (el) el.value = String(val);
      if (lbl) lbl.textContent = `${val}${suffix}`;
    };
    setVal('advOpacitySlider', 72, 'advOpacityVal');
    setVal('advIntensitySlider', 85, 'advIntensityVal');
    setVal('advBrightnessSlider', 100, 'advBrightnessVal');
    setVal('advContrastSlider', 100, 'advContrastVal');
    const sel = document.getElementById('advSchemeSelect');
    if (sel) sel.value = 'classic';

    render();
  });

  // Zoom & Wheel & Pan
  const clampPan = () => {
    const maxPan = 140 * state.zoom;
    state.panX = Math.max(-maxPan, Math.min(maxPan, state.panX));
    state.panY = Math.max(-maxPan, Math.min(maxPan, state.panY));
  };

  document.getElementById('advZoomIn')?.addEventListener('click', () => {
    state.zoom = Math.min(2.6, state.zoom + 0.2);
    render();
  });

  document.getElementById('advZoomOut')?.addEventListener('click', () => {
    state.zoom = Math.max(0.8, state.zoom - 0.2);
    if (state.zoom <= 1) { state.panX = 0; state.panY = 0; }
    render();
  });

  document.getElementById('advZoomReset')?.addEventListener('click', () => {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    render();
  });

  viewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.12 : -0.12;
      state.zoom = Math.max(0.8, Math.min(2.6, state.zoom + delta));
      if (state.zoom <= 1) { state.panX = 0; state.panY = 0; }
      render();
    },
    { passive: false }
  );

  let panning = false;
  let startX = 0;
  let startY = 0;

  viewport.addEventListener('mousedown', (e) => {
    if (e.target.closest('.split-divider') || e.target.closest('.adv-region-box')) return;
    if (state.zoom <= 1) return;
    panning = true;
    startX = e.clientX - state.panX;
    startY = e.clientY - state.panY;
  });

  window.addEventListener('mousemove', (e) => {
    if (!panning) return;
    state.panX = e.clientX - startX;
    state.panY = e.clientY - startY;
    clampPan();
    render();
  });

  window.addEventListener('mouseup', () => {
    panning = false;
  });

  // Fullscreen
  document.getElementById('advFullscreenBtn')?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      viewport.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Split View Divider
  initSplitComparison({
    viewport,
    divider: splitDivider,
    onChange: (pct) => {
      state.splitPct = pct;
      render();
    },
  });

  render();
}

/**
 * MedX AI — Interactive Chest X-Ray & Grad-CAM Image Viewer (Phase 3)
 */

export function initImageViewer(xrayPreviewUrl) {
  const viewport = document.getElementById('viewerViewport');
  const canvasWrap = document.getElementById('viewerCanvasWrap');
  const overlayEl = document.getElementById('viewerGradcamOverlay');
  const zoomLabel = document.getElementById('viewerZoomLabel');
  const opacitySlider = document.getElementById('viewerOpacitySlider');
  const opacityValueEl = document.getElementById('viewerOpacityValue');

  if (!canvasWrap || !overlayEl) return;

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let currentMode = 'overlay'; // 'original' | 'heatmap' | 'overlay'
  let opacity = 0.72;

  // Render uploaded image or fallback anatomical SVG
  const existingMedia = canvasWrap.querySelector('.viewer-base-media');
  if (existingMedia) existingMedia.remove();

  if (xrayPreviewUrl) {
    const img = document.createElement('img');
    img.src = xrayPreviewUrl;
    img.alt = 'Uploaded chest radiograph';
    img.className = 'viewer-base-media';
    canvasWrap.prepend(img);
  } else {
    const fallback = document.createElement('div');
    fallback.className = 'viewer-base-media';
    fallback.innerHTML = `
      <svg width="260" height="280" viewBox="0 0 100 110" fill="none" role="img" aria-label="Sample chest X-ray fallback">
        <rect x="46" y="10" width="8" height="86" rx="4" fill="#73DDF0" fill-opacity="0.22" />
        <path d="M44 24 C26 24, 14 40, 12 64 C10 82, 18 92, 28 94 C38 96, 44 88, 44 76 Z" fill="#19B5D8" fill-opacity="0.16" stroke="#73DDF0" stroke-width="1.5" />
        <path d="M56 24 C74 24, 86 40, 88 64 C90 82, 82 92, 72 94 C62 96, 56 88, 56 76 Z" fill="#19B5D8" fill-opacity="0.16" stroke="#73DDF0" stroke-width="1.5" />
      </svg>
    `;
    canvasWrap.prepend(fallback);
  }

  const applyTransform = () => {
    canvasWrap.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom.toFixed(2)})`;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    if (viewport) viewport.style.cursor = zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default';
  };

  const applyModeAndOpacity = () => {
    const baseMedia = canvasWrap.querySelector('.viewer-base-media');
    if (currentMode === 'original') {
      overlayEl.style.opacity = '0';
      if (baseMedia) baseMedia.style.opacity = '1';
    } else if (currentMode === 'heatmap') {
      overlayEl.style.opacity = String(Math.max(0.4, opacity));
      if (baseMedia) baseMedia.style.opacity = '0.25';
    } else {
      overlayEl.style.opacity = String(opacity);
      if (baseMedia) baseMedia.style.opacity = '1';
    }

    if (opacityValueEl) {
      opacityValueEl.textContent = currentMode === 'original' ? '0%' : `${Math.round(opacity * 100)}%`;
    }
  };

  // Mode Tabs
  document.querySelectorAll('[data-viewer-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-viewer-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentMode = btn.dataset.viewerMode || 'overlay';
      applyModeAndOpacity();
    });
  });

  // Zoom controls
  document.getElementById('viewerZoomIn')?.addEventListener('click', () => {
    zoom = Math.min(2.4, zoom + 0.2);
    applyTransform();
  });

  document.getElementById('viewerZoomOut')?.addEventListener('click', () => {
    zoom = Math.max(0.8, zoom - 0.2);
    if (zoom <= 1) { panX = 0; panY = 0; }
    applyTransform();
  });

  document.getElementById('viewerZoomReset')?.addEventListener('click', () => {
    zoom = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  });

  // Drag to pan when zoomed in
  if (viewport) {
    viewport.addEventListener('mousedown', (e) => {
      if (zoom <= 1) return;
      isDragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
      applyTransform();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      applyTransform();
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      applyTransform();
    });
  }

  // Opacity Slider
  if (opacitySlider) {
    opacitySlider.addEventListener('input', () => {
      opacity = Number(opacitySlider.value) / 100;
      if (currentMode === 'original' && opacity > 0) {
        currentMode = 'overlay';
        document.querySelectorAll('[data-viewer-mode]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.viewerMode === 'overlay');
        });
      }
      applyModeAndOpacity();
    });
  }

  // Fullscreen Toggle
  document.getElementById('viewerFullscreenBtn')?.addEventListener('click', () => {
    if (!viewport) return;
    if (!document.fullscreenElement) {
      viewport.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  applyTransform();
  applyModeAndOpacity();
}

export function highlightViewerRegion(regionId) {
  document.querySelectorAll('.viewer-region-marker').forEach((m) => {
    m.classList.toggle('is-highlighted', m.dataset.regionMarker === regionId);
  });
}

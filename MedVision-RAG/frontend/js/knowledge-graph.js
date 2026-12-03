/**
 * MedX AI — Interactive Medical Knowledge Graph (Phase 4)
 * Generated dynamically from explainabilityDemo.knowledgeNodes & knowledgeEdges.
 */

import { explainabilityDemo } from './explainability-data.js';

export function initKnowledgeGraph() {
  const stage = document.getElementById('kgStage');
  const transformLayer = document.getElementById('kgTransformLayer');
  const edgesSvg = document.getElementById('kgEdgesSvg');
  const inspectorTitle = document.getElementById('kgInspectorTitle');
  const inspectorType = document.getElementById('kgInspectorType');
  const inspectorDesc = document.getElementById('kgInspectorDesc');
  const inspectorRels = document.getElementById('kgInspectorRels');
  const textAltEl = document.getElementById('kgTextAlternative');
  const searchInput = document.getElementById('kgSearchInput');

  if (!stage || !transformLayer || !edgesSvg) return;

  let zoom = 1;
  let activeFilter = 'all';
  let searchQuery = '';
  let selectedNodeId = 'N-FINDING';

  // Local mutable positions so nodes can be dragged
  const nodePositions = new Map(
    explainabilityDemo.knowledgeNodes.map((n) => [n.id, { x: n.x, y: n.y }])
  );

  const getConnectedSet = (nodeId) => {
    const connected = new Set([nodeId]);
    explainabilityDemo.knowledgeEdges.forEach((e) => {
      if (e.from === nodeId) connected.add(e.to);
      if (e.to === nodeId) connected.add(e.from);
    });
    return connected;
  };

  const updateInspector = (nodeId) => {
    const node = explainabilityDemo.knowledgeNodes.find((n) => n.id === nodeId);
    if (!node) return;
    if (inspectorTitle) inspectorTitle.textContent = node.label;
    if (inspectorType) inspectorType.textContent = `Type: ${node.type.toUpperCase()} • ID: ${node.id} (Demo)`;
    if (inspectorDesc) inspectorDesc.textContent = node.desc;

    if (inspectorRels) {
      const rels = explainabilityDemo.knowledgeEdges
        .filter((e) => e.from === nodeId || e.to === nodeId)
        .map((e) => {
          const otherId = e.from === nodeId ? e.to : e.from;
          const other = explainabilityDemo.knowledgeNodes.find((n) => n.id === otherId);
          return `<li><strong>${escapeHtml(other?.label || otherId)}:</strong> ${escapeHtml(e.rel)}</li>`;
        });
      inspectorRels.innerHTML = rels.join('') || '<li>No direct edges</li>';
    }
  };

  const renderGraph = () => {
    // Remove old nodes
    transformLayer.querySelectorAll('.kg-node').forEach((el) => el.remove());

    const visibleIds = new Set(
      explainabilityDemo.knowledgeNodes
        .filter((n) => activeFilter === 'all' || n.type === activeFilter)
        .map((n) => n.id)
    );

    const connectedSet = selectedNodeId ? getConnectedSet(selectedNodeId) : new Set();

    // Render SVG Edges
    const edgesHtml = explainabilityDemo.knowledgeEdges
      .filter((e) => visibleIds.has(e.from) && visibleIds.has(e.to))
      .map((e) => {
        const p1 = nodePositions.get(e.from);
        const p2 = nodePositions.get(e.to);
        const isHighlighted = selectedNodeId && (e.from === selectedNodeId || e.to === selectedNodeId);
        const isDimmed = selectedNodeId && !isHighlighted;
        const cls = `kg-edge ${isHighlighted ? 'is-highlighted' : ''} ${isDimmed ? 'is-dimmed' : ''}`;
        return `<line x1="${p1.x}%" y1="${p1.y}%" x2="${p2.x}%" y2="${p2.y}%" class="${cls}" marker-end="url(#kgArrow)" />`;
      })
      .join('');

    edgesSvg.innerHTML = `
      <defs>
        <marker id="kgArrow" viewBox="0 0 10 10" refX="14" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0B628F" fill-opacity="0.55" />
        </marker>
      </defs>
      ${edgesHtml}
    `;

    // Render Nodes
    explainabilityDemo.knowledgeNodes
      .filter((n) => visibleIds.has(n.id))
      .forEach((n) => {
        const pos = nodePositions.get(n.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kg-node';
        btn.dataset.nodeType = n.type;
        btn.dataset.nodeId = n.id;
        btn.style.left = `${pos.x}%`;
        btn.style.top = `${pos.y}%`;
        btn.textContent = n.label;
        btn.setAttribute('aria-label', `${n.label} (${n.type} node)`);

        if (n.id === selectedNodeId) btn.classList.add('is-selected');
        if (selectedNodeId && !connectedSet.has(n.id)) btn.classList.add('is-dimmed');
        if (searchQuery && n.label.toLowerCase().includes(searchQuery.toLowerCase())) {
          btn.classList.add('is-search-match');
        }

        btn.addEventListener('click', () => {
          selectedNodeId = n.id;
          updateInspector(n.id);
          renderGraph();
        });

        // Node Dragging
        btn.addEventListener('mousedown', (e) => {
          if (e.button !== 0) return;
          const stageRect = stage.getBoundingClientRect();
          let moved = false;

          const onMove = (ev) => {
            moved = true;
            const nx = Math.max(8, Math.min(92, ((ev.clientX - stageRect.left) / stageRect.width) * 100));
            const ny = Math.max(10, Math.min(90, ((ev.clientY - stageRect.top) / stageRect.height) * 100));
            nodePositions.set(n.id, { x: nx, y: ny });
            renderGraph();
          };

          const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            if (!moved) {
              selectedNodeId = n.id;
              updateInspector(n.id);
              renderGraph();
            }
          };

          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        });

        transformLayer.appendChild(btn);
      });

    transformLayer.style.transform = `scale(${zoom.toFixed(2)})`;
  };

  // Textual accessible alternative
  if (textAltEl) {
    textAltEl.innerHTML = explainabilityDemo.knowledgeEdges
      .map((e) => {
        const fromNode = explainabilityDemo.knowledgeNodes.find((n) => n.id === e.from);
        const toNode = explainabilityDemo.knowledgeNodes.find((n) => n.id === e.to);
        return `<li>${escapeHtml(fromNode?.label || e.from)} &rarr; <em>${escapeHtml(e.rel)}</em> &rarr; ${escapeHtml(toNode?.label || e.to)}</li>`;
      })
      .join('');
  }

  // Filter Pills
  document.querySelectorAll('[data-kg-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-kg-filter]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeFilter = btn.dataset.kgFilter || 'all';
      renderGraph();
    });
  });

  // Search Input
  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value || '';
    renderGraph();
  });

  // Zoom & Reset
  document.getElementById('kgZoomIn')?.addEventListener('click', () => {
    zoom = Math.min(1.5, zoom + 0.15);
    renderGraph();
  });
  document.getElementById('kgZoomOut')?.addEventListener('click', () => {
    zoom = Math.max(0.75, zoom - 0.15);
    renderGraph();
  });
  document.getElementById('kgResetBtn')?.addEventListener('click', () => {
    zoom = 1;
    activeFilter = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    explainabilityDemo.knowledgeNodes.forEach((n) => nodePositions.set(n.id, { x: n.x, y: n.y }));
    document.querySelectorAll('[data-kg-filter]').forEach((b) => b.classList.toggle('is-active', b.dataset.kgFilter === 'all'));
    selectedNodeId = 'N-FINDING';
    updateInspector(selectedNodeId);
    renderGraph();
  });

  updateInspector(selectedNodeId);
  renderGraph();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

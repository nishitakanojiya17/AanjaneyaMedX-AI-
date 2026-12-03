/**
 * MedX AI — Interactive UI Module
 * Handles Grad-CAM toggle, synthesis diagram, 5-step timeline,
 * AI pipeline inspector, tech stack modal, feature modal, and Phase 2 preview modal.
 */

const SYNTHESIS_DATA = {
  xray: {
    title: 'Visual Evidence + Clear Context',
    desc: 'Visual X-ray patterns are highlighted with Grad-CAM and paired with plain-language context so you can see where the model focused.',
  },
  report: {
    title: 'Report Extraction + Term Translation',
    desc: 'Key clinical sentences from the radiology report are extracted and translated into everyday language without losing original meaning.',
  },
  knowledge: {
    title: 'Knowledge Retrieval + Grounding',
    desc: 'Relevant medical reference context is retrieved to explain why specific findings matter and what questions to ask your doctor.',
  },
};

const TIMELINE_STEPS = [
  {
    badge: 'Step 01 — Upload',
    text: 'Select or drag-and-drop a chest X-ray (JPG/PNG) alongside your radiology report (PDF/JPG/PNG) in a clean, guided workspace.',
  },
  {
    badge: 'Step 02 — Analyze',
    text: 'Computer vision models inspect radiographic patterns while OCR and NLP parse key clinical observations from the uploaded document.',
  },
  {
    badge: 'Step 03 — Retrieve',
    text: 'Medical RAG queries curated clinical knowledge bases to gather relevant, trustworthy background context for the detected terms.',
  },
  {
    badge: 'Step 04 — Connect Evidence',
    text: 'Visual attention regions, report statements, and retrieved medical references are aligned so every insight has supporting evidence.',
  },
  {
    badge: 'Step 05 — Explain',
    text: 'You receive a structured, patient-friendly explanation with transparent confidence indicators and questions to discuss with your clinician.',
  },
];

const PIPELINE_NODES = {
  'chest-xray': {
    stage: 'Stage 01 • Visual Input',
    title: 'Chest X-ray',
    desc: 'The uploaded chest radiograph serves as the visual starting point. Temporary browser memory is used in the prototype workflow.',
  },
  'image-processing': {
    stage: 'Stage 02 • Preprocessing',
    title: 'Image Processing',
    desc: 'Standardizes resolution, contrast, and orientation so the vision model receives consistent input across different scan sources.',
  },
  'vision-model': {
    stage: 'Stage 03 • Deep Learning',
    title: 'Vision Model',
    desc: 'Convolutional and Vision Transformer architectures evaluate spatial patterns across lung fields and cardiac silhouettes.',
  },
  'ai-findings': {
    stage: 'Stage 04 • Pattern Detection',
    title: 'AI Findings',
    desc: 'Outputs candidate radiographic observations paired with calibrated model confidence scores and uncertainty notes.',
  },
  'grad-cam': {
    stage: 'Stage 05 • Explainability',
    title: 'Grad-CAM',
    desc: 'Generates a color-coded attention heatmap showing which regions of the X-ray most influenced the model’s output.',
  },
  'ocr-nlp': {
    stage: 'Stage 06 • Document Understanding',
    title: 'OCR + NLP',
    desc: 'Extracts text from PDF or scanned reports and identifies key medical entities, measurements, and clinical impressions.',
  },
  'report-info': {
    stage: 'Stage 07 • Structured Data',
    title: 'Medical Report Information',
    desc: 'Organizes extracted report statements so they can be cross-referenced directly against visual image findings.',
  },
  'medical-rag': {
    stage: 'Stage 08 • Retrieval-Augmented Generation',
    title: 'Medical RAG',
    desc: 'Embeds findings and queries vector indexes to locate relevant, vetted medical reference material.',
  },
  'knowledge-retrieval': {
    stage: 'Stage 09 • Grounded Context',
    title: 'Knowledge Retrieval',
    desc: 'Supplies verified definitions and educational context from trusted medical knowledge sources.',
  },
  'multimodal-fusion': {
    stage: 'Stage 10 • Cross-Modal Alignment',
    title: 'Multimodal Fusion',
    desc: 'Combines image evidence, report evidence, and retrieved medical knowledge into a unified evidence graph.',
  },
  'ai-explanation': {
    stage: 'Stage 11 • Final Output',
    title: 'AI Explanation',
    desc: 'Produces an understandable, evidence-grounded summary tailored for patients alongside a technical view for researchers.',
  },
};

const TECH_DETAILS = {
  HTML5: { category: 'Frontend', desc: 'Semantic document structure ensuring accessibility, SEO clarity, and clean separation of content across all MedX AI views.' },
  CSS3: { category: 'Frontend', desc: 'Custom design system built with CSS variables, responsive grid layouts, subtle 3D perspective, and reduced-motion support.' },
  JavaScript: { category: 'Frontend', desc: 'Modular ES6+ Vanilla JavaScript powering interactive visualizations, state management, and smooth UI transitions without framework overhead.' },
  Python: { category: 'Backend (Planned)', desc: 'Core backend language for orchestrating computer vision inference, OCR pipelines, and Retrieval-Augmented Generation.' },
  FastAPI: { category: 'Backend (Planned)', desc: 'High-performance async API framework serving multimodal analysis endpoints and structured JSON responses.' },
  PyTorch: { category: 'Computer Vision (Planned)', desc: 'Deep learning framework used to run chest radiograph classification and generate Grad-CAM gradient maps.' },
  OpenCV: { category: 'Computer Vision (Planned)', desc: 'Handles image normalization, contrast enhancement, and heatmap overlay compositing.' },
  Torchvision: { category: 'Computer Vision (Planned)', desc: 'Provides pretrained backbone architectures and standardized image transformation pipelines.' },
  Tesseract: { category: 'OCR (Planned)', desc: 'Open-source optical character recognition engine for extracting text from scanned radiology reports.' },
  PaddleOCR: { category: 'OCR (Planned)', desc: 'Multilingual, layout-aware OCR suited for complex multi-column medical document formats.' },
  EasyOCR: { category: 'OCR (Planned)', desc: 'Lightweight neural OCR fallback for noisy or photographed report uploads.' },
  Transformers: { category: 'NLP (Planned)', desc: 'Powers biomedical language understanding and patient-friendly explanation synthesis.' },
  'Sentence Transformers': { category: 'NLP (Planned)', desc: 'Generates dense semantic embeddings for matching report statements with medical knowledge.' },
  spaCy: { category: 'NLP (Planned)', desc: 'Performs fast clinical entity recognition, tokenization, and sentence segmentation.' },
  FAISS: { category: 'RAG & Vector DB (Planned)', desc: 'High-speed similarity search library for retrieving relevant medical reference passages.' },
  Chroma: { category: 'RAG & Vector DB (Planned)', desc: 'Developer-friendly vector store for prototyping local medical knowledge retrieval.' },
  Qdrant: { category: 'RAG & Vector DB (Planned)', desc: 'Production-ready vector database supporting filtered semantic search over medical literature.' },
  PostgreSQL: { category: 'Database (Planned)', desc: 'Relational database for user accounts, analysis metadata, and structured audit logs.' },
  Docker: { category: 'Deployment (Planned)', desc: 'Containerizes frontend, API, and ML inference services for reproducible deployment.' },
  Cloud: { category: 'Deployment (Planned)', desc: 'Scalable cloud hosting for secure model serving and web delivery.' },
};

const FEATURE_DETAILS = {
  xray: {
    eyebrow: 'Visual Analysis',
    title: 'Chest X-ray Analysis',
    body: 'MedX AI uses computer vision models to inspect chest radiographs for common patterns, presenting candidate observations strictly as educational decision-support information.',
    meta: 'Includes calibrated confidence bars and clear "Simulated / Prototype" labeling.',
  },
  gradcam: {
    eyebrow: 'Explainable AI',
    title: 'Grad-CAM Visualization',
    body: 'Gradient-weighted Class Activation Mapping (Grad-CAM) highlights which regions of an X-ray contributed most to a model prediction, helping users see what the AI focused on.',
    meta: 'Visual attention does not confirm a medical condition; it explains model focus.',
  },
  report: {
    eyebrow: 'OCR + NLP',
    title: 'Medical Report Understanding',
    body: 'Uploaded PDF or image reports are parsed to extract key clinical impressions and terminology, linking original report sentences directly to the explanation.',
    meta: 'Preserves original report wording alongside plain-language definitions.',
  },
  evidence: {
    eyebrow: 'Multimodal Grounding',
    title: 'Evidence-Grounded AI',
    body: 'Instead of generating unverified text, MedX AI connects every major explanation to three pillars: Image Evidence, Report Evidence, and Retrieved Medical Knowledge.',
    meta: 'Designed to reduce hallucinations and improve transparency.',
  },
  patient: {
    eyebrow: 'Human-Centered Design',
    title: 'Patient-Friendly Explanations',
    body: 'Translates dense radiological phrasing into calm, readable language while offering suggested questions to help patients prepare for doctor visits.',
    meta: 'Includes both Patient Mode and Technical Mode in the full application.',
  },
  confidence: {
    eyebrow: 'Responsible AI',
    title: 'Confidence & Uncertainty',
    body: 'Every finding communicates model confidence and uncertainty boundaries clearly, reinforcing that AI scores are not diagnostic certainty.',
    meta: 'Always consult a qualified healthcare professional for medical decisions.',
  },
};

export function initInteractions() {
  // 1. Hero Grad-CAM Toggle
  const toggleGradcamBtn = document.getElementById('toggleGradcamBtn');
  const heroStage = document.getElementById('heroStage');
  if (toggleGradcamBtn && heroStage) {
    toggleGradcamBtn.addEventListener('click', () => {
      const isPressed = toggleGradcamBtn.getAttribute('aria-pressed') === 'true';
      const nextState = !isPressed;
      toggleGradcamBtn.setAttribute('aria-pressed', String(nextState));
      toggleGradcamBtn.textContent = nextState ? 'Grad-CAM: On' : 'Grad-CAM: Off';
      heroStage.classList.toggle('is-gradcam-hidden', !nextState);
    });
  }

  // 2. Problem Section Synthesis Tabs
  const synthesisNodes = document.querySelectorAll('[data-synthesis]');
  const synthesisTitle = document.getElementById('synthesisTitle');
  const synthesisDesc = document.getElementById('synthesisDesc');
  synthesisNodes.forEach((node) => {
    node.addEventListener('click', () => {
      synthesisNodes.forEach((n) => {
        n.classList.remove('is-active');
        n.setAttribute('aria-selected', 'false');
      });
      node.classList.add('is-active');
      node.setAttribute('aria-selected', 'true');

      const data = SYNTHESIS_DATA[node.dataset.synthesis];
      if (data && synthesisTitle && synthesisDesc) {
        synthesisTitle.textContent = data.title;
        synthesisDesc.textContent = data.desc;
      }
    });
  });

  // 3. How It Works 5-Step Timeline
  const timelineSteps = document.querySelectorAll('[data-step]');
  const timelineDetailBadge = document.getElementById('timelineDetailBadge');
  const timelineDetailText = document.getElementById('timelineDetailText');
  timelineSteps.forEach((stepBtn) => {
    stepBtn.addEventListener('click', () => {
      timelineSteps.forEach((s) => s.classList.remove('is-active'));
      stepBtn.classList.add('is-active');
      const idx = Number(stepBtn.dataset.step);
      const info = TIMELINE_STEPS[idx];
      if (info && timelineDetailBadge && timelineDetailText) {
        timelineDetailBadge.textContent = info.badge;
        timelineDetailText.textContent = info.text;
      }
    });
  });

  // 4. AI Pipeline Node Inspector
  const pipelineNodes = document.querySelectorAll('[data-pipeline-node]');
  const pipelineStage = document.getElementById('pipelineDetailStage');
  const pipelineTitle = document.getElementById('pipelineDetailTitle');
  const pipelineDesc = document.getElementById('pipelineDetailDesc');
  pipelineNodes.forEach((nodeBtn) => {
    nodeBtn.addEventListener('click', () => {
      pipelineNodes.forEach((n) => n.classList.remove('is-active'));
      nodeBtn.classList.add('is-active');
      const info = PIPELINE_NODES[nodeBtn.dataset.pipelineNode];
      if (info && pipelineStage && pipelineTitle && pipelineDesc) {
        pipelineStage.textContent = info.stage;
        pipelineTitle.textContent = info.title;
        pipelineDesc.textContent = info.desc;
      }
    });
  });

  // 5. Accessible Modal System
  const modalBackdrop = document.getElementById('infoModal');
  const modalEyebrow = document.getElementById('modalEyebrow');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalMeta = document.getElementById('modalMeta');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalDismissBtn = document.getElementById('modalDismissBtn');

  let lastFocusedEl = null;

  const openModal = ({ eyebrow, title, body, meta }) => {
    if (!modalBackdrop) return;
    lastFocusedEl = document.activeElement;
    if (modalEyebrow) modalEyebrow.textContent = eyebrow;
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.textContent = body;
    if (modalMeta) modalMeta.textContent = meta;

    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalCloseBtn) modalCloseBtn.focus();
  };

  const closeModal = () => {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalDismissBtn) modalDismissBtn.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop?.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Tech Stack Modal Triggers
  document.querySelectorAll('[data-tech]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.tech;
      const tech = TECH_DETAILS[name];
      if (!tech) return;
      openModal({
        eyebrow: tech.category,
        title: name,
        body: tech.desc,
        meta: 'Part of the MedX AI (MedVision-RAG) technical architecture.',
      });
    });
  });

  // Feature Modal Triggers
  document.querySelectorAll('[data-feature-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const feature = FEATURE_DETAILS[btn.dataset.featureModal];
      if (!feature) return;
      openModal(feature);
    });
  });

  // Phase 2 Navigation Triggers
  document.querySelectorAll('[data-phase2-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = btn.dataset.phase2Trigger || '';
      if (label === 'Contact & Research') {
        openModal({
          eyebrow: 'MedX AI • Research Prototype',
          title: 'Contact & Research Information',
          body: 'MedX AI (MedVision-RAG) is an academic and research prototype exploring explainable multimodal AI for chest X-ray and radiology report understanding.',
          meta: 'Prototype Note: All visualizations on this page use sample demo data and do not perform real medical diagnosis.',
        });
        return;
      }

      const isUploadTarget = label === 'Analyze a Report' || label === 'Upload Workspace';
      const targetPage = isUploadTarget ? 'upload.html' : 'dashboard.html';
      const hasSession =
        sessionStorage.getItem('medx_demo_session') === 'AUTHENTICATED' ||
        localStorage.getItem('medx_demo_session') === 'AUTHENTICATED';

      if (hasSession) {
        window.location.href = targetPage;
      } else {
        window.location.href = `login.html?redirect=${encodeURIComponent(targetPage)}`;
      }
    });
  });
}

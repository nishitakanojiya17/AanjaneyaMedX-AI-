/**
 * MedX AI — Central Demo Analysis Engine & Single Source of Truth (Phase 3)
 * Manages workflow state transitions and simulated demonstration data.
 * Never sends medical files externally or stores PHI/files in web storage.
 */

export const ANALYSIS_STATES = {
  IDLE: 'idle',
  READY: 'ready',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

const SESSION_META_KEY = 'medx_demo_session_meta';

/**
 * Central demo data object (Simulated AI Output for Educational Prototype)
 */
export const demoAnalysis = {
  isDemo: true,
  sessionId: '',
  completedAt: null,
  files: [],
  disclaimer:
    'MedX AI is a frontend research prototype. This demonstration uses simulated AI outputs and does not analyze medical information using a real AI model. It does not provide a diagnosis, treatment recommendation or prediction of future disease. Always consult a qualified healthcare professional regarding medical concerns.',

  summary: {
    patient: {
      overall:
        'This simulated walkthrough demonstrates how MedX AI organizes visual scan patterns alongside report text in plain language.',
      image:
        'Sample visual attention regions highlight how an AI model might focus on central thoracic structures.',
      report:
        'Key phrases from a sample radiology report are extracted and translated into everyday English.',
      evidence:
        'Each demonstration observation is linked to visual, report, or educational reference placeholders.',
    },
    technical: {
      overall:
        'Simulated multimodal fusion pipeline aligning convolutional/ViT spatial attention maps with OCR-extracted clinical tokens and RAG context.',
      image:
        'Illustrative Grad-CAM saliency overlay generated over the normalized radiograph viewport (82% demo pattern score).',
      report:
        'Simulated OCR + biomedical NER extraction mapping report impressions to structured semantic entities (94% demo extraction score).',
      evidence:
        'Cross-modal evidence graph linking Region A/B attention coordinates with extracted report statements and educational reference nodes.',
    },
  },

  confidence: [
    { id: 'image-pattern', label: 'Image Pattern (Demo)', value: 82 },
    { id: 'report-extraction', label: 'Report Extraction (Demo)', value: 94 },
    { id: 'evidence-matching', label: 'Evidence Matching (Demo)', value: 88 },
  ],

  findings: [
    {
      id: 'finding-1',
      title: 'Cardiothoracic Silhouette Observation',
      status: 'Demo Observation',
      evidenceType: 'image',
      evidenceLabel: 'Image Evidence',
      confidence: 82,
      shortSummary:
        'Sample visual focus near the central cardiac silhouette to demonstrate Grad-CAM highlighting.',
      patientExplanation:
        'In this sample demonstration, the AI viewer highlights the central chest area where the heart sits. Radiologists routinely check the size and shape of this area on a chest X-ray.',
      technicalExplanation:
        'Simulated spatial activation concentrated around the left-lower mediastinal border (Region A), illustrating how a CNN/DenseNet backbone surfaces cardiothoracic ratio cues.',
      associatedEvidence: 'Illustrative Region A heatmap overlay + sample report alignment.',
      limitations:
        'Simulated output only. Projection angle, inspiratory effort, and patient positioning strongly affect real radiographic appearance.',
      uncertainty:
        '82% demo indicator reflects sample UI data, not diagnostic probability or clinical sensitivity.',
    },
    {
      id: 'finding-2',
      title: 'Perihilar Interstitial Prominence (Sample Term)',
      status: 'Sample Finding',
      evidenceType: 'report',
      evidenceLabel: 'Report Evidence',
      confidence: 94,
      shortSummary:
        'Demonstrates how technical report phrasing is extracted and paired with plain-language definitions.',
      patientExplanation:
        'The "perihilar" area is the central region where blood vessels and airways enter the lungs. "Prominence" simply means these markings look slightly more visible on the sample report.',
      technicalExplanation:
        'Simulated OCR + NLP token extraction isolating the phrase "Mild bilateral perihilar interstitial prominence; no focal consolidation" from the sample report.',
      associatedEvidence: 'Sample extracted report statement (Illustrative Reference).',
      limitations:
        'Frontend prototype does not run live OCR or clinical NLP on uploaded PDFs; text shown is a static demonstration.',
      uncertainty:
        '94% demo extraction score is illustrative and does not validate document accuracy.',
    },
    {
      id: 'finding-3',
      title: 'Clear Lung Fields & Educational Context',
      status: 'Educational Information',
      evidenceType: 'knowledge',
      evidenceLabel: 'Medical Knowledge',
      confidence: 88,
      shortSummary:
        'Shows how retrieved educational context helps explain what "no focal consolidation" means.',
      patientExplanation:
        'When a report notes "no focal consolidation," it generally means there is no localized area of fluid or dense opacity seen in that specific region on the scan.',
      technicalExplanation:
        'Simulated Medical RAG retrieval matching negation-scoped radiographic terminology against curated educational definitions.',
      associatedEvidence: 'Educational reference placeholder (MedlinePlus / RadiologyInfo.org).',
      limitations:
        'Educational summary only; a qualified clinician must interpret findings alongside symptoms and medical history.',
      uncertainty:
        '88% demo matching score represents simulated RAG similarity, not clinical certainty.',
    },
  ],

  imageEvidence: [
    {
      id: 'region-a',
      title: 'Region A — Central Mediastinal Focus',
      badge: 'Demo Attention Region',
      description:
        'This highlighted region represents an example of how a model attention visualization may be presented over central chest structures.',
    },
    {
      id: 'region-b',
      title: 'Region B — Left Mid-Zone Context',
      badge: 'Demo Attention Region',
      description:
        'This visualization is illustrative only and does not represent an actual AI model output or confirm any medical condition.',
    },
  ],

  reportEvidence: {
    extractedBanner: '[SIMULATED] Sample Document Extraction Preview',
    sampleText:
      'EXAMINATION: Chest Radiograph (PA/Lateral)\nTECHNIQUE: Standard upright views.\nFINDINGS: Mild bilateral perihilar interstitial prominence. Cardiac silhouette appears mildly prominent. No focal consolidation, pleural effusion, or pneumothorax identified.\nIMPRESSION: Sample findings demonstrated for educational UI walkthrough only.',
    highlightedStatements: [
      {
        text: 'Mild bilateral perihilar interstitial prominence.',
        note: 'Mapped to Finding #2 (Report Evidence • Illustrative)',
      },
      {
        text: 'No focal consolidation, pleural effusion, or pneumothorax identified.',
        note: 'Mapped to Finding #3 (Educational Context • Illustrative)',
      },
    ],
  },

  evidenceItems: [
    {
      id: 'ev-img-1',
      category: 'image',
      type: 'Image Evidence',
      source: 'Simulated Grad-CAM Viewer',
      finding: 'Cardiothoracic Silhouette Observation',
      explanation: 'Illustrative attention heatmap centered on Region A to demonstrate visual explainability.',
      reference: 'Demo Viewport Overlay',
      confidence: '82% (Demo)',
    },
    {
      id: 'ev-rep-1',
      category: 'report',
      type: 'Report Evidence',
      source: 'Demo Extracted Report',
      finding: 'Perihilar Interstitial Prominence',
      explanation: 'Demonstrates highlighting of key radiological phrases extracted from an uploaded document.',
      reference: 'Illustrative Report Excerpt',
      confidence: '94% (Demo)',
    },
    {
      id: 'ev-know-1',
      category: 'knowledge',
      type: 'Medical Knowledge',
      source: 'Educational Reference Placeholder',
      finding: 'Clear Lung Fields & Terminology',
      explanation: 'Provides plain-language definitions for common chest X-ray terms without fabricating citations.',
      reference: 'Educational Glossary',
      confidence: '88% (Demo)',
    },
  ],

  sources: [
    {
      title: 'MedlinePlus — Chest X-Ray Overview',
      organization: 'U.S. National Library of Medicine (NIH)',
      type: 'National Health Organization',
      description: 'Patient-friendly educational overview explaining how chest X-rays are performed and what general terms mean.',
      note: 'Educational reference placeholder — not used by live AI inference.',
      url: 'https://medlineplus.gov/ency/article/003804.htm',
    },
    {
      title: 'RadiologyInfo.org — Chest X-Ray',
      organization: 'RSNA & ACR',
      type: 'Radiology Educational Resource',
      description: 'Public radiology education resource describing chest radiography benefits, limitations, and report interpretation.',
      note: 'Educational reference placeholder — not used by live AI inference.',
      url: 'https://www.radiologyinfo.org/en/info/chestrad',
    },
    {
      title: 'World Health Organization (WHO)',
      organization: 'WHO Health Topics',
      type: 'Public Medical Institution',
      description: 'Global public health guidance on diagnostic imaging safety and responsible use of AI in healthcare.',
      note: 'Educational reference placeholder — not used by live AI inference.',
      url: 'https://www.who.int/',
    },
    {
      title: 'PubMed Biomedical Literature',
      organization: 'National Center for Biotechnology Information',
      type: 'Peer-Reviewed Educational Index',
      description: 'Public biomedical literature index where clinicians and researchers look up peer-reviewed radiology studies.',
      note: 'General portal link — no specific article citation is claimed for this demo.',
      url: 'https://pubmed.ncbi.nlm.nih.gov/',
    },
  ],

  explanations: {
    patient: {
      whatItMeans:
        'This demo shows how technical phrases like "perihilar interstitial prominence" and "no focal consolidation" can be translated into clear, everyday language alongside visual highlights.',
      whyItMatters:
        'Understanding the vocabulary in your report helps reduce confusion and lets you have a more focused conversation during your follow-up appointment.',
      whatYouShouldKnow:
        'All findings, percentages, and heatmap overlays shown here are simulated prototype examples. Only a qualified healthcare professional can interpret your actual scan in the context of your health.',
      discussWithDoctor: [
        'Can you walk me through what the main impression on my radiology report means for me?',
        'Do these findings explain my current symptoms, or is any follow-up imaging needed?',
        'Are there any lifestyle steps or precautions you recommend based on my full medical history?',
      ],
    },
    technical: {
      whatItMeans:
        'Demonstrates multimodal alignment between spatial saliency regions (Grad-CAM), structured report impressions, and retrieval-augmented definitions.',
      whyItMatters:
        'Grounded explanations aim to mitigate unsupported LLM generation by linking every natural-language claim to an explicit image, text, or knowledge node.',
      whatYouShouldKnow:
        'Prototype scores (82%, 94%, 88%) are static demonstration values. No live PyTorch, Tesseract, or FAISS inference is executed in this frontend build.',
      discussWithDoctor: [
        'Verify whether radiographic projection (AP vs. PA) or inspiratory volume accounts for silhouette appearance.',
        'Correlate imaging observations with clinical history, lab markers, and prior radiographs.',
        'Confirm report impression directly against the original DICOM/radiology record.',
      ],
    },
  },

  glossary: {
    Cardiomegaly: {
      simple: 'A descriptive term meaning the heart silhouette looks larger than usual on a chest X-ray.',
      technical: 'Cardiothoracic ratio > 0.50 on a standard posteroanterior (PA) chest radiograph.',
      usage: 'Used by radiologists to note heart size relative to the chest cavity; requires clinical context to interpret.',
    },
    'Perihilar Prominence': {
      simple: 'The central area where airways and blood vessels enter the lungs looks slightly more noticeable.',
      technical: 'Increased conspicuity of bronchovascular markings radiating from the pulmonary hila.',
      usage: 'Helps describe central lung markings; can be influenced by positioning, fluid balance, or mild inflammation.',
    },
    'Focal Consolidation': {
      simple: 'A localized spot in the lung where air spaces are filled with fluid or other material instead of air.',
      technical: 'Region of increased parenchymal attenuation obscuring underlying pulmonary vessels, often with air bronchograms.',
      usage: 'Often checked to evaluate for localized infection or fluid; "no focal consolidation" is a reassuring phrase.',
    },
    'Grad-CAM': {
      simple: 'A color-coded map showing which areas of an image an AI system paid the most attention to.',
      technical: 'Gradient-weighted Class Activation Mapping using gradients flowing into the final convolutional layer.',
      usage: 'Used for AI explainability—it shows model focus, not proof of a medical condition.',
    },
  },

  precautions: [
    {
      title: 'Discuss With a Qualified Professional',
      desc: 'Always review your actual radiology report and imaging with a licensed physician or healthcare provider.',
    },
    {
      title: 'Do Not Change Medications',
      desc: 'Never start, stop, or adjust prescribed medications based on prototype or automated summaries.',
    },
    {
      title: 'Seek Care for Concerning Symptoms',
      desc: 'If you experience chest pain, shortness of breath, or urgent symptoms, seek immediate medical attention.',
    },
    {
      title: 'Not a Sole Basis for Decisions',
      desc: 'AI-generated or simulated explanations are educational aids and must not replace clinical judgment.',
    },
  ],

  riskAwareness: [
    {
      title: 'Medical History Is Essential',
      desc: 'Accurate health risk assessment requires your complete medical history, physical exam, and laboratory context—none of which are collected in this demo.',
    },
    {
      title: 'No Personal Disease Predictions',
      desc: 'This frontend prototype does not calculate personal disease probabilities or predict future health outcomes.',
    },
  ],
};

/**
 * Lightweight session metadata helpers (NO medical files or PHI stored)
 */
export function getDemoSessionMeta() {
  try {
    const raw = sessionStorage.getItem(SESSION_META_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage parse errors
  }
  return {
    totalAnalyses: 0,
    filesProcessed: 0,
    lastAnalysisTime: '—',
    lastSessionId: null,
    history: [],
    activities: [
      { title: 'Demo session started', time: 'Session active', status: 'Ready' },
    ],
  };
}

export function recordDemoAnalysisCompleted(fileNames = []) {
  const meta = getDemoSessionMeta();
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = new Date().toLocaleDateString();

  meta.totalAnalyses += 1;
  meta.filesProcessed += fileNames.length;
  meta.lastAnalysisTime = `${dateStr} • ${nowStr}`;
  meta.lastSessionId = demoAnalysis.sessionId;

  meta.history.unshift({
    sessionId: demoAnalysis.sessionId,
    dateTime: `${dateStr} ${nowStr}`,
    fileCount: fileNames.length,
    status: 'Completed (Demo)',
  });

  meta.activities.unshift({
    title: `Demo analysis completed (${demoAnalysis.sessionId})`,
    time: `${dateStr} • ${nowStr}`,
    status: 'Simulated',
  });

  meta.activities = meta.activities.slice(0, 6);
  meta.history = meta.history.slice(0, 8);

  try {
    sessionStorage.setItem(SESSION_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordDemoActivity(title, status = 'Demo') {
  const meta = getDemoSessionMeta();
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  meta.activities.unshift({ title, time: nowStr, status });
  meta.activities = meta.activities.slice(0, 6);
  try {
    sessionStorage.setItem(SESSION_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore
  }
}

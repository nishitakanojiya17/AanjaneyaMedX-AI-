/**
 * MedX AI — Centralized Bilingual Translation System (Phase 6)
 * Supports English (en) and Hindi / हिंदी (hi) with localStorage persistence.
 */

const LANG_KEY = 'medx_p6_lang';

export const translations = {
  en: {
    // Brand & Navigation
    navHome: 'Home',
    navFeatures: 'Features',
    navHowItWorks: 'How It Works',
    navTechnology: 'Technology',
    navSafety: 'Safety',
    signIn: 'Sign In',
    getStarted: 'Get Started',
    backToHome: 'Back to Home',
    logout: 'Logout',

    // Landing Hero & Sections
    heroEyebrow: 'MedVision-RAG • Research Prototype',
    heroTitle1: 'Understand Your Medical Reports.',
    heroTitle2: 'See What the AI Sees.',
    heroDesc:
      'MedX AI combines medical image analysis, report understanding and explainable AI to help you understand medical information in simple language.',
    analyzeReportBtn: 'Analyze a Report',
    exploreHowItWorks: 'Explore How It Works',
    badgeMultimodal: 'Multimodal AI',
    badgeEvidence: 'Evidence Grounded',
    badgeExplainable: 'Explainable AI',
    badgePatient: 'Patient Friendly',
    badgePrivacy: 'Privacy Focused',
    trustHeader: 'Core Prototype Design Principles',

    // Landing Problem, Timeline, Features, Pipeline, Tech, Safety, CTA, Footer
    problemEyebrow: 'The Challenge',
    problemTitle: "Medical Information Shouldn't Feel Impossible to Understand.",
    problemSub:
      'Patients often leave appointments with dense radiology documents and scan files written for specialists—leaving them anxious and unsure what the findings actually mean.',
    howEyebrow: 'How It Works',
    howTitle: 'From Complex Files to Clear Insight in Five Steps',
    howSub: 'Designed to be straightforward for patients and transparent for researchers. Click any step to inspect what happens behind the scenes.',
    featuresEyebrow: 'Capabilities',
    featuresTitle: 'Designed for Clarity, Grounded in Evidence',
    featuresSub: 'Every feature in MedX AI is built to bridge the gap between technical medical outputs and human understanding.',
    pipelineEyebrow: 'Architecture',
    pipelineTitle: 'See How MedX AI Works Behind the Scenes.',
    techEyebrow: 'Technology Stack',
    techTitle: 'Built on Modern AI & Web Architecture',
    safetyEyebrow: 'Safety & Responsible AI',
    safetyTitle: 'AI Should Support Understanding — Not Replace Medical Professionals.',
    safetyBanner:
      'MedX AI is an AI research and decision-support prototype. It does not provide medical diagnosis and is not a replacement for a qualified healthcare professional.',
    ctaTitle: 'See the Evidence. Understand the Insight.',
    ctaSub: 'A smarter, clearer, and more human way to explore medical information with explainable multimodal AI.',
    footerTagline: 'Making medical information easier to understand through evidence-grounded multimodal AI.',
    footerDisclaimer: 'AI research prototype. Not a diagnostic system.',

    // Login Page
    loginWelcome: 'Welcome to MedX AI',
    loginWelcomeDesc:
      'Understand your medical reports through AI-assisted analysis, explainable insights and evidence-grounded information.',
    loginTitle: 'Sign In',
    loginSub: 'Access your medical analysis workspace.',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    rememberMe: 'Remember me',
    noRegNeeded: 'No registration needed',
    continueDemo: 'Continue with Demo',
    demoAuthNote: 'Demo Authentication — No Real Account Required',
    signedOutNotice: 'You have been signed out of the demo session.',

    // App Sidebar & Header
    dashboard: 'Dashboard',
    newAnalysis: 'New Analysis',
    caseManagement: 'Case Management',
    analysisHistory: 'Analysis History',
    reportCenter: 'Report Center',
    caseComparison: 'Case Comparison',
    settingsProfile: 'Settings & Profile',
    helpSupport: 'Help & Support',

    // Dashboard Home
    dashWelcome: 'Welcome to MedX AI',
    dashSubtitle: 'Your workspace for simulated medical image analysis, explainability, and report management.',
    startNewAnalysis: 'Start New Analysis',
    manageCases: 'Manage Cases',
    openExplainability: 'Open Explainability Center',
    workspaceOverview: 'Workspace Overview',
    demoStatsBadge: 'Demo Statistics (Not Clinical Metrics)',
    totalDemoCases: 'Total Demo Cases',
    completedAnalyses: 'Completed Analyses',
    draftCases: 'Draft Cases',
    savedDemoReports: 'Saved Demo Reports',
    recentCases: 'Recently Accessed Cases',
    recentActivityReports: 'Recent Activity & Reports',
    viewAll: 'View All',

    // Case Management
    caseMgmtTitle: 'Demo Case Management',
    caseMgmtSub: 'Create, edit, search, and organize demo cases. Do not enter real personal identifiers.',
    createDemoCase: '+ Create Demo Case',
    searchCasesPlaceholder: 'Search by Patient Display Name or Case ID...',

    // Report Center & Comparison
    reportCenterTitle: 'Report Management Center',
    reportCenterSub: 'Preview, rename, print, export, or delete saved demonstration reports.',
    searchReportsPlaceholder: 'Search reports by title or Case ID...',
    demoReportBanner: 'DEMONSTRATION REPORT — NOT A MEDICAL DIAGNOSIS.',
    demoComparisonBanner:
      'DEMONSTRATION COMPARISON: Side-by-side comparisons use simulated demo data only. Differences shown do not represent disease progression, treatment response, or clinical conclusions.',
    selectCaseA: 'Select Demo Case A',
    selectCaseB: 'Select Demo Case B',

    // History Page
    historyTitle: 'Analysis History',
    historySub: 'Revisit simulated analyses, open saved results, or manage demo entries stored in this browser.',
    searchHistoryPlaceholder: 'Search by Case ID or Patient Name...',
    showMore: 'Show More',

    // Upload Workspace
    newMedAnalysis: 'New Medical Analysis',
    uploadSub: 'Upload your chest X-ray and medical report to prepare your analysis.',
    stepUploadFiles: 'Upload Files',
    stepReview: 'Review',
    stepAnalyze: 'Analyze',
    stepResults: 'Results',
    uploadXrayTitle: 'Upload Chest X-ray',
    uploadXrayDesc: 'Upload a chest X-ray image for AI-assisted visual analysis.',
    chooseXray: 'Choose X-ray',
    uploadReportTitle: 'Upload Medical Report',
    uploadReportDesc: 'Optionally upload the medical report associated with your image.',
    chooseReport: 'Choose Report',
    skipReportLabel: 'Proceed without uploading a report file (optional)',
    analyzeWithMedx: 'Analyze with MedX AI',

    // Processing & Results
    procTitle: 'AI Analysis Simulation',
    procSub: 'MedX AI is demonstrating how chest X-rays, reports, and medical knowledge are connected.',
    viewUploadedFiles: 'View Uploaded Files',
    cancelAnalysis: 'Cancel Analysis',
    procCompleteTitle: 'Analysis Simulation Complete',
    procCompleteSub: 'Your demo analysis has been prepared. Explore the sample findings, visualizations and explanations below.',
    viewResults: 'View Results',
    resultsTitle: 'Analysis Results',
    resultsSub: 'Explore the simulated findings from your uploaded medical image and report.',
    backToDashboard: 'Back to Dashboard',
    saveDemoReport: 'Save Demo Report',
    exportHtml: 'Export HTML',
    printBtn: 'Print',
    patientMode: 'Patient Mode',
    technicalMode: 'Technical Mode',

    // Result Tabs
    tabOverview: 'Overview',
    tabImage: 'Image Analysis',
    tabReport: 'Report Analysis',
    tabEvidence: 'Evidence',
    tabExplainability: 'Explainability Center',
    tabExplanation: 'Explanation',
    tabPrecautions: 'Precautions',
    tabAsk: 'Ask AI',
    exportEvidenceSummary: 'Export Evidence Summary',

    // Settings
    settingsTitle: 'Demo Profile & Preferences',
    displayNameLabel: 'Display Name',
    demoRoleLabel: 'Demo Role',
    preferredLangLabel: 'Preferred Language',
    preferredModeLabel: 'Preferred Results Interface Mode',
    notifyEventsLabel: 'Enable frontend demo event notifications',
    savePreferences: 'Save Preferences',
    privacyTitle: 'Privacy & Demo Data Management',
    restoreSampleData: 'Restore Sample Demo Data',
    clearAllData: 'Clear All Demo Data',
    signOutDemo: 'Sign Out of Demo Session',
  },

  hi: {
    // Brand & Navigation
    navHome: 'होम',
    navFeatures: 'विशेषताएँ',
    navHowItWorks: 'यह कैसे काम करता है',
    navTechnology: 'तकनीक',
    navSafety: 'सुरक्षा',
    signIn: 'साइन इन',
    getStarted: 'शुरू करें',
    backToHome: 'होम पर वापस जाएँ',
    logout: 'लॉगआउट',

    // Landing Hero & Sections
    heroEyebrow: 'MedVision-RAG • अनुसंधान प्रोटोटाइप',
    heroTitle1: 'अपनी मेडिकल रिपोर्ट को समझें।',
    heroTitle2: 'देखें कि AI क्या देखता है।',
    heroDesc:
      'MedX AI मेडिकल इमेज विश्लेषण, रिपोर्ट समझने और व्याख्यात्मक AI को जोड़कर आपको सरल भाषा में चिकित्सा जानकारी समझने में मदद करता है।',
    analyzeReportBtn: 'रिपोर्ट का विश्लेषण करें',
    exploreHowItWorks: 'प्रक्रिया जानें',
    badgeMultimodal: 'मल्टीमॉडल AI',
    badgeEvidence: 'साक्ष्य-आधारित',
    badgeExplainable: 'व्याख्यात्मक AI',
    badgePatient: 'रोगी-अनुकूल',
    badgePrivacy: 'गोपनीयता-केंद्रित',
    trustHeader: 'मुख्य प्रोटोटाइप डिज़ाइन सिद्धांत',

    // Landing Problem, Timeline, Features, Pipeline, Tech, Safety, CTA, Footer
    problemEyebrow: 'चुनौती',
    problemTitle: 'चिकित्सा जानकारी को समझना कठिन नहीं होना चाहिए।',
    problemSub:
      'मरीजों को अक्सर विशेषज्ञों के लिए लिखे गए जटिल रेडियोलॉजी दस्तावेज़ और स्कैन मिलते हैं—जिससे वे चिंतित रहते हैं और निष्कर्षों का अर्थ समझ नहीं पाते।',
    howEyebrow: 'यह कैसे काम करता है',
    howTitle: 'पाँच चरणों में जटिल फ़ाइलों से स्पष्ट समझ तक',
    howSub: 'मरीजों के लिए सरल और शोधकर्ताओं के लिए पारदर्शी। किसी भी चरण पर क्लिक करके देखें।',
    featuresEyebrow: 'क्षमताएँ',
    featuresTitle: 'स्पष्टता के लिए डिज़ाइन किया गया, साक्ष्य पर आधारित',
    featuresSub: 'MedX AI की प्रत्येक सुविधा तकनीकी चिकित्सा परिणामों और मानवीय समझ के बीच की दूरी को कम करती है।',
    pipelineEyebrow: 'संरचना',
    pipelineTitle: 'देखें कि MedX AI पर्दे के पीछे कैसे काम करता है।',
    techEyebrow: 'प्रौद्योगिकी स्टैक',
    techTitle: 'आधुनिक AI और वेब आर्किटेक्चर पर निर्मित',
    safetyEyebrow: 'सुरक्षा और जिम्मेदार AI',
    safetyTitle: 'AI को समझ में सहायता करनी चाहिए — डॉक्टरों की जगह नहीं लेनी चाहिए।',
    safetyBanner:
      'MedX AI एक AI अनुसंधान और निर्णय-सहायता प्रोटोटाइप है। यह चिकित्सा निदान प्रदान नहीं करता है और योग्य स्वास्थ्य विशेषज्ञ का विकल्प नहीं है।',
    ctaTitle: 'साक्ष्य देखें। निष्कर्ष समझें।',
    ctaSub: 'व्याख्यात्मक मल्टीमॉडल AI के साथ चिकित्सा जानकारी को समझने का एक स्पष्ट और मानवीय तरीका।',
    footerTagline: 'साक्ष्य-आधारित मल्टीमॉडल AI के माध्यम से चिकित्सा जानकारी को समझना आसान बनाना।',
    footerDisclaimer: 'AI अनुसंधान प्रोटोटाइप। यह निदान प्रणाली नहीं है।',

    // Login Page
    loginWelcome: 'MedX AI में आपका स्वागत है',
    loginWelcomeDesc:
      'AI-सहायता प्राप्त विश्लेषण, व्याख्यात्मक अंतर्दृष्टि और साक्ष्य-आधारित जानकारी के माध्यम से अपनी मेडिकल रिपोर्ट समझें।',
    loginTitle: 'साइन इन',
    loginSub: 'अपने चिकित्सा विश्लेषण कार्यक्षेत्र तक पहुँचें।',
    emailLabel: 'ईमेल पता',
    passwordLabel: 'पासवर्ड',
    rememberMe: 'मुझे याद रखें',
    noRegNeeded: 'पंजीकरण की आवश्यकता नहीं',
    continueDemo: 'डेमो के साथ जारी रखें',
    demoAuthNote: 'डेमो प्रमाणीकरण — वास्तविक खाते की आवश्यकता नहीं',
    signedOutNotice: 'आप डेमो सत्र से साइन आउट हो गए हैं।',

    // App Sidebar & Header
    dashboard: 'डैशबोर्ड',
    newAnalysis: 'नया विश्लेषण',
    caseManagement: 'केस प्रबंधन',
    analysisHistory: 'विश्लेषण इतिहास',
    reportCenter: 'रिपोर्ट केंद्र',
    caseComparison: 'केस तुलना',
    settingsProfile: 'सेटिंग्स और प्रोफ़ाइल',
    helpSupport: 'सहायता और समर्थन',

    // Dashboard Home
    dashWelcome: 'MedX AI में आपका स्वागत है',
    dashSubtitle: 'सिम्युलेटेड मेडिकल इमेज विश्लेषण, व्याख्यात्मकता और रिपोर्ट प्रबंधन के लिए आपका कार्यक्षेत्र।',
    startNewAnalysis: 'नया विश्लेषण शुरू करें',
    manageCases: 'केस प्रबंधित करें',
    openExplainability: 'व्याख्यात्मकता केंद्र खोलें',
    workspaceOverview: 'कार्यक्षेत्र अवलोकन',
    demoStatsBadge: 'डेमो आँकड़े (वास्तविक नैदानिक माप नहीं)',
    totalDemoCases: 'कुल डेमो केस',
    completedAnalyses: 'पूर्ण विश्लेषण',
    draftCases: 'ड्राफ्ट केस',
    savedDemoReports: 'सहेजी गई डेमो रिपोर्ट',
    recentCases: 'हाल ही में देखे गए केस',
    recentActivityReports: 'हाल की गतिविधि और रिपोर्ट',
    viewAll: 'सभी देखें',

    // Case Management
    caseMgmtTitle: 'डेमो केस प्रबंधन',
    caseMgmtSub: 'डेमो केस बनाएँ, संपादित करें, खोजें और व्यवस्थित करें। वास्तविक व्यक्तिगत पहचान दर्ज न करें।',
    createDemoCase: '+ नया डेमो केस बनाएँ',
    searchCasesPlaceholder: 'रोगी के नाम या केस आईडी से खोजें...',

    // Report Center & Comparison
    reportCenterTitle: 'रिपोर्ट प्रबंधन केंद्र',
    reportCenterSub: 'सहेजी गई प्रदर्शन रिपोर्ट का पूर्वावलोकन, नाम बदलना, प्रिंट, निर्यात या हटाना।',
    searchReportsPlaceholder: 'शीर्षक या केस आईडी से रिपोर्ट खोजें...',
    demoReportBanner: 'यह केवल प्रदर्शन हेतु तैयार की गई रिपोर्ट है — यह चिकित्सा निदान नहीं है।',
    demoComparisonBanner:
      'प्रदर्शन तुलना: साथ-साथ तुलना केवल सिम्युलेटेड डेमो डेटा का उपयोग करती है। दिखाए गए अंतर रोग की प्रगति या नैदानिक निष्कर्ष नहीं दर्शाते।',
    selectCaseA: 'डेमो केस A चुनें',
    selectCaseB: 'डेमो केस B चुनें',

    // History Page
    historyTitle: 'विश्लेषण इतिहास',
    historySub: 'सिम्युलेटेड विश्लेषणों को फिर से देखें, सहेजे गए परिणाम खोलें या ब्राउज़र में संग्रहीत डेमो प्रविष्टियाँ प्रबंधित करें।',
    searchHistoryPlaceholder: 'केस आईडी या रोगी के नाम से खोजें...',
    showMore: 'और दिखाएँ',

    // Upload Workspace
    newMedAnalysis: 'नया चिकित्सा विश्लेषण',
    uploadSub: 'अपने विश्लेषण को तैयार करने के लिए चेस्ट एक्स-रे और मेडिकल रिपोर्ट अपलोड करें।',
    stepUploadFiles: 'फ़ाइलें अपलोड करें',
    stepReview: 'समीक्षा',
    stepAnalyze: 'विश्लेषण',
    stepResults: 'परिणाम',
    uploadXrayTitle: 'चेस्ट एक्स-रे अपलोड करें',
    uploadXrayDesc: 'AI-सहायता प्राप्त दृश्य विश्लेषण के लिए चेस्ट एक्स-रे छवि अपलोड करें।',
    chooseXray: 'एक्स-रे चुनें',
    uploadReportTitle: 'मेडिकल रिपोर्ट अपलोड करें',
    uploadReportDesc: 'वैकल्पिक रूप से अपनी छवि से जुड़ी मेडिकल रिपोर्ट अपलोड करें।',
    chooseReport: 'रिपोर्ट चुनें',
    skipReportLabel: 'रिपोर्ट फ़ाइल अपलोड किए बिना आगे बढ़ें (वैकल्पिक)',
    analyzeWithMedx: 'MedX AI से विश्लेषण करें',

    // Processing & Results
    procTitle: 'AI विश्लेषण सिमुलेशन',
    procSub: 'MedX AI दिखा रहा है कि चेस्ट एक्स-रे, रिपोर्ट और चिकित्सा ज्ञान को कैसे जोड़ा जाता है।',
    viewUploadedFiles: 'अपलोड की गई फ़ाइलें देखें',
    cancelAnalysis: 'विश्लेषण रद्द करें',
    procCompleteTitle: 'विश्लेषण सिमुलेशन पूर्ण',
    procCompleteSub: 'आपका डेमो विश्लेषण तैयार है। नीचे नमूना निष्कर्ष, विज़ुअलाइज़ेशन और स्पष्टीकरण देखें।',
    viewResults: 'परिणाम देखें',
    resultsTitle: 'विश्लेषण परिणाम',
    resultsSub: 'अपलोड की गई मेडिकल छवि और रिपोर्ट से सिम्युलेटेड निष्कर्ष देखें।',
    backToDashboard: 'डैशबोर्ड पर वापस जाएँ',
    saveDemoReport: 'डेमो रिपोर्ट सहेजें',
    exportHtml: 'HTML निर्यात करें',
    printBtn: 'प्रिंट करें',
    patientMode: 'रोगी मोड',
    technicalMode: 'तकनीकी मोड',

    // Result Tabs
    tabOverview: 'सारांश',
    tabImage: 'छवि विश्लेषण',
    tabReport: 'रिपोर्ट विश्लेषण',
    tabEvidence: 'साक्ष्य',
    tabExplainability: 'व्याख्यात्मकता केंद्र',
    tabExplanation: 'स्पष्टीकरण',
    tabPrecautions: 'सावधानियाँ',
    tabAsk: 'AI से पूछें',
    exportEvidenceSummary: 'साक्ष्य सारांश निर्यात करें',

    // Settings
    settingsTitle: 'डेमो प्रोफ़ाइल और प्राथमिकताएँ',
    displayNameLabel: 'प्रदर्शित नाम',
    demoRoleLabel: 'डेमो भूमिका',
    preferredLangLabel: 'पसंदीदा भाषा',
    preferredModeLabel: 'पसंदीदा परिणाम इंटरफ़ेस मोड',
    notifyEventsLabel: 'फ़्रंटएंड डेमो ईवेंट सूचनाएँ सक्षम करें',
    savePreferences: 'प्राथमिकताएँ सहेजें',
    privacyTitle: 'गोपनीयता और डेमो डेटा प्रबंधन',
    restoreSampleData: 'नमूना डेमो डेटा पुनर्स्थापित करें',
    clearAllData: 'सभी डेमो डेटा साफ़ करें',
    signOutDemo: 'डेमो सत्र से साइन आउट करें',
  },
};

export function getLanguage() {
  const saved = localStorage.getItem(LANG_KEY);
  return saved === 'hi' ? 'hi' : 'en';
}

export function t(key, fallback = '') {
  const lang = getLanguage();
  return translations[lang]?.[key] || translations.en[key] || fallback || key;
}

export function applyTranslations(root = document) {
  const lang = getLanguage();
  document.documentElement.lang = lang;

  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = translations[lang]?.[key] || translations.en[key];
    if (val) el.textContent = val;
  });

  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = translations[lang]?.[key] || translations.en[key];
    if (val) el.setAttribute('placeholder', val);
  });

  document.querySelectorAll('.lang-switcher__btn[data-lang]').forEach((btn) => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

export function setLanguage(lang) {
  const normalized = lang === 'hi' ? 'hi' : 'en';
  localStorage.setItem(LANG_KEY, normalized);
  applyTranslations(document);
  window.dispatchEvent(new CustomEvent('medx:language-changed', { detail: { lang: normalized } }));
}

export function initLanguageSwitcher() {
  applyTranslations(document);
  document.querySelectorAll('.lang-switcher__btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLanguage(btn.dataset.lang);
    });
  });
}

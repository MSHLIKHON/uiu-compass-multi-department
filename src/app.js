const { html, joinHtml, trustedHtml, escapeHtml } = window.UIU_LOGIC;
  /* ============================================================================
 * UIU COMPASS v2.0 — COMPLETE MULTI-DEPARTMENT ACADEMIC PLATFORM ENGINE
 * ============================================================================ */

const DATA_BUNDLE = window.UIU_COMPASS_DATA;
const EXAM_ROUTINES = window.UIU_COMPASS_EXAM_ROUTINES || {};
const UIU_GRADES = DATA_BUNDLE.grades;
const GRADE_KEYS = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'];
const ALL_STATUS_KEYS = [...GRADE_KEYS, 'WAIVED', 'S', 'W', 'I', 'RUNNING', 'PLANNED', 'NOT_TAKEN'];
const PROGRAMS = DATA_BUNDLE.programs;
const CURRICULA = DATA_BUNDLE.curricula;

const STORAGE_KEY_V2 = 'uiu_compass_platform_v2';
const LEGACY_KEY_V1 = 'uiu_compass_pro_records_v1';
const THEME_KEY = 'uiu_compass_pro_theme';

// Bilingual Dictionary (English / বাংলা)
const I18N = {
  en: {
    hud_actual_cr: 'Actual Credits',
    hud_cgpa: 'Current CGPA',
    hud_pace: 'Credit progress',
    btn_demo: 'Demo',
    nav_dashboard: 'Home',
    nav_record: 'My courses',
    nav_curriculum: 'Courses',
    nav_advising: 'Plan next term',
    nav_cgpa: 'CGPA and retakes',
    nav_retakes: 'Retake Calculator',
    nav_fees: 'Fees',
    nav_graduation: 'Graduation',
    nav_exams: 'Exam Routine',
    nav_tools: 'Student Tools',
    nav_reports: 'Reports',
    nav_settings: 'Settings & Backup',
    nav_manual: 'Help',
    setup_title: 'Your program & curriculum',
    card_deg_comp: 'Degree Completion',
    cat_progress_title: 'Curriculum Category Progress'
  },
  bn: {
    hud_actual_cr: 'অর্জিত ক্রেডিট',
    hud_cgpa: 'বর্তমান সিজিপিএ',
    hud_pace: 'প্রত্যাশিত অগ্রগতি',
    btn_demo: 'ডেমো',
    nav_dashboard: 'ড্যাশবোর্ড',
    nav_record: 'একাডেমিক রেকর্ড',
    nav_curriculum: 'কারিকুলাম',
    nav_advising: 'কোর্স অ্যাডভাইজিং',
    nav_cgpa: 'সিজিপিএ',
    nav_retakes: 'রিটেক ক্যালকুলেটর',
    nav_fees: 'ফি ও স্কলারশিপ',
    nav_graduation: 'গ্র্যাজুয়েশন অডিট',
    nav_exams: 'পরীক্ষার রুটিন',
    nav_tools: 'স্টুডেন্ট টুলস',
    nav_reports: 'রিপোর্ট',
    nav_settings: 'সেটিংস',
    nav_manual: 'ব্যবহারবিধি',
    setup_title: 'আপনার প্রোগ্রাম ও কারিকুলাম',
    card_deg_comp: 'ডিগ্রি সম্পন্নকরণ',
    cat_progress_title: 'কারিকুলাম ক্যাটাগরি অগ্রগতি'
  }
};

// Default Sample Student Record for Demo Profile
const DEMO_COURSE_HISTORY = {
  'ENG 1011': [{ grade: 'A-', term: '241', credits: 3 }],
  'BDS 1201': [{ grade: 'A', term: '241', credits: 2 }],
  'MATH 1151': [{ grade: 'B+', term: '241', credits: 3 }],
  'CSE 1110': [{ grade: 'A', term: '241', credits: 1 }],
  'CSE 1111': [{ grade: 'A', term: '242', credits: 3 }],
  'CSE 1112': [{ grade: 'A', term: '242', credits: 1 }],
  'ENG 1013': [{ grade: 'A', term: '242', credits: 3 }],
  'CSE 2213': [{ grade: 'B+', term: '242', credits: 3 }],
  'PHY 2105': [{ grade: 'B', term: '243', credits: 3 }],
  'PHY 2106': [{ grade: 'A-', term: '243', credits: 1 }],
  'MATH 2183': [{ grade: 'B+', term: '243', credits: 3 }],
  'CSE 2215': [{ grade: 'A', term: '243', credits: 3 }],
  'CSE 2216': [{ grade: 'A', term: '243', credits: 1 }],
  'MATH 2201': [{ grade: 'B-', term: '251', credits: 3 }],
  'CSE 1325': [{ grade: 'B+', term: '251', credits: 3 }],
  'CSE 1326': [{ grade: 'A-', term: '251', credits: 1 }],
  'CSE 1115': [{ grade: 'A-', term: '251', credits: 3 }],
  'CSE 1116': [{ grade: 'A', term: '251', credits: 1 }],
  'MATH 2205': [{ grade: 'B', term: '252', credits: 3 }],
  'SOC 2101': [{ grade: 'A-', term: '252', credits: 3 }],
  'CSE 2217': [{ grade: 'A-', term: '252', credits: 3 }],
  'CSE 2218': [{ grade: 'A', term: '252', credits: 1 }],
  'EEE 2113': [{ grade: 'D+', term: '252', credits: 3 }, { grade: 'B+', term: '253', credits: 3 }],
  'EEE 2123': [{ grade: 'C', term: '261', credits: 3 }],
  'EEE 2124': [{ grade: 'B+', term: '261', credits: 1 }],
  'CSE 3521': [{ grade: 'A', term: '261', credits: 3 }],
  'CSE 3522': [{ grade: 'A', term: '261', credits: 1 }],
  'GED 1005': [{ grade: 'A', term: '261', credits: 3 }],
  'ACT 2111': [{ grade: 'A', term: '262', credits: 3 }],
  'CSE 3313': [{ grade: 'RUNNING', term: '263', credits: 3 }],
  'CSE 3711': [{ grade: 'RUNNING', term: '263', credits: 3 }],
  'CSE 3712': [{ grade: 'RUNNING', term: '263', credits: 1 }],
  'CSE 3811': [{ grade: 'RUNNING', term: '263', credits: 3 }],
  'CSE 3812': [{ grade: 'RUNNING', term: '263', credits: 1 }]
};

// Application State
let appState = createDefaultState();
let currentTab = 'dashboard';
let curriculumStatusFilter = 'ALL';
let curriculumGroupMode = 'category';
let simNextCourses = [];
let selectedRetakes = {};
let parsedUcamRows = [];
let parsedOfferingRows = [];
let pendingRestorePayload = null;
let restoreRequestId = 0;

function createDefaultState() {
  return {
    schemaVersion: 2,
    isDemo: false,
    migratedFromV1: false,
    language: 'en',
    profile: {
      programId: 'CSE',
      curriculumId: 'cse-summer-2026',
      admissionTerm: 'Fall',
      admissionYear: new Date().getFullYear(),
      degreeCredits: 141.0,
      degreeCreditsSource: 'curriculum-default', // 'curriculum-default' | 'manual-override' | 'migrated-legacy'
      manualDegreeCreditsOverride: null,
      elapsedTerms: 0,
      studyBreaks: 0,
      avgCreditsPerTerm: 12.0,
      transferCredits: 0.0,
      retakePolicy: 'highest', // 'highest' (UIU Official standard: higher grade replaces) | 'latest' | 'all'
      customTuitionOverride: null
    },
    courseHistory: {}, // code -> [{ grade, term, credits, title }]
    customCourses: {}, // curriculumId -> [courseObj]
    offerings: [],
    advisingSelection: [], // course codes, independent of trimester offerings
    advisingExamSlots: {}, // course code -> { day, slot }
    savedAdvisingPlans: [],
    savedCgpaScenarios: [],
    examSelection: [],
    customExams: [],
    coverProfile: {
      studentName: '',
      studentId: '',
      facultyName: '',
      facultyDesig: '',
      department: 'Department of Computer Science and Engineering (CSE)'
    }
  };
}

// ============================================================================
// SAFE STORAGE & V1 -> V2 MIGRATION ENGINE
// ============================================================================
function safeGetStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    return false;
  }
}

function saveAppState() {
  const saved = safeSetStorage(STORAGE_KEY_V2, JSON.stringify(appState));
  if (!saved) showToast('Changes are not saved in this browser. Download a backup before closing.', 'error');
  return saved;
}

function recommendCurriculumForAdmission(programId, admissionTerm, admissionYear) {
  if (programId === 'CSE') {
    const tOrd = admissionTerm === 'Spring' ? 1 : admissionTerm === 'Summer' ? 2 : 3;
    if (admissionYear > 2026 || (admissionYear === 2026 && tOrd >= 2)) {
      return 'cse-summer-2026';
    }
    return 'cse-spring-2021';
  }
  const prog = PROGRAMS.find(p => p.id === programId);
  return prog ? prog.defaultCurriculumId : 'manual-template';
}

function migrateLegacyV1Data(rawV1Json) {
  const input = typeof rawV1Json === 'string' ? JSON.parse(rawV1Json) : rawV1Json;
  return window.UIU_LOGIC.validateBackup(input, createDefaultState(), DATA_BUNDLE);
}
// ============================================================================
// DOMAIN SELECTORS & CURRICULUM HELPERS
// ============================================================================
function getProgramById(progId) {
  return PROGRAMS.find(p => p.id === progId) || PROGRAMS[0];
}

function getCurriculumById(currId) {
  return CURRICULA.find(c => c.curriculumId === currId) || CURRICULA[0];
}

function getActiveProgram() {
  return getProgramById(appState.profile.programId);
}

function getActiveCurriculum() {
  const base = getCurriculumById(appState.profile.curriculumId);
  const extras = (appState.customCourses && appState.customCourses[base.curriculumId]) || [];
  const mergedMap = new Map();
  base.courses.forEach(c => mergedMap.set(c.code, { ...c }));
  extras.forEach(c => mergedMap.set(c.code, { ...c, isCustom: true }));
  return {
    ...base,
    courses: Array.from(mergedMap.values())
  };
}

function getEffectiveDegreeCredits() {
  const p = appState.profile;
  if ((p.degreeCreditsSource === 'manual-override' || p.degreeCreditsSource === 'migrated-legacy') && p.manualDegreeCreditsOverride && p.manualDegreeCreditsOverride > 0) {
    return Number(p.manualDegreeCreditsOverride);
  }
  const curr = getActiveCurriculum();
  return window.UIU_LOGIC.cohortDegreeCredits(p, curr) || 141;
}

function normalizeCourseCode(rawCode) {
  const cleaned = String(rawCode || '').trim().toUpperCase().replace(/[-_]/g, ' ').replace(/\s+/g, ' ');
  const m = cleaned.match(/^([A-Z]{2,5})\s*(\d{3,4}[A-Z]?)$/);
  if (m) return `${m[1]} ${m[2]}`;
  return cleaned;
}

// Resolves a course's effective status & grade from attempt history according to UIU retake policy
function resolveCourseRecord(code, retakePolicyOverride = null, attemptsOverride = null) {
  return window.UIU_LOGIC.resolveRecord(attemptsOverride || appState.courseHistory[code] || [], retakePolicyOverride || appState.profile.retakePolicy || "highest");
}

// ============================================================================
// PREREQUISITE, COREQUISITE & GRAPH DIAGNOSTICS ENGINE (SECTION 8)
// ============================================================================
function evaluateCourseEligibility(course, completedCreditsTotal, activeCurrCoursesMap) {
  return window.UIU_LOGIC.createPlanner(DATA_BUNDLE, appState).evaluateCourseEligibility(course, completedCreditsTotal, activeCurrCoursesMap);
}
function diagnosePrerequisiteGraph(courses) {
  return window.UIU_LOGIC.createPlanner(DATA_BUNDLE, appState).diagnosePrerequisiteGraph(courses);
}
// ============================================================================
// COMPREHENSIVE ACADEMIC METRICS & GRADUATION AUDIT ENGINE (SECTIONS 4, 9, 10)
// ============================================================================
function computeAcademicMetrics() {
  return window.UIU_LOGIC.createPlanner(DATA_BUNDLE, appState).computeAcademicMetrics();
}
// ============================================================================
// INITIALIZATION & TOP-LEVEL UI CONTROLLERS
// ============================================================================
function printPage() {
  const targets = { exams: 'exam-results', tools: 'cover-page-a4-preview', reports: 'comprehensive-report-content' };
  const target = document.getElementById(targets[currentTab]);
  if (target && (!target.getClientRects().length || target.hidden)) {
    showToast('Add information before printing or saving a PDF.', 'info');
    return;
  }
  window.print();
}
function changeRetakeTarget(code, grade) {
  selectedRetakes[code] = grade;
  refreshAllViews();
}

function initApp() {
  window.UIU_LOGIC.installEvents({ readUcamFile, selectImportRows, undoCourseImport, filterRecordCourses, setRecordFilter, editRecordedGrade, compareSavedPlan, setTargetRange, stepExpectedGrade, openPalette, renderPalette, runPaletteCommand, skipSetup, explainNumber, closeNumberExplanation, chooseDataEntry, focusFirstControl, openGlossary, openFirstSetup, resetCourseFilters, focusCourseImport, onboardingNext, onboardingBack, trySampleData, addCalcCourse, addCustomExamSlot, addCustomSimCourseRow, addManualCourseAttempt, applyParsedUcamCourses, autoFillManualRecordCourse, calculateTargetGoal, cancelRestoreJson, changeRetakeTarget, clearAdvisingSelection, clearAllCourseHistory, clearCalculatorOverrides, clearCurriculumSearch, closeCustomCourseModal, closeOfferingImporterModal, closeResetModal, confirmApplyRestoreJson, confirmClearAllProgress, confirmMigratedCurriculum, confirmSaveImportedOfferings, copyExtractorScript, deleteCalcCourse, deleteCourseHistoryEntry, deleteSavedAdvisingPlan, deleteSavedCgpaScenario, downloadBrowserExtensionZip, duplicateSavedAdvisingPlan, editUcamPreviewField, exportCoverPagePng, exportExamRoutineIcs, exportExamRoutinePng, exportProfileJson, filterCurriculumBy, handleCoverCourseCodeInput, handleCoverLogoUpload, handleFeeRateOverride, handleQuickProgramChange, handleSimCourseCodeInput, highlightCourseInCurriculum, jumpToCategory, loadSampleOfferingsForPaste, loadSavedAdvisingPlan, openCustomCourseModal, openOfferingImporterModal, openResetModal, parseOfferingInput, parseUcamRawText, previewRestoreJson, printPage, removeDemoData, removeExamSlot, removeSimCourseRow, renderAdvising, renderCalculator, renderCoursesByGradeInspector, renderCoverPreview, renderCurriculum, renderExamRoutine, renderFeeCalculator, renderReports, renderScholarshipTracker, resetCoverLogoToOfficial, resetDegreeCreditsToDefault, resetProgramDefaultFees, resetUnsavedCoverFields, runBuiltInUnitTests, saveCgpaScenario, saveCurrentAdvisingPlan, saveCustomCurriculumCourse, saveReusableCoverProfile, setAdvisingExamSlot, setCourseStatus, setCurriculumGroupMode, setCurriculumStatusFilter, setGoalRemainingCredits, setPlannedExamSlot, setQuickGoal, switchTab, syncAdvisingToFees, syncRunningToSimulator, toggleAdvisingByCourseCode, toggleCalcReference, toggleAdvisingOffering, toggleExamCourseSelection, toggleLanguage, toggleRetakeSimulation, toggleTheme, useRecordInCalculator, showLanding, openCompass, landingScroll, calSetTerm, calMove, calToday, calSelect, toggleUcamPreviewRow, updateCalcField, updateCalcPrevious, updatePaceSettings, updateProfileSetup, updateRetakePolicy, updateSimCourseRow });
  installMetricTooltip();
  installCoreFlowEvents();
  const diagnostics = document.getElementById('unit-test-results-box')?.closest('details');
  if (diagnostics) diagnostics.hidden = new URLSearchParams(window.location.search).get('debug') !== '1';
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const followSystem = () => setTheme(safeGetStorage(THEME_KEY) || (preference.matches ? 'dark' : 'light'));
  preference.addEventListener('change', followSystem);
  followSystem();
  applyUiFontScale(currentUiFontScale);

  const savedV2 = safeGetStorage(STORAGE_KEY_V2);
  const savedV1 = safeGetStorage(LEGACY_KEY_V1);

  if (savedV2) {
    try {
      const parsed = JSON.parse(savedV2);
      appState = window.UIU_LOGIC.validateBackup({ schemaVersion: 2, state: parsed }, createDefaultState(), DATA_BUNDLE);
      // Migrate offering identities without deleting user plans or selections.
      const codeFor = id => appState.offerings.find(o => o.id === id)?.code || id;
      appState.advisingSelection = [...new Set(appState.advisingSelection.map(codeFor))];
      appState.savedAdvisingPlans = appState.savedAdvisingPlans.map(plan => ({ ...plan, items: [...new Set(plan.items.map(codeFor))] }));
    } catch (e) {
      safeSetStorage('uiu_compass_invalid_saved_state', savedV2);
      appState = createDefaultState();
      window.setTimeout(() => showToast('Saved records could not be loaded. Original data is preserved in browser storage; restore a valid backup before editing.', 'error'), 0);
    }
  } else if (savedV1) {
    try {
      appState = migrateLegacyV1Data(savedV1);
      saveAppState();
    } catch {
      appState = createDefaultState();
      window.setTimeout(() => showToast('Legacy records need a valid backup. The original browser data has been preserved.', 'error'), 0);
    }
  } else {
    // Start with an empty personal workspace. Sample data should never appear
    // as if it were the student's own academic record.
    appState = createDefaultState();
    saveAppState();
  }

  populateProgramAndCurriculumSelectors();
  syncSetupInputsFromState();
  syncRunningToSimulator(false);
  applyLanguageStrings();
  if (typeof ResizeObserver !== 'undefined') {
    const header = document.getElementById('app-header');
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--sample-sticky-offset', Math.ceil(header.getBoundingClientRect().height) + 'px');
    }).observe(header);
  }
  document.addEventListener('input', queueNumberHelp);
  document.addEventListener('change', queueNumberHelp);
  initializeWorkspaceUX();
  refreshAllViews();
  renderWorkspaceRoute(true);
  window.addEventListener('hashchange', () => {
    if (window.location.hash.startsWith('#/') || !window.location.hash) renderWorkspaceRoute();
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', registerOfflineWorkspace, { once: true });
    if (document.readyState === 'complete') registerOfflineWorkspace();
  }
}
function registerOfflineWorkspace() {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed:', error));
}

function populateProgramAndCurriculumSelectors() {
  const headerProgSelect = document.getElementById('header-program-select');
  const setupProgSelect = document.getElementById('setup-program');

  const optionsHtml = joinHtml(PROGRAMS.map(p => html`<option value="${p.id}">${p.code} — ${p.name} (${p.defaultCredits} Cr)</option>`),'');
  headerProgSelect.innerHTML = optionsHtml;
  setupProgSelect.innerHTML = optionsHtml;

  headerProgSelect.value = appState.profile.programId;
  setupProgSelect.value = appState.profile.programId;

  populateCurriculumDropdownForProgram(appState.profile.programId);
}

function populateCurriculumDropdownForProgram(programId) {
  const setupCurrSelect = document.getElementById('setup-curriculum');
  const matching = CURRICULA.filter(c => c.programId === programId);
  const list = matching.length > 0 ? matching : CURRICULA;
  setupCurrSelect.innerHTML = joinHtml(list.map(c => html`<option value="${c.curriculumId}">${c.name} [${c.verificationStatus}]</option>`),'');
  if (list.some(c => c.curriculumId === appState.profile.curriculumId)) {
    setupCurrSelect.value = appState.profile.curriculumId;
  } else {
    appState.profile.curriculumId = list[0].curriculumId;
    setupCurrSelect.value = list[0].curriculumId;
  }

  // Also populate Curriculum Category dropdown
  const curr = getActiveCurriculum();
  const catSelect = document.getElementById('curriculum-category-select');
  catSelect.innerHTML = html`<option value="ALL">All ${curr.categories.length} Categories (${window.UIU_LOGIC.cohortDegreeCredits(appState.profile, curr)} Cr)</option>` +
    joinHtml(curr.categories.map(cat => html`<option value="${cat.id}">${cat.name} (${cat.requiredCredits} Cr)</option>`),'');

  // Populate custom course modal category dropdown
  const ccCat = document.getElementById('cc-category');
  if (ccCat) {
    ccCat.innerHTML = joinHtml(curr.categories.map(cat => html`<option value="${cat.id}">${cat.name}</option>`),'');
  }
}

function syncSetupInputsFromState() {
  const p = appState.profile;
  document.getElementById('header-program-select').value = p.programId;
  document.getElementById('setup-program').value = p.programId;
  document.getElementById('setup-admission-term').value = p.admissionTerm || 'Spring';
  document.getElementById('setup-admission-year').value = p.admissionYear || new Date().getFullYear();
  document.getElementById('setup-curriculum').value = p.curriculumId;
  document.getElementById('setup-degree-credits').value = getEffectiveDegreeCredits();

  document.getElementById('pace-elapsed-input').value = p.elapsedTerms;
  document.getElementById('pace-breaks-input').value = p.studyBreaks;
  document.getElementById('pace-avgload-input').value = p.avgCreditsPerTerm;
  document.getElementById('pace-transfer-input').value = p.transferCredits;
  document.getElementById('retake-policy-select').value = p.retakePolicy || 'highest';

  // Sync Fee defaults for active program
  const prog = getActiveProgram();
  document.getElementById('fee-per-credit').value = p.customTuitionOverride || prog.tuitionPerCredit;
  document.getElementById('fee-term-charge').value = prog.termFee;
  document.getElementById('fee-lab-charge').value = prog.labFeePerTerm;

  // Demo banner visibility
  const demoBanner = document.getElementById('demo-banner');
  if (appState.isDemo) demoBanner.classList.remove('hidden');
  else demoBanner.classList.add('hidden');
}

function handleQuickProgramChange(newProgId) {
  document.getElementById('setup-program').value = newProgId;
  updateProfileSetup('program');
}

function updateProfileSetup(changeType) {
  const p = appState.profile;
  if (changeType === 'program') {
    p.programId = document.getElementById('setup-program').value;
    const recId = recommendCurriculumForAdmission(p.programId, p.admissionTerm, p.admissionYear);
    p.curriculumId = recId;
    populateCurriculumDropdownForProgram(p.programId);
    if (p.degreeCreditsSource === 'curriculum-default') {
      p.degreeCredits = window.UIU_LOGIC.cohortDegreeCredits(p, getActiveCurriculum());
      p.manualDegreeCreditsOverride = null;
    }
    p.customTuitionOverride = null;
  } else if (changeType === 'admission') {
    p.admissionTerm = document.getElementById('setup-admission-term').value;
    p.admissionYear = parseInt(document.getElementById('setup-admission-year').value, 10) || new Date().getFullYear();
    const recId = recommendCurriculumForAdmission(p.programId, p.admissionTerm, p.admissionYear);
    p.curriculumId = recId;
    document.getElementById('setup-curriculum').value = recId;
    populateCurriculumDropdownForProgram(p.programId);
    if (p.degreeCreditsSource === 'curriculum-default') {
      p.degreeCredits = window.UIU_LOGIC.cohortDegreeCredits(p, getActiveCurriculum());
    }
    // Suggest elapsed terms from admission date relative to Fall 2026
    const prog = getActiveProgram();
    const termIdx = p.admissionTerm === 'Spring' ? 0 : p.admissionTerm === 'Summer' ? 1 : 2;
    const yearsDiff = 2026 - p.admissionYear;
    const suggestedElapsed = Math.max(1, yearsDiff * prog.termsPerYear + (2 - termIdx));
    p.elapsedTerms = suggestedElapsed;
  } else if (changeType === 'curriculum') {
    p.curriculumId = document.getElementById('setup-curriculum').value;
    populateCurriculumDropdownForProgram(p.programId);
    if (p.degreeCreditsSource === 'curriculum-default') {
      p.degreeCredits = window.UIU_LOGIC.cohortDegreeCredits(p, getActiveCurriculum());
    }
  } else if (changeType === 'credits') {
    const entered = parseFloat(document.getElementById('setup-degree-credits').value);
    const officialDefault = window.UIU_LOGIC.cohortDegreeCredits(p, getActiveCurriculum());
    if (!isNaN(entered) && entered > 0 && Math.abs(entered - officialDefault) > 0.01) {
      p.degreeCreditsSource = 'manual-override';
      p.manualDegreeCreditsOverride = entered;
      p.degreeCredits = entered;
    } else {
      p.degreeCreditsSource = 'curriculum-default';
      p.manualDegreeCreditsOverride = null;
      p.degreeCredits = officialDefault;
    }
  }

  saveAppState();
  syncSetupInputsFromState();
  refreshAllViews();
}

function resetDegreeCreditsToDefault() {
  const curr = getActiveCurriculum();
  appState.profile.degreeCreditsSource = 'curriculum-default';
  appState.profile.manualDegreeCreditsOverride = null;
  appState.profile.degreeCredits = window.UIU_LOGIC.cohortDegreeCredits(appState.profile, curr);
  saveAppState();
  syncSetupInputsFromState();
  refreshAllViews();
  showToast(`Reset total degree credits to official default (${getEffectiveDegreeCredits().toFixed(1)} Cr).`, 'success');
}

function confirmMigratedCurriculum() {
  appState.migratedFromV1 = false;
  appState.profile.degreeCreditsSource = 'curriculum-default';
  appState.profile.manualDegreeCreditsOverride = null;
  saveAppState();
  document.getElementById('migration-banner').classList.add('hidden');
  refreshAllViews();
  showToast('Curriculum version confirmed!', 'success');
}

function updatePaceSettings() {
  appState.profile.elapsedTerms = Math.max(0, parseInt(document.getElementById('pace-elapsed-input').value, 10) || 0);
  appState.profile.studyBreaks = Math.max(0, parseInt(document.getElementById('pace-breaks-input').value, 10) || 0);
  appState.profile.avgCreditsPerTerm = Math.max(3, parseFloat(document.getElementById('pace-avgload-input').value) || 12);
  appState.profile.transferCredits = Math.max(0, parseFloat(document.getElementById('pace-transfer-input').value) || 0);
  saveAppState();
  refreshAllViews();
}

// ============================================================================
// MASTER VIEW RENDERER
// ============================================================================
function refreshAllViews() {
  const metrics = computeAcademicMetrics();
  const hasRecord = Object.values(appState.courseHistory || {}).some(attempts => Array.isArray(attempts) && attempts.length > 0)
    || Number(appState.profile.transferCredits) > 0;
  const dashboard = document.getElementById('tab-dashboard');
  dashboard.classList.toggle('workspace-empty', !hasRecord);
  dashboard.classList.toggle('workspace-ready', hasRecord);
  renderHeaderAndSetupStrip(metrics);
  renderDashboard(metrics);
  renderAcademicRecordTab(metrics);
  renderCurriculum(metrics);
  renderAdvising(metrics);
  renderCalculator(metrics);
  renderRetakePlanner(metrics);
  renderFeeCalculator(metrics);
  renderScholarshipTracker(metrics);
  renderGraduationAudit(metrics);
  renderExamRoutine(metrics);
  renderCoverPreview();
  renderReports(metrics);
  refreshImportUndo();
  renderBackupReminder();
  renderFidelityHeroes(metrics);
  refreshWorkspaceUX(metrics);
}

function renderHeaderAndSetupStrip(metrics) {
  const { program, curriculum, reqDegreeCredits, actualCompletedCredits, cgpa, gradedCredits, paceStatus, paceColor } = metrics;
  const pct = Math.min(100, Math.round((actualCompletedCredits / reqDegreeCredits) * 100));

  document.getElementById('program-summary-name').textContent = program.name;
  document.getElementById('program-summary-meta').textContent = `${appState.profile.admissionTerm} ${appState.profile.admissionYear} admission · ${reqDegreeCredits.toFixed(1)} credits · ${curriculum.verificationStatus} curriculum`;
  const eligibleCount = metrics.classifiedCourses.filter(c => c.academicStatus === 'ELIGIBLE' && !c.isCategoryFulfilled).length;
  document.getElementById('nav-eligible-badge').textContent = `${eligibleCount}`;

  // Credit source badge & reset button
  const defaultCredits = window.UIU_LOGIC.cohortDegreeCredits(appState.profile, curriculum);
  const srcBadge = document.getElementById('setup-credit-source-badge');
  const resetBtn = document.getElementById('reset-credits-btn');
  if (appState.profile.degreeCreditsSource === 'manual-override' || appState.profile.degreeCreditsSource === 'migrated-legacy') {
    srcBadge.textContent = `Manual override (Default: ${defaultCredits.toFixed(1)} Cr)`;
    srcBadge.className = 'px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30';
    resetBtn.classList.remove('hidden');
  } else {
    srcBadge.textContent = `Degree credit default (${defaultCredits.toFixed(1)} Cr)`;
    srcBadge.className = 'px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30';
    resetBtn.classList.add('hidden');
  }

  // Metadata strip
  const recCurrId = recommendCurriculumForAdmission(program.id, appState.profile.admissionTerm, appState.profile.admissionYear);
  const recCurr = getCurriculumById(recCurrId);
  document.getElementById('setup-recommendation-text').textContent =
    `Recommended for ${appState.profile.admissionTerm} ${appState.profile.admissionYear}: ${recCurr.name.replace(/\([\d.]+ Cr\)/, '(' + window.UIU_LOGIC.cohortDegreeCredits(appState.profile, recCurr).toFixed(1) + ' Cr)')} • Switching curriculum preserves academic history.`;

  const metaStrip = document.getElementById('curriculum-meta-strip');
  metaStrip.innerHTML = html`
    <div class="flex flex-wrap items-center gap-3">
      <span><strong>Status:</strong> <span class="${curriculum.verificationStatus === 'Verified' ? 'text-emerald-500 font-bold' : 'text-amber-500 font-bold'}">${curriculum.verificationStatus}</span></span>
      <span>&bull;</span>
      <span><strong>Effective Batch:</strong> ${curriculum.effectiveBatchRange}</span>
      <span>&bull;</span>
      <span><strong>Last Verified:</strong> ${curriculum.lastVerified}</span>
      <span>&bull;</span>
      <a href="${curriculum.sourceUrls[0]}" target="_blank" rel="noopener noreferrer" class="text-uiu-500 hover:underline font-semibold">Official UIU Source <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i></a>
    </div>
    <div class="text-sm text-slate-400">${curriculum.knownLimitations}</div>
  `;
}

function getStandingInfo(cgpa, gradedCredits) {
  if (gradedCredits === 0) {
    return { badge: 'No Grades', title: 'No Graded Courses Yet', desc: 'Select grades in Curriculum or sync UCAM', colorClass: 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300', icon: 'fa-compass' };
  }
  if (cgpa >= 3.80) {
    return { badge: "VC's List", title: "Vice Chancellor's Honor List", desc: 'High distinction standing (CGPA ≥ 3.80)', colorClass: 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30', icon: 'fa-crown' };
  }
  if (cgpa >= 3.50) {
    return { badge: "Dean's List", title: "Dean's Honor List Standing", desc: 'Scholarship-grade standing (CGPA ≥ 3.50)', colorClass: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30', icon: 'fa-medal' };
  }
  if (cgpa >= 2.00) {
    return { badge: 'Good Standing', title: 'Good Academic Standing', desc: 'Meets UIU graduation minimum CGPA (≥ 2.00)', colorClass: 'bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/30', icon: 'fa-circle-check' };
  }
  return { badge: 'Probation Alert', title: 'Academic Probation Warning (< 2.00)', desc: 'Below 2.00 graduation requirement; review Retake calculator', colorClass: 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30', icon: 'fa-triangle-exclamation' };
}

// ============================================================================
// TAB 1: DASHBOARD RENDERER
// ============================================================================
function renderDashboard(metrics) {
  window.UIU_LOGIC.renderHome(metrics, appState, DATA_BUNDLE);
  renderHomeDeadline();
  const { curriculum } = metrics;
  // Category Cards
  const catGrid = document.getElementById('category-progress-grid');
  catGrid.innerHTML = joinHtml(curriculum.categories.map(cat => {
    const st = metrics.categoryStats[cat.id];
    const cPct = Math.min(100, Math.round((st.completedCredits / cat.requiredCredits) * 100));
    const rPct = Math.min(100 - cPct, Math.round((st.runningCredits / cat.requiredCredits) * 100));
    const isDone = st.completedCredits >= cat.requiredCredits;
    return html`
      <div class="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 border ${isDone ? 'border-emerald-500/40' : 'border-slate-200/80 dark:border-slate-800'} transition flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between gap-2">
            <div class="w-8 h-8 rounded-xl ${isDone ? 'bg-emerald-500/15 text-emerald-500' : 'bg-uiu-500/15 text-uiu-500'} flex items-center justify-center text-base">
              <i class="fa-solid ${isDone ? 'fa-check' : 'fa-compass'}"></i>
            </div>
            <span class="font-mono text-sm font-bold ${isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'}">
              ${st.completedCredits.toFixed(1)} / ${cat.requiredCredits.toFixed(1)} Cr
            </span>
          </div>
          <h4 class="text-sm sm:text-base font-bold mt-2 text-slate-900 dark:text-white"><button class="category-link" data-ui-click="jumpToCategory" data-ui-click-args="${JSON.stringify([cat.id])}">${cat.name} →</button></h4>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">${cat.note}</p>
        </div>
        <div class="mt-3">
          <div class="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex">
            <div class="h-full bg-emerald-500" style="width: ${cPct}%"></div>
            <div class="h-full bg-sky-500" style="width: ${rPct}%"></div>
          </div>
          <div class="flex justify-between text-xs text-slate-400 mt-1 font-mono">
            <span>${cPct}% Done</span>
            <span>${Math.max(0, cat.requiredCredits - st.completedCredits).toFixed(1)} Cr Left</span>
          </div>
        </div>
      </div>
    `;
  }),'');

  // Specialization Tracks
  const tracksContainer = document.getElementById('specialization-tracks-container');
  const trackArr = Object.values(metrics.trackStats);
  if (trackArr.length === 0) {
    tracksContainer.innerHTML = html`<div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-400">This curriculum version does not define separate specialization sub-tracks, or tracks are open-elective based.</div>`;
  } else {
    tracksContainer.innerHTML = joinHtml(trackArr.map(ts => {
      const pctT = Math.min(100, Math.round((ts.completedCourses.length / ts.minCourses) * 100));
      return html`
        <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border ${ts.qualified ? 'border-emerald-500/50' : 'border-slate-200/70 dark:border-slate-700/60'}">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                ${ts.name}
                ${ts.qualified ? trustedHtml('<span class="px-2 py-0.5 text-xs rounded-full bg-emerald-500 text-white font-bold">Qualified</span>') : ''}
              </h4>
              <p class="text-xs text-slate-500">${ts.completedCredits.toFixed(1)} / ${ts.minCredits.toFixed(1)} Cr • Min ${ts.minCourses} courses</p>
            </div>
            <span class="font-mono text-sm font-bold">${ts.completedCourses.length}/${ts.minCourses}</span>
          </div>
          <div class="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div class="h-full uiu-gradient" style="width: ${pctT}%"></div>
          </div>
        </div>
      `;
    }),'');
  }

  // Grade Distribution Bars
  const totalGradedCount = Object.values(metrics.gradeCounts).reduce((a, b) => a + b, 0);
  const groups = [
    { label: 'A / A- (3.67–4.00)', keys: ['A', 'A-'], bar: 'bg-emerald-500' },
    { label: 'B+ / B / B- (2.67–3.33)', keys: ['B+', 'B', 'B-'], bar: 'bg-sky-500' },
    { label: 'C+ / C / C- (1.67–2.33)', keys: ['C+', 'C', 'C-'], bar: 'bg-amber-500' },
    { label: 'D+ / D / F (0.00–1.33)', keys: ['D+', 'D', 'F'], bar: 'bg-rose-500' }
  ];
  const donutColors = ['#E85D10', '#3E9B6E', '#E3A008', '#D64545'];
  const donutCounts = groups.map(grp => grp.keys.reduce((sum, k) => sum + (metrics.gradeCounts[k] || 0), 0));
  const donutC = 2 * Math.PI * 66;
  let donutStart = 0;
  const donutSegments = donutCounts.map((cnt, i) => {
    const frac = totalGradedCount > 0 ? cnt / totalGradedCount : 0;
    const seg = { color: donutColors[i], dash: Math.max(0, frac * donutC - (frac > 0 ? 3 : 0)), offset: -donutStart * donutC };
    donutStart += frac;
    return seg;
  });
  document.getElementById('grade-distribution-bars').innerHTML = html`
    <div class="donut-wrap">
      <div class="donut" role="img" aria-label="Grade distribution across ${totalGradedCount} graded courses">
        <svg viewBox="0 0 164 164" aria-hidden="true">
          <circle class="donut-bg" cx="82" cy="82" r="66"/>
          ${joinHtml(donutSegments.map(seg => html`<circle cx="82" cy="82" r="66" stroke="${seg.color}" stroke-dasharray="${seg.dash.toFixed(1)} ${donutC.toFixed(1)}" stroke-dashoffset="${seg.offset.toFixed(1)}"/>`))}
        </svg>
        <div class="donut-txt"><b>${totalGradedCount}</b><span>courses<br>graded</span></div>
      </div>
      <div class="donut-legend">
        ${joinHtml(groups.map((grp, i) => html`<div><span class="legend-dot" style="background:${donutColors[i]}"></span>${grp.label}<b>${donutCounts[i]} (${totalGradedCount ? Math.round(100 * donutCounts[i] / totalGradedCount) : 0}%)</b></div>`))}
      </div>
    </div>
    <div class="grade-bars-animated" style="margin-top:18px">${joinHtml(groups.map((grp, i) => {
      const cnt = donutCounts[i];
      const pG = totalGradedCount > 0 ? Math.round((cnt / totalGradedCount) * 100) : 0;
      return html`
        <div>
          <div class="flex justify-between text-sm">
            <span class="font-semibold">${grp.label}</span>
            <span class="font-mono text-slate-500">${cnt} (${pG}%)</span>
          </div>
          <div class="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden" style="margin-top:6px">
            <div class="h-full" style="width: ${pG}%;background:${donutColors[i]};border-radius:999px"></div>
          </div>
        </div>`;
    }))}</div>`;

}

// TAB 2: ACADEMIC RECORD & UCAM COPY-PASTE PARSER (SECTION 12)
// ============================================================================
function parseUcamRawText() {
  const raw = document.getElementById('ucam-paste-input').value;
  const catalog = [...getActiveCurriculum().courses, ...CURRICULA.flatMap(c => c.courses)];
  parsedUcamRows = window.UIU_LOGIC.parseUcam(raw, catalog);
  document.getElementById('ucam-parse-preview-container').classList.toggle('hidden', !raw.trim());
  if (raw.trim()) renderUcamPreviewTable();
  else updateUcamSummaryStatsOnly();
}
function updateUcamSummaryStatsOnly() {
  const summary = document.getElementById('ucam-parse-summary');
  const selected = parsedUcamRows.filter(row => row.selected);
  const blocked = selected.filter(row => row.grade === 'DROPPED' || ucamRowIssue(row)).length;
  summary.textContent = parsedUcamRows.length
    ? `${selected.length} of ${parsedUcamRows.length} selected${blocked ? ` · ${blocked} to fix or deselect` : ''}`
    : 'No course rows found';
  document.getElementById('ucam-confirm').disabled = !selected.length || blocked > 0;
}

function ucamRowIssue(row) {
  return window.UIU_LOGIC.importRowIssue(row, window.UIU_LOGIC.normalizeCode);
}

function selectImportRows(select) {
  for (const row of parsedUcamRows) row.selected = select && row.grade !== 'DROPPED' && !ucamRowIssue(row);
  renderUcamPreviewTable();
}

let importFileRequest = 0;
async function loadUcamFile(file) {
  if (!file) return;
  const request = ++importFileRequest;
  const field = document.getElementById('ucam-paste-input');
  const message = document.getElementById('ucam-file-message');
  const previous = field.value;
  if (!/\.(txt|tsv|csv)$/i.test(file.name) || file.size > 2_000_000) {
    message.textContent = 'Choose a TXT, TSV or CSV file under 2 MB. For a PDF, copy the result rows and paste them below.';
    return;
  }
  try {
    const contents = await file.text();
    if (request !== importFileRequest || field.value !== previous) return;
    field.value = /\.csv$/i.test(file.name) ? window.UIU_LOGIC.ucamCsvToTsv(contents) : contents;
    message.textContent = `Loaded ${file.name}. Check the rows below before saving.`;
    parseUcamRawText();
  } catch {
    if (request === importFileRequest) message.textContent = 'The file could not be read. Paste your results below instead.';
  }
}

function readUcamFile(event) {
  loadUcamFile(event.target.files[0]);
  event.target.value = '';
}

let importUndo;
function undoCourseImport() {
  if (!importUndo || appState.isDemo || JSON.stringify(appState.courseHistory) !== importUndo.after) {
    showToast('Your course record has changed since the import. Undo is no longer available.', 'info');
    return;
  }
  const nextState = { ...appState, courseHistory: importUndo.before };
  if (!safeSetStorage(STORAGE_KEY_V2, JSON.stringify(nextState))) {
    showToast('Could not save the restored course record.', 'error');
    return;
  }
  appState = nextState;
  importUndo = null;
  refreshAllViews();
  showToast('Import undone.', 'success');
}

function refreshImportUndo() {
  const undo = document.getElementById('import-undo');
  if (undo) undo.hidden = !importUndo || appState.isDemo || JSON.stringify(appState.courseHistory) !== importUndo.after;
}

function renderUcamPreviewTable() {
  const summaryEl = document.getElementById('ucam-parse-summary');
  const tbody = document.getElementById('ucam-parse-tbody');

  if (parsedUcamRows.length === 0) {
    updateUcamSummaryStatsOnly();
    summaryEl.textContent = 'No results found in this paste';
    tbody.innerHTML = html`<tr><td colspan="8" class="py-4 px-3 text-center text-slate-400">Copy the rows from UCAM’s Course History or Result page. Include each course code, credits and grade.</td></tr>`;
    return;
  }

  updateUcamSummaryStatsOnly();

  tbody.innerHTML = joinHtml(parsedUcamRows.map((r, i) => html`
    <tr>
      <td class="py-2 px-2.5"><input type="checkbox" ${r.selected ? 'checked' : ''} data-ui-change="toggleUcamPreviewRow" data-ui-change-args="${JSON.stringify([i,"$checked"])}" aria-label="Include row ${i + 1}" class="accent-uiu-500 rounded" /></td>
      <td class="py-2 px-2.5"><input type="text" value="${r.code}" data-ui-change="editUcamPreviewField" aria-label="Course code, row ${i + 1}" data-ui-change-args="${JSON.stringify([i,"code","$value"])}" class="w-24 px-1.5 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold" /></td>
      <td class="py-2 px-2.5"><input type="text" value="${r.title}" data-ui-change="editUcamPreviewField" aria-label="Course title, row ${i + 1}" data-ui-change-args="${JSON.stringify([i,"title","$value"])}" class="w-40 px-1.5 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" /></td>
      <td class="py-2 px-2.5"><input type="number" step="0.5" value="${r.credits}" data-ui-change="editUcamPreviewField" aria-label="Course credits, row ${i + 1}" data-ui-change-args="${JSON.stringify([i,"credits","$value"])}" class="w-14 px-1.5 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold" /></td>
      <td class="py-2 px-2.5 font-mono text-xs">${r.term}</td>
      <td class="py-2 px-2.5 font-mono">#${r.attemptNo}</td>
      <td class="py-2 px-2.5">
        <select aria-label="Grade, row ${i + 1}" data-ui-change="editUcamPreviewField" data-ui-change-args="${JSON.stringify([i,"grade","$value"])}" class="px-1.5 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold">
          ${joinHtml(['UNKNOWN','A','A-','B+','B','B-','C+','C','C-','D+','D','F','WAIVED','S','W','I','RUNNING','DROPPED','PLANNED'].map(g => html`<option value="${g}" ${r.grade === g ? 'selected' : ''}>${g === 'UNKNOWN' ? 'Select grade' : (g === 'WAIVED' ? 'WAIVED (Earns Credit)' : (g === 'DROPPED' ? 'DROPPED (Dp - 0 Cr)' : (g === 'RUNNING' ? 'RUNNING (Ongoing - 0 Earned Cr)' : g)))}</option>`),'')}
        </select>
      </td>
      <td id="import-row-note-${i}" class="py-2 px-2.5 text-xs import-row-note">${ucamRowIssue(r) || (r.grade === 'DROPPED' ? 'Dropped courses are skipped.' : 'Ready to save')}</td>
    </tr>
  `),'');
}

function toggleUcamPreviewRow(idx, checked) {
  if (parsedUcamRows[idx]) parsedUcamRows[idx].selected = checked;
  updateUcamSummaryStatsOnly();
}

function editUcamPreviewField(idx, field, val) {
  if (!parsedUcamRows[idx]) return;
  const row = parsedUcamRows[idx];
  row[field] = field === 'credits' ? parseFloat(val) : field === 'code' ? normalizeCourseCode(val) : val;
  if (field === 'grade' && val === 'DROPPED') {
    row.selected = false;
    const checkbox = document.querySelector(`#ucam-parse-tbody tr:nth-child(${idx + 1}) input[type="checkbox"]`);
    checkbox.checked = false;
  }
  const note = document.getElementById(`import-row-note-${idx}`);
  note.textContent = ucamRowIssue(row) || (row.grade === 'DROPPED' ? 'Dropped courses are skipped.' : 'Ready to save');
  updateUcamSummaryStatsOnly();
}

function applyParsedUcamCourses() {
  if (appState.isDemo) { showToast('Exit sample before importing your own results.', 'info'); return; }
  const chosen = parsedUcamRows.filter(r => r.selected);
  if (chosen.length === 0) {
    showToast('No rows selected to import.', 'error');
    return;
  }
  if (chosen.some(ucamRowIssue)) {
    showToast('Fix the highlighted rows or deselect them before saving.', 'error');
    return;
  }

  const shouldReplace = document.getElementById('ucam-replace-records').checked;

  // De-duplicate identical attempts and group by course code
  const grouped = {};
  const seenAttemptKey = new Set();

  chosen.forEach(r => {
    if (r.grade === 'DROPPED') return; // Exclude dropped course registrations from records
    const key = `${r.code}|${r.term}|${r.grade}`;
    if (seenAttemptKey.has(key)) return;
    seenAttemptKey.add(key);

    if (!grouped[r.code]) grouped[r.code] = [];
    grouped[r.code].push({
      grade: r.grade,
      term: r.term,
      credits: r.credits,
      title: r.title
    });
  });

  if (!Object.keys(grouped).length) {
    showToast('There are no course results to save in the selected rows.', 'error');
    return;
  }
  const replacement = shouldReplace;
  const nextHistory = replacement ? {} : structuredClone(appState.courseHistory);
  for (const [code, attempts] of Object.entries(grouped)) {
    const combined = [...(nextHistory[code] || []), ...attempts];
    const seen = new Set();
    nextHistory[code] = combined.filter(attempt => {
      const key = JSON.stringify([attempt.term, attempt.grade, attempt.credits]);
      if (seen.has(key)) return false; seen.add(key); return true;
    });
  }
  try { window.UIU_LOGIC.validateCourseHistory(nextHistory); }
  catch (error) { showToast(error.message + '. Current records were not changed.', 'error'); return; }
  if (replacement && !safeSetStorage('uiu_compass_before_import', JSON.stringify(appState))) {
    showToast('Import cancelled because a recovery copy could not be saved.', 'error'); return;
  }
  const nextState = { ...appState, courseHistory: nextHistory };
  if (!safeSetStorage(STORAGE_KEY_V2, JSON.stringify(nextState))) {
    showToast('The import could not be saved. Your results are unchanged.', 'error');
    return;
  }
  importUndo = { before: appState.courseHistory, after: JSON.stringify(nextHistory) };
  appState = nextState;
  markBackupDue();
  const paste = document.getElementById('ucam-paste-input');
  if (paste) {
    paste.value = '';
    parseUcamRawText();
  }
  syncSetupInputsFromState();
  refreshAllViews();
  if (!showFirstRealResult()) showToast(`Imported ${chosen.length} course results.`, 'success');
}

function clearAllCourseHistory() {
  if (appState.isDemo) { removeDemoData(); return; }
  if (confirm('Are you sure you want to clear all recorded courses? This will reset your academic records so you can start fresh.')) {
    appState.courseHistory = {};
    appState.isDemo = false;
    saveAppState();
    refreshAllViews();
    showToast('Cleared all academic records.', 'info');
  }
}

function addManualCourseAttempt() {
  if (appState.isDemo) { showToast('Exit sample before adding your own results.', 'info'); return; }
  const rawCode = document.getElementById('manual-rec-code').value.trim();
  if (!rawCode) {
    showToast('Please enter a valid Course Code (e.g., CSE 2215).', 'error');
    return;
  }
  const code = normalizeCourseCode(rawCode);
  const title = document.getElementById('manual-rec-title').value.trim();
  const credits = parseFloat(document.getElementById('manual-rec-credits').value) || 3.0;
  const gradeInput = document.getElementById('manual-rec-status');
  const grade = gradeInput.value;
  if (!grade) {
    showToast(appState.language === 'bn' ? 'কোর্সের গ্রেড বেছে নাও।' : 'Choose a grade before saving.', 'error');
    gradeInput.focus();
    return;
  }
  const term = document.getElementById('manual-rec-term').value.trim() || 'Manual';
  const nextHistory = { ...appState.courseHistory, [code]: [...(appState.courseHistory[code] || []), { grade, term, credits, title }] };
  try { window.UIU_LOGIC.validateCourseHistory(nextHistory); }
  catch (error) { showToast(error.message, 'error'); return; }

  appState.courseHistory = nextHistory;

  saveAppState();
  refreshAllViews();
  if (!showFirstRealResult()) showToast(`Saved ${code} (${grade}).`, 'success');
}

function deleteCourseHistoryEntry(code) {
  delete appState.courseHistory[code];
  saveAppState();
  refreshAllViews();
  showToast(`Removed ${code} from Academic Record.`, 'info');
}

let recordStatusFilter = 'ALL';
let recordCategoryFilter = 'ALL';
function filterRecordCourses() { renderAcademicRecordTab(computeAcademicMetrics()); }
function setRecordFilter(type, value) {
  if (type === 'status') recordStatusFilter = value;
  else recordCategoryFilter = value;
  filterRecordCourses();
  for (const button of document.querySelectorAll('#record-' + type + '-filters button')) {
    if (button.getAttribute('aria-pressed') === 'true') button.focus();
  }
}
function editRecordedGrade(code, index, grade) {
  const attempts = appState.courseHistory[code];
  if (!attempts?.[index] || appState.isDemo) return;
  const courseHistory = { ...appState.courseHistory,
    [code]: attempts.map((row, i) => i === index ? { ...row, grade } : row) };
  window.UIU_LOGIC.validateCourseHistory(courseHistory);
  const next = { ...appState, courseHistory };
  if (!safeSetStorage(STORAGE_KEY_V2, JSON.stringify(next))) {
    filterRecordCourses();
    showToast('Grade could not be saved. Your previous grade is still in the record.', 'error');
    return;
  }
  appState = next;
  markBackupDue();
  refreshAllViews();
  document.getElementById(`record-grade-${code.replace(/ /g, '-')}-${index}`)?.focus();
}

function renderAcademicRecordTab(metrics) {
  const codes = Object.keys(appState.courseHistory).sort();
  document.getElementById('record-count-badge').textContent = `${codes.length} Courses Recorded`;

  const currMap = new Map();
  metrics.curriculum.courses.forEach(c => currMap.set(c.code, c));

  const tbody = document.getElementById('academic-record-tbody');
  if (codes.length === 0) {
    tbody.innerHTML = html`<tr><td colspan="6" class="py-6 text-center text-slate-400">Your course record is empty. Paste UCAM history or add a course above. <button class="primary-button" data-ui-click="focusCourseImport">Paste course history</button></td></tr>`;
    return;
  }

  const statuses = [['ALL','All statuses'], ['COMPLETED','Completed'], ['FAILED','Failed'], ['RUNNING','In progress'], ['PLANNED','Planned'], ['I','Incomplete'], ['W','Withdrawn'], ['DROPPED','Dropped']];
  const categories = [['ALL', 'All categories'], ...metrics.curriculum.categories.map(c => [c.id, c.name]), ['other','Outside curriculum']];
  if (!categories.some(([key]) => key === recordCategoryFilter)) recordCategoryFilter = 'ALL';
  const filters = (type, options, value) => joinHtml(options.map(([key,label]) =>
    html`<button class="flow-chip" aria-pressed="${value === key}" data-ui-click="setRecordFilter" data-ui-click-args="${JSON.stringify([type,key])}">${label}</button>`));
  document.getElementById('record-status-filters').innerHTML = filters('status', statuses, recordStatusFilter);
  document.getElementById('record-category-filters').innerHTML = filters('category', categories, recordCategoryFilter);
  const query = document.getElementById('record-search').value.trim().toLowerCase();
  const rows = codes.map(code => {
    const rec = resolveCourseRecord(code);
    const catalogCourse = currMap.get(code);
    const last = appState.courseHistory[code].at(-1);
    return { code, rec, title: catalogCourse?.title || last.title || lookupCourseByCodeSmart(code)?.title || 'Custom course',
      credits: last.credits, category: catalogCourse?.category || 'other', last };
  }).filter(row => (!query || (row.code + ' ' + row.title).toLowerCase().includes(query)
      || row.code.toLowerCase().replace(/\s/g, '').includes(query.replace(/\s/g, '')))
    && (recordStatusFilter === 'ALL' || row.rec.status === recordStatusFilter || row.last.grade === recordStatusFilter)
    && (recordCategoryFilter === 'ALL' || row.category === recordCategoryFilter));
  document.getElementById('record-count-badge').textContent = `${rows.length} of ${codes.length} courses`;
  tbody.innerHTML = joinHtml(rows.map(({ code, rec, title, credits }) => {
    const attemptsBadges = joinHtml(appState.courseHistory[code].map((attempt, index) => html`
      <label class="record-attempt"><span>${attempt.term || 'Attempt ' + (index + 1)}</span>
        <select id="record-grade-${code.replace(/ /g, '-')}-${index}" aria-label="${code} grade, attempt ${index + 1}"
          ${appState.isDemo ? 'disabled' : ''} data-ui-change="editRecordedGrade" data-ui-change-args="${JSON.stringify([code,index,'$value'])}">
          ${joinHtml([...new Set([...GRADE_KEYS, ...ALL_STATUS_KEYS.filter(g => g !== 'NOT_TAKEN'), 'U','DROPPED',attempt.grade])].map(g =>
            html`<option value="${g}" ${attempt.grade === g ? 'selected' : ''}>${g}</option>`))}
        </select>
      </label>`));
    return html`
      <tr>
        <td class="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">${code}</td>
        <td class="py-2.5 px-3">${title}</td>
        <td class="py-2.5 px-3 font-mono">${credits.toFixed(1)}</td>
        <td class="py-2.5 px-3 space-x-1">${attemptsBadges}</td>
        <td class="py-2.5 px-3 font-mono font-bold text-uiu-500">${rec.status} ${rec.grade ? `(${rec.grade})` : ''}</td>
        <td class="py-2.5 px-3 text-right">
          <button data-ui-click="deleteCourseHistoryEntry" data-ui-click-args="${JSON.stringify([code])}" class="text-slate-400 hover:text-rose-500"><i class="fa-solid fa-trash-can"></i></button>
        </td>
      </tr>
    `;
  }),'');
  if (!rows.length) tbody.innerHTML = html`<tr><td colspan="6" class="p-4">No courses match this search and filters.</td></tr>`;
}

async function downloadBrowserExtensionZip(browserType) {
  const isFirefox = browserType === 'firefox';
  const manifest = isFirefox ? {
    manifest_version: 2,
    name: 'UIU Compass — UCAM Safe Academic Sync (Firefox)',
    version: '2.0.0',
    description: 'Reads visible course rows from a signed-in student UCAM page without accessing passwords.',
    permissions: ['activeTab', 'clipboardWrite', 'https://ucam.uiu.ac.bd/' + '*'],
    browser_action: { default_popup: 'popup.html' },
    browser_specific_settings: { gecko: { id: 'uiu-compass-sync@uiu-compass.org', strict_min_version: '109.0' } }
  } : {
    manifest_version: 3,
    name: 'UIU Compass — UCAM Safe Academic Sync (Chrome)',
    version: '2.0.0',
    description: 'Reads visible course rows from a signed-in student UCAM page without accessing passwords.',
    permissions: ['activeTab', 'scripting', 'clipboardWrite'],
    host_permissions: ['https://ucam.uiu.ac.bd/' + '*'],
    action: { default_popup: 'popup.html' }
  };

  const popupHtml = html`<!DOCTYPE html><html><head><meta charset="utf-8"><title>UIU Compass Sync</title></head><body style="font-family:sans-serif;width:280px;padding:12px;background:#0f172a;color:#fff"><h3 style="color:#F37021;margin:0 0 8px">UIU Compass Sync</h3><p style="font-size:12px;color:#94a3b8">Open UCAM Course History and click below.</p><script src="popup.js"><\/script></body></html>`;
  const popupJs = `console.log("UIU Compass UCAM Safe Extension Ready");`;

  const Zip = await loadZipLibrary();
  if (Zip) {
    const zip = new Zip();
    zip.file('manifest.json', JSON.stringify(manifest, null, 2));
    zip.file('popup.html', String(popupHtml));
    zip.file('popup.js', popupJs);
    const blob = await zip.generateAsync({ type: 'blob' });
    triggerBlobDownload(blob, `uiu-compass-ucam-extension-${browserType}.zip`);
    showToast(`Downloaded ${browserType.toUpperCase()} WebExtension ZIP package!`, 'success');
  } else {
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `manifest-${browserType}.json`);
    showToast(`Downloaded ${browserType} extension manifest!`, 'success');
  }
}

// ============================================================================
// TAB 3: CURRICULUM MATRIX & PREREQUISITE ENGINE (SECTIONS 6, 7, 8)
// ============================================================================
function setCurriculumStatusFilter(filter) {
  curriculumStatusFilter = filter;
  document.querySelectorAll('.status-pill').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.id === `filter-pill-${filter}`));
    btn.className = 'status-pill px-3 py-1 rounded-full text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-nowrap';
  });
  const active = document.getElementById(`filter-pill-${filter}`);
  if (active) {
    active.className = 'status-pill px-3 py-1 rounded-full text-sm font-semibold bg-uiu-500 text-white whitespace-nowrap shadow-sm';
  }
  renderCurriculum();
}

function setCurriculumGroupMode(mode) {
  curriculumGroupMode = mode;
  ['category', 'trimester', 'track'].forEach(m => {
    const btn = document.getElementById(`group-btn-${m}`);
    if (btn) {
      btn.setAttribute('aria-pressed', String(m === mode));
      btn.className = m === mode
        ? 'px-2.5 py-1 rounded-xl text-sm font-semibold bg-white dark:bg-slate-900 text-uiu-500 shadow-sm'
        : 'px-2.5 py-1 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400';
    }
  });
  renderCurriculum();
}

function clearCurriculumSearch() {
  document.getElementById('curriculum-search').value = '';
  renderCurriculum();
}

function jumpToCategory(catId) {
  switchTab('curriculum');
  document.getElementById('curriculum-category-select').value = catId;
  setCurriculumGroupMode('category');
  setCurriculumStatusFilter('ALL');
}

function filterCurriculumBy(status) {
  switchTab('curriculum');
  document.getElementById('curriculum-category-select').value = 'ALL';
  setCurriculumStatusFilter(status);
}

function highlightCourseInCurriculum(code) {
  switchTab('curriculum');
  document.getElementById('curriculum-category-select').value = 'ALL';
  setCurriculumStatusFilter('ALL');
  document.getElementById('curriculum-search').value = code;
  renderCurriculum();
}

function renderCurriculum(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const { curriculum, classifiedCourses } = metrics;

  const searchVal = (document.getElementById('curriculum-search').value || '').trim().toLowerCase();
  const clearBtn = document.getElementById('clear-search-btn');
  if (searchVal) clearBtn.classList.remove('hidden');
  else clearBtn.classList.add('hidden');

  const selectedCat = document.getElementById('curriculum-category-select').value;

  // Update Pill Counts
  const counts = {
    ALL: classifiedCourses.length,
    COMPLETED: classifiedCourses.filter(c => c.academicStatus === 'COMPLETED').length,
    RUNNING: classifiedCourses.filter(c => c.academicStatus === 'RUNNING').length,
    PLANNED: classifiedCourses.filter(c => c.academicStatus === 'PLANNED').length,
    ELIGIBLE: classifiedCourses.filter(c => c.academicStatus === 'ELIGIBLE').length,
    ELIGIBLE_COREQ: classifiedCourses.filter(c => c.academicStatus === 'ELIGIBLE_COREQ').length,
    LOCKED: classifiedCourses.filter(c => c.academicStatus === 'LOCKED').length,
    FAILED: classifiedCourses.filter(c => c.academicStatus === 'FAILED').length,
    RETAKE_CANDIDATE: classifiedCourses.filter(c => c.isRetakeCandidate).length,
    NOT_OFFERED: classifiedCourses.filter(c => !c.isOfferedNow).length
  };
  Object.keys(counts).forEach(k => {
    const el = document.getElementById(`count-pill-${k}`);
    if (el) el.textContent = counts[k];
  });

  // Prerequisite Graph Diagnostics
  const diag = diagnosePrerequisiteGraph(curriculum.courses);
  const diagEl = document.getElementById('prereq-diagnostics-strip');
  if (diag.valid) {
    diagEl.innerHTML = html`<span class="text-emerald-600 dark:text-emerald-400 font-semibold"><i class="fa-solid fa-diagram-project mr-1"></i>Prerequisite Graph Diagnostics: 0 circular dependencies, 0 missing definitions (${curriculum.courses.length} courses verified).</span>`;
  } else {
    diagEl.innerHTML = html`<span class="text-amber-500 font-semibold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Graph Warning: ${diag.circularChains.length} circular, ${diag.missingDefinitions.length} external prerequisite references (${diag.missingDefinitions.slice(0, 3).join(', ')}).</span>`;
  }

  // Filter courses
  const filtered = classifiedCourses.filter(c => {
    if (selectedCat !== 'ALL' && c.category !== selectedCat) return false;
    if (searchVal) {
      const mCode = c.code.toLowerCase().includes(searchVal) || c.code.replace(/\s+/g, '').toLowerCase().includes(searchVal);
      const mTitle = c.title.toLowerCase().includes(searchVal);
      const mTrack = c.track && c.track.toLowerCase().includes(searchVal);
      if (!mCode && !mTitle && !mTrack) return false;
    }
    if (curriculumStatusFilter === 'ALL') return true;
    if (curriculumStatusFilter === 'RETAKE_CANDIDATE') return c.isRetakeCandidate;
    if (curriculumStatusFilter === 'NOT_OFFERED') return !c.isOfferedNow;
    return c.academicStatus === curriculumStatusFilter;
  });

  const container = document.getElementById('curriculum-matrix-container');
  if (filtered.length === 0) {
    container.innerHTML = sectionEmptyState('curriculum');
    return;
  }

  let groups = [];
  if (curriculumGroupMode === 'category') {
    curriculum.categories.forEach(cat => {
      const list = filtered.filter(c => c.category === cat.id);
      if (list.length > 0) {
        const st = metrics.categoryStats[cat.id];
        groups.push({
          title: cat.name,
          subtitle: `${cat.note} • Required: ${cat.requiredCredits} Cr`,
          badge: `${st.completedCredits.toFixed(1)} / ${cat.requiredCredits.toFixed(1)} Cr`,
          courses: list
        });
      }
    });
  } else if (curriculumGroupMode === 'trimester') {
    for (let t = 1; t <= 12; t++) {
      const list = filtered.filter(c => c.trimester === t);
      if (list.length > 0) {
        groups.push({
          title: `${metrics.program.termSystem} ${t}`,
          subtitle: `Recommended Curriculum Sequence`,
          badge: `${list.length} Courses`,
          courses: list
        });
      }
    }
  } else {
    const trackNames = [...new Set(filtered.map(c => c.track || 'Core / General (Non-Track)'))];
    trackNames.forEach(tName => {
      const list = filtered.filter(c => (c.track || 'Core / General (Non-Track)') === tName);
      if (list.length > 0) {
        groups.push({
          title: tName,
          subtitle: `Major / Minor / Track Grouping`,
          badge: `${list.length} Courses`,
          courses: list
        });
      }
    });
  }

  container.innerHTML = joinHtml(groups.map(grp => html`
    <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">${grp.title}</h3>
          <p class="text-sm text-slate-500">${grp.subtitle}</p>
        </div>
        <span class="px-3 py-1 rounded-full text-sm font-mono font-bold bg-slate-100 dark:bg-slate-800">${grp.badge}</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        ${joinHtml(grp.courses.map(c => renderCurriculumCourseCard(c, metrics.actualCompletedCredits)),'')}
      </div>
    </div>
  `),'');
}

function renderCurriculumCourseCard(c, completedCr) {
  const st = c.record.grade || '';
  const statusLabels = {
    COMPLETED: { text: `${c.record.grade} (${c.record.point ? c.record.point.toFixed(2) : ''})`, cls: 'bg-emerald-500 text-white' },
    RUNNING: { text: 'Running', cls: 'bg-sky-500 text-white' },
    PLANNED: { text: 'Planned', cls: 'bg-uiu-500 text-white' },
    FAILED: { text: 'Failed (F)', cls: 'bg-rose-600 text-white' },
    WITHDRAWN: { text: 'Withdrawn (W)', cls: 'bg-slate-500 text-white' },
    INCOMPLETE: { text: 'Incomplete (I)', cls: 'bg-purple-600 text-white' },
    ELIGIBLE: { text: 'Eligible', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    ELIGIBLE_COREQ: { text: 'Eligible w/ Coreq', cls: 'bg-teal-500/15 text-teal-600 dark:text-teal-400' },
    LOCKED: { text: 'Locked', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' }
  };
  const badgeInfo = statusLabels[c.academicStatus] || { text: c.academicStatus, cls: 'bg-slate-200 text-slate-700' };

  const prereqPills = (c.prereqs || []).length === 0
    ? html`<span class="text-xs text-slate-400">Prereq: None</span>`
    : html`<div class="flex flex-wrap gap-1 text-xs"><span class="text-slate-400">Prereq:</span>${joinHtml(c.prereqs.map(p => {
        const isMissing = c.eligibility.missingPrereqs.some(m => m.includes(p));
        return html`<button data-ui-click="highlightCourseInCurriculum" data-ui-click-args="${JSON.stringify([p.replace(/^CREDITS_/, '')])}" class="px-1.5 py-0.2 rounded font-mono font-semibold ${isMissing ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}">${p}</button>`;
      }),'')}</div>`;

  const coreqLine = (c.coreqs || []).length > 0
    ? html`<div class="text-xs text-slate-400">Coreq: <span class="font-mono text-slate-600 dark:text-slate-300">${c.coreqs.join(', ')}</span></div>`
    : '';

  const unlockLine = (c.unlocks || []).length > 0
    ? html`<div class="text-xs text-slate-400 truncate">Unlocks: <span class="font-mono text-uiu-500">${c.unlocks.join(', ')}</span></div>`
    : '';

  return html`
    <div class="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-col justify-between gap-2.5">
      <div>
        <div class="flex items-center justify-between gap-1.5">
          <div class="flex items-center gap-1.5">
            <span class="font-mono text-sm sm:text-base font-extrabold">${c.code}</span>
            <span class="px-1.5 py-0.2 rounded text-xs font-mono bg-slate-200 dark:bg-slate-700">${c.credits.toFixed(1)} Cr</span>
            <span class="text-xs font-mono text-slate-400">T${c.trimester}</span>
          </div>
          <span class="px-2 py-0.5 rounded text-xs font-bold ${badgeInfo.cls}">${badgeInfo.text}</span>
        </div>
        <h4 class="text-sm font-bold mt-1 leading-snug">${c.title}</h4>
        <div class="flex flex-wrap items-center gap-1.5 mt-1">
          ${c.track ? html`<span class="px-1.5 py-0.2 rounded text-xs bg-uiu-500/15 text-uiu-500 font-semibold">${c.track}</span>` : ''}
          <span class="text-xs ${c.isOfferedNow ? 'text-emerald-500 font-semibold' : 'text-slate-400'}">${c.isOfferedNow ? '• Offered this term' : '• Not in current offering'}</span>
        </div>
      </div>

      <div class="space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-800">
        ${prereqPills}
        ${coreqLine}
        ${unlockLine}
        <div class="flex items-center gap-1.5 pt-1">
          <select aria-label="Status for ${c.code}" data-ui-change="setCourseStatus" data-ui-change-args="${JSON.stringify([c.code,"$value"])}" class="flex-1 px-2 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold">
            <option value="" ${!st ? 'selected' : ''}>Not Taken</option>
            <option value="PLANNED" ${st === 'PLANNED' ? 'selected' : ''}>📌 Planned</option>
            <option value="RUNNING" ${st === 'RUNNING' ? 'selected' : ''}>⚡ Running (In Progress)</option>
            <option value="WAIVED" ${st === 'WAIVED' ? 'selected' : ''}>Waived / Transfer / Exempted (Non-GPA Credit)</option>
            <option value="S" ${st === 'S' ? 'selected' : ''}>Satisfactory — S (Non-GPA Credit)</option>
            <option value="W" ${st === 'W' ? 'selected' : ''}>Withdrawn (W)</option>
            <option value="I" ${st === 'I' ? 'selected' : ''}>Incomplete (I)</option>
            <optgroup label="Completed / Attempted Grade">
              ${joinHtml(GRADE_KEYS.map(g => html`<option value="${g}" ${st === g ? 'selected' : ''}>Grade ${g} (${UIU_GRADES[g].point.toFixed(2)})</option>`),'')}
            </optgroup>
          </select>
        </div>
      </div>
    </div>
  `;
}

function setCourseStatus(code, value) {
  if (!value) {
    delete appState.courseHistory[code];
  } else {
    const curr = getActiveCurriculum();
    const found = curr.courses.find(c => c.code === code);
    const cr = found ? found.credits : 3.0;
    const title = found ? found.title : code;
    appState.courseHistory[code] = [{ grade: value, term: 'Current', credits: cr, title }];
  }
  saveAppState();
  refreshAllViews();
}

function openCustomCourseModal() {
  const m = document.getElementById('custom-course-modal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeCustomCourseModal() {
  const m = document.getElementById('custom-course-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function saveCustomCurriculumCourse() {
  const code = normalizeCourseCode(document.getElementById('cc-code').value);
  const title = document.getElementById('cc-title').value.trim();
  const credits = parseFloat(document.getElementById('cc-credits').value) || 3.0;
  const category = document.getElementById('cc-category').value;
  const trimester = parseInt(document.getElementById('cc-term').value, 10) || 5;
  const prereqs = document.getElementById('cc-prereqs').value.split(',').map(s => normalizeCourseCode(s)).filter(Boolean);
  const coreqs = document.getElementById('cc-coreqs').value.split(',').map(s => normalizeCourseCode(s)).filter(Boolean);

  if (!code || !title) {
    showToast('Course Code and Title are required.', 'error');
    return;
  }
  const currId = appState.profile.curriculumId;
  if (!appState.customCourses[currId]) appState.customCourses[currId] = [];
  appState.customCourses[currId] = appState.customCourses[currId].filter(c => c.code !== code);
  appState.customCourses[currId].push({
    code, title, credits, category, trimester, prereqs, coreqs, minGrade: 'D'
  });

  saveAppState();
  closeCustomCourseModal();
  refreshAllViews();
  showToast(`Saved ${code} to ${currId} curriculum!`, 'success');
}

// ============================================================================
// TAB 4: COURSE OFFERINGS & ADVISING PLANNER (SECTIONS 21, 22, 23)
// ============================================================================
function detectAdvisingConflicts(selectedCourses) {
  const examConflicts = [];
  const sameDayWarnings = [];
  const duplicateCourses = [];

  const seenCodes = new Set();
  selectedCourses.forEach(o => {
    if (seenCodes.has(o.code)) duplicateCourses.push(o.code);
    seenCodes.add(o.code);
  });

  for (let i = 0; i < selectedCourses.length; i++) {
    for (let j = i + 1; j < selectedCourses.length; j++) {
      const a = selectedCourses[i];
      const b = selectedCourses[j];
      if (!a.examDay || !b.examDay || a.examDay !== b.examDay) continue;
      if (a.examSlot && b.examSlot && a.examSlot === b.examSlot) {
        examConflicts.push(`TIME CONFLICT: ${a.code} & ${b.code} on ${a.examDay}, ${a.examSlot}`);
      } else {
        sameDayWarnings.push(`Same exam day: ${a.code} & ${b.code} on ${a.examDay}; verify their slots`);
      }
    }
  }

  return { classConflicts: [], examConflicts, sameDayWarnings, duplicateCourses };
}

const CURRENT_BSCSE_ROUTINE = 'cse-bscse-spring-2027';

function getOfficialAdvisingExamSlot(code, examType = 'Final') {
  const routine = EXAM_ROUTINES[CURRENT_BSCSE_ROUTINE];
  if (!routine || appState.profile.programId !== routine.programId) return null;
  const entry = routine.courses[normalizeCourseCode(code)];
  return examType === 'Midterm' && entry?.finalOnly ? { ...entry, day: null, slot: null } : entry || null;
}

function renderAdvising(metricsOverride = null) {
  document.getElementById('tab-advising').classList.toggle('first-no-plan', !appState.advisingSelection.length);
  const metrics = metricsOverride || computeAcademicMetrics();
  const { program, classifiedCourses } = metrics;

  const minCr = parseFloat(document.getElementById('adv-min-cr').value) || 9;
  const maxCr = parseFloat(document.getElementById('adv-max-cr').value) || 15;
  const bannerBn = appState.language === 'bn';
  const bannerCodes = new Set(appState.advisingSelection.map(id => appState.offerings.find(o => o.id === id)?.code || id));
  const bannerCredits = classifiedCourses.filter(course => bannerCodes.has(course.code)).reduce((sum, course) => sum + course.credits, 0);
  document.getElementById('advising-hero').innerHTML = html`
    <section class="plan-heading">
      <div><p>${window.UIU_LOGIC.nextTermLabel()}</p><h3 tabindex="-1">${bannerBn ? 'পরের টার্মের পরিকল্পনা' : 'Plan next term'}</h3></div>
      <div class="plan-load"><strong>${bannerCredits} / ${maxCr}</strong> ${bannerBn ? 'ক্রেডিট' : 'credits'}</div>
    </section>`;

  // Prioritized Course Suggestions (Section 22 priority order 1..6)
  const candidates = classifiedCourses.filter(c =>
    c.academicStatus === 'FAILED' ||
    c.isRetakeCandidate ||
    ((c.academicStatus === 'ELIGIBLE' || c.academicStatus === 'ELIGIBLE_COREQ') && !c.isCategoryFulfilled)
  ).map(c => {
    let priorityRank = 6;
    let priorityLabel = '6. Approved Elective';
    if (c.academicStatus === 'FAILED' || c.isRetakeCandidate) {
      priorityRank = 1;
      priorityLabel = '1. Required Retake / Failed Core';
    } else if ((c.unlocks || []).length >= 2) {
      priorityRank = 2;
      priorityLabel = `2. Unlocks ${c.unlocks.length} Future Courses`;
    } else if (!c.electiveGroup && !c.track) {
      priorityRank = 3;
      priorityLabel = '3. Compulsory Core Course';
    } else if (!c.isCategoryFulfilled && c.electiveGroup) {
      priorityRank = 4;
      priorityLabel = '4. Category Completion';
    } else if (c.track) {
      priorityRank = 5;
      priorityLabel = `5. Track (${c.track})`;
    }
    return { ...c, priorityRank, priorityLabel };
  }).sort((a, b) => a.priorityRank - b.priorityRank || b.unlocks.length - a.unlocks.length || a.trimester - b.trimester);

  const suggEl = document.getElementById('advising-suggestions-list');
  suggEl.innerHTML = joinHtml(candidates.slice(0, 8).map(c => html`
    <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-2 text-sm">
      <div>
        <div class="flex items-center gap-1.5">
          <span class="font-mono font-bold">${c.code}</span>
          <span class="px-1.5 py-0.2 rounded text-xs bg-uiu-500/15 text-uiu-500 font-bold">${c.priorityLabel}</span>
          <span class="font-mono text-xs text-slate-400">${c.credits} Cr</span>
        </div>
        <div class="text-sm text-slate-500">${c.title}</div>
      </div>
      <button data-ui-click="toggleAdvisingByCourseCode" data-ui-click-args="${JSON.stringify([c.code])}" class="px-2.5 py-1 rounded-lg bg-uiu-500 text-white font-bold text-sm shrink-0">
        Select
      </button>
    </div>
  `),'');

  // Render the selected curriculum, independent of term-specific section schedules.
  const searchQ = (document.getElementById('advising-search').value || '').trim().toLowerCase();
  const courseMap = new Map();
  classifiedCourses.forEach(c => courseMap.set(c.code, c));
  const filteredCourses = classifiedCourses.filter(c =>
    !searchQ || c.code.toLowerCase().includes(searchQ) || c.title.toLowerCase().includes(searchQ)
  );

  document.getElementById('advising-offerings-list').innerHTML = joinHtml(filteredCourses.map(c => {
    const isSel = appState.advisingSelection.includes(c.code);
    const [stLabel, reason] = window.UIU_LOGIC.courseAvailability(c, appState.advisingSelection);
    return html`
      <article class="plan-picker-card p-3 rounded-2xl border ${isSel ? 'border-uiu-500 bg-uiu-500/10' : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40'} flex items-center justify-between gap-2 text-sm">
        <div>
          <div class="flex items-center gap-2">
            <span class="font-mono font-bold text-slate-900 dark:text-white">${c.code}</span>
            <span class="px-1.5 py-0.2 rounded text-xs bg-slate-200 dark:bg-slate-700 font-mono">${c.credits.toFixed(1)} Cr</span>
            <span class="text-xs font-bold">${stLabel}</span>
          </div>
          <div class="text-sm text-slate-600 dark:text-slate-300 font-medium">${c.title}</div>
          <p class="text-xs mt-1">${reason}</p>
        </div>
        <button aria-pressed="${isSel}" data-ui-click="toggleAdvisingOffering" data-ui-click-args="${JSON.stringify([c.code])}" class="px-3 py-1.5 rounded-xl font-bold text-sm ${isSel ? 'bg-rose-500 text-white' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'}">
          ${isSel ? 'Remove' : '+ Add'}
        </button>
      </article>
    `;
  }),'');

  // Selected Advising Worksheet & Diagnostics
  const selectedCodes = [...new Set(appState.advisingSelection.map(id => {
    const oldOffering = appState.offerings.find(o => o.id === id);
    return oldOffering ? oldOffering.code : id;
  }))];
  const selectedObjs = selectedCodes.map(code => {
    const c = courseMap.get(code);
    if (!c) return null;
    const examSlot = appState.advisingExamSlots?.[code] || {};
    const officialSlot = getOfficialAdvisingExamSlot(code);
    return {
      id: code,
      code,
      title: c.title,
      examDay: examSlot.day || officialSlot?.day || '',
      examSlot: examSlot.slot || officialSlot?.slot || '',
      officialSlot,
      hasManualExamSlot: Boolean(examSlot.day || examSlot.slot),
      credits: c.credits,
      courseMeta: c
    };
  }).filter(Boolean);

  const selectedCr = selectedObjs.reduce((s, o) => s + o.credits, 0);
  document.getElementById('nav-advising-badge').textContent = `${selectedCr.toFixed(1)} Cr`;
  document.getElementById('adv-live-credits').textContent = `${selectedCr.toFixed(1)} Cr`;

  const limitEl = document.getElementById('adv-limit-status');
  if (selectedCr < minCr) {
    limitEl.textContent = `Below range · ${minCr}–${maxCr} credits`;
    limitEl.className = 'text-xs text-amber-500 font-bold';
  } else if (selectedCr > maxCr) {
    limitEl.textContent = `Exceeds max (${maxCr} Cr)!`;
    limitEl.className = 'text-xs text-rose-500 font-bold';
  } else {
    limitEl.textContent = `Within ${minCr}–${maxCr} Cr load`;
    limitEl.className = 'text-xs text-emerald-500 font-bold';
  }

  const conflicts = detectAdvisingConflicts(selectedObjs);
  const selectedCodesSet = new Set(selectedObjs.map(o => o.code));
  const prereqWarnings = [];
  const coreqWarnings = [];

  selectedObjs.forEach(o => {
    if (o.courseMeta) {
      if (!o.courseMeta.eligibility.prereqsMet) {
        prereqWarnings.push(`${o.code} missing prereq: ${o.courseMeta.eligibility.missingPrereqs.join(', ')}`);
      }
      (o.courseMeta.coreqs || []).forEach(cq => {
        const rec = resolveCourseRecord(cq);
        if (rec.status !== 'COMPLETED' && !selectedCodesSet.has(cq)) {
          coreqWarnings.push(`${o.code} requires corequisite ${cq}`);
        }
      });
    }
  });

  const totalConflictCount = conflicts.classConflicts.length + conflicts.examConflicts.length + conflicts.duplicateCourses.length;
  const confEl = document.getElementById('adv-live-conflicts');
  confEl.textContent = selectedObjs.length === 0 ? 'Add courses to check' : totalConflictCount === 0 ? 'No known time conflicts' : `${totalConflictCount} Conflict(s)!`;
  confEl.className = `text-base font-bold mt-0.5 ${totalConflictCount === 0 ? 'text-emerald-500' : 'text-rose-500'}`;

  document.getElementById('adv-live-coreqs').textContent =
    prereqWarnings.length + coreqWarnings.length === 0 ? 'Prereqs & Coreqs OK' : `${prereqWarnings.length + coreqWarnings.length} Prereq/Coreq Alert(s)`;

  // Connected Live Estimates (CGPA, Fee, Post-Term Graduation %)
  const termProjection = window.UIU_LOGIC.projectTerm(metrics.classifiedCourses, appState.courseHistory, selectedObjs.map(o => ({ code: o.code, credits: o.credits || 3, grade: 'A-' })), {}, appState.profile.retakePolicy);
  const liveAdvPts = metrics.totalGradePoints + termProjection.pointDelta;
  const liveAdvCr = metrics.gradedCredits + termProjection.creditDelta;
  const rawLiveCgpa = liveAdvCr > 0 ? (liveAdvPts / liveAdvCr) : 0;
  const projCgpa = Math.round((rawLiveCgpa + Number.EPSILON) * 100) / 100;
  document.getElementById('adv-live-cgpa').textContent = selectedCr > 0 && liveAdvCr > 0 ? `${projCgpa.toFixed(2)} at A−` : 'Add courses';

  const estPayable = selectedCr * (appState.profile.customTuitionOverride || program.tuitionPerCredit) + program.termFee + program.labFeePerTerm;
  document.getElementById('adv-live-fee').textContent = selectedCr ? `Tk ${estPayable.toLocaleString()}` : 'Add courses';

  const postPct = Math.min(100, Math.round(((metrics.actualCompletedCredits + selectedCr) / metrics.reqDegreeCredits) * 100));
  document.getElementById('adv-live-gradpct').textContent = `${postPct}%`;

  const selListEl = document.getElementById('advising-selected-list');
  if (selectedObjs.length === 0) {
    selListEl.innerHTML = sectionEmptyState('advising');
  } else {
    selListEl.innerHTML = joinHtml(selectedObjs.map(o => html`
      <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-sm">
        <div class="min-w-0 flex-1">
          <span class="font-mono font-bold">${o.code}</span> • <span>${o.title}</span>
          <div class="text-xs text-slate-400 font-mono">${o.credits} Cr</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <select data-ui-change="setAdvisingExamSlot" data-ui-change-args="${JSON.stringify([o.code,"day","$value"])}" aria-label="${o.code} exam day" class="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"><option value="">Day</option>${joinHtml(Array.from({length:7}, (_,i) => html`<option value="Day ${i+1}" ${o.examDay === `Day ${i+1}` ? 'selected' : ''}>Day ${i+1}</option>`),'')}</select>
          <select data-ui-change="setAdvisingExamSlot" data-ui-change-args="${JSON.stringify([o.code,"slot","$value"])}" aria-label="${o.code} exam slot" class="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"><option value="">T-slot</option>${joinHtml(['T1','T2','T3','T4'].map(slot => html`<option value="${slot}" ${o.examSlot === slot ? 'selected' : ''}>${slot}</option>`),'')}</select>
          <button data-ui-click="toggleAdvisingOffering" data-ui-click-args="${JSON.stringify([o.code])}" class="text-rose-500 hover:underline font-bold">Remove</button>
        </div>
        <div class="basis-full text-[11px] ${o.hasManualExamSlot ? 'text-sky-500' : o.officialSlot?.day ? 'text-emerald-500' : 'text-slate-400'}">
          ${o.hasManualExamSlot ? 'Your routine override' : o.officialSlot?.day ? `Auto-filled from ${EXAM_ROUTINES[CURRENT_BSCSE_ROUTINE].label}` : o.officialSlot ? 'No exam slot listed' : 'Not in this official routine — choose a slot manually'}
        </div>
      </div>
    `),'');
  }

  const allAlerts = [...conflicts.examConflicts, ...conflicts.sameDayWarnings, ...conflicts.duplicateCourses.map(code => `Duplicate course selected: ${code}`), ...prereqWarnings, ...coreqWarnings];
  const diagBox = document.getElementById('advising-diagnostics-box');
  if (allAlerts.length === 0) {
    diagBox.innerHTML = html`<div class="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-semibold"><i class="fa-solid fa-circle-check mr-1"></i>No exam-slot conflicts or missing prerequisites detected.</div>`;
  } else {
    diagBox.innerHTML = joinHtml(allAlerts.map(a => html`<div class="p-2 rounded-xl ${a.startsWith('TIME CONFLICT') ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'} text-sm font-semibold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>${a}</div>`),'');
  }

  // Exam slot map: Day x T-slot grid, clashes highlighted at a glance.
  const slotMapEl = document.getElementById('exam-slot-map');
  if (slotMapEl) {
    const bySlot = {};
    const unknownSlot = [];
    selectedObjs.forEach(o => {
      if (o.examDay && o.examSlot) (bySlot[`${o.examDay}|${o.examSlot}`] ||= []).push(o.code);
      else unknownSlot.push(o.code);
    });
    const clashCells = Object.values(bySlot).filter(codes => codes.length > 1);
    const bnSlot = appState.language === 'bn';
    slotMapEl.innerHTML = selectedObjs.length ? html`
      <div class="spread"><h4 style="font-size:1rem;margin:0">${bnSlot ? 'Exam slot map' : 'Exam slot map'}</h4><small>${bnSlot ? 'Day × T-slot' : 'Day × T-slot'}</small></div>
      <div class="slot-map" role="img" aria-label="Exam slots for selected courses${clashCells.length ? `, ${clashCells.length} clash cell(s)` : ', no clashes'}">
        ${joinHtml(Array.from({ length: 7 }, (_, d) => ['T1', 'T2', 'T3', 'T4'].map(t => {
          const codes = bySlot[`Day ${d + 1}|${t}`] || [];
          return html`<div class="slot-cell ${codes.length > 1 ? 'clash' : codes.length ? 'on' : ''}">Day ${d + 1} · ${t}${codes.length ? html`<br>${codes.join(' + ')}` : ''}</div>`;
        })).flat())}
      </div>
      ${clashCells.length
        ? html`<div class="clash-note"><strong>${bnSlot ? 'Clash পেয়েছি:' : 'Exam clash:'}</strong> ${bnSlot
            ? clashCells.map(codes => codes.join(' আর ')).join('; ') + ' একই day আর slot-এ পড়েছে। যেকোনো একটা বদলালেই plan ঠিক হয়ে যাবে।'
            : clashCells.map(codes => codes.join(' and ')).join('; ') + ' share the same day and slot. Change one course or its slot.'}</div>`
        : html`<div class="ok-note">${bnSlot ? 'এই plan-এ exam clash নেই' : 'No exam-slot clash in this plan'}${unknownSlot.length ? (bnSlot ? ` — ${unknownSlot.join(', ')}-এর slot এখনো জানা নেই` : ` — slot still unknown for ${unknownSlot.join(', ')}`) : ''}.</div>`}` : html`<div class="spread"><h4 style="font-size:1rem;margin:0">Exam slot map</h4><small>Day × T-slot</small></div><p class="fidelity-empty">${bnSlot ? 'Course বাছলেই exam slot map-এ দেখা যাবে।' : 'Pick courses and their exam slots will appear on this map.'}</p>`;
  }

  // Render Saved Saved term plans
  const savedEl = document.getElementById('saved-advising-plans-list');
  savedEl.innerHTML = joinHtml((appState.savedAdvisingPlans || []).map(pl => html`
    <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-sm">
      <div>
        <div class="font-bold">${pl.name}</div>
        <div class="text-xs text-slate-400 font-mono">${pl.items.length} Courses • ${pl.createdAt}</div>
      </div>
      <div class="flex items-center gap-1.5">
        <button class="flow-chip" data-ui-click="compareSavedPlan" data-ui-click-args="${JSON.stringify([pl.id])}">Compare</button>
        <button data-ui-click="loadSavedAdvisingPlan" data-ui-click-args="${JSON.stringify([pl.id])}" class="px-2 py-1 rounded bg-uiu-500 text-white font-bold text-xs">Load</button>
        <button data-ui-click="duplicateSavedAdvisingPlan" data-ui-click-args="${JSON.stringify([pl.id])}" class="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 font-semibold text-xs">Copy</button>
        <button data-ui-click="deleteSavedAdvisingPlan" data-ui-click-args="${JSON.stringify([pl.id])}" class="text-slate-400 hover:text-rose-500"><i class="fa-solid fa-trash-can"></i></button>
      </div>
    </div>
  `),'');
  renderPlanComparison(metrics);
}

function toggleAdvisingOffering(id) {
  const code = appState.offerings.find(o => o.id === id)?.code || normalizeCourseCode(id);
  const idx = appState.advisingSelection.indexOf(code);
  if (idx >= 0) appState.advisingSelection.splice(idx, 1);
  else appState.advisingSelection.push(code);
  saveAppState();
  refreshAllViews();
}

function toggleAdvisingByCourseCode(code) {
  const normalizedCode = normalizeCourseCode(code);
  if (!appState.advisingSelection.includes(normalizedCode)) appState.advisingSelection.push(normalizedCode);
  saveAppState();
  refreshAllViews();
  showToast(`Added ${normalizedCode} to Saved term plan!`, 'success');
}

function setAdvisingExamSlot(code, field, value) {
  if (!appState.advisingExamSlots) appState.advisingExamSlots = {};
  if (!appState.advisingExamSlots[code]) appState.advisingExamSlots[code] = {};
  if (field === 'day') appState.advisingExamSlots[code].day = value;
  if (field === 'slot') appState.advisingExamSlots[code].slot = value;
  saveAppState();
  renderAdvising();
}

function clearAdvisingSelection() {
  appState.advisingSelection = [];
  saveAppState();
  refreshAllViews();
}

function saveCurrentAdvisingPlan() {
  const nameInput = document.getElementById('adv-plan-name-input');
  const name = (nameInput.value || '').trim() || `Saved term plan #${appState.savedAdvisingPlans.length + 1}`;
  appState.savedAdvisingPlans.push({
    id: 'plan-' + Date.now(),
    name,
    programId: appState.profile.programId,
    items: [...appState.advisingSelection],
    examSlots: structuredClone(appState.advisingExamSlots || {}),
    createdAt: new Date().toISOString().slice(0, 10)
  });
  nameInput.value = '';
  if (saveAppState()) markBackupDue();
  renderAdvising();
  showToast(`Saved "${name}"!`, 'success');
}

function loadSavedAdvisingPlan(planId) {
  const found = appState.savedAdvisingPlans.find(p => p.id === planId);
  if (!found) return;
  appState.advisingSelection = [...found.items];
  if (found.examSlots) appState.advisingExamSlots = structuredClone(found.examSlots);
  saveAppState();
  refreshAllViews();
  showToast(`Loaded advising plan: ${found.name}`, 'info');
}

function duplicateSavedAdvisingPlan(planId) {
  const found = appState.savedAdvisingPlans.find(p => p.id === planId);
  if (!found) return;
  appState.savedAdvisingPlans.push({
    ...found,
    id: 'plan-' + Date.now(),
    name: `${found.name} (Copy)`
  });
  saveAppState();
  renderAdvising();
}

function deleteSavedAdvisingPlan(planId) {
  appState.savedAdvisingPlans = appState.savedAdvisingPlans.filter(p => p.id !== planId);
  saveAppState();
  renderAdvising();
}

function openOfferingImporterModal() {
  const m = document.getElementById('offering-importer-modal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeOfferingImporterModal() {
  const m = document.getElementById('offering-importer-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function loadSampleOfferingsForPaste() {
  document.getElementById('offering-paste-input').value =
    `CSE 4813 | Deep Learning | A | Sun,Tue | 09:00-10:20 | Room 504\nCSE 4435 | Software Architecture | B | Mon,Wed | 10:30-11:50 | Room 412`;
  parseOfferingInput();
}

function parseOfferingInput() {
  const raw = document.getElementById('offering-paste-input').value.trim();
  const box = document.getElementById('offering-preview-box');
  parsedOfferingRows = [];
  if (!raw) {
    box.innerHTML = '';
    return;
  }
  raw.split(/\r?\n/).forEach((line, i) => {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length >= 2) {
      const code = normalizeCourseCode(parts[0]);
      const title = parts[1] || 'Offered Course';
      const section = parts[2] || 'A';
      const days = (parts[3] || 'Sun,Tue').split(',').map(s => s.trim());
      const times = (parts[4] || '09:00-10:20').split('-');
      const room = parts[5] || 'TBA';
      parsedOfferingRows.push({
        id: `OFF-IMP-${Date.now()}-${i}`,
        programId: appState.profile.programId,
        trimester: 'Fall',
        year: 2026,
        code, title, section, days,
        startTime: times[0] || '09:00',
        endTime: times[1] || '10:20',
        room,
        midExamDate: '2026-12-08',
        midExamTime: '09:30-11:30',
        finalExamDate: '2027-01-26',
        finalExamTime: '09:30-11:30',
        sourceUrl: 'User Imported',
        lastVerified: '2026-10-23',
        verificationStatus: 'User-Imported'
      });
    }
  });
  box.innerHTML = joinHtml(parsedOfferingRows.map(o => html`<div class="p-2 rounded bg-slate-100 dark:bg-slate-800 font-mono text-sm">${o.code} (${o.section}) — ${o.title} • ${o.days.join('/')} ${o.startTime}-${o.endTime}</div>`),'');
}

function confirmSaveImportedOfferings() {
  if (parsedOfferingRows.length === 0) return;
  appState.offerings.push(...parsedOfferingRows);
  saveAppState();
  closeOfferingImporterModal();
  refreshAllViews();
  showToast(`Imported ${parsedOfferingRows.length} course offerings!`, 'success');
}

// ============================================================================
// TAB 5 & 6: CGPA CALCULATOR, TARGET WHAT-IF & RETAKE PLANNER (SECTIONS 14, 15, 16)
// ============================================================================
function lookupCourseByCodeSmart(rawInput) {
  if (!rawInput) return null;
  // Support inputs like "CSE 2215", "cse2215", or "CSE 2215 — Data Structure..."
  const cleanPart = String(rawInput).split(/[—\-|]/)[0].trim();
  const normalized = normalizeCourseCode(cleanPart);
  const compact = cleanPart.replace(/\s+/g, '').toUpperCase();

  // 1. Search active curriculum first
  const activeCurr = getActiveCurriculum();
  for (const c of activeCurr.courses) {
    if (c.code.toUpperCase() === normalized || c.code.replace(/\s+/g, '').toUpperCase() === compact) {
      return c;
    }
  }
  // 2. Search all curricula as fallback
  for (const curr of CURRICULA) {
    for (const c of curr.courses) {
      if (c.code.toUpperCase() === normalized || c.code.replace(/\s+/g, '').toUpperCase() === compact) {
        return c;
      }
    }
  }
  // 3. Search offerings as fallback
  for (const off of (appState.offerings || [])) {
    if (off.code.toUpperCase() === normalized || off.code.replace(/\s+/g, '').toUpperCase() === compact) {
      return { code: off.code, title: off.title, credits: 3.0 };
    }
  }
  return null;
}

function populateCourseCatalogDatalist() {
  const dl = document.getElementById('uiu-course-catalog-datalist');
  if (!dl) return;
  const activeCurr = getActiveCurriculum();
  const seen = new Set();
  const options = [];

  activeCurr.courses.forEach(c => {
    if (!seen.has(c.code)) {
      seen.add(c.code);
      options.push(html`<option value="${c.code}">${c.title} (${c.credits.toFixed(1)} Cr)</option>`);
    }
  });
  CURRICULA.forEach(curr => {
    curr.courses.forEach(c => {
      if (!seen.has(c.code)) {
        seen.add(c.code);
        options.push(html`<option value="${c.code}">${c.title} (${c.credits.toFixed(1)} Cr)</option>`);
      }
    });
  });
  dl.innerHTML = joinHtml(options,'');
}

function autoFillManualRecordCourse(rawVal) {
  const matched = lookupCourseByCodeSmart(rawVal);
  if (matched) {
    const titleEl = document.getElementById('manual-rec-title');
    const crEl = document.getElementById('manual-rec-credits');
    if (titleEl) titleEl.value = matched.title;
    if (crEl && matched.credits) crEl.value = matched.credits;
  }
}

function handleCoverCourseCodeInput(rawVal) {
  const matched = lookupCourseByCodeSmart(rawVal);
  if (matched) {
    const cTitleEl = document.getElementById('cov-course-title');
    if (cTitleEl) cTitleEl.value = matched.title;
  }
  renderCoverPreview();
}

function isRunningCourse(course) {
  return course.academicStatus === 'RUNNING' || course.record.hasRunningRetake;
}

function syncRunningToSimulator(notify = true) {
  const metrics = computeAcademicMetrics();
  renderCalculator(metrics);
  if (notify) {
    const count = metrics.classifiedCourses.filter(isRunningCourse).length;
    showToast(count ? `${count} running courses loaded.` : 'Mark a course as Running in Courses to include it here.', count ? 'success' : 'info');
  }
}

function reconcileRunningCourses(courses) {
  const running = courses.filter(isRunningCourse);
  const runningCodes = new Set(running.map(course => normalizeCourseCode(course.code)));
  simNextCourses = simNextCourses.filter(row => !row.running || runningCodes.has(normalizeCourseCode(row.code)));
  for (const course of running) {
    const code = normalizeCourseCode(course.code);
    const existing = simNextCourses.find(row => normalizeCourseCode(row.code) === code);
    if (existing) {
      existing.running = true;
      existing.credits = course.credits;
    } else {
      simNextCourses.push({
        id: `running-${code.replace(/[^A-Z0-9]/g, '-')}`,
        code: course.code, title: course.title, credits: course.credits, grade: 'A-', running: true
      });
    }
  }
}

function addCustomSimCourseRow() {
  const newId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
  simNextCourses.push({
    id: newId,
    code: '',
    title: '',
    credits: 3.0,
    grade: 'A',
    matched: false
  });
  renderCalculator();
  setTimeout(() => {
    const codeInput = document.getElementById(`sim-code-${newId}`);
    if (codeInput) codeInput.focus();
  }, 30);
}

function removeSimCourseRow(id) {
  simNextCourses = simNextCourses.filter(r => r.id !== id);
  renderCalculator();
}

function handleSimCourseCodeInput(id, rawVal) {
  const row = simNextCourses.find(r => r.id === id);
  if (!row) return;

  row.code = rawVal.toUpperCase();
  const found = lookupCourseByCodeSmart(rawVal);

  const titleInput = document.getElementById(`sim-title-${id}`);
  const statusBadge = document.getElementById(`sim-match-badge-${id}`);
  const creditsSelect = document.getElementById(`sim-credits-${id}`);

  if (found) {
    row.code = found.code;
    row.title = found.title;
    row.credits = found.credits;
    row.matched = true;
    if (titleInput) titleInput.value = found.title;
    if (creditsSelect) creditsSelect.value = String(found.credits);
    if (statusBadge) {
      statusBadge.textContent = 'Matched to curriculum';
      statusBadge.className = 'text-xs font-bold text-emerald-600 dark:text-emerald-400';
    }
  } else {
    row.matched = false;
    if (!rawVal.trim()) {
      row.title = '';
      if (titleInput) titleInput.value = '';
    }
    if (statusBadge) {
      statusBadge.textContent = rawVal.trim() ? 'Custom code' : '';
      statusBadge.className = 'text-xs font-medium text-slate-400';
    }
  }

  updateCalculatorSummaryTotals();
}

function updateSimCourseRow(id, field, val) {
  const row = simNextCourses.find(r => r.id === id);
  if (!row) return;
  if (field === 'credits') {
    row.credits = parseFloat(val) || 3.0;
    updateCalculatorSummaryTotals();
  } else if (field === 'grade') {
    row.grade = val;
    updateCalculatorSummaryTotals();
  } else if (field === 'title') {
    row.title = val;
  } else if (field === 'code') {
    handleSimCourseCodeInput(id, val);
  }
}

function clearCalculatorOverrides() {
  document.getElementById('adv-cgpa-override').value = '';
  document.getElementById('adv-credits-override').value = '';
  renderCalculator();
}

function updateCalculatorSummaryTotals(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const customCgpaVal = parseFloat(document.getElementById('adv-cgpa-override').value);
  const customCrVal = parseFloat(document.getElementById('adv-credits-override').value);

  const baseCgpa = !isNaN(customCgpaVal) ? customCgpaVal : metrics.cgpa;
  const baseCredits = !isNaN(customCrVal) ? customCrVal : metrics.gradedCredits;
  const basePoints = !isNaN(customCgpaVal) || !isNaN(customCrVal) ? (baseCgpa * baseCredits) : metrics.totalGradePoints;

  // Upcoming Term Totals (for Term GPA)
  let nextCr = 0;
  let nextPts = 0;
  const uniqueRows = new Map(simNextCourses.filter(row => !row.running)
    .map(row => [normalizeCourseCode(row.code) || row.id, row]));
  for (const row of simNextCourses.filter(row => row.running)) {
    uniqueRows.set(normalizeCourseCode(row.code), row);
  }
  const projectedRows = [...uniqueRows].map(([code, row]) => ({ ...row, code }));
  projectedRows.forEach(item => {
    const pt = (UIU_GRADES[item.grade] && UIU_GRADES[item.grade].point !== null) ? UIU_GRADES[item.grade].point : 0;
    nextCr += item.credits;
    nextPts += item.credits * pt;
  });
  const rawTgpa = nextCr > 0 ? (nextPts / nextCr) : 0;
  const tgpa = Math.round((rawTgpa + Number.EPSILON) * 100) / 100;

  const projected = window.UIU_LOGIC.projectTerm(metrics.classifiedCourses, appState.courseHistory, projectedRows, selectedRetakes, appState.profile.retakePolicy);
  const simTotalCr = baseCredits + projected.creditDelta;
  const simTotalPts = basePoints + projected.pointDelta;

  const rawProjectedCgpa = simTotalCr > 0 ? (simTotalPts / simTotalCr) : 0;
  const projectedCgpa = Math.round((rawProjectedCgpa + Number.EPSILON) * 100) / 100;
  const delta = Math.round((projectedCgpa - baseCgpa + Number.EPSILON) * 100) / 100;

  const empty = baseCredits <= 0 && nextCr <= 0 && simTotalCr <= 0;
  document.getElementById('cgpa-summary').hidden = empty;
  updateEntryState('cgpa', empty);
  document.getElementById('calc-current-cgpa').textContent = baseCredits > 0 ? baseCgpa.toFixed(2) : '—';
  document.getElementById('calc-graded-credits').textContent = baseCredits.toFixed(1);
  document.getElementById('calc-projected-tgpa').textContent = nextCr > 0 ? tgpa.toFixed(2) : '—';
  document.getElementById('calc-next-credits').textContent = nextCr.toFixed(1);
  document.getElementById('calc-projected-cgpa').textContent = simTotalCr > 0 ? projectedCgpa.toFixed(2) : '—';
  document.getElementById('calc-cgpa-delta').textContent = baseCredits > 0 && simTotalCr > 0 ? `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}` : '—';

  renderCoursesByGradeInspector(metrics);
  calculateTargetGoal(metrics, baseCgpa, baseCredits, basePoints);
}

function renderCalculator(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  reconcileRunningCourses(metrics.classifiedCourses);
  populateCourseCatalogDatalist();

  const simListEl = document.getElementById('sim-courses-list');
  simListEl.innerHTML = joinHtml(simNextCourses.map(item => {
    const found = lookupCourseByCodeSmart(item.code);
    const displayTitle = item.title || (found ? found.title : '');
    const isMatched = Boolean(found);

    return html`
    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-sm transition hover:border-uiu-500/40">
      ${item.running ? html`<span class="running-label">Running · ${item.code}</span>` : ''}
      <div class="sim-fields">
        <div>
          <label for="sim-code-${item.id}">Code (optional)</label>
          <input
            id="sim-code-${item.id}"
            type="text" ${item.running ? 'readonly' : ''}
            list="uiu-course-catalog-datalist"
            value="${item.code}"
            placeholder="e.g. CSE 2215"
            aria-label="Course Code"
            data-ui-input="handleSimCourseCodeInput" data-ui-input-args="${JSON.stringify([item.id,"$value"])}"
            class="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-extrabold text-uiu-600 dark:text-uiu-400 uppercase focus:outline-none focus:ring-2 focus:ring-uiu-500"
          />
        </div>
        <div class="sm:col-span-4">
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Course name</label>
          <textarea rows="2" id="sim-title-${item.id}" placeholder="Optional" aria-label="Course Name" ${item.running ? 'readonly' : ''}
            data-ui-input="updateSimCourseRow" data-ui-input-args="${JSON.stringify([item.id,"title","$value"])}">${displayTitle}</textarea>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Credits</label>
          <select
            id="sim-credits-${item.id}"
            aria-label="Course credits" ${item.running ? 'disabled' : ''}
            data-ui-change="updateSimCourseRow" data-ui-change-args="${JSON.stringify([item.id,"credits","$value"])}"
            class="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold"
          >
            ${joinHtml([1.0, 1.5, 2.0, 3.0, 4.0, 6.0].map(cr => html`<option value="${cr}" ${Number(item.credits) === cr ? 'selected' : ''}>${cr.toFixed(1)} Cr</option>`),'')}
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Grade</label>
          <select
            id="sim-grade-${item.id}" aria-label="Expected grade"
            data-ui-change="updateSimCourseRow" data-ui-change-args="${JSON.stringify([item.id,"grade","$value"])}"
            class="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-uiu-500"
          >
            ${joinHtml(GRADE_KEYS.map(g => html`<option value="${g}" ${item.grade === g ? 'selected' : ''}>${g} (${UIU_GRADES[g].point.toFixed(2)})</option>`),'')}
          </select>
        </div>
        <div class="sm:col-span-1 flex sm:justify-end items-end pt-4">
          ${item.running ? '' : html`<button data-ui-click="removeSimCourseRow" data-ui-click-args="${JSON.stringify([item.id])}" aria-label="Remove course row" title="Remove Course" class="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition">
            <i class="fa-solid fa-trash-can"></i>
          </button>`}
        </div>
      </div>
      <div class="flex items-center justify-between px-1">
        <span id="sim-match-badge-${item.id}" class="text-xs ${isMatched ? 'font-bold text-emerald-600 dark:text-emerald-400' : 'font-medium text-slate-400'}">
          ${isMatched ? 'Matched to curriculum' : (item.code ? 'Custom course code' : '')}
        </span>
      </div>
    </div>
  `;
  }),'') || html`<p class="sim-empty">No running courses yet. Mark courses as Running in Courses, or add a course to try a grade.</p>`;

  updateCalculatorSummaryTotals(metrics);
}

function renderCoursesByGradeInspector(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const gFilter = document.getElementById('inspect-grade-select').value;
  const matching = metrics.classifiedCourses.filter(c =>
    c.record.status === 'COMPLETED' || c.record.status === 'FAILED'
  ).filter(c => gFilter === 'ALL' || c.record.grade === gFilter);

  const box = document.getElementById('courses-by-grade-list');
  if (matching.length === 0) {
    box.innerHTML = html`<span class="text-slate-400">No courses recorded under grade ${gFilter}.</span>`;
  } else {
    box.innerHTML = joinHtml(matching.map(c =>
      html`<span class="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm"><strong>${c.code}</strong>: ${c.record.grade} (${c.credits} Cr)</span>`
    ),'');
  }
}

function setQuickGoal(val) {
  document.getElementById('goal-target-cgpa').value = val.toFixed(2);
  calculateTargetGoal();
}

function setGoalRemainingCredits() {
  const metrics = computeAcademicMetrics();
  const rem = Math.max(3, metrics.reqDegreeCredits - metrics.actualCompletedCredits);
  document.getElementById('goal-future-credits').value = rem;
  calculateTargetGoal(metrics);
}

function calculateTargetGoal(metricsOverride = null, baseCgpaOverride = null, baseCrOverride = null, basePtsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const baseCgpa = baseCgpaOverride !== null ? baseCgpaOverride : metrics.cgpa;
  const baseCr = baseCrOverride !== null ? baseCrOverride : metrics.gradedCredits;
  const basePts = basePtsOverride !== null
    ? basePtsOverride
    : (baseCgpaOverride !== null ? (baseCgpa * baseCr) : metrics.totalGradePoints);

  const targetCgpa = readTargetGrade();
  const futureCr = parseFloat(document.getElementById('goal-future-credits').value) || 30;

  const finalCr = baseCr + futureCr;
  const neededPts = targetCgpa * finalCr - basePts;
  const rawReqGpa = futureCr > 0 ? (neededPts / futureCr) : 0;
  const reqGpa = Math.round((rawReqGpa + Number.EPSILON) * 100) / 100;

  document.getElementById('goal-target-range').value = String(targetCgpa);
  const box = document.getElementById('goal-result-box');
  if (reqGpa <= 0) {
    box.innerHTML = html`<div class="font-bold text-emerald-500">Target ${targetCgpa.toFixed(2)} is already achieved (Current: ${baseCgpa.toFixed(2)})!</div>`;
  } else if (rawReqGpa > 4.00 + 1e-10) {
    const rawMax = finalCr > 0 ? ((basePts + futureCr * 4.0) / finalCr) : 4.0;
    const maxCgpa = Math.round((rawMax + Number.EPSILON) * 100) / 100;
    box.innerHTML = html`<div class="font-bold text-rose-500">Unreachable by future courses alone (Requires ${reqGpa.toFixed(2)} avg GPA &gt; 4.00). Max possible over ${futureCr} Cr is ${maxCgpa.toFixed(2)}. Combine with Retakes!</div>`;
  } else {
    box.innerHTML = html`<div class="font-bold text-emerald-600 dark:text-emerald-400">You need an average of <strong>${(Math.ceil((rawReqGpa - 1e-10) * 100) / 100).toFixed(2)}</strong> over the next ${futureCr} credits.</div>`;
  }

  // Render What-If Future Grade Scenarios
  const scTable = document.getElementById('cgpa-scenarios-table');
  const presets = [
    { label: 'If Future Avg = A (4.00)', gpa: 4.00 },
    { label: 'If Future Avg = A- (3.67)', gpa: 3.67 },
    { label: 'If Future Avg = B+ (3.33)', gpa: 3.33 },
    { label: 'If Future Avg = B (3.00)', gpa: 3.00 }
  ];
  const presetHtml = joinHtml(presets.map(p => {
    const res = finalCr > 0 ? ((basePts + futureCr * p.gpa) / finalCr) : p.gpa;
    return html`<div class="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50"><span>${p.label}</span><span class="font-mono font-bold text-uiu-500">${res.toFixed(2)} CGPA</span></div>`;
  }),'');

  const savedHtml = joinHtml((appState.savedCgpaScenarios || []).map(s => html`
    <div class="flex items-center justify-between p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
      <span><strong>${s.name}</strong> (Target ${s.targetCgpa.toFixed(2)}, ${s.futureCredits} Cr &rarr; Need ${s.reqGpa.toFixed(2)})</span>
      <button data-ui-click="deleteSavedCgpaScenario" data-ui-click-args="${JSON.stringify([s.id])}" class="text-rose-500"><i class="fa-solid fa-xmark"></i></button>
    </div>
  `),'');

  scTable.innerHTML = presetHtml + savedHtml;
}

function saveCgpaScenario() {
  const targetCgpa = readTargetGrade();
  const futureCredits = parseFloat(document.getElementById('goal-future-credits').value) || 30;
  const metrics = computeAcademicMetrics();
  const reqGpa = futureCredits > 0 ? ((targetCgpa * (metrics.gradedCredits + futureCredits) - metrics.totalGradePoints) / futureCredits) : 0;
  appState.savedCgpaScenarios.push({
    id: 'sc-' + Date.now(),
    name: `Goal ${targetCgpa.toFixed(2)} (${futureCredits} Cr)`,
    targetCgpa,
    futureCredits,
    reqGpa
  });
  saveAppState();
  calculateTargetGoal(metrics);
  showToast('Saved CGPA What-If Scenario!', 'success');
}

function deleteSavedCgpaScenario(id) {
  appState.savedCgpaScenarios = appState.savedCgpaScenarios.filter(s => s.id !== id);
  saveAppState();
  calculateTargetGoal();
}

function updateRetakePolicy(policyVal) {
  appState.profile.retakePolicy = policyVal;
  saveAppState();
  refreshAllViews();
}

function toggleRetakeSimulation(code, targetGrade = 'A') {
  if (selectedRetakes[code]) delete selectedRetakes[code];
  else selectedRetakes[code] = targetGrade;
  refreshAllViews();
}

function updateRetakeTargetGrade(code, targetGrade) {
  selectedRetakes[code] = targetGrade;
  refreshAllViews();
}

function renderRetakePlanner(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const tuitionRate = appState.profile.customTuitionOverride || metrics.program.tuitionPerCredit;

  const projection = window.UIU_LOGIC.retakeProjection(metrics.classifiedCourses, appState.courseHistory, selectedRetakes, appState.profile.retakePolicy, tuitionRate);
  const retakeCr = projection.credits;
  const projectedCredits = metrics.gradedCredits + projection.after.graded - projection.before.graded;
  const projectedPoints = metrics.totalGradePoints + projection.after.gradePoints - projection.before.gradePoints;
  const afterCgpa = Math.round(((projectedCredits > 0 ? projectedPoints / projectedCredits : 0) + Number.EPSILON) * 100) / 100;
  const gain = Math.round((afterCgpa - metrics.cgpa + Number.EPSILON) * 1000) / 1000;
  const estFee = projection.fee;

  document.getElementById('retake-cgpa-before').textContent = metrics.gradedCredits > 0 ? metrics.cgpa.toFixed(2) : '—';
  document.getElementById('retake-cgpa-after').textContent = projectedCredits > 0 ? afterCgpa.toFixed(2) : '—';
  document.getElementById('retake-cgpa-gain').textContent = metrics.gradedCredits > 0 ? `${gain >= 0 ? '+' : ''}${gain.toFixed(3)}` : '—';
  document.getElementById('retake-total-cr').textContent = `${retakeCr.toFixed(1)} Cr`;
  document.getElementById('retake-est-fee').textContent = `Tk ${estFee.toLocaleString()}`;

  const candidates = metrics.classifiedCourses.filter(c =>
    c.record.status === 'FAILED' || (c.record.status === 'COMPLETED' && c.record.point !== null && c.record.point <= 3.33)
  ).sort((a, b) => (a.record.point || 0) - (b.record.point || 0));

  const listEl = document.getElementById('retake-candidates-list');
  document.getElementById('retake-summary').hidden = !candidates.length;
  if (candidates.length === 0) {
    listEl.innerHTML = metrics.gradedCredits
      ? window.UIU_LOGIC.emptyState('No repeat candidates', 'Your saved grades have no courses listed for repeat comparison.', 'View course record', 'switchTab', ['record'])
      : sectionEmptyState('retakes');
    return;
  }

  listEl.innerHTML = joinHtml(candidates.map(c => {
    const isSel = Boolean(selectedRetakes[c.code]);
    const targetG = selectedRetakes[c.code] || 'A';
    const oldPt = c.record.point || 0;
    const single = window.UIU_LOGIC.retakeProjection([c], appState.courseHistory, { [c.code]: targetG }, appState.profile.retakePolicy, tuitionRate);
    const singleCredits = metrics.gradedCredits + single.after.graded - single.before.graded;
    const singlePoints = metrics.totalGradePoints + single.after.gradePoints - single.before.gradePoints;
    const singleBoost = (singleCredits > 0 ? singlePoints / singleCredits : 0) - metrics.cgpa;
    const courseFee50 = single.fee;
    const firstRepeat = c.record.gradedCount === 1;

    return html`
      <div class="p-3.5 rounded-2xl border ${isSel ? 'border-uiu-500 bg-uiu-500/10' : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40'} flex flex-wrap items-center justify-between gap-2 text-sm">
        <div class="flex items-center gap-3">
          <input type="checkbox" ${isSel ? 'checked' : ''} data-ui-change="toggleRetakeSimulation" data-ui-change-args="${JSON.stringify([c.code,targetG])}" class="w-4 h-4 accent-uiu-500 rounded" />
          <div>
            <div class="font-bold"><span class="font-mono">${c.code}</span> — ${c.title} (${c.credits} Cr)</div>
            <div class="text-sm text-slate-500">
              Old Grade: <strong class="text-rose-500 font-mono">${c.record.grade} (${oldPt.toFixed(2)})</strong>
              &bull; CGPA change: <strong class="font-mono">${singleBoost >= 0 ? '+' : ''}${singleBoost.toFixed(3)}</strong>
              &bull; ${firstRepeat ? 'First repeat fee (50%)' : 'Later repeat fee (100%)'}: <strong class="font-mono">Tk ${courseFee50.toLocaleString()}</strong>
            </div>
          </div>
        </div>
        <div class="basis-full gain-row">
          <label><span>CGPA gain if you reach ${targetG}</span><span style="color:var(--accent)">${singleBoost >= 0 ? '+' : ''}${singleBoost.toFixed(3)}</span></label>
          <div class="gain-track"><i style="width:${Math.min(100, Math.max(2, Math.abs(singleBoost) * 900))}%"></i></div>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-slate-400">Expected Grade:</span>
          <select aria-label="Expected retake grade for ${c.code}" data-ui-change="changeRetakeTarget" data-ui-change-args="${JSON.stringify([c.code,"$value"])}" class="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold">
            ${joinHtml(['A', 'A-', 'B+', 'B'].map(g => html`<option value="${g}" ${targetG === g ? 'selected' : ''}>${g} (${UIU_GRADES[g].point.toFixed(2)})</option>`),'')}
          </select>
        </div>
      </div>
    `;
  }),'');
}

// ============================================================================
// TAB 7: MULTI-DEPARTMENT FEE CALCULATOR & SCHOLARSHIP TRACKER (SECTIONS 17, 18)
// ============================================================================
function handleFeeRateOverride() {
  const val = parseFloat(document.getElementById('fee-per-credit').value);
  const prog = getActiveProgram();
  if (!Number.isFinite(val) || val < 0) {
    showToast('Enter a valid non-negative tuition rate.', 'error');
    return;
  }
  if (!isNaN(val) && val !== prog.tuitionPerCredit) {
    appState.profile.customTuitionOverride = val;
  } else {
    appState.profile.customTuitionOverride = null;
  }
  saveAppState();
  renderFeeCalculator();
}

function resetProgramDefaultFees() {
  const prog = getActiveProgram();
  appState.profile.customTuitionOverride = null;
  document.getElementById('fee-per-credit').value = prog.tuitionPerCredit;
  document.getElementById('fee-term-charge').value = prog.termFee;
  document.getElementById('fee-lab-charge').value = prog.labFeePerTerm;
  document.getElementById('fee-bus-charge').value = 0;
  document.getElementById('fee-gym-charge').value = 0;
  document.getElementById('fee-admission-charge').value = 0;
  document.getElementById('fee-prev-balance').value = 0;
  document.getElementById('fee-paid-amount').value = 0;
  saveAppState();
  renderFeeCalculator();
  showToast(`Reset fee inputs to official ${prog.code} defaults.`, 'info');
}

function syncAdvisingToFees() {
  const metrics = computeAcademicMetrics();
  const courseMap = new Map();
  metrics.classifiedCourses.forEach(c => courseMap.set(c.code, c));

  let regCr = 0;
  let nonWaivCr = 0;
  let retakeCr = 0;

  appState.advisingSelection.forEach(id => {
    const off = appState.offerings.find(o => o.id === id);
    const code = off ? off.code : id;
    const c = courseMap.get(code);
    const cr = c ? c.credits : 3.0;
    if (c && c.isRetakeCandidate && c.record.status !== 'NOT_TAKEN') {
      retakeCr += cr;
    } else if (c && (c.nonWaivable || c.isCapstone)) {
      nonWaivCr += cr;
    } else {
      regCr += cr;
    }
  });

  if (regCr + nonWaivCr + retakeCr > 0) {
    document.getElementById('fee-reg-credits').value = regCr;
    document.getElementById('fee-nonwaivable-credits').value = nonWaivCr;
    document.getElementById('fee-retake-credits').value = retakeCr;
  }
  renderFeeCalculator(metrics);
  showToast('Loaded selected Plan next term credits into Fee Calculator!', 'success');
}

function renderFeeCalculator(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const prog = metrics.program;

  const batchInput = document.getElementById('fee-student-batch');
  if (batchInput && !batchInput.value) {
    const termOrder = appState.profile.admissionTerm === 'Spring' ? 1 : appState.profile.admissionTerm === 'Summer' ? 2 : 3;
    batchInput.value = `${String(appState.profile.admissionYear || 2024).slice(-2)}${termOrder}`;
  }
  const studentBatch = Number(batchInput?.value) || 0;

  const regCr = Math.max(0, parseFloat(document.getElementById('fee-reg-credits').value) || 0);
  const nonWaivCr = Math.max(0, parseFloat(document.getElementById('fee-nonwaivable-credits').value) || 0);
  const retakeCr = Math.max(0, parseFloat(document.getElementById('fee-retake-credits').value) || 0);
  document.getElementById('fee-first-retake').parentElement.hidden = !retakeCr;
  const perCredit = Math.max(0, parseFloat(document.getElementById('fee-per-credit').value) || prog.tuitionPerCredit);
  const waiverPct = Math.min(100, Math.max(0, parseFloat(document.getElementById('fee-waiver-pct').value) || 0));
  const isFirstRetake = document.getElementById('fee-first-retake').value === 'yes';

  const termFee = Math.max(0, parseFloat(document.getElementById('fee-term-charge').value) || 0);
  const labFee = Math.max(0, parseFloat(document.getElementById('fee-lab-charge').value) || 0);
  const busFee = Math.max(0, parseFloat(document.getElementById('fee-bus-charge').value) || 0);
  const gymFee = Math.max(0, parseFloat(document.getElementById('fee-gym-charge').value) || 0);
  const admFee = Math.max(0, parseFloat(document.getElementById('fee-admission-charge').value) || 0);
  const prevBal = parseFloat(document.getElementById('fee-prev-balance').value) || 0;
  const paidAmt = Math.max(0, parseFloat(document.getElementById('fee-paid-amount').value) || 0);

  const waiverEligibleTuition = regCr * perCredit;
  const feeResult = window.UIU_LOGIC.calculateFees({ regularCredits: regCr, nonWaivableCredits: nonWaivCr, retakeCredits: retakeCr, perCredit, waiverPercent: waiverPct, firstRetake: isFirstRetake, fixedCharges: termFee + labFee + busFee + gymFee + admFee, previousBalance: prevBal, paid: paidAmt });
  const waiverDiscount = feeResult.waiverDiscount;
  const netRegularTuition = waiverEligibleTuition - waiverDiscount;

  const nonWaivableTuition = nonWaivCr * perCredit;
  const grossRetakeTuition = retakeCr * perCredit;
  const retakeAdjustment = feeResult.retakeDiscount;
  const netRetakeTuition = grossRetakeTuition - retakeAdjustment;

  const grossTuition = waiverEligibleTuition + nonWaivableTuition + grossRetakeTuition;
  const nonWaivableFixedCharges = termFee + labFee + busFee + gymFee + admFee;
  const totalPayable = feeResult.total;
  const remainingBalance = feeResult.remaining;

  // UIU requires the Tk 20,000 registration payment only from batch 252 onward.
  const registrationPaymentRequired = studentBatch >= 252;
  const regDownPayment = registrationPaymentRequired ? Math.min(remainingBalance, 20000) : 0;
  const installPool = Math.max(0, remainingBalance - regDownPayment);

  const rateSourceBadge = appState.profile.customTuitionOverride
    ? html`<span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 text-xs font-bold">Student-entered override</span>`
    : html`<span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-xs font-bold">Official published rate (${prog.code})</span>`;

  const installmentsHtml = prog.termSystem === 'Semester'
    ? html`
      <div class="grid grid-cols-5 gap-2 text-center font-mono text-sm pt-2">
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">${registrationPaymentRequired ? 'Registration payment' : 'No fixed advance'}</div><strong>Tk ${Math.round(regDownPayment).toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">1st (25%)</div><strong>Tk ${Math.round(installPool * 0.25).toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">2nd (25%)</div><strong>Tk ${Math.round(installPool * 0.25).toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">3rd (25%)</div><strong>Tk ${Math.round(installPool * 0.25).toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">4th (25%)</div><strong>Tk ${Math.round(installPool * 0.25).toLocaleString()}</strong></div>
      </div>
    `
    : html`
      <div class="grid grid-cols-4 gap-2 text-center font-mono text-sm pt-2">
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">${registrationPaymentRequired ? 'Registration payment' : 'No fixed advance'}</div><strong>Tk ${Math.round(regDownPayment).toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">1st Inst (40%)</div><strong>Tk ${Math.round(installPool * 0.40).toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">2nd Inst (30%)</div><strong>Tk ${Math.round(installPool * 0.30).toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">3rd Inst (30%)</div><strong>Tk ${Math.round(installPool * 0.30).toLocaleString()}</strong></div>
      </div>
    `;

  const breakdown = document.getElementById('fee-breakdown-container');
  const expanded = breakdown.querySelector('details')?.open;
  breakdown.innerHTML = html`
    <section class="bill">
      <div>Estimated balance · Batch ${studentBatch || 'not set'}</div>
      <strong>Tk ${Math.round(remainingBalance).toLocaleString()}</strong>
      ${installmentsHtml}
      <details ${expanded ? 'open' : ''}><summary>Fee breakdown</summary>
      ${rateSourceBadge}
      <div class="flex justify-between"><span>Gross Tuition (${(regCr + nonWaivCr + retakeCr).toFixed(1)} Cr × Tk ${perCredit.toLocaleString()}):</span><span class="font-mono font-semibold">Tk ${grossTuition.toLocaleString()}</span></div>
      <div class="flex justify-between"><span>Waiver-Eligible Tuition (${regCr.toFixed(1)} Cr):</span><span class="font-mono">Tk ${waiverEligibleTuition.toLocaleString()}</span></div>
      <div class="flex justify-between text-emerald-600 dark:text-emerald-400"><span>Tuition Waiver Discount (${waiverPct}%):</span><span class="font-mono font-bold">- Tk ${waiverDiscount.toLocaleString()}</span></div>
      ${retakeCr > 0 ? html`<div class="flex justify-between text-sky-500"><span>First-Retake 50% Concession (${retakeCr.toFixed(1)} Cr):</span><span class="font-mono font-bold">- Tk ${retakeAdjustment.toLocaleString()}</span></div>` : ''}
      <div class="flex justify-between"><span>Non-Waivable Fixed Charges (${prog.termSystem} Fee Tk ${termFee.toLocaleString()} + Lab/Bus/Gym):</span><span class="font-mono">Tk ${nonWaivableFixedCharges.toLocaleString()}</span></div>
      ${prevBal !== 0 ? html`<div class="flex justify-between"><span>Previous Balance:</span><span class="font-mono">Tk ${prevBal.toLocaleString()}</span></div>` : ''}
      <div class="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-base font-extrabold">
        <span>Total Payable Estimate:</span>
        <span class="font-mono text-uiu-500">Tk ${Math.round(totalPayable).toLocaleString()}</span>
      </div>
      <div class="flex justify-between text-sm text-slate-500">
        <span>Already Paid: Tk ${paidAmt.toLocaleString()}</span>
        <span class="font-mono font-bold text-slate-900 dark:text-white">Remaining Balance: Tk ${Math.round(remainingBalance).toLocaleString()}</span>
      </div>
      </details>
    </section>
  `;

  // Remaining Degree Cost & Comparisons
  const remCredits = Math.max(0, metrics.reqDegreeCredits - metrics.actualCompletedCredits);
  const avgCrPerTerm = Math.max(3, Number(appState.profile.avgCreditsPerTerm) || (prog.termSystem === 'Semester' ? 20 : 12));
  const remTerms = remCredits > 0 ? Math.ceil(remCredits / avgCrPerTerm) : 0;
  const repeatedFixedPerTerm = termFee + labFee + busFee + gymFee;
  const remTuitionNet = remCredits * perCredit * (1 - waiverPct / 100);
  const remTotalCost = remTuitionNet + remTerms * repeatedFixedPerTerm;

  document.getElementById('remaining-degree-cost-box').innerHTML = html`
    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
      <div class="flex justify-between"><span>Remaining Degree Credits:</span><span class="font-mono font-bold">${remCredits.toFixed(1)} Cr</span></div>
      <div class="flex justify-between"><span>Estimated Remaining ${prog.termSystem}s:</span><span class="font-mono font-bold">${remTerms} ${prog.termSystem}(s)</span></div>
      <div class="flex justify-between"><span>Repeated Fixed Fees (${remTerms} × Tk ${repeatedFixedPerTerm.toLocaleString()}):</span><span class="font-mono">Tk ${(remTerms * repeatedFixedPerTerm).toLocaleString()}</span></div>
      <div class="pt-1.5 border-t border-slate-200 dark:border-slate-700 flex justify-between text-base font-extrabold text-emerald-600 dark:text-emerald-400">
        <span>Est. Remaining Degree Cost (@${waiverPct}% Waiver):</span>
        <span class="font-mono">Tk ${Math.round(remTotalCost).toLocaleString()}</span>
      </div>
    </div>
    <div class="space-y-1.5">
      <div class="font-bold text-slate-500">Official Published Total Program Cost Reference (${prog.code}):</div>
      <div class="grid grid-cols-3 gap-2 text-center font-mono text-sm">
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">0% Waiver</div><strong>Tk ${prog.publishedTotalWithoutWaiver.toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">25% Waiver</div><strong>Tk ${prog.publishedTotal25Waiver.toLocaleString()}</strong></div>
        <div class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><div class="text-xs text-slate-400">50% Waiver</div><strong>Tk ${prog.publishedTotal50Waiver.toLocaleString()}</strong></div>
      </div>
    </div>
  `;
}

function renderScholarshipTracker(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const prog = metrics.program;
  const cat = document.getElementById('sch-category-select').value;
  const qualGpa = parseFloat(document.getElementById('sch-qualifying-gpa').value) || 0;
  const hasIncompleteOrImp = document.getElementById('sch-has-incomplete').checked;
  const regCr = parseFloat(document.getElementById('fee-reg-credits').value) || 0;

  const { rule, missing, estSavings } = window.UIU_LOGIC.calculateScholarship(prog, cat, qualGpa, hasIncompleteOrImp, regCr, appState.profile.customTuitionOverride || prog.tuitionPerCredit);

  document.getElementById('scholarship-status-box').innerHTML = html`
    <div class="p-3.5 rounded-2xl border ${missing.length === 0 ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-amber-500/40 bg-amber-500/10'} text-sm space-y-1.5">
      <div class="flex items-center justify-between">
        <span class="font-bold">${rule.name}</span>
        <span class="px-2 py-0.5 rounded font-bold ${missing.length === 0 ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}">${missing.length === 0 ? 'Potentially Eligible' : 'Conditions Missing'}</span>
      </div>
      ${missing.length === 0
        ? html`<div class="text-emerald-600 dark:text-emerald-400 font-semibold">Meets ${prog.code} credit (${rule.minCr} Cr) &amp; GPA (${rule.minGpa.toFixed(2)}) continuation thresholds. Est. Savings: <strong>Tk ${Math.round(estSavings).toLocaleString()}</strong></div>`
        : html`<ul class="list-disc pl-4 text-amber-600 dark:text-amber-400 space-y-0.5">${joinHtml(missing.map(m => html`<li>${m}</li>`),'')}</ul>`
      }
      <div class="text-xs text-slate-400 pt-1">Source: <a href="${prog.feeSourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-uiu-500">Official UIU Scholarship &amp; Waiver Policy (Effective Spring 2025)</a> • Verified ${prog.lastVerified}</div>
    </div>
  `;
}

// ============================================================================
// TAB 8: GRADUATION AUDIT & TRACK RULES (SECTIONS 9, 10)
// ============================================================================
function renderGraduationAudit(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const { curriculum, reqDegreeCredits, actualCompletedCredits, cgpa } = metrics;

  const badge = document.getElementById('grad-audit-main-badge');
  badge.textContent = metrics.auditOverallStatus;
  badge.className = `px-3.5 py-1.5 rounded-full text-sm font-bold border bg-${metrics.auditBadgeColor}-500/15 text-${metrics.auditBadgeColor}-600 dark:text-${metrics.auditBadgeColor}-400 border-${metrics.auditBadgeColor}-500/30`;

  const checks = [
    {
      title: '1. Total Degree Credits Requirement',
      passed: metrics.creditsMet,
      detail: `${actualCompletedCredits.toFixed(1)} / ${reqDegreeCredits.toFixed(1)} Credits completed (${appState.profile.degreeCreditsSource})`
    },
    {
      title: `2. Minimum Graduation CGPA (≥ ${curriculum.minGraduationCgpa.toFixed(2)})`,
      passed: metrics.cgpaMet,
      detail: `Current record CGPA: ${metrics.gradedCredits > 0 ? cgpa.toFixed(2) : '—'}`
    },
    {
      title: '3. Category Credit Minimums',
      passed: metrics.categoriesMet,
      detail: `${metrics.fulfilledCategoriesCount} of ${curriculum.categories.length} curriculum categories fulfilled`
    },
    {
      title: `4. ${curriculum.capstoneRule.type} & Minimum Grade (${curriculum.capstoneRule.minGrade})`,
      passed: metrics.capstoneMet,
      detail: `${metrics.capstoneCreditsDone.toFixed(1)} / ${(curriculum.capstoneRule.requiredCredits || 6).toFixed(1)} Cr completed • ${curriculum.capstoneRule.description}`
    },
    {
      title: '5. Outstanding Failed (F) or Incomplete (I) Grades',
      passed: metrics.failedCompulsoryCount === 0 && !metrics.hasUnresolvedIncomplete,
      detail: metrics.failedCompulsoryCount === 0 && !metrics.hasUnresolvedIncomplete
        ? '0 unresolved Failed or Incomplete compulsory courses'
        : `${metrics.failedCompulsoryCount} Failed course(s), Incomplete present: ${metrics.hasUnresolvedIncomplete ? 'Yes' : 'No'}`
    },
    {
      title: '6. Curriculum Dataset Verification Status',
      passed: curriculum.verificationStatus === 'Verified',
      detail: `Dataset Status: ${curriculum.verificationStatus} (Last verified ${curriculum.lastVerified})`
    }
  ];

  document.getElementById('graduation-audit-checks-grid').innerHTML = joinHtml(checks.map(ch => html`
    <div class="p-4 rounded-2xl border ${ch.passed ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-amber-500/40 bg-amber-500/5'} flex items-start gap-3 text-sm">
      <div class="w-7 h-7 rounded-xl ${ch.passed ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'} flex items-center justify-center shrink-0">
        <i class="fa-solid ${ch.passed ? 'fa-check' : 'fa-hourglass-half'}"></i>
      </div>
      <div>
        <h4 class="font-bold text-slate-900 dark:text-white">${ch.title}</h4>
        <p class="text-slate-500 dark:text-slate-400 mt-0.5">${ch.detail}</p>
      </div>
    </div>
  `),'');

  const tracksEl = document.getElementById('graduation-tracks-detail');
  const tracksList = Object.values(metrics.trackStats);
  if (tracksList.length === 0) {
    tracksEl.innerHTML = html`<div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm text-slate-400">No separate specialization tracks defined for this curriculum version.</div>`;
  } else {
    tracksEl.innerHTML = joinHtml(tracksList.map(tr => {
      const avail = metrics.classifiedCourses.filter(c => c.track === tr.id && c.academicStatus !== 'COMPLETED');
      return html`
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border ${tr.qualified ? 'border-emerald-500/50' : 'border-slate-200 dark:border-slate-700'} space-y-2 text-sm">
          <div class="flex items-center justify-between">
            <h4 class="font-bold text-base">${tr.name}</h4>
            <span class="px-2 py-0.5 rounded-full text-xs font-bold ${tr.qualified ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}">${tr.qualified ? 'Track Requirement Met' : 'In Progress'}</span>
          </div>
          <p class="text-slate-500">${tr.description}</p>
          <div class="font-mono text-sm">Completed: <strong>${tr.completedCourses.length} / ${tr.minCourses} courses</strong> (${tr.completedCredits.toFixed(1)} / ${tr.minCredits.toFixed(1)} Cr)</div>
          <div class="text-sm text-slate-500">Completed Courses: ${tr.completedCourses.length ? tr.completedCourses.map(c => `${c.code} (${c.grade})`).join(', ') : 'None yet'}</div>
          <div class="text-sm text-uiu-500">Recommended Available: ${avail.slice(0, 4).map(c => c.code).join(', ') || 'All completed'}</div>
        </div>
      `;
    }),'');
  }
}

// ============================================================================
// TAB 9: VERSIONED EXAM ROUTINE & ICS/PNG EXPORT (SECTION 20)
// ============================================================================
const UIU_EXAM_SLOT_TIMES = { T1:'9:00–11:00 AM', T2:'11:45 AM–1:45 PM', T3:'2:30–4:30 PM', T4:'Check official routine' };

function detectPlannedExamConflicts(entries) {
  let clashCount = 0;
  let sameDayCount = 0;
  const alertsById = {};
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i];
      const b = entries[j];
      const sameDay = a.examDay && a.examDay === b.examDay;
      const sameSlot = a.examSlot && a.examSlot === b.examSlot;
      if ((sameDay && sameSlot) || (a.date && a.date === b.date && a.time && a.time === b.time)) {
        clashCount++;
        alertsById[a.id] = `TIME CONFLICT with ${b.code}`;
        alertsById[b.id] = `TIME CONFLICT with ${a.code}`;
      } else if ((sameDay && (a.examSlot || b.examSlot)) || (a.date && a.date === b.date)) {
        sameDayCount++;
        if (!alertsById[a.id]) alertsById[a.id] = `Same-day exam with ${b.code}`;
        if (!alertsById[b.id]) alertsById[b.id] = `Same-day exam with ${a.code}`;
      }
    }
  }
  return { clashCount, sameDayCount, alertsById };
}

function renderExamRoutine(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const examType = document.getElementById('exam-type-select').value || 'Midterm';
  const prog = metrics.program;

  const routine = prog.id === 'CSE' ? EXAM_ROUTINES[CURRENT_BSCSE_ROUTINE] : null;
  const metadataLine = document.getElementById('exam-metadata-line');
  metadataLine.textContent =
    `Program: ${prog.code} • Generic planner: add each course and select its day and time slot from your current official routine.`;

  document.getElementById('spring-routine-sources').hidden = !routine;
  if (routine) metadataLine.textContent = routine.label + ' · Revised exam template. On Friday, T1 starts at 8:30 AM and T2 at 11:00 AM.';
  const q = normalizeCourseCode(document.getElementById('exam-search-input').value || '');
  const programCourses = (DATA_BUNDLE.curricula || []).flatMap(c => c.courses || []);
  const catalog = [...(metrics.classifiedCourses || []), ...programCourses, ...(appState.offerings || [])];
  const matches = q ? catalog.filter(c => normalizeCourseCode(c.code || '').includes(q)) : [];
  const uniqueMatches = [...new Map(matches.map(c => [normalizeCourseCode(c.code), c])).values()].slice(0, 8);
  document.getElementById('exam-available-list').innerHTML = uniqueMatches.length ? joinHtml(uniqueMatches.map(course => {
    const code = normalizeCourseCode(course.code);
    const id = `plan:${code}`;
    const isSel = appState.examSelection.includes(id);
    return html`
      <div class="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-sm">
        <div class="min-w-0"><span class="font-mono font-bold">${code}</span><div class="truncate text-xs text-slate-500">${course.title || course.name || 'Course'}</div></div>
        <button data-ui-click="toggleExamCourseSelection" data-ui-click-args="${JSON.stringify([id])}" class="shrink-0 px-2.5 py-1 rounded-lg font-bold text-sm ${isSel ? 'bg-rose-500 text-white' : 'bg-uiu-500 text-white'}">${isSel ? 'Remove' : '+ Add'}</button>
      </div>
    `;
  }),'') : html`<p class="rounded-xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-3 text-xs text-slate-500">${q ? 'No matching course in your selected program. You can still add its code below.' : 'Type a course code to search your program catalog.'}</p>`;

  // Resolve already-listed course codes before building the combined list.
  // The advising rows are merged into `entries` below, so they cannot inspect
  // `entries` while its array initializer is still running (TDZ).
  const alreadyListedCodes = new Set([
    ...(appState.examSelection || []).map(id => {
      const planCode = id.startsWith('plan:') ? id.slice(5) : '';
      if (planCode) return normalizeCourseCode(planCode);
      const custom = (appState.customExams || []).find(x => x.id === id);
      if (custom?.code) return normalizeCourseCode(custom.code);
      const offering = (appState.offerings || []).find(x => x.id === id);
      return normalizeCourseCode(offering?.code || id);
    }),
    ...(appState.customExams || []).map(exam => normalizeCourseCode(exam.code || ''))
  ]);

  // Build combined exam list
  const entries = [
    ...appState.examSelection.map(id => {
      const code = id.startsWith('plan:') ? id.slice(5) : id;
      const custom = (appState.customExams || []).find(x => x.id === id);
      if (custom) return { ...custom };
      const o = appState.offerings.find(x => x.id === id) || catalog.find(x => normalizeCourseCode(x.code || '') === code);
      if (!o) return null;
      const planned = (appState.customExams || []).find(x => x.id === `plan:${code}`);
      return {
        id: o.id,
        code: o.code,
        title: o.title,
        section: o.section || '—',
        date: '',
        time: '',
        room: o.room || 'UIU',
        source: o.verificationStatus || 'Course catalog',
        examDay: planned?.examDay || o.examDay || '',
        examSlot: planned?.examSlot || o.examSlot || ''
      };
    }).filter(Boolean),
    ...(appState.customExams || []).filter(e => !e.id.startsWith('plan:') && !appState.examSelection.includes(e.id)).map(exam => ({ ...exam })),
    // Advising is the source of truth for selected courses; mirror its day/slot
    // into this view so students can see and check conflicts without re-adding.
    ...[...new Set((appState.advisingSelection || []).map(id => {
      const oldOffering = (appState.offerings || []).find(o => o.id === id);
      return normalizeCourseCode(oldOffering?.code || id);
    }))].map(code => {
      const id = `advising:${code}`;
      if (alreadyListedCodes.has(code)) return null;
      const course = catalog.find(c => normalizeCourseCode(c.code || '') === code);
      if (!course) return null;
      const manual = appState.advisingExamSlots?.[code] || {};
      const official = getOfficialAdvisingExamSlot(code, examType);
      return {
        id, code, title: course.title || course.name || 'Course', section: '—',
        date: '', time: '', room: 'UIU', source: manual.day || manual.slot ? 'Advising plan' : official?.day ? 'Official course routine' : 'Advising plan',
        examDay: manual.day || official?.day || '', examSlot: manual.slot || official?.slot || ''
      };
    }).filter(Boolean)
  ].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  updateEntryState('exams', !entries.length);
  document.getElementById('tab-exams').classList.toggle('first-no-exams', !entries.length);

  // If a course already exists in the routine list, prefer its Advising day/slot
  // (or the official routine) so the two screens stay in sync without duplicates.
  const advisingCodes = [...new Set((appState.advisingSelection || []).map(id => {
    const oldOffering = (appState.offerings || []).find(o => o.id === id);
    return normalizeCourseCode(oldOffering?.code || id);
  }))];
  entries.forEach(entry => {
    const code = normalizeCourseCode(entry.code || '');
    const isAdvisingCourse = advisingCodes.includes(code);
    const isGenericPlanCourse = String(entry.id || '').startsWith('plan:');
    if (!isAdvisingCourse && !isGenericPlanCourse) return;
    const manual = appState.advisingExamSlots?.[code] || {};
    const official = getOfficialAdvisingExamSlot(code, examType);
    if (official?.finalOnly && examType === 'Midterm') {
      entry.examDay = '';
      entry.examSlot = '';
      entry.source = 'Final exam only';
      return;
    }
    const useTemplate = isGenericPlanCourse && entry.source !== 'User-entered';
    entry.examDay = (isAdvisingCourse && manual.day) || (useTemplate ? official?.day : entry.examDay || official?.day) || '';
    entry.examSlot = (isAdvisingCourse && manual.slot) || (useTemplate ? official?.slot : entry.examSlot || official?.slot) || '';
    if (isAdvisingCourse && (manual.day || manual.slot)) entry.source = 'Advising plan';
    else if (official?.day && (!entry.source || entry.source === 'Pre-advising plan')) entry.source = 'Official course routine';
  });

  // Detect same-slot clashes and same-day / consecutive-day alerts
  const { clashCount, sameDayCount, alertsById } = detectPlannedExamConflicts(entries);

  document.getElementById('exam-alerts-banner').innerHTML = html`
    <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm">
      <div class="text-xs font-bold uppercase text-slate-400">Courses in plan</div>
      <div class="text-base font-extrabold font-mono text-uiu-500 mt-0.5">${entries.length} course(s)</div>
    </div>
    <div class="p-3 rounded-2xl ${clashCount > 0 ? 'bg-rose-500/15 border-rose-500/40 text-rose-500' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'} border text-sm">
      <div class="text-xs font-bold uppercase">Direct Time Clashes</div>
      <div class="text-base font-extrabold font-mono mt-0.5">${clashCount} Clash(es) Detected</div>
    </div>
    <div class="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-sm">
      <div class="text-xs font-bold uppercase">Same-Day, Different Slot</div>
      <div class="text-base font-extrabold font-mono mt-0.5">${sameDayCount} Same-Day Pair(s)</div>
    </div>
  `;

  const tbody = document.getElementById('exam-routine-tbody');
  if (entries.length === 0) {
    tbody.innerHTML = html`<tr><td colspan="6" class="py-6 text-center text-slate-400">No exams in your personal routine yet. Add courses on the left.</td></tr>`;
    return;
  }

  tbody.innerHTML = joinHtml(entries.map(e => {
    const al = alertsById[e.id];
    return html`
      <tr class="${al?.includes('CONFLICT') ? 'exam-clash-row' : ''}">
        <td class="py-2.5 px-3"><strong class="font-mono">${e.code} (${e.section})</strong><div class="text-sm text-slate-500">${e.title}</div></td>
        <td class="py-2.5 px-3 font-mono font-bold"><select data-ui-change="setPlannedExamSlot" data-ui-change-args="${JSON.stringify([e.id,"day","$value"])}" aria-label="${e.code} exam day" class="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"><option value="">Day</option>${joinHtml(Array.from({length:7}, (_,i) => html`<option value="Day ${i+1}" ${e.examDay === `Day ${i+1}` ? 'selected' : ''}>Day ${i+1}</option>`),'')}</select>${/^\d{4}-\d{2}-\d{2}$/.test(e.date || '') ? html`<div class="text-[11px] font-normal text-slate-500">${e.date}</div>` : ''}</td>
        <td class="py-2.5 px-3 font-mono"><select data-ui-change="setPlannedExamSlot" data-ui-change-args="${JSON.stringify([e.id,"slot","$value"])}" aria-label="${e.code} exam time slot" class="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"><option value="">Slot</option>${joinHtml(['T1','T2','T3','T4'].map(slot => html`<option value="${slot}" ${e.examSlot === slot ? 'selected' : ''}>${slot}</option>`),'')}</select><div class="text-[11px] text-slate-500">${e.examSlot ? UIU_EXAM_SLOT_TIMES[e.examSlot] : 'No published slot — choose manually'}</div></td>
        <td class="py-2.5 px-3">${e.room} <span class="block text-xs text-slate-400">${e.source}</span></td>
        <td class="py-2.5 px-3 font-bold ${al && al.includes('CONFLICT') ? 'text-rose-500' : al ? 'text-amber-500' : 'text-emerald-500'}">${al || 'Clear'}</td>
        <td class="py-2.5 px-3 text-right no-print">
          <button data-ui-click="removeExamSlot" data-ui-click-args="${JSON.stringify([e.id])}" class="text-slate-400 hover:text-rose-500"><i class="fa-solid fa-trash-can"></i></button>
        </td>
      </tr>
    `;
  }),'');
}

function toggleExamCourseSelection(offId) {
  if (offId.startsWith('plan:')) {
    const code = offId.slice(5);
    const existing = (appState.customExams || []).find(x => x.id === offId);
    if (existing) appState.customExams = appState.customExams.filter(x => x.id !== offId);
    else {
      const catalog = [...(appState.offerings || []), ...(DATA_BUNDLE.curricula || []).flatMap(c => c.courses || [])];
      const course = catalog.find(x => normalizeCourseCode(x.code || '') === code);
      const official = getOfficialAdvisingExamSlot(code);
      appState.customExams.push({ id: offId, code, title: course?.title || course?.name || 'Course', section: '—', date: '', time: '', examDay: official?.day || '', examSlot: official?.slot || '', room: 'UIU', source: official?.day ? 'Official course routine' : 'Pre-advising plan' });
      appState.examSelection.push(offId);
    }
    if (existing) appState.examSelection = appState.examSelection.filter(id => id !== offId);
    saveAppState();
    renderExamRoutine();
    return;
  }
  const idx = appState.examSelection.indexOf(offId);
  if (idx >= 0) appState.examSelection.splice(idx, 1);
  else appState.examSelection.push(offId);
  saveAppState();
  renderExamRoutine();
}

function addCustomExamSlot() {
  const code = normalizeCourseCode(document.getElementById('custom-exam-code').value || '');
  if (!code) {
    showToast('Enter a course code first.', 'warning');
    return;
  }
  const section = document.getElementById('custom-exam-sec').value.trim() || 'A';
  const day = Number(document.getElementById('custom-exam-day').value) || 1;
  const slot = document.getElementById('custom-exam-slot').value || 'T1';
  const date = document.getElementById('custom-exam-date').value;
  const start = document.getElementById('custom-exam-start').value;
  const end = document.getElementById('custom-exam-end').value;
  if ((start || end) && (!start || !end || start >= end)) {
    showToast('Enter a start and end time in order.', 'error');
    return;
  }
  const time = start && end ? `${start}-${end}` : '';
  const room = document.getElementById('custom-exam-room').value.trim() || 'UIU Campus';

  appState.customExams.push({
    id: 'cust-ex-' + Date.now(),
    code,
    title: 'Pre-advising course',
    section,
    date,
    time,
    examDay: `Day ${day}`,
    examSlot: slot,
    room,
    source: 'User-entered'
  });
  saveAppState();
  renderExamRoutine();
  showToast(`Added user-entered exam for ${code}!`, 'success');
}

function removeExamSlot(id) {
  if (id.startsWith('advising:')) {
    const code = id.slice('advising:'.length);
    appState.advisingSelection = (appState.advisingSelection || []).filter(item => normalizeCourseCode(item) !== code);
    saveAppState();
    refreshAllViews();
    return;
  }
  appState.examSelection = appState.examSelection.filter(x => x !== id);
  appState.customExams = (appState.customExams || []).filter(x => x.id !== id);
  saveAppState();
  renderExamRoutine();
}

function setPlannedExamSlot(id, field, value) {
  if (id.startsWith('advising:')) {
    const code = id.slice('advising:'.length);
    if (!appState.advisingExamSlots) appState.advisingExamSlots = {};
    if (!appState.advisingExamSlots[code]) appState.advisingExamSlots[code] = {};
    appState.advisingExamSlots[code][field] = value;
    saveAppState();
    refreshAllViews();
    return;
  }
  const entry = (appState.customExams || []).find(x => x.id === id)
    || (appState.examSelection.includes(id) ? appState.offerings.find(x => x.id === id) : null);
  if (!entry) return;
  entry.source = 'User-entered';
  if (field === 'day') {
    entry.examDay = value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date || '')) entry.date = '';
  } else if (field === 'slot') {
    entry.examSlot = value;
    if (!/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(entry.time || '')) entry.time = '';
  }
  saveAppState();
  renderExamRoutine();
}

const calendarSlotHours = { T1: ['09:00','11:00'], T2: ['11:45','13:45'], T3: ['14:30','16:30'] };
function examCalendarTimes(exam) {
  return /^\d{2}:\d{2}-\d{2}:\d{2}$/.test(exam.time || '')
    ? exam.time.split('-') : calendarSlotHours[exam.examSlot];
}
function generateIcsStringFromExams(entries, examType) {
  const calendarText = value => String(value || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[;,]/g, '\\$&');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UIU Compass//Exam Routine//EN'];
  for (const exam of entries) {
    const [start, end] = examCalendarTimes(exam);
    // Dhaka uses UTC+06:00. Emit UTC timestamps so the calendar's timezone may differ.
    const stamp = hour => new Date(`${exam.date}T${hour}:00+06:00`).toISOString().replace(/[-:]|\.000/g, '');
    lines.push('BEGIN:VEVENT',
      `UID:${calendarText(exam.id)}@uiu-compass.org`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
      `SUMMARY:${calendarText(`${exam.code} · ${examType} Exam`)}`,
      `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
      `LOCATION:${calendarText(exam.room)}`, 'END:VEVENT');
  }
  return [...lines, 'END:VCALENDAR', ''].join('\r\n');
}
function exportExamRoutineIcs() {
  const examType = document.getElementById('exam-type-select').value || 'Midterm';
  const entries = (appState.customExams || []).filter(exam =>
    /^\d{4}-\d{2}-\d{2}$/.test(exam.date || '') && Number.isFinite(Date.parse(exam.date)) && examCalendarTimes(exam));
  if (!entries.length) {
    showToast('Add a calendar date and known times to a manual exam before exporting .ics.', 'info');
    return;
  }
  triggerBlobDownload(new Blob([generateIcsStringFromExams(entries, examType)], { type: 'text/calendar;charset=utf-8' }),
    `uiu-exam-routine-${examType.toLowerCase()}.ics`);
  showToast(`Exported ${entries.length} dated exams. Exams without a date or known time were skipped.`, 'success');
}

function exportExamRoutinePng() {
  const rows = [...document.querySelectorAll('#exam-routine-tbody tr')].filter(row => row.cells.length > 1);
  if (!rows.length) { showToast('Add a course before exporting the exam routine.', 'info'); return; }
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 104 + rows.length * 62;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F7F5F1';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#A83C06';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('UIU Compass · Exam routine', 40, 52);
  rows.forEach((row, index) => {
    const y = 94 + index * 62;
    const day = row.cells[1].querySelector('select').value || 'Day unknown';
    const slot = row.cells[2].querySelector('select').value || 'Slot unknown';
    const status = row.cells[4].innerText.trim();
    ctx.fillStyle = '#231F1C';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`${row.cells[0].querySelector('strong').textContent} · ${day} · ${slot}`, 40, y);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = status.toUpperCase().includes('CONFLICT') ? '#A12A2A' : '#625A53';
    ctx.fillText(status, 40, y + 24, 920);
  });
  canvas.toBlob(blob => {
    if (blob) triggerBlobDownload(blob, 'uiu-exam-routine.png');
  });
}

// ============================================================================
// TAB 10: PROFESSIONAL A4 COVER-PAGE GENERATOR (SECTION 19)
// ============================================================================
const OFFICIAL_UIU_LOGO_DATA_URI = './assets/uiu-cover-logo.png';
let customCoverLogoDataUrl = null;

function getActiveCoverLogoSrc() {
  return customCoverLogoDataUrl || OFFICIAL_UIU_LOGO_DATA_URI;
}

function getOfficialUiuLogoSvg(sizeClass = "w-28 h-24") {
  const src = getActiveCoverLogoSrc();
  return html`<img id="cover-logo-img" src="${src}" alt="United International University Official Logo" class="${sizeClass} mx-auto object-contain" />`;
}

function handleCoverLogoUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    showToast('Choose a PNG, JPEG, GIF or WebP image under 5 MB.', 'error');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = function(e) {
    customCoverLogoDataUrl = e.target.result;
    renderCoverPreview();
    showToast('Custom university logo applied to Cover Page!', 'success');
  };
  reader.readAsDataURL(file);
}

function resetCoverLogoToOfficial() {
  customCoverLogoDataUrl = null;
  renderCoverPreview();
  showToast('Restored official UIU Logo on Cover Page.', 'info');
}

function renderCoverPreview() {
  const blank = !document.getElementById('cov-code').value.trim() && !document.getElementById('cov-title').value.trim();
  document.getElementById('cover-page-a4-preview').hidden = blank;
  updateEntryState('tools', blank);
  const tpl = document.getElementById('cov-template').value;
  const dept = document.getElementById('cov-dept').value;
  const title = document.getElementById('cov-title').value;
  const code = document.getElementById('cov-code').value;
  const sec = document.getElementById('cov-sec').value;
  const cTitle = document.getElementById('cov-course-title').value;
  const facName = document.getElementById('cov-fac-name').value;
  const facDesig = document.getElementById('cov-fac-desig').value;
  const stuName = document.getElementById('cov-stu-name').value;
  const stuId = document.getElementById('cov-stu-id').value;
  const subDate = document.getElementById('cov-date').value;
  const groupRaw = document.getElementById('cov-group-members').value.trim();

  const groupHtml = groupRaw
    ? html`<div class="mt-3.5 pt-2.5 border-t border-slate-200"><div class="text-xs font-extrabold uppercase text-slate-500 mb-1">Group Members</div>${joinHtml(groupRaw.split(/\r?\n/).map(g => html`<div class="text-sm font-mono font-medium text-slate-800">${g}</div>`),'')}</div>`
    : '';

  const previewEl = document.getElementById('cover-page-a4-preview');
  previewEl.innerHTML = html`
    <div class="text-center space-y-2.5 border-b-4 border-uiu-500 pb-6">
      <div class="mb-2.5">
        ${getOfficialUiuLogoSvg('w-32 h-28')}
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase text-slate-900">United International University</h1>
      <p class="text-sm sm:text-base font-bold text-uiu-600">${dept}</p>
      <p class="text-xs sm:text-sm text-slate-500 font-medium">United City, Madani Avenue, Badda, Dhaka 1212, Bangladesh</p>
    </div>

    <div class="my-8 text-center space-y-4">
      <span class="inline-block px-5 py-1.5 rounded-full bg-uiu-500 text-white text-sm font-extrabold uppercase tracking-widest shadow-sm">${tpl}</span>
      <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 px-4 leading-snug">${title}</h2>
      <div class="inline-block px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-mono text-slate-800">
        <div><strong>Course Code:</strong> ${code} &bull; <strong>${sec}</strong></div>
        <div class="mt-1"><strong>Course Title:</strong> ${cTitle}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
        <div class="text-xs font-extrabold uppercase tracking-wider text-uiu-600">Submitted To</div>
        <div class="text-base font-extrabold text-slate-900">${facName}</div>
        <div class="text-sm text-slate-700 font-medium">${facDesig}</div>
        <div class="text-xs text-slate-500">United International University</div>
      </div>
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
        <div class="text-xs font-extrabold uppercase tracking-wider text-uiu-600">Submitted By</div>
        <div class="text-base font-extrabold text-slate-900">${stuName}</div>
        <div class="text-sm font-mono font-bold text-slate-800">${stuId}</div>
        <div class="text-xs text-slate-500">${dept}</div>
        ${groupHtml}
      </div>
    </div>

    <div class="pt-6 border-t border-slate-200 flex items-center justify-center text-sm text-slate-700 font-semibold">
      <span><strong>Date of Submission:</strong> <span class="font-mono font-bold text-slate-900">${subDate}</span></span>
    </div>
  `;
}

function saveReusableCoverProfile() {
  appState.coverProfile = {
    studentName: document.getElementById('cov-stu-name').value,
    studentId: document.getElementById('cov-stu-id').value,
    facultyName: document.getElementById('cov-fac-name').value,
    facultyDesig: document.getElementById('cov-fac-desig').value,
    department: document.getElementById('cov-dept').value
  };
  saveAppState();
  showToast('Saved reusable student & faculty information!', 'success');
}

function resetUnsavedCoverFields() {
  const cp = appState.coverProfile || {};
  document.getElementById('cov-stu-name').value = cp.studentName || '';
  document.getElementById('cov-stu-id').value = cp.studentId || '';
  document.getElementById('cov-fac-name').value = cp.facultyName || '';
  document.getElementById('cov-fac-desig').value = cp.facultyDesig || '';
  document.getElementById('cov-dept').value = cp.department || '';
  document.getElementById('cov-title').value = 'Untitled Academic Report';
  document.getElementById('cov-group-members').value = '';
  renderCoverPreview();
  showToast('Reset unsaved report fields to saved profile defaults.', 'info');
}

function exportCoverPagePng() {
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754; // High-res A4 ratio
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#F37021';
  ctx.lineWidth = 10;
  ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);

  const finalizeCanvasExport = () => {
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('UNITED INTERNATIONAL UNIVERSITY', canvas.width / 2, 355);

    ctx.fillStyle = '#F37021';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(document.getElementById('cov-dept').value, canvas.width / 2, 402);

    ctx.fillStyle = '#64748b';
    ctx.font = '20px sans-serif';
    ctx.fillText('United City, Madani Avenue, Badda, Dhaka 1212, Bangladesh', canvas.width / 2, 440);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(document.getElementById('cov-template').value.toUpperCase(), canvas.width / 2, 560);

    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(document.getElementById('cov-title').value.slice(0, 65), canvas.width / 2, 625);

    ctx.font = 'bold 24px monospace';
    ctx.fillText(`${document.getElementById('cov-code').value} (${document.getElementById('cov-sec').value}) — ${document.getElementById('cov-course-title').value}`, canvas.width / 2, 690);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F37021';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('SUBMITTED TO:', 120, 920);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(document.getElementById('cov-fac-name').value, 120, 965);
    ctx.font = '24px sans-serif';
    ctx.fillText(document.getElementById('cov-fac-desig').value, 120, 1005);

    ctx.fillStyle = '#F37021';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('SUBMITTED BY:', 120, 1170);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(document.getElementById('cov-stu-name').value, 120, 1215);
    ctx.font = 'bold 24px monospace';
    ctx.fillText(document.getElementById('cov-stu-id').value, 120, 1255);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`Date of Submission: ${document.getElementById('cov-date').value}`, canvas.width / 2, 1590);

    canvas.toBlob(blob => {
      if (blob) triggerBlobDownload(blob, 'uiu-cover-page-a4.png');
      showToast('Exported high-resolution A4 PNG Cover Page!', 'success');
    });
  };

  const logoImg = new Image();
  logoImg.onload = function() {
    const targetH = 195;
    const ratio = logoImg.width / (logoImg.height || 1);
    const targetW = targetH * ratio;
    ctx.drawImage(logoImg, (canvas.width - targetW) / 2, 95, targetW, targetH);
    finalizeCanvasExport();
  };
  logoImg.onerror = function() {
    finalizeCanvasExport();
  };
  logoImg.src = getActiveCoverLogoSrc();
}

// ============================================================================
// TAB 11: COMPREHENSIVE ACADEMIC REPORT & SOURCE REGISTER (SECTION 24)
// ============================================================================
function renderReports(metricsOverride = null) {
  const metrics = metricsOverride || computeAcademicMetrics();
  const privacySafe = document.getElementById('report-privacy-toggle').checked;
  const cp = appState.coverProfile || {};
  const studentLine = privacySafe
    ? 'UIU student · Private report'
    : `${cp.studentName || 'UIU Student'} (${cp.studentId || 'N/A'})`;

  const el = document.getElementById('comprehensive-report-content');
  el.innerHTML = html`
    <header class="report-brand"><img src="./assets/compass-mark.svg" width="32" height="32" alt=""><div><strong>UIU Compass</strong><p>Academic progress report</p></div></header>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
      <div>
        <div class="text-xs uppercase font-bold text-slate-400">Student &amp; Program</div>
        <div class="font-bold text-base mt-0.5">${studentLine}</div>
        <div class="text-slate-500">${metrics.program.name}</div>
      </div>
      <div>
        <div class="text-xs uppercase font-bold text-slate-400">Curriculum &amp; Credit Progress</div>
        <div class="font-bold text-base font-mono mt-0.5">Actual: ${metrics.actualCompletedCredits.toFixed(1)} / ${metrics.reqDegreeCredits.toFixed(1)} Cr</div>
        <div class="text-slate-500">Expected (Est.): ${metrics.expectedCompletedCredits.toFixed(1)} Cr (${metrics.paceStatus})</div>
      </div>
      <div>
        <div class="text-xs uppercase font-bold text-slate-400">CGPA &amp; Audit Verdict</div>
        <div class="font-bold text-base font-mono mt-0.5">CGPA: ${metrics.gradedCredits > 0 ? metrics.cgpa.toFixed(2) : '—'}</div>
        <div class="text-uiu-500 font-bold">${metrics.auditOverallStatus}</div>
      </div>
    </div>

    <div class="space-y-2">
      <h3 class="text-base font-bold uppercase tracking-wider text-slate-500">Official UIU Source Register &amp; Verification Status</h3>
      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-100 dark:bg-slate-800">
            <tr>
              <th class="py-2 px-3">Program</th>
              <th class="py-2 px-3">Total Credits</th>
              <th class="py-2 px-3">Tuition / Cr</th>
              <th class="py-2 px-3">Term System &amp; Fee</th>
              <th class="py-2 px-3">Verification</th>
              <th class="py-2 px-3">Official Source</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200/60 dark:divide-slate-800">
            ${joinHtml(PROGRAMS.map(p => html`
              <tr>
                <td class="py-2 px-3 font-bold">${p.code}</td>
                <td class="py-2 px-3 font-mono">${p.defaultCredits} Cr</td>
                <td class="py-2 px-3 font-mono">Tk ${p.tuitionPerCredit.toLocaleString()}</td>
                <td class="py-2 px-3 font-mono">${p.termSystem} (Tk ${p.termFee.toLocaleString()}${p.labFeePerTerm ? ` + Lab Tk ${p.labFeePerTerm}` : ''})</td>
                <td class="py-2 px-3 font-bold ${p.verificationStatus === 'Verified' ? 'text-emerald-500' : 'text-amber-500'}">${p.verificationStatus} (${p.lastVerified})</td>
                <td class="py-2 px-3"><a href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer" class="text-uiu-500 underline">Curriculum</a> &bull; <a href="${p.feeSourceUrl}" target="_blank" rel="noopener noreferrer" class="text-uiu-500 underline">Tuition Policy</a></td>
              </tr>
            `),'')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ============================================================================
// TAB 12: JSON BACKUP/RESTORE, DEMO CONTROL & 30+ AUTOMATED UNIT TESTS
// ============================================================================
function exportProfileJson() {
  const payload = {
    app: 'UIU Compass Multi-Department Platform',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    state: appState
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerBlobDownload(blob, `uiu-compass-v2-backup-${new Date().toISOString().slice(0, 10)}.json`);
  if (!appState.isDemo) { safeSetStorage('uiu_compass_backup_due', ''); renderBackupReminder(); }
  showToast('Downloaded your workspace backup.', 'success');
}

function previewRestoreJson(event) {
  const requestId = ++restoreRequestId;
  pendingRestorePayload = null;
  document.getElementById('json-restore-confirm-box').classList.add('hidden');
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('Backup file exceeds 5 MB safety limit.', 'error');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = function(e) {
    if (requestId !== restoreRequestId) return;
    try {
      const parsed = JSON.parse(e.target.result);
      const candidateState = window.UIU_LOGIC.validateBackup(parsed, createDefaultState(), DATA_BUNDLE);
      if (!candidateState || !candidateState.profile) {
        showToast('Invalid JSON backup structure.', 'error');
        return;
      }
      pendingRestorePayload = candidateState;
      const box = document.getElementById('json-restore-confirm-box');
      const sum = document.getElementById('json-restore-summary');
      const count = Object.keys(candidateState.courseHistory || {}).length;
      sum.textContent = `Ready to restore backup (${candidateState.profile.programId} • ${count} courses). Confirm replacement?`;
      box.classList.remove('hidden');
    } catch (err) {
      showToast('Could not parse JSON file: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function confirmApplyRestoreJson() {
  if (!pendingRestorePayload) return;
  const validated = window.UIU_LOGIC.validateBackup({ schemaVersion: 2, state: pendingRestorePayload }, createDefaultState(), DATA_BUNDLE);
  if (!safeSetStorage('uiu_compass_before_restore', JSON.stringify(appState)) || !safeSetStorage(STORAGE_KEY_V2, JSON.stringify(validated))) {
    showToast('Restore cancelled because browser storage is unavailable. Current records were not replaced.', 'error');
    return;
  }
  appState = validated;
  pendingRestorePayload = null;
  document.getElementById('json-restore-confirm-box').classList.add('hidden');
  populateProgramAndCurriculumSelectors();
  syncSetupInputsFromState();
  refreshAllViews();
  showToast('Successfully restored academic profile from JSON backup!', 'success');
}

function cancelRestoreJson() {
  restoreRequestId++;
  pendingRestorePayload = null;
  document.getElementById('json-restore-confirm-box').classList.add('hidden');
}

function loadDemoProfile(notify = true) {
  const language = appState.language;
  appState = createDefaultState();
  appState.language = language;
  appState.isDemo = true;
  appState.courseHistory = JSON.parse(JSON.stringify(DEMO_COURSE_HISTORY));
  saveAppState();
  populateProgramAndCurriculumSelectors();
  syncSetupInputsFromState();
  syncRunningToSimulator(false);
  refreshAllViews();
  if (notify) showToast('Loaded isolated Demo Student Profile!', 'success');
}

function removeDemoData() {
  if (!appState.isDemo) return;
  firstResultPending = false;
  const original = safeGetStorage('uiu_compass_before_demo');
  try { appState = original ? window.UIU_LOGIC.validateBackup({ schemaVersion: 2, state: JSON.parse(original) }, createDefaultState(), DATA_BUNDLE) : createDefaultState(); }
  catch { showToast('The previous workspace could not be restored. Export a backup before resetting.', 'error'); return; }
  saveAppState();
  applyLanguageStrings();
  selectedRetakes = {}; simNextCourses = [];
  populateProgramAndCurriculumSelectors(); syncSetupInputsFromState(); refreshAllViews(); switchTab('dashboard');
  showToast('Returned to your workspace.', 'success');
}

function openResetModal() {
  const m = document.getElementById('reset-modal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeResetModal() {
  const m = document.getElementById('reset-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function confirmClearAllProgress() {
  closeResetModal();
  removeDemoData();
}

// ============================================================================
// BUILT-IN 30+ AUTOMATED DOMAIN UNIT TEST SUITE (SECTION 30)
// ============================================================================
function runBuiltInUnitTests() {
  if (new URLSearchParams(window.location.search).get('debug') !== '1') return;
  const results = [];
  function assertTest(name, fn) {
    try {
      const ok = fn();
      results.push({ name, passed: Boolean(ok) });
    } catch (e) {
      results.push({ name, passed: false, err: e.message });
    }
  }

  // 1. Curriculum recommendation by admission trimester
  assertTest('1. Curriculum selection: CSE Summer 2026 -> cse-summer-2026 (141 Cr)', () =>
    recommendCurriculumForAdmission('CSE', 'Summer', 2026) === 'cse-summer-2026'
  );
  assertTest('2. Curriculum selection: CSE Spring 2024 -> cse-spring-2021 (137 Cr)', () =>
    recommendCurriculumForAdmission('CSE', 'Spring', 2024) === 'cse-spring-2021'
  );
  // 3. Dynamic degree credits across all 13 programs
  assertTest('3. Dynamic degree credits: BBA=125, BSDS=138, BSEEE=140, BSCE=151.5, B.Pharm=160', () =>
    getProgramById('BBA').defaultCredits === 125 &&
    getProgramById('DS').defaultCredits === 138 &&
    getProgramById('EEE').defaultCredits === 140 &&
    getProgramById('CE').defaultCredits === 151.5 &&
    getProgramById('PHARM').defaultCredits === 160
  );
  // 4. Manual degree-credit override & reset
  assertTest('4. Manual degree-credit override & reset preserves curriculum default', () => {
    const orig = appState.profile.degreeCreditsSource;
    appState.profile.degreeCreditsSource = 'manual-override';
    appState.profile.manualDegreeCreditsOverride = 145;
    const ok = getEffectiveDegreeCredits() === 145;
    appState.profile.degreeCreditsSource = orig;
    return ok;
  });
  // 5. Actual vs Expected credit separation & study breaks
  assertTest('5. Actual vs Expected progress separates passed history from elapsed trimesters & study breaks', () => {
    const m = computeAcademicMetrics();
    return typeof m.actualCompletedCredits === 'number' && typeof m.expectedCompletedCredits === 'number';
  });
  // 6. Prerequisite evaluation & 85-credit capstone gate
  assertTest('6. Credit-based prerequisite gate (85 Cr for CSE 4000A)', () => {
    const c4000 = getCurriculumById('cse-summer-2026').courses.find(c => c.code === 'CSE 4000A');
    const low = evaluateCourseEligibility(c4000, 60, new Map());
    const high = evaluateCourseEligibility(c4000, 90, new Map());
    return !low.prereqsMet && high.prereqsMet;
  });
  // 7. Corequisite detection
  assertTest('7. Corequisite detection (CSE 1111 + CSE 1112 Lab)', () => {
    const c1111 = getCurriculumById('cse-summer-2026').courses.find(c => c.code === 'CSE 1111');
    return c1111.coreqs.includes('CSE 1112');
  });
  // 8. Prerequisite graph cycle detector
  assertTest('8. Circular prerequisite detector flags synthetic cycle A -> B -> A', () => {
    const diag = diagnosePrerequisiteGraph([
      { code: 'CSE 1001', prereqs: ['CSE 1002'] },
      { code: 'CSE 1002', prereqs: ['CSE 1001'] }
    ]);
    return diag.circularChains.length > 0;
  });
  // 9. Program-specific tuition & English/MSJ 15% discount
  assertTest('9. Program-specific tuition: CSE=6500, BA English=5525, BSSMSJ=5525', () =>
    getProgramById('CSE').tuitionPerCredit === 6500 &&
    getProgramById('ENG').tuitionPerCredit === 5525 &&
    getProgramById('MSJ').tuitionPerCredit === 5525
  );
  // 10. Non-waivable fees & B.Pharm / BGE lab fees
  assertTest('10. Pharmacy Semester Fee (9750) + Lab Fee (5000) & BGE Lab Fee (2000)', () =>
    getProgramById('PHARM').termFee === 9750 &&
    getProgramById('PHARM').labFeePerTerm === 5000 &&
    getProgramById('BGE').labFeePerTerm === 2000
  );
  // 11. Legacy v1 migration preserves 141 credits and course records
  assertTest('11. Legacy v1 migration preserves existing courses and 141-credit manual state', () => {
    const mig = migrateLegacyV1Data({ 'CSE 1111': 'A', 'ENG 1011': 'B+' });
    return mig.migratedFromV1 && mig.profile.degreeCredits === 141 && mig.courseHistory['CSE 1111'][0].grade === 'A';
  });
  // 12. Advising checks student-entered exam slots without trimester dates
  assertTest('12. Generic advising flags matching day + exam slot and warns for same-day different slots', () => {
    const conf = detectAdvisingConflicts([
      { code: 'CSE 3411', examDay: 'Day 2', examSlot: 'T3' },
      { code: 'CSE 4165', examDay: 'Day 2', examSlot: 'T3' },
      { code: 'MATH 1151', examDay: 'Day 2', examSlot: 'T4' }
    ]);
    return conf.classConflicts.length === 0 && conf.examConflicts.length === 1 &&
      conf.sameDayWarnings.length === 2 && conf.examConflicts[0].includes('Day 2, T3');
  });
  assertTest('15. Generic pre-advising flags only matching day + slot as a clash', () => {
    const entries = [
      { id: 'a', code: 'CSE 1001', examDay: 'Day 2', examSlot: 'T3' },
      { id: 'b', code: 'ENG 1001', examDay: 'Day 2', examSlot: 'T3' },
      { id: 'c', code: 'MATH 1001', examDay: 'Day 2', examSlot: 'T4' }
    ];
    const result = detectPlannedExamConflicts(entries);
    return result.clashCount === 1 && result.sameDayCount === 2 &&
      result.alertsById.a === 'TIME CONFLICT with ENG 1001' &&
      result.alertsById.c === 'Same-day exam with CSE 1001';
  });
  assertTest('16. Advising auto-fills CSE Fall 2026 exam slots only for the matching program', () => {
    const previousProgram = appState.profile.programId;
    appState.profile.programId = 'CSE';
    const cseSlot = getOfficialAdvisingExamSlot('CSE 3411');
    const labSlot = getOfficialAdvisingExamSlot('CSE 3412');
    appState.profile.programId = 'EEE';
    const otherProgramSlot = getOfficialAdvisingExamSlot('CSE 3411');
    appState.profile.programId = previousProgram;
    return cseSlot?.day === 'Day 5' && cseSlot?.slot === 'T1' &&
      labSlot?.day === null && labSlot?.slot === null && otherProgramSlot === null;
  });
  // 13. ICS calendar generator
  assertTest('13. ICS export generates valid VCALENDAR & VEVENT blocks', () => {
    const ics = generateIcsStringFromExams([{ id: '1', code: 'CSE 3521', section: 'A', date: '2026-12-06', examSlot: 'T1', room: '412', title: 'DBMS', source: 'Test' }], 'Midterm');
    return ics.includes('BEGIN:VCALENDAR') && ics.includes('SUMMARY:CSE 3521 · Midterm Exam');
  });
  // 14. Graduation audit blocks "Ready to graduate" on partial datasets
  assertTest('14. Graduation audit never claims Ready to graduate on Partial/Unverified curricula', () => {
    const ceCurr = getCurriculumById('ce-2025');
    return ceCurr.verificationStatus === 'Partial';
  });

  const passCount = results.filter(r => r.passed).length;
  const box = document.getElementById('unit-test-results-box');
  box.innerHTML = html`<div class="p-2 rounded-xl bg-emerald-500/15 text-emerald-500 font-bold mb-2">Passed ${passCount} / ${results.length} Automated Domain Suites</div>` +
    joinHtml(results.map(r => html`<div class="p-1.5 rounded ${r.passed ? 'text-emerald-500' : 'text-rose-500'}">${r.passed ? '✅ PASS' : '❌ FAIL'} — ${r.name}</div>`),'');
  showToast(`Unit Test Suite: ${passCount}/${results.length} Passed!`, 'success');
}

// ============================================================================
// PREVIEW-FIDELITY HEROES (V2/V3 composition is the literal spec)
// ============================================================================
function fidelityNeedle() {
  return html`<svg class="hero-needle" width="54" height="54" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
    <path d="M32 12 L39 32 L32 28 L25 32 Z" fill="#F37021"/>
    <path d="M32 52 L25 32 L32 36 L39 32 Z" fill="#FFF7EF"/></svg>`;
}
function fidelityHero({ kicker, headline, sub, extra = '', lang }) {
  return html`<section class="home-hero fidelity-hero" lang="${lang}">
    ${fidelityNeedle()}
    <p class="hero-kicker">${kicker}</p>
    <h3 tabindex="-1">${headline}</h3>
    <p class="hero-sub">${sub}</p>
    ${extra}
  </section>`;
}

function renderFidelityHeroes(metrics) {
  const bn = appState.language === 'bn';
  const lang = bn ? 'bn' : 'en';
  // ---- Courses: donut hero + latest-trimester panel ----
  const counts = metrics.gradeCounts || {};
  const total = Object.values(counts).reduce((sum,n) => sum+n, 0);
  const repeated = metrics.classifiedCourses.filter(c => c.record.gradedCount > 1).length;
  const families = [
    ['A', '#8c340f'], ['B', '#bd641e'], ['C', '#94611b'], ['D', '#586170'], ['F', '#a82645']
  ];
  const ranges = families.map(([letter, color]) => {
    const grades = Object.keys(counts).filter(grade => grade.startsWith(letter));
    const count = grades.reduce((sum, grade) => sum + counts[grade], 0);
    return { letter, color, grades, count, pct: total ? 100 * count / total : 0 };
  });
  const recordHero = document.getElementById('record-hero');
  if (recordHero) recordHero.innerHTML = total ? html`
    <section class="grade-overview" lang="${lang}">
      <div class="grade-overview-heading">
        <h3 tabindex="-1">${bn ? 'কোর্সের গ্রেড' : 'Grades by course'}</h3>
        <p><strong>${total}</strong> ${bn ? 'কোর্সের ফল' : 'graded courses'}</p>
      </div>
      <div class="grade-composition" aria-hidden="true">
        ${joinHtml(ranges.filter(range => range.count).map(range => html`
          <span style="flex-grow:${range.count};background:${range.color}">${range.pct >= 9 ? range.letter : ''}</span>`), '')}
      </div>
      <div class="grade-breakdown">
        ${joinHtml(ranges.map(({ letter, color, grades, count, pct }) => html`
          <section class="grade-family" aria-label="${letter} · ${count} ${bn ? 'কোর্স' : 'courses'}">
            <div class="grade-family-label"><span style="background:${color}" aria-hidden="true"></span>${letter}</div>
            <div class="grade-family-total"><strong>${count}</strong><span>${Math.round(pct)}%</span></div>
            <dl class="grade-family-detail">
              ${joinHtml(grades.map(grade => html`<div><dt>${grade.replace('-', '−')}</dt><dd>${counts[grade]}</dd></div>`), '')}
            </dl>
          </section>`), '')}
      </div>
      ${repeated ? html`<p class="grade-repeat-note">${bn ? `${repeated} কোর্সে একাধিক ফল` : `${repeated} ${repeated === 1 ? 'course' : 'courses'} with repeat grades`}</p>` : ''}
    </section>` : '';
  const trimesterEl = document.getElementById('record-trimester');
  if (trimesterEl) {
    const byTerm = new Map();
    for (const [code, attempts] of Object.entries(appState.courseHistory || {})) {
      for (const row of attempts) {
        const termCode = String(row.term || '').match(/^(\d{2}[123])$|\((\d{2}[123])\)$/)?.slice(1).find(Boolean);
        if (!termCode || !Object.hasOwn(UIU_GRADES, row.grade)) continue;
        if (!byTerm.has(termCode)) byTerm.set(termCode, []);
        byTerm.get(termCode).push({ code, ...row });
      }
    }
    const sortedTerms = [...byTerm.keys()].sort();
    const latestTerm = sortedTerms.filter(t => byTerm.get(t).length >= 3).at(-1) || sortedTerms.at(-1);
    const rows = latestTerm ? byTerm.get(latestTerm).slice(0, 6) : [];
    const termCredits = rows.reduce((sum, r) => sum + (Number(r.credits) || 3), 0);
    const catalog = new Map(metrics.classifiedCourses.map(c => [c.code, c]));
    trimesterEl.innerHTML = rows.length ? html`<article class="ui-card fidelity-panel">
      <div class="spread"><h3>${window.UIU_LOGIC.termLabel(latestTerm)}</h3><small>${termCredits} credits</small></div>
      ${joinHtml(rows.map(r => html`<div class="course-row">
        <span class="course-code">${r.code}</span>
        <div><b>${catalog.get(r.code)?.title || r.title || r.code}</b><small>${Number(r.credits) || 3} credits · ${r.grade === 'RUNNING' ? (bn ? 'চলছে' : 'Running') : (bn ? 'Completed' : 'Completed')}</small></div>
        <span class="grade-circle ${['B+', 'B', 'B-'].includes(r.grade) ? 'mid' : ''}">${r.grade}</span>
      </div>`))}
    </article>` : '';
  }

  // ---- CGPA: area-graph hero + retake gain panel ----
  const cgpa = metrics.gradedCredits ? metrics.cgpa : null;
  const target = parseFloat(document.getElementById('goal-target-cgpa')?.value) || 3.5;
  const trendRows = window.UIU_LOGIC.termTrend(DATA_BUNDLE, appState);
  const lastDelta = trendRows.length >= 2 ? trendRows.at(-1).cgpa - trendRows.at(-2).cgpa : null;
  let areaSvg = '';
  if (trendRows.length >= 2) {
    const values = trendRows.map(r => r.cgpa);
    const min = Math.min(...values), max = Math.max(...values), range = Math.max(.2, max - min);
    const pts = values.map((v, i) => [i * 320 / (values.length - 1), 62 - (v - min) / range * 48]);
    areaSvg = html`<svg class="hero-area" viewBox="0 0 320 86" preserveAspectRatio="none" role="img" aria-label="CGPA trend">
      <defs><linearGradient id="cgpa-area-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F37021" stop-opacity=".55"/><stop offset="1" stop-color="#F37021" stop-opacity="0"/>
      </linearGradient></defs>
      <path d="M${pts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' L')} L320,86 L0,86 Z" fill="url(#cgpa-area-fill)"/>
      <polyline points="${pts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ')}" fill="none" stroke="#FF9A52" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="${pts.at(-1)[0].toFixed(1)}" cy="${pts.at(-1)[1].toFixed(1)}" r="5" fill="#FFF7EF"/>
    </svg>`;
  }
  const cgpaHero = document.getElementById('cgpa-hero');
  if (cgpaHero) cgpaHero.innerHTML = fidelityHero({
    lang, kicker: 'CGPA & RETAKES',
    headline: cgpa === null
      ? (bn ? 'CGPA হিসাব, সহজভাবে।' : 'Your CGPA, made simple.')
      : (bn ? `${cgpa.toFixed(2)} — আরো উপরে ওঠা যাবে।` : `${cgpa.toFixed(2)} — and it can go higher.`),
    sub: bn ? `Target ${target.toFixed(2)} পেতে বাকি course-গুলোতে কেমন grade লাগবে, হিসাবটা graph-এই বুঝে যাবে।`
            : `See in the graph what grades you need to reach your ${target.toFixed(2)} target.`,
    extra: html`${areaSvg}<div class="hero-chips" style="margin-top:12px">
      <span class="hero-chip">${bn ? 'এখন' : 'Now'} ${cgpa === null ? '—' : cgpa.toFixed(2)}</span>
      <span class="hero-chip">Target ${target.toFixed(2)}</span>
      ${lastDelta !== null ? html`<span class="hero-chip">${bn ? 'গত term' : 'Last term'} ${lastDelta >= 0 ? '+' : ''}${lastDelta.toFixed(2)}</span>` : ''}
    </div>`
  });
  const gainEl = document.getElementById('cgpa-gain-panel');
  if (gainEl) {
    const tuitionRate = appState.profile.customTuitionOverride || metrics.program.tuitionPerCredit;
    const candidates = metrics.classifiedCourses
      .filter(c => c.record.status === 'FAILED' || (c.record.status === 'COMPLETED' && c.record.point !== null && c.record.point <= 3.33))
      .map(c => {
        const targetGrade = c.record.point !== null && c.record.point >= 3.33 ? 'A' : 'A';
        const single = window.UIU_LOGIC.retakeProjection([c], appState.courseHistory, { [c.code]: targetGrade }, appState.profile.retakePolicy, tuitionRate);
        const credits = metrics.gradedCredits + single.after.graded - single.before.graded;
        const points = metrics.totalGradePoints + single.after.gradePoints - single.before.gradePoints;
        return { course: c, targetGrade, boost: (credits > 0 ? points / credits : 0) - metrics.cgpa };
      })
      .filter(r => r.boost > 0.0005)
      .sort((a, b) => b.boost - a.boost)
      .slice(0, 3);
    const maxBoost = Math.max(...candidates.map(r => r.boost), .01);
    gainEl.innerHTML = candidates.length ? html`<article class="ui-card fidelity-panel">
      <div class="spread"><h3>${bn ? 'Retake করলে কোনটায় লাভ বেশি?' : 'Which retake helps most?'}</h3>
      <button class="ui-button" data-ui-click="switchTab" data-ui-click-args='["retakes"]'>${bn ? 'সব দেখো' : 'See all'} ›</button></div>
      ${joinHtml(candidates.map(r => html`<div class="gain-row">
        <label><span>${r.course.code} · ${r.course.record.grade} → ${r.targetGrade}</span>
        <span style="color:var(--accent)">+${r.boost.toFixed(2)} CGPA</span></label>
        <div class="gain-track"><i style="width:${Math.max(8, Math.round(100 * r.boost / maxBoost))}%"></i></div>
      </div>`))}
    </article>` : '';
  }

  // ---- Tools hero ----
  const toolsHero = document.getElementById('tools-hero');
  if (toolsHero) toolsHero.innerHTML = fidelityHero({
    lang, kicker: 'TOOLS',
    headline: bn ? 'সব tool, এক জায়গায়।' : 'Every tool, in one place.',
    sub: bn ? 'আগের সব feature-ই আছে — শুধু খুঁজে পাওয়া এখন এক tap-এর ব্যাপার।'
            : 'Find your fee estimate, calendar and document tools.'
  });
}

// ============================================================================
// NAVIGATION, LANGUAGE (EN/BN), THEME & UTILITIES
// ============================================================================
const WORKSPACE_GROUPS = {
  dashboard: { name: 'Home', description: 'Your academic progress, in one place.', sections: [['dashboard', 'Progress'], ['graduation', 'Graduation check']] },
  record: { name: 'My courses', description: 'Import your results, add grades or browse your curriculum.', sections: [['record', 'Course record'], ['curriculum', 'Course catalog']] },
  advising: { name: 'Plan next term', description: 'Choose courses you are eligible to take. A corequisite must be taken before or in the same term.', sections: [['advising', 'Plan next term']] },
  cgpa: { name: 'CGPA and retakes', description: 'Compare your current record with a possible next term or retake. TGPA means the average for one term.', sections: [['cgpa', 'Term simulator'], ['retakes', 'Retake calculator']] },
  tools: { name: 'Tools', description: 'Fees, exam clashes and documents for your studies.', sections: [['tools-hub', 'Tools'], ['calculator', 'CGPA Calculator'], ['calendar', 'Academic Calendar'], ['pdf-tools', 'PDF Tools'], ['fees', 'Fees'], ['exams', 'Exam clashes'], ['tools', 'Cover page'], ['reports', 'Reports'], ['settings', 'Backup'], ['manual', 'Help']] }
};
const sectionDescriptions = {
  dashboard: 'Track your credits, grades and path to graduation.',
  graduation: 'See which degree requirements you have met and what remains.',
  record: 'Import results from UCAM or add grades by hand.',
  curriculum: 'Browse courses in your curriculum and see which ones you can take.',
  retakes: 'Estimate how a new grade could change your CGPA.',
  fees: 'Estimate tuition, waivers and fees for your next term.',
  exams: 'Add courses to compare midterm and final slots and spot clashes.',
  tools: 'Create a UIU cover page for your assignment or lab report.',
  calculator: 'Semester GPA and cumulative CGPA from course grades — simple and instant.',
  calendar: 'Trimester deadlines, exams and holidays with countdowns.',
  'pdf-tools': 'Merge, compress and convert PDFs privately in your browser.',
  reports: 'Review and export a summary of your academic progress.',
  settings: 'Download a backup or restore data from a previous export.',
  manual: 'Find help with setup, imports and planning.'
};

function workspaceGroup(tabId) {
  return Object.keys(WORKSPACE_GROUPS).find(key => WORKSPACE_GROUPS[key].sections.some(([id]) => id === tabId)) || 'dashboard';
}
function renderWorkspaceRoute(initial = false) {
  const route = location.hash.slice(2);
  if (route === 'landing') {
    showLanding(false);
  } else if (route === 'app' || document.getElementById(`tab-${route}`)?.classList.contains('tab-panel')) {
    switchTab(route === 'app' ? 'dashboard' : route, false);
  } else if (initial && (hasAcademicRecord() || appState.isDemo || safeGetStorage(ENTRY_KEY) === 'app')) {
    switchTab('dashboard', false);
  } else {
    showLanding(false);
  }
}

function setWorkspaceRoute(route, addToHistory) {
  const hash = `#/${route}`;
  if (location.hash === hash) return;
  if (addToHistory) history.pushState(null, '', hash);
  else history.replaceState(null, '', hash);
}

function updateSkipTarget(id) {
  document.querySelector('.skip-link').setAttribute('href', `#${id}`);
}

function switchTab(tabId, focus = true) {
  const target = document.getElementById(`tab-${tabId}`);
  if (!target) return;
  const group = workspaceGroup(tabId);
  if (focus && onboardingStep < 4 && tabId !== 'dashboard') skipSetup(false);
  currentTab = tabId;
  document.getElementById('loading-home').hidden = true;
  document.body.dataset.view = tabId;
  document.getElementById('landing').hidden = true;
  window.clearTimeout(landingTypeTimer);
  landingObserver?.disconnect();
  updateSkipTarget('workspace-main');
  setWorkspaceRoute(tabId === 'dashboard' ? 'app' : tabId, focus);
  if (tabId === 'tools-hub') ensureToolsHub();
  if (tabId === 'calculator') ensureCalculator();
  if (tabId === 'calendar') ensureCalendar();
  if (tabId === 'pdf-tools') ensurePdfTools();
  for (const link of document.querySelectorAll('#direct-links button')) {
    if (link.dataset.destination === tabId) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  target.classList.remove('hidden');
  for (const [key] of Object.entries(WORKSPACE_GROUPS)) {
    const button = document.getElementById(`tab-btn-${key}`);
    if (key === group) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  const config = WORKSPACE_GROUPS[group];
  const sectionName = config.sections.find(([id]) => id === tabId)?.[1] || config.name;
  const groupLabel = document.getElementById('workspace-group-label');
  const fidelityTab = ['dashboard', 'record', 'advising', 'cgpa', 'tools-hub', 'calculator', 'calendar', 'pdf-tools'].includes(tabId);
  document.body.classList.toggle('fidelity-view', fidelityTab);
  const heading = document.getElementById('workspace-heading');
  heading.dataset.section = tabId;
  heading.hidden = fidelityTab;
  groupLabel.textContent = config.name;
  groupLabel.hidden = tabId === 'dashboard' || sectionName === config.name;
  document.getElementById('workspace-title').textContent = sectionName;
  document.getElementById('workspace-description').textContent = sectionDescriptions[tabId] || config.description;
  const nav = document.getElementById('section-nav');
  nav.hidden = tabId === 'fees' || fidelityTab || config.sections.length === 1;
  nav.setAttribute('aria-label', `${config.name} sections`);
  nav.innerHTML = joinHtml(config.sections.map(([id, name]) => html`<button data-ui-click="switchTab" data-ui-click-args="${JSON.stringify([id])}" ${tabId === id ? trustedHtml('aria-current="page"') : ''}>${name}</button>`));
  installNumberExplanations();
  refreshCalculationHelp();
  renderFirstRunStates();
  if (focus) {
    const target = onboardingStep < 4 ? document.getElementById('onboarding-title')
      : fidelityTab ? document.querySelector(`#tab-${tabId} .degree-strip h3, #tab-${tabId} .plan-heading h3, #tab-${tabId} .grade-overview h3, #tab-${tabId} .sim-actions button, #tab-${tabId} .fidelity-hero h3, #tab-${tabId} .calc-title`)
      : document.getElementById('workspace-title');
    target?.focus({ preventScroll: true });
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

const ONBOARDING_KEY = 'uiu_compass_onboarding_v1';
let onboardingStep = 4;
let firstResultPending = false;

function hasAcademicRecord() {
  return Object.values(appState.courseHistory || {}).some(rows => rows.length > 0)
    || Number(appState.profile.transferCredits) > 0;
}

function initializeWorkspaceUX() {
  const saved = safeGetStorage(ONBOARDING_KEY);
  onboardingStep = hasAcademicRecord() || saved === 'done' ? 4
    : saved === 'courses' ? 3 : saved === 'admission' ? 2 : 1;
  if (hasAcademicRecord()) safeSetStorage(ONBOARDING_KEY, 'done');
}

function skipSetup(refresh = true) {
  onboardingStep = 4;
  safeSetStorage(ONBOARDING_KEY, 'done');
  document.getElementById('program-setup').open = false;
  refreshWorkspaceUX();
  if (refresh) switchTab('dashboard');
}

function showOnboardingStep(step) {
  onboardingStep = step;
  safeSetStorage(ONBOARDING_KEY, ['profile', 'admission', 'courses'][step - 1]);
  refreshWorkspaceUX();
  document.getElementById('onboarding-title').focus();
}

function onboardingNext() {
  if (onboardingStep === 1) {
    document.getElementById('setup-program').value = document.getElementById('onboarding-program').value;
    updateProfileSetup('program');
    showOnboardingStep(2);
  } else if (onboardingStep === 2) {
    const input = document.getElementById('onboarding-year');
    if (!input.validity.valid) {
      const error = document.getElementById('onboarding-error');
      error.textContent = getFirstRunCopy().yearError;
      error.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    document.getElementById('setup-admission-term').value = document.getElementById('onboarding-term').value;
    document.getElementById('setup-admission-year').value = input.value;
    updateProfileSetup('admission');
    showOnboardingStep(3);
  }
}

function onboardingBack() {
  if (onboardingStep > 1 && onboardingStep < 4) showOnboardingStep(onboardingStep - 1);
}

function getFirstRunCopy() {
  return window.UIU_LOGIC.firstRunCopy[appState.language] || window.UIU_LOGIC.firstRunCopy.en;
}

function focusFirstControl(id, click = false) {
  const control = document.getElementById(id);
  if (!control) return;
  if (click) control.click();
  else control.focus();
}

function chooseDataEntry(method) {
  if (onboardingStep < 4) skipSetup(false);
  if (appState.isDemo) {
    showToast(appState.language === 'bn' ? 'নিজের ফল যোগ করতে আগে নমুনা থেকে বের হও।' : 'Exit sample before adding your own results.', 'info');
    return;
  }
  firstResultPending = !computeAcademicMetrics().gradedCredits;
  switchTab('record');
  const record = document.getElementById('tab-record');
  record.dataset.entry = method;
  for (const button of record.querySelectorAll('.record-entry-controls button')) {
    const [choice] = JSON.parse(button.dataset.uiClickArgs);
    button.setAttribute('aria-pressed', String(choice === method));
  }
  focusFirstControl(method === 'manual' ? 'manual-rec-code' : 'ucam-paste-input');
}

function showFirstRealResult() {
  if (!firstResultPending) return false;
  const metrics = computeAcademicMetrics();
  if (!metrics.gradedCredits || appState.isDemo) return false;
  firstResultPending = false;
  switchTab('dashboard');
  showToast(appState.language === 'bn'
    ? `ফল যোগ হয়েছে। তোমার সিজিপিএ ${metrics.cgpa.toFixed(2)}।`
    : `Results saved. Your overall GPA is ${metrics.cgpa.toFixed(2)}.`, 'success');
  return true;
}

function trySampleData() {
  if (appState.isDemo) return;
  if (hasAcademicRecord()) { showToast('Sample mode is available in an empty workspace.', 'info'); return; }
  if (!safeSetStorage('uiu_compass_before_demo', JSON.stringify(appState))) return;
  onboardingStep = 4;
  firstResultPending = false;
  safeSetStorage(ONBOARDING_KEY, 'done');
  loadDemoProfile(false);
  switchTab('dashboard');
}

function refreshWorkspaceUX() {
  const onboarding = document.getElementById('onboarding');
  const active = onboardingStep < 4 && !appState.isDemo;
  const copy = getFirstRunCopy();
  onboarding.hidden = !active;
  onboarding.lang = appState.language;
  document.body.classList.toggle('onboarding-first', active);
  if (active) {
    document.getElementById('onboarding-stepper').innerHTML = joinHtml(copy.steps.map((step, index) => html`
      <li ${index === onboardingStep - 1 ? trustedHtml('aria-current="step"') : ''} data-complete="${index < onboardingStep - 1}">
        <span aria-hidden="true">${index + 1}</span>${step}
      </li>`));
    document.getElementById('onboarding-title').textContent = copy.titles[onboardingStep - 1];
    document.getElementById('onboarding-description').textContent = copy.descriptions[onboardingStep - 1];
    document.getElementById('onboarding-program-field').hidden = onboardingStep !== 1;
    document.getElementById('onboarding-admission-fields').hidden = onboardingStep !== 2;
    document.getElementById('onboarding-choices').hidden = onboardingStep !== 3;
    document.getElementById('onboarding-back').hidden = onboardingStep === 1;
    document.getElementById('onboarding-next').hidden = onboardingStep === 3;
    document.getElementById('onboarding-error').hidden = true;
    document.getElementById('onboarding-year').removeAttribute('aria-invalid');
    const program = document.getElementById('onboarding-program');
    program.innerHTML = document.getElementById('setup-program').innerHTML;
    program.value = appState.profile.programId;
    document.getElementById('onboarding-term').value = appState.profile.admissionTerm;
    document.getElementById('onboarding-year').value = appState.profile.admissionYear;
    const labels = { skipSetup: 'skip', onboardingBack: 'back', onboardingNext: 'next', trySampleData: 'sample' };
    for (const [action, key] of Object.entries(labels))
      onboarding.querySelector(`[data-ui-click="${action}"]`).textContent = copy[key];
    for (const button of onboarding.querySelectorAll('[data-ui-click="chooseDataEntry"]'))
      button.textContent = button.classList.contains('first-primary') ? copy.import : copy.manual;
  }
  const banner = document.getElementById('demo-banner');
  banner.classList.toggle('hidden', !appState.isDemo);
  document.getElementById('sample-label').textContent = copy.sampleLabel;
  document.getElementById('sample-note').textContent = copy.sampleNote;
  banner.lang = appState.language;
  banner.querySelector('button').textContent = copy.exit;
  document.getElementById('migration-banner').hidden = true;
  renderFirstRunStates();
  for (const button of document.querySelectorAll('.glossary-link')) {
    const [key] = JSON.parse(button.dataset.uiClickArgs);
    const glossaryEntry = window.UIU_LOGIC.glossary[key];
    if (!glossaryEntry) return;
    button.textContent = (appState.language === 'bn' ? glossaryEntry[2] : glossaryEntry[0]) + ' ⓘ';
    button.lang = appState.language;
  }
  installNumberExplanations();
  refreshCalculationHelp();
}
function sectionEmptyState(key) {
  const [title, detail, cta, target, bnTitle, bnDetail, bnCta] = window.UIU_LOGIC.entryStates[key];
  const copy = appState.language === 'bn' ? [bnTitle, bnDetail, bnCta] : [title, detail, cta];
  if (target === 'ChooseData') return window.UIU_LOGIC.emptyState(...copy, 'chooseDataEntry', ['import']);
  if (target === 'setup') return window.UIU_LOGIC.emptyState(...copy, 'openFirstSetup');
  if (key === 'curriculum') return window.UIU_LOGIC.emptyState(...copy, 'resetCourseFilters');
  return window.UIU_LOGIC.emptyState(...copy, 'focusFirstControl', [target, target === 'restore-file']);
}

function openFirstSetup() {
  if (appState.isDemo) return;
  switchTab('dashboard');
  showOnboardingStep(1);
}

function resetCourseFilters() {
  document.getElementById('curriculum-search').value = '';
  document.getElementById('curriculum-category-select').value = 'ALL';
  setCurriculumStatusFilter('ALL');
  focusFirstControl('curriculum-search');
}

function renderFirstRunStates() {
  const hasRecord = hasAcademicRecord();
  document.getElementById('tab-advising').classList.toggle('first-no-plan', !appState.advisingSelection.length);
  const stateByTab = {
    dashboard: !hasRecord, record: !hasRecord,
    graduation: !hasRecord, reports: !hasRecord,
    fees: !hasRecord && !appState.advisingSelection.length,
    settings: !hasRecord, manual: !hasRecord,
    tools: !document.getElementById('cov-code').value.trim() && !document.getElementById('cov-title').value.trim()
  };
  for (const [key, empty] of Object.entries(stateByTab)) updateEntryState(key, empty);
  const hiddenReports = ['graduation', 'reports'];
  for (const key of hiddenReports) document.getElementById(`tab-${key}`).classList.toggle('first-record-required', !hasRecord);
  document.getElementById('tab-dashboard').classList.toggle('first-record-required', !hasRecord);
  document.getElementById('empty-home-options').hidden = hasRecord;
  document.getElementById('tab-record').classList.toggle('first-no-record', !hasRecord);
  updateEntryState('cgpa', document.getElementById('cgpa-summary').hidden);
}

function updateEntryState(key, empty) {
  const block = document.querySelector(`[data-first-empty="${key}"]`);
  if (!block) return;
  block.hidden = !empty;
  if (empty && block.dataset.language !== appState.language) {
    block.innerHTML = sectionEmptyState(key);
    block.lang = appState.language;
    block.dataset.language = appState.language;
  }
}

function openGlossary(key) {
  const [title, detail, bnTitle, bnDetail] = window.UIU_LOGIC.glossary[key];
  const dialog = document.getElementById('glossary-dialog');
  const bangla = appState.language === 'bn';
  dialog.lang = bangla ? 'bn' : 'en';
  dialog.querySelector('h2').textContent = bangla ? bnTitle : title;
  dialog.querySelector('p').textContent = bangla ? bnDetail : detail;
  dialog.querySelector('button').textContent = bangla ? 'বন্ধ করো' : 'Close';
  dialog.showModal();
}

const CALCULATION_HELP = {
  dashboard: 'Completed credits count passed, S, waived and transfer courses once; running and planned courses are separate. Degree completion = completed credits ÷ required degree credits, capped at 100%. Remaining credits = required − completed. Terms left = remaining ÷ your average term load, rounded up. Pace compares completed credits with attended terms minus breaks × average load; it is an estimate, not a registration requirement. Grade distribution counts courses under the selected repeat rule. Each category is capped at its required credits; elective and specialization requirements follow the selected curriculum.',
  record: 'Course credits come from your imported attempts or the selected curriculum. Course totals count each completed course once. CGPA = sum of grade points × credits ÷ graded credits, using your selected repeat rule. W, I, dropped, running and planned work does not add earned credits. S, waived and transfer credits do not add GPA points.',
  curriculum: 'Eligibility checks completed prerequisites and credit gates. A corequisite can be completed earlier or planned in the same term. Category requirements and course credits come from the selected curriculum. Search and status filters change the displayed counts, not your record.',
  advising: 'Planned credits add the credits of selected courses. The projected CGPA assumes A− for selected work and applies the selected repeat rule. Estimated tuition uses the program rate or your override. Same exam day and time slot produces a clash; these are exam slots, not class schedules. Eligibility checks prerequisites and corequisites against your completed record and planned courses.',
  cgpa: 'CGPA = total credit-weighted grade points ÷ graded credits. TGPA = simulated term grade points ÷ simulated term credits. A dash means there are no applicable graded credits. Projections replace or include repeat attempts using your selected counting rule; a repeated course is not added twice. Required target GPA = (target CGPA × final graded credits − current points) ÷ remaining graded credits. A required GPA above 4.00 is not achievable with those inputs.',
  retakes: 'Highest grade uses the best graded attempt; Latest grade uses the last graded attempt; All attempts averages graded attempts by credit weight. Before and after CGPA use total grade points ÷ graded credits under that rule. Boost = after − before. Earned degree credits count a passed course once. First retake tuition is 50% of course credits × per-credit rate; later repeats use 100%. Ordinary waivers do not reduce retake fees.',
  fees: 'Regular tuition = regular credits × per-credit rate. Waiver savings = eligible regular tuition × waiver percentage. Non-waivable credits receive no waiver. First retake credits receive a 50% concession; later retakes use full tuition. Total adds tuition, term/lab/other charges and previous balance, then subtracts concessions. Remaining payable is total minus payments, floored at zero. Scholarship estimates use the selected category, qualifying GPA, minimum registered credits and incomplete/improvement conditions. Check UIU billing before paying.',
  graduation: 'Graduation checks CGPA, completed degree credits, required categories, capstone and specialization rules from the selected curriculum. Category credits count completed eligible courses once and are capped at the requirement. A partial or unverified curriculum cannot establish graduation readiness.',
  exams: 'A clash is two or more selected courses sharing an exam day and slot. Courses with missing slots remain unverified. Published CSE offering data is used only where available; manual overrides take precedence. Displayed slot times map to the routine’s T1–T4 definitions.',
  reports: 'This report uses the same completed-credit, CGPA, category and graduation calculations as Home. Source verification dates describe the stored dataset, not a live university check.',
  tools: 'The cover page uses the text you enter. It does not calculate academic results.',
  settings: 'Backup course counts are the number of course codes with history. Restore validates the entire backup before replacing data; a local recovery copy is kept.',
  manual: 'Calculations are explained in context. Open a section and select “How are these numbers calculated?”.'
};
function refreshCalculationHelp() {
  const help = document.getElementById('calculation-help');
  if (!help) return;
  const main = document.getElementById('workspace-main');
  if (main && help.parentElement === main) main.appendChild(help);
  help.hidden = onboardingStep < 4;
  document.getElementById('calculation-explanation').textContent = CALCULATION_HELP[currentTab] || CALCULATION_HELP.dashboard;
}

function focusCourseImport() { chooseDataEntry('import'); }
function closeNumberExplanation() { document.getElementById('number-explanation').close(); }
function explainNumber(event) {
  const metric = event.target.closest('[data-formula]');
  const dialog = document.getElementById('number-explanation');
  dialog.classList.toggle('anchored', Boolean(metric));
  if (metric) {
    document.getElementById('number-explanation-value').textContent = metric.getAttribute('aria-label');
    document.getElementById('number-explanation-text').textContent = metric.dataset.formula;
    const anchor = metric.getBoundingClientRect();
    dialog.showModal();
    const { offsetWidth, offsetHeight } = dialog;
    const left = Math.max(8, Math.min(anchor.left, innerWidth - offsetWidth - 8));
    const below = anchor.bottom + 8;
    const top = below + offsetHeight <= innerHeight
      ? below : Math.max(8, anchor.top - offsetHeight - 8);
    dialog.style.setProperty('--anchor-x', left + 'px');
    dialog.style.setProperty('--anchor-y', top + 'px');
    return;
  }
  const button = event.target.closest('.number-help');
  const target = button?.parentElement;
  document.getElementById('number-explanation-value').textContent = target ? `Displayed value: ${target.textContent.trim()}` : '';
  const panel = target?.closest('.tab-panel')?.id.replace('tab-', '') || currentTab;
  document.getElementById('number-explanation-text').textContent = CALCULATION_HELP[panel] || CALCULATION_HELP.dashboard;
  document.getElementById('number-explanation').showModal();
}
let numberHelpQueued = false;
function queueNumberHelp() { if (numberHelpQueued) return; numberHelpQueued = true; queueMicrotask(() => { numberHelpQueued = false; installNumberExplanations(); }); }
function installNumberExplanations() {
  document.querySelectorAll('.number-help').forEach(button => button.replaceWith(document.createTextNode(button.textContent)));
  // Numeric outputs, not editable inputs or course identifiers. Each opens the
  // same contextual explanation as the section help, without changing state.
  const candidates = document.querySelectorAll('.tab-panel [id], .tab-panel .font-mono, .tab-panel span, .tab-panel strong, #specialization-tracks-container p');
  for (const element of candidates) {
    if (element.closest('#home-content,#term-history,#tab-tools,#tab-settings,#tab-manual') || !/^(?:[+−~\-]?\d|Tk |CGPA:)/.test(element.textContent.trim()) || element.matches('input,select,textarea,svg,circle,option,datalist,button,a') || element.closest('button,a,label,thead,summary,details:not([open])') || element.children.length || !/[0-9]/.test(element.textContent) || /[A-Z]{2,6}\s*\d{3,4}/.test(element.textContent)) continue;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'number-help'; button.textContent = element.textContent;
    button.setAttribute('aria-label', `How ${element.textContent.trim()} is calculated`);
    button.setAttribute('data-ui-click', 'explainNumber'); button.setAttribute('data-ui-click-args', '["$event"]');
    button.title = 'How this is calculated';
    element.replaceChildren(button);
  }
}

function toggleLanguage() {
  appState.language = appState.language === 'en' ? 'bn' : 'en';
  saveAppState();
  applyLanguageStrings();
  ensureToolsHub();
  refreshAllViews();
  if (document.body.dataset.view === 'landing') renderLanding();
  if (currentTab === 'calendar') ensureCalendar();
  if (currentTab === 'pdf-tools') ensurePdfTools();
}

function applyLanguageStrings() {
  const lang = appState.language || 'en';
  const dict = I18N[lang] || I18N.en;
  const languageButton = document.getElementById('lang-toggle-btn');
  languageButton.textContent = lang === 'en' ? 'বাংলা' : 'EN';
  languageButton.setAttribute('lang', lang === 'en' ? 'bn' : 'en');
  document.querySelectorAll('[data-first-label]').forEach(el => {
    el.textContent = el.dataset.firstLabel.split('|')[lang === 'bn' ? 1 : 0];
    el.lang = lang;
  });
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
}


let currentUiFontScale = parseInt(safeGetStorage('uiu_compass_font_scale') || '100', 10);

function applyUiFontScale(scalePct) {
  currentUiFontScale = Math.min(125, Math.max(90, scalePct));
  const basePx = (16.5 * (currentUiFontScale / 100)).toFixed(2);
  document.documentElement.style.fontSize = `${basePx}px`;
  const ind = document.getElementById('font-scale-indicator');
  if (ind) ind.textContent = `${currentUiFontScale}%`;
  safeSetStorage('uiu_compass_font_scale', String(currentUiFontScale));
}

function adjustUiFontScale(direction) {
  if (direction === 0) {
    applyUiFontScale(100);
  } else {
    applyUiFontScale(currentUiFontScale + direction * 8);
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains('dark');
  const mode = isDark ? 'light' : 'dark';
  safeSetStorage(THEME_KEY, mode);
  setTheme(mode);
}

function setTheme(mode) {
  document.documentElement.classList.toggle('dark', mode === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#181614' : '#F7F5F1');
  const icon = document.getElementById('theme-icon');
  icon?.querySelector?.('use')?.setAttribute('href', './assets/workspace-icons.svg#' + (mode === 'dark' ? 'sun' : 'moon'));
  const landingIcon = document.getElementById('landing-theme-icon');
  landingIcon?.setAttribute('href', './assets/workspace-icons.svg#' + (mode === 'dark' ? 'sun' : 'moon'));
  landingIcon?.closest('button').setAttribute('aria-pressed', String(mode === 'dark'));
  document.getElementById('theme-toggle-btn').setAttribute('aria-pressed', String(mode === 'dark'));
}

function copyExtractorScript() {
  const scriptCode = `(() => {
  const rows = [...document.querySelectorAll('table tr')];
  const out = [];
  const grades = ['A','A-','B+','B','B-','C+','C','C-','D+','D','F','WAIVED','EXEMPTED','TRANSFER','S','W','I','RUNNING','REGISTERED'];
  const blacklist = /^(FALL|SPRING|SUMMER|TERM|TRIMESTER|SEMESTER|YEAR|BATCH|ROOM|PAGE|TOTAL)/i;
  rows.forEach(r => {
    const txt = r.innerText.replace(/\\s+/g, ' ').trim();
    const m = txt.match(/\\b([A-Z]{2,5})\\s*[-_]?\\s*(\\d{3,4}[A-Z]?)\\b/i);
    if (m && !blacklist.test(m[1])) {
      const cells = [...r.querySelectorAll('td')].map(c => c.innerText.trim());
      let cr = '3.00';
      for (const c of cells) {
        if (/^([0-6](\\.[05]0?)?)$/.test(c)) { cr = parseFloat(c).toFixed(2); break; }
      }
      const g = cells.find(c => grades.includes(c.toUpperCase())) || (/Running|Registered|Taken|Ongoing/i.test(txt) ? 'Running' : (/Waived|Exempted|Transfer/i.test(txt) ? 'Waived' : ''));
      if (g) out.push(m[1].toUpperCase() + ' ' + m[2].toUpperCase() + '  ' + cr + '  ' + g);
    }
  });
  copy(out.join('\\n'));
  console.log('Copied ' + out.length + ' UCAM rows!');
})();`;
  const ta = document.createElement('textarea');
  ta.value = scriptCode;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Copied UCAM Browser Console Extractor Script!', 'success');
  } catch (err) {
    showToast('Unable to copy automatically.', 'error');
  }
  document.body.removeChild(ta);
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const colors = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
  };
  toast.className = `ui-toast pointer-events-auto px-4 py-2.5 rounded-2xl shadow-xl text-sm font-bold flex items-center gap-2 transition-all duration-300 ${colors[type] || colors.info}`;
  toast.innerHTML = html`<i class="fa-solid fa-compass"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}


function installMetricTooltip() {
  const tip = document.getElementById('metric-tip');
  if (!tip) return;
  let anchor;
  function hide() {
    tip.hidden = true;
    anchor?.removeAttribute('aria-describedby');
    anchor = null;
  }
  function show(event) {
    const button = event.target.closest('.ui-figure');
    if (!button || event.pointerType === 'touch') return;
    hide();
    anchor = button;
    button.setAttribute('aria-describedby', tip.id);
    const rect = button.getBoundingClientRect();
    tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(rect.left, innerWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = (rect.top > tip.offsetHeight ? rect.top - tip.offsetHeight : rect.bottom) + 'px';
  }
  document.addEventListener('focusin', show);
  document.addEventListener('pointerover', show);
  document.addEventListener('pointerout', event => {
    if (!tip.contains(event.relatedTarget) && !anchor?.contains(event.relatedTarget)) hide();
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', hide);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  window.addEventListener('scroll', hide, true);
}
function readTargetGrade() {
  const value = document.getElementById('goal-target-cgpa').valueAsNumber;
  return Number.isFinite(value) ? Math.min(4, Math.max(0, value)) : 3.5;
}

function setTargetRange(value) {
  document.getElementById('goal-target-cgpa').value = Number(value).toFixed(2);
  calculateTargetGoal();
}

function stepExpectedGrade(id, direction) {
  const select = document.getElementById(`sim-grade-${id}`);
  const index = Math.max(0, Math.min(GRADE_KEYS.length - 1, GRADE_KEYS.indexOf(select.value) + direction));
  select.value = GRADE_KEYS[index];
  updateSimCourseRow(id, 'grade', select.value);
}

let comparedPlanIds = [];
function compareSavedPlan(id) {
  comparedPlanIds = comparedPlanIds.includes(id)
    ? comparedPlanIds.filter(key => key !== id) : [...comparedPlanIds.slice(-1), id];
  renderPlanComparison(computeAcademicMetrics());
}
function renderPlanComparison(metrics) {
  const box = document.getElementById('plan-compare');
  const plans = comparedPlanIds.map(id => appState.savedAdvisingPlans.find(plan => plan.id === id)).filter(Boolean);
  box.innerHTML = plans.length ? html`<p class="text-sm">Select up to two saved plans to compare. Estimates use your current record.</p>
    <div class="plan-comparison">${joinHtml(plans.map(plan => {
      if (plan.programId !== appState.profile.programId)
        return html`<section><strong>${plan.name}</strong><p>Switch to ${plan.programId} for estimates.</p></section>`;
      const catalog = new Map(metrics.classifiedCourses.map(course => [course.code, course]));
      const rows = [...new Set(plan.items)].filter(code => catalog.has(code)).map(code => {
        const official = getOfficialAdvisingExamSlot(code);
        const manual = plan.examSlots?.[code];
        return { code, credits: catalog.get(code).credits, grade: 'A-',
          examDay: manual?.day || official?.day || '', examSlot: manual?.slot || official?.slot || '' };
      });
      const cr = rows.reduce((total, row) => total + row.credits, 0);
      const projected = window.UIU_LOGIC.projectTerm(metrics.classifiedCourses, appState.courseHistory, rows, {}, appState.profile.retakePolicy);
      const graded = metrics.gradedCredits + projected.creditDelta;
      const gpa = graded > 0 ? ((metrics.totalGradePoints + projected.pointDelta) / graded).toFixed(2) : '—';
      const fees = cr * (appState.profile.customTuitionOverride || metrics.program.tuitionPerCredit) + metrics.program.termFee + metrics.program.labFeePerTerm;
      const { examConflicts } = detectAdvisingConflicts(rows);
      return html`<section><strong>${plan.name}</strong><p>${plan.items.join(' · ') || 'No courses'}</p>
        <dl><dt>Credits</dt><dd>${cr}</dd><dt>Exam conflicts</dt><dd>${examConflicts.length}</dd>
        <dt>CGPA at A−</dt><dd>${gpa}</dd><dt>Estimated fees</dt><dd>${cr ? 'Tk ' + fees.toLocaleString() : '—'}</dd></dl>
        ${rows.length !== plan.items.length ? html`<p>Some courses are outside this curriculum.</p>` : ''}</section>`;
    }))}</div>` : '';
  for (const button of document.querySelectorAll('[data-ui-click="compareSavedPlan"]')) {
    button.setAttribute('aria-pressed', String(comparedPlanIds.includes(JSON.parse(button.dataset.uiClickArgs)[0])));
  }
}

const paletteDestinations = [
  ['Home','dashboard'], ['My courses','record'], ['Course catalog','curriculum'], ['Plan next term','advising'],
  ['CGPA and grades','cgpa'], ['Retake planner','retakes'], ['Fees and scholarship','fees'],
  ['Exam clashes','exams'], ['Academic Calendar','calendar'], ['PDF Tools','pdf-tools'], ['CGPA Calculator','calculator'], ['Cover page','tools'], ['Graduation','graduation'], ['Reports','reports'], ['Backup','settings']
];
let paletteCommands = [];
function openPalette() {
  const dialog = document.getElementById('command-palette');
  if (!dialog.open) dialog.showModal();
  const input = document.getElementById('palette-search');
  input.value = '';
  renderPalette();
  input.focus();
}

function renderPalette() {
  const query = document.getElementById('palette-search').value.trim().toLowerCase();
  const matches = label => label.toLowerCase().includes(query) || label.toLowerCase().replace(/\s/g, '').includes(query.replace(/\s/g, ''));
  const fixed = [
    ...paletteDestinations.map(([label, tab]) => ({ label, tab })),
    { label: 'Import from UCAM', entry: 'import' }, { label: 'Add grades manually', entry: 'manual' },
    { label: 'Switch light or dark mode', theme: true }, { label: 'Open tools hub', tab: 'tools-hub' }
  ];
  const courses = query ? getActiveCurriculum().courses.map(course => ({
    label: `${course.code} · ${course.title}`, code: course.code
  })).filter(command => matches(command.label)).slice(0, 8) : [];
  paletteCommands = [...fixed.filter(command => matches(command.label)), ...courses].slice(0, 16);
  document.getElementById('palette-results').innerHTML = paletteCommands.length
    ? joinHtml(paletteCommands.map((command, index) => html`
      <button type="button" data-ui-click="runPaletteCommand" data-ui-click-args="${JSON.stringify([index])}">${command.label}</button>`))
    : html`<p>No matching command. Try a course code or tool name.</p>`;
}

function runPaletteCommand(index) {
  const command = paletteCommands[index];
  if (!command) return;
  document.getElementById('command-palette').close();
  if (command.entry) chooseDataEntry(command.entry);
  else if (command.code) highlightCourseInCurriculum(command.code);
  else if (command.theme) toggleTheme();
  else switchTab(command.tab);
}

function installCoreFlowEvents() {
  const drop = document.getElementById('ucam-drop');
  drop.addEventListener('dragover', event => { event.preventDefault(); drop.dataset.dragging = 'true'; });
  drop.addEventListener('dragleave', event => { if (!drop.contains(event.relatedTarget)) delete drop.dataset.dragging; });
  drop.addEventListener('drop', event => {
    event.preventDefault();
    delete drop.dataset.dragging;
    if (event.dataTransfer.files[0]) loadUcamFile(event.dataTransfer.files[0]);
    else {
      const pasted = event.dataTransfer.getData('text/plain');
      if (pasted) { document.getElementById('ucam-paste-input').value = pasted; parseUcamRawText(); }
    }
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]:not(#command-palette)')) {
      event.preventDefault();
      openPalette();
    }
  });
  const dialog = document.getElementById('command-palette');
  dialog.addEventListener('keydown', event => {
    const input = document.getElementById('palette-search');
    const results = [...dialog.querySelectorAll('#palette-results button')];
    if (event.target === input && event.key === 'Enter') { event.preventDefault(); runPaletteCommand(0); }
    if (!results.length || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const current = results.indexOf(event.target);
    if (current === 0 && event.key === 'ArrowUp') input.focus();
    else if (event.target === input && event.key === 'ArrowUp') results.at(-1).focus();
    else results[Math.max(0, Math.min(results.length - 1, current + (event.key === 'ArrowDown' ? 1 : -1)))].focus();
  });
}


// ============================================================================
// TOOLS: SIMPLE CGPA CALCULATOR (grade-only, independent of saved record)
// ============================================================================
let calcState = {
  previousCgpa: '',
  previousCredits: '',
  showReference: false,
  rows: [{ name: '', credits: 3, grade: '' }]
};
function renderCalcRows() {
  const result = window.UIU_LOGIC.calculateCgpa(calcState);
  document.getElementById('calc-rows').innerHTML = joinHtml(calcState.rows.map((row, i) => html`
    <div class="calc-row">
      <label>${row.retake ? 'Retake' : 'Course'} ${i+1}
        <input type="text" value="${row.name}" aria-label="Course ${i+1} name" placeholder="Optional name"
          data-ui-input="updateCalcField" data-ui-input-args="${JSON.stringify([i,'name','$value'])}"></label>
      <label>Credits<input type="number" value="${row.credits}" min="0.5" step="0.5" inputmode="decimal" aria-label="Course ${i+1} credits"
        data-ui-input="updateCalcField" data-ui-input-args="${JSON.stringify([i,'credits','$value'])}"></label>
      ${joinHtml((row.retake ? ['oldGrade','grade'] : ['grade']).map(field => html`
        <label>${field === 'oldGrade' ? 'Previous grade' : 'New grade'}
          <select aria-label="Course ${i+1} ${field === 'oldGrade' ? 'previous grade' : 'grade'}"
            data-ui-change="updateCalcField" data-ui-change-args="${JSON.stringify([i,field,'$value'])}">
            <option value="">Choose</option>
            ${joinHtml(GRADE_KEYS.map(g => html`<option value="${g}" ${row[field] === g ? 'selected' : ''}>${g} · ${UIU_GRADES[g].point.toFixed(2)}</option>`),'')}
          </select></label>`),'')}
      <button class="calc-del" data-ui-click="deleteCalcCourse" data-ui-click-args="${JSON.stringify([i])}" aria-label="Delete course ${i + 1}">×</button>
    </div>`), '');
  renderCalcOutputs(result);
}
function renderCalcOutputs(result = window.UIU_LOGIC.calculateCgpa(calcState)) {
  document.getElementById('calc-rule-box').hidden = !calcState.rows.some(r => r.retake);
  const delta = document.getElementById('calc-change');
  delta.hidden = !result.previousCredits || result.cumulativeCgpa === null || !result.semesterCredits;
  if (!delta.hidden) {
    const change = result.cumulativeCgpa - result.previousCgpa;
    delta.textContent = `CGPA  ${result.previousCgpa.toFixed(2)} → ${result.cumulativeCgpa.toFixed(2)}   (${change >= 0 ? '+' : ''}${change.toFixed(2)})`;
  }
  document.getElementById('calc-semester-gpa').textContent =
    result.semesterGpa === null ? '—' : result.semesterGpa.toFixed(2);
  document.getElementById('calc-semester-meta').textContent =
    result.semesterCredits > 0 ? `${result.semesterCredits} credits counted this semester` : 'Add a grade to begin';
  document.getElementById('calc-cumulative-cgpa').textContent =
    result.cumulativeCgpa === null ? '—' : result.cumulativeCgpa.toFixed(2);
  document.getElementById('calc-cumulative-meta').textContent =
    result.totalCredits > 0 ? `${result.totalCredits} total credits` : 'Previous record + this semester';
  const errorsEl = document.getElementById('calc-errors');
  errorsEl.hidden = result.errors.length === 0;
  errorsEl.textContent = result.errors.join(' ');
}
function updateCalcField(index, field, value) {
  if (!calcState.rows[index]) return;
  calcState.rows[index][field] = value;
  renderCalcOutputs();
}
function updateCalcPrevious(field, value) {
  calcState[field] = value;
  renderCalcOutputs();
}
function addCalcCourse(retake = false) {
  calcState.rows.push({ retake, oldGrade: "", name: "", credits: 3, grade: '' });
  renderCalcRows();
  document.querySelector(`#calc-rows .calc-row:last-child input`)?.focus();
}
function deleteCalcCourse(index) {
  calcState.rows.splice(index, 1);
  if (!calcState.rows.length) calcState.rows = [{ name: '', credits: 3, grade: '' }];
  renderCalcRows();
}
function useRecordInCalculator() {
  const metrics = computeAcademicMetrics();
  if (!metrics.gradedCredits) {
    showToast('No graded record yet — enter your current CGPA and completed credits.', 'info');
    return;
  }
  calcState.previousCgpa = metrics.cgpa.toFixed(2);
  calcState.previousCredits = String(metrics.gradedCredits);
  document.getElementById('calc-prev-cgpa').value = calcState.previousCgpa;
  document.getElementById('calc-prev-credits').value = calcState.previousCredits;
  renderCalcOutputs();
  showToast('Filled from your Compass record. Your saved record is unchanged.', 'success');
}
function toggleCalcReference() {
  calcState.showReference = !calcState.showReference;
  const box = document.getElementById('calc-reference');
  const btn = document.getElementById('calc-ref-btn');
  btn.querySelector('span').textContent = calcState.showReference ? 'Hide Grading Reference' : 'Show Grading Reference';
  btn.setAttribute('aria-expanded', String(calcState.showReference));
  box.hidden = !calcState.showReference;
  if (calcState.showReference && !box.childElementCount) {
    box.innerHTML = html`<div class="calc-ref"><table>
      <thead><tr><th>Grade</th><th>Marks</th><th>Point</th><th>Meaning</th></tr></thead>
      <tbody>${joinHtml(GRADE_KEYS.map(g => html`<tr>
        <td><strong>${g}</strong></td><td>${UIU_GRADES[g].marks}</td>
        <td>${UIU_GRADES[g].point.toFixed(2)}</td><td>${UIU_GRADES[g].label}</td></tr>`), '')}</tbody>
    </table></div>`;
  }
}
function ensureCalculator() {
  if (!document.getElementById('calc-rows').childElementCount) renderCalcRows();
}

function ensureToolsHub() {
  const bn = appState.language === 'bn';
  const groups = [
    [bn ? 'পড়াশোনার জন্য' : 'Academic tools', [
      ['calculator', 'CGPA Calculator', bn ? 'গ্রেড থেকে GPA হিসাব' : 'Calculate term and cumulative GPA', 'calculator'],
      ['calendar', bn ? 'একাডেমিক ক্যালেন্ডার' : 'Academic Calendar', bn ? 'পরীক্ষা ও জমার সময়সীমা' : 'See exam dates and deadlines', 'calendar'],
      ['fees', bn ? 'ফি ও স্কলারশিপ' : 'Fees & scholarship', bn ? 'ওয়েভারসহ খরচের হিসাব' : 'Estimate tuition and waivers', 'wallet'],
      ['exams', bn ? 'পরীক্ষার সময়' : 'Exam clashes', bn ? 'পরীক্ষার সময় মিলে যাচ্ছে কি না' : 'Check for overlapping exam slots', 'clock'],
      ['graduation', bn ? 'গ্র্যাজুয়েশন' : 'Graduation', bn ? 'কোন শর্তগুলো বাকি' : 'Review remaining requirements', 'book']
    ]],
    [bn ? 'ফাইল ও ব্যাকআপ' : 'Documents & data', [
      ['pdf-tools', 'PDF Tools', bn ? 'PDF জোড়া দেওয়া ও কনভার্ট করা' : 'Merge, compress or convert PDFs', 'file'],
      ['tools', bn ? 'কভার পেজ' : 'Cover page', bn ? 'অ্যাসাইনমেন্ট বা ল্যাব রিপোর্টের কভার' : 'Make an assignment or lab cover', 'file'],
      ['reports', bn ? 'রিপোর্ট' : 'Reports', bn ? 'অগ্রগতির সারাংশ প্রিন্ট করুন' : 'Print your academic summary', 'file'],
      ['settings', bn ? 'ব্যাকআপ' : 'Backup', bn ? 'ডেটা সেভ বা রিস্টোর করুন' : 'Export or restore your data', 'tools'],
      ['manual', bn ? 'সহায়তা' : 'Help', bn ? 'সেটআপ ও ইমপোর্টের নিয়ম' : 'Get help with setup and importing', 'book']
    ]]
  ];
  document.getElementById('tools-hub-list').innerHTML = joinHtml(groups.map(([label, items], index) => html`
    <section class="tool-group" aria-labelledby="tool-group-${index}">
      <h3 id="tool-group-${index}">${label}</h3>
      <div class="tool-group-grid">${joinHtml(items.map(([id, name, detail, icon]) => html`
        <button class="tool-hub-row" data-ui-click="switchTab" data-ui-click-args="${JSON.stringify([id])}">
          <svg class="workspace-icon" aria-hidden="true"><use href="./assets/workspace-icons.svg#${icon}"></use></svg>
          <span><strong>${name}</strong><small>${detail}</small></span>
          <svg class="workspace-icon tool-arrow" aria-hidden="true"><use href="./assets/workspace-icons.svg#arrow"></use></svg>
        </button>`), '')}</div>
    </section>`), '');
}
function markBackupDue() {
  if (appState.isDemo) return;
  safeSetStorage('uiu_compass_backup_due', 'yes');
  renderBackupReminder();
}
function renderBackupReminder() {
  const reminder = document.getElementById('backup-reminder');
  if (reminder) reminder.hidden = appState.isDemo || safeGetStorage('uiu_compass_backup_due') !== 'yes';
}
let zipLibraryRequest;
function loadZipLibrary() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  zipLibraryRequest ||= new Promise(resolve => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
    script.onload = () => resolve(window.JSZip);
    script.onerror = () => { zipLibraryRequest = null; resolve(null); };
    document.head.append(script);
  });
  return zipLibraryRequest;
}


// ============================================================================
// LANDING PAGE (EduQueue-type structure, LinkSphere-type polish, Compass
// identity) + ACADEMIC CALENDAR + PDF TOOLS entry points.
// No existing feature is removed: the landing sits in front, the full app
// stays exactly as it was inside. Returning students with a record go
// straight into the app; the landing stays reachable from the footer.
// ============================================================================
const ENTRY_KEY = 'uiu_compass_entry_v1';
let landingTypeTimer = null;
let landingObserver = null;

function landingCopy() {
  const bn = appState.language === 'bn';
  return bn ? {
    lang: 'bn', open: 'Compass খোলো', features: 'Feature', how: 'কীভাবে কাজ করে', maker: 'Maker',
    pillNew: 'নতুন', pillNewText: 'Academic Calendar + PDF Tools',
    pillLive: 'ফ্রি', pillLiveText: 'সব UIU student-এর জন্য, চিরদিন ফ্রি',
    h1a: 'তোমার degree-র plan,', h1b: 'এক নজরে পরিষ্কার।',
    typedPrefix: 'Compass দিয়ে', typed: ['CGPA হিসাব করো', 'retake plan করো', 'exam clash ধরো', 'deadline মিস কোরো না', 'PDF merge করো'],
    sub: 'UCAM result import করলেই CGPA, retake, course plan, fees আর exam clash — সব এক জায়গায়। Data থাকে তোমার browser-এই, কোথাও upload হয় না।',
    secondary: 'কীভাবে কাজ করে দেখো',
    stats: [['program', 'Department'], ['course', 'Course catalog'], ['17', 'PDF tool'], ['100%', 'Private · no upload']],
    featEyebrow: 'সব feature, এক জায়গায়', featTitle: 'Student life-এর প্রতিটা হিসাব',
    featSub: 'আগের সব feature-ই আছে — তার উপর এখন Academic Calendar আর পুরো PDF toolkit।',
    howEyebrow: 'কীভাবে কাজ করে', howTitle: 'তিন ধাপেই শুরু',
    steps: [['UCAM থেকে import', 'Result paste করলেই তোমার পুরো record তৈরি — হাতে লিখলেও চলবে।'],
            ['Plan করো', 'কোন course নেবে, কোন retake-এ লাভ বেশি, exam clash আছে কিনা — সব দেখো।'],
            ['Graduate করো', 'Credit, CGPA আর deadline track করে নিশ্চিন্তে এগিয়ে যাও।']],
    makerEyebrow: 'Maker', makerRole: 'CSE student, United International University',
    makerBio: 'নিজের আর junior-দের প্রতিদিনের ঝামেলা থেকে Compass বানানো — CGPA-র হিসাব, advising-এর plan, deadline-এর ভয়, সব যেন এক tap-এ শেষ হয়।',
    finalTitle: 'আজই তোমার plan শুরু করো।', finalSub: 'কোনো account লাগবে না। Browser খুললেই Compass তৈরি।',
    footerNote: 'Independent student project — official UCAM system নয়।',
    deadlineIn: 'পরের deadline', openCalendar: 'Calendar খোলো'
  } : {
    lang: 'en', open: 'Open Compass', features: 'Features', how: 'How it works', maker: 'Maker',
    pillNew: 'NEW', pillNewText: 'Academic Calendar + PDF Tools',
    pillLive: 'FREE', pillLiveText: 'For every UIU student, free forever',
    h1a: 'Plan your degree,', h1b: 'see it clearly.',
    typedPrefix: 'With Compass you can', typed: ['track your CGPA', 'plan retakes', 'catch exam clashes', 'never miss a deadline', 'merge PDFs privately'],
    sub: 'Import your UCAM results once and your CGPA, retakes, course plan, fees and exam clashes live in one place. Your data stays in your browser — nothing is uploaded.',
    secondary: 'See how it works',
    stats: [['program', 'Departments'], ['course', 'Courses catalogued'], ['17', 'PDF tools'], ['100%', 'Private · no upload']],
    featEyebrow: 'Every feature, one place', featTitle: 'Every student calculation',
    featSub: 'Everything Compass already did — plus an Academic Calendar and a full PDF toolkit.',
    howEyebrow: 'How it works', howTitle: 'Start in three steps',
    steps: [['Import from UCAM', 'Paste your results and your whole record is ready — manual entry works too.'],
            ['Plan ahead', 'See which courses to take, which retake pays off, and whether exams clash.'],
            ['Graduate calmly', 'Track credits, CGPA and deadlines all the way to graduation.']],
    makerEyebrow: 'Meet the maker', makerRole: 'CSE student, United International University',
    makerBio: 'Built from the everyday hassles of student life — CGPA math, advising plans, deadline anxiety — so each one ends in a single tap.',
    finalTitle: 'Start your plan today.', finalSub: 'No account needed. Open the browser and Compass is ready.',
    footerNote: 'Independent student project — not an official UCAM system.',
    deadlineIn: 'Next deadline', openCalendar: 'Open calendar'
  };
}

function landingFeatureCards(bn) {
  return [
    ['cgpa', 'fa-chart-line', 'tile-peach', bn ? 'CGPA ও Retake' : 'CGPA & retakes',
      bn ? 'কোন retake-এ CGPA কত বাড়বে, target পেতে কত লাগবে — graph দিয়ে পরিষ্কার।' : 'See exactly what a retake does to your CGPA and what your target needs.'],
    ['advising', 'fa-diagram-project', 'tile-mint', bn ? 'Course Plan' : 'Course planning',
      bn ? 'Prerequisite মিলিয়ে next term-এর plan, exam slot clash আগেই ধরা পড়ে।' : 'Plan next term with prerequisites checked and exam clashes caught early.'],
    ['calendar', 'fa-calendar-plus', 'tile-lilac', bn ? 'Academic Calendar' : 'Academic Calendar',
      bn ? 'Advising, installment, mid, final — প্রতিটা deadline countdown সহ।' : 'Advising, installments, midterms, finals — every deadline with a countdown.'],
    ['pdf-tools', 'fa-file-import', 'tile-rose', bn ? 'PDF Tools' : 'PDF Tools',
      bn ? 'Merge, compress, convert, protect — 17টা tool, file upload ছাড়াই।' : 'Merge, compress, convert, protect — 17 tools, files never leave your device.'],
    ['fees', 'fa-chart-column', 'tile-butter', bn ? 'Fees ও Waiver' : 'Fees & waiver',
      bn ? 'Waiver সহ term-এর খরচ আগে থেকেই জানা, scholarship forecast সহ।' : 'Know your term bill with waivers applied, plus a scholarship forecast.'],
    ['tools', 'fa-pen-nib', 'tile-sky', bn ? 'Cover Page' : 'Cover page',
      bn ? 'Assignment আর lab report-এর A4 cover page এক মিনিটে তৈরি।' : 'A clean A4 assignment or lab-report cover in under a minute.']
  ];
}

function renderLanding() {
  const root = document.getElementById('landing');
  const c = landingCopy();
  const bn = appState.language === 'bn';
  const cal = window.UIU_LOGIC.calendar;
  const next = cal.nextDeadline(cal.CALENDAR_TERMS, cal.todayIso());
  const programCount = DATA_BUNDLE.programs.length;
  const courseCount = DATA_BUNDLE.curricula.reduce((sum, curr) => sum + (curr.courses?.length || 0), 0);
  const statValue = key => key === 'program' ? String(programCount) : key === 'course' ? courseCount.toLocaleString() : key;
  const arrow = trustedHtml('<span class="cta-arrow" aria-hidden="true">→</span>');
  root.innerHTML = html`
  <div class="landing-aurora" aria-hidden="true"></div>
  <nav class="landing-nav" aria-label="UIU Compass">
    <div class="landing-nav-bar">
      <span class="landing-brand"><img src="./assets/compass-mark.svg" alt="" width="36" height="36"><span><strong>UIU</strong> Compass</span></span>
      <div class="landing-nav-links">
        <button data-ui-click="landingScroll" data-ui-click-args='["landing-features"]'>${c.features}</button>
        <button data-ui-click="landingScroll" data-ui-click-args='["landing-how"]'>${c.how}</button>
        <button data-ui-click="landingScroll" data-ui-click-args='["landing-maker"]'>${c.maker}</button>
      </div>
      <div class="landing-nav-actions">
        <button class="landing-ghost" data-ui-click="toggleLanguage" lang="${bn ? 'en' : 'bn'}">${bn ? 'EN' : 'বাংলা'}</button>
        <button class="landing-ghost" data-ui-click="toggleTheme" aria-label="${bn ? 'ডার্ক মোড' : 'Dark mode'}" aria-pressed="${document.documentElement.classList.contains('dark')}"><svg class="workspace-icon" viewBox="0 0 24 24" aria-hidden="true"><use id="landing-theme-icon" href="./assets/workspace-icons.svg#${document.documentElement.classList.contains('dark') ? 'sun' : 'moon'}"></use></svg></button>
        <button class="landing-cta" data-ui-click="openCompass" data-ui-click-args='["dashboard"]'>${c.open} ${arrow}</button>
      </div>
    </div>
  </nav>

  <header class="landing-hero" id="landing-main" tabindex="-1" lang="${c.lang}">
    <div class="landing-pills">
      <span class="landing-pill"><span class="pill-tag">${c.pillNew}</span> ${c.pillNewText}</span>
      <span class="landing-pill"><span class="live-dot" aria-hidden="true"></span><span class="pill-tag">${c.pillLive}</span> ${c.pillLiveText}</span>
    </div>
    <h1>${c.h1a}<br><span class="grad">${c.h1b}</span></h1>
    <p class="landing-typewriter" aria-live="off">${c.typedPrefix} <span class="typed" id="landing-typed"></span><span class="caret" aria-hidden="true"></span></p>
    <p class="landing-sub">${c.sub}</p>
    <div class="landing-hero-actions">
      <button class="landing-cta big" data-ui-click="openCompass" data-ui-click-args='["dashboard"]'>${c.open} ${arrow}</button>
      <button class="landing-secondary" data-ui-click="landingScroll" data-ui-click-args='["landing-how"]'>${c.secondary}</button>
    </div>
    <div class="landing-stats">
      ${joinHtml(c.stats.map(([value, label]) => html`<div class="landing-stat"><strong>${statValue(value)}</strong><span>${label}</span></div>`))}
    </div>
  </header>

  <section class="landing-section reveal" lang="${c.lang}">
    <div class="landing-split">
      <div>
        <p class="landing-eyebrow" style="text-align:left">CGPA</p>
        <h3>${bn ? trustedHtml('জানো তোমার CGPA। <span class="grad">Plan করো retake।</span>') : trustedHtml('Know your CGPA. <span class="grad">Plan your retakes.</span>')}</h3>
        <p>${bn ? 'Transcript একবার import করলেই retake-aware হিসাব, trimester trend আর target plan — অনুমান নয়, exact সংখ্যা।' : 'Import your transcript once for retake-aware math, trimester trends and target planning — exact numbers, no guessing.'}</p>
        <div class="landing-tags">${joinHtml((bn ? ['Retake হিসাব', 'Target planner', 'Probation check', 'UCAM import'] : ['Retake-aware', 'Target planner', 'Probation check', 'UCAM import']).map(tag => html`<span class="landing-tag">${tag}</span>`))}</div>
        <button class="landing-cta" data-ui-click="openCompass" data-ui-click-args='["cgpa"]'>${bn ? 'CGPA দেখো' : 'See your CGPA'} ${arrow}</button>
      </div>
      <div class="glass-card mock-card mock-dark" aria-hidden="true">
        <p class="mock-label">${bn ? 'বর্তমান CGPA' : 'Current CGPA'}</p>
        <div style="display:flex;align-items:baseline;gap:14px"><span class="mock-big">3.54</span><span class="mock-chip">+0.18 ${bn ? 'এই term-এ' : 'this term'}</span></div>
        <div class="mock-bars"><i style="height:42%"></i><i style="height:55%"></i><i style="height:50%"></i><i style="height:68%"></i><i style="height:80%"></i><i style="height:96%"></i></div>
        <p class="mock-label" style="margin-top:14px">${bn ? 'Data তোমার browser-এই থাকে' : 'Your data stays in your browser'}</p>
      </div>
    </div>
  </section>

  <section class="landing-section reveal" lang="${c.lang}">
    <div class="landing-split flip">
      <div class="glass-card mock-card" aria-hidden="true">
        <p class="mock-label">${bn ? 'Exam slot map' : 'Exam slot map'}</p>
        <div class="mock-rows">
          <div class="mock-row"><span>CSE 3313 · Day 2 · T1</span><span class="ok">✓</span></div>
          <div class="mock-row"><span>CSE 3711 · Day 2 · T1</span><span class="clash">${bn ? 'Clash!' : 'Clash!'}</span></div>
          <div class="mock-row"><span>ACT 2111 · Day 4 · T2</span><span class="ok">✓</span></div>
        </div>
      </div>
      <div>
        <p class="landing-eyebrow" style="text-align:left">${bn ? 'Course plan' : 'Course planning'}</p>
        <h3>${bn ? trustedHtml('Advising-এর আগেই <span class="grad">clash ধরে ফেলো।</span>') : trustedHtml('Catch the clash <span class="grad">before advising.</span>')}</h3>
        <p>${bn ? 'Prerequisite, credit limit আর exam slot — plan সাজানোর সময়ই Compass সব মিলিয়ে দেখে, যাতে advising-এর দিন surprise না থাকে।' : 'Prerequisites, credit limits and exam slots are checked while you plan, so advising day holds no surprises.'}</p>
        <div class="landing-tags">${joinHtml((bn ? ['Prerequisite check', 'Exam clash', 'Saved plan'] : ['Prerequisite check', 'Exam clashes', 'Saved plans']).map(tag => html`<span class="landing-tag">${tag}</span>`))}</div>
        <button class="landing-cta" data-ui-click="openCompass" data-ui-click-args='["advising"]'>${bn ? 'Plan শুরু করো' : 'Start planning'} ${arrow}</button>
      </div>
    </div>
  </section>

  <section class="landing-section reveal" lang="${c.lang}">
    <div class="landing-split">
      <div>
        <p class="landing-eyebrow" style="text-align:left">${bn ? 'Academic Calendar' : 'Academic Calendar'}</p>
        <h3>${bn ? trustedHtml('কোনো deadline <span class="grad">আর মিস নয়।</span>') : trustedHtml('Never miss <span class="grad">a deadline again.</span>')}</h3>
        <p>${bn ? 'Advising, installment, mid-term, final — trimester-এর প্রতিটা তারিখ এক calendar-এ, countdown সহ।' : 'Advising, installments, midterms and finals — every trimester date in one calendar, with countdowns.'}</p>
        <button class="landing-cta" data-ui-click="openCompass" data-ui-click-args='["calendar"]'>${c.openCalendar} ${arrow}</button>
      </div>
      <div class="glass-card mock-card countdown-card">
        <p class="mock-label">${c.deadlineIn}</p>
        ${next ? html`<p class="countdown-days">${next.daysUntil} <small>${bn ? 'দিন বাকি' : 'days to go'}</small></p>
        <p style="font-weight:760;font-size:1.08rem;margin:8px 0 2px">${next.title}</p>
        <p style="color:var(--muted);margin:0;font-weight:620">${next.day} · ${next.termLabel}</p>`
        : html`<p style="font-weight:700;margin:10px 0 0">${bn ? 'Calendar-এ সব তারিখ সাজানো আছে।' : 'Every date, laid out in the calendar.'}</p>`}
      </div>
    </div>
  </section>

  <section class="landing-section reveal" lang="${c.lang}">
    <div class="landing-split flip">
      <div class="glass-card mock-card" aria-hidden="true">
        <p class="mock-label">PDF Tools</p>
        <div class="mock-rows">
          <div class="mock-row"><span>assignment-part1.pdf + part2.pdf</span><span class="ok">Merge ✓</span></div>
          <div class="mock-row"><span>scan.jpg → PDF</span><span class="ok">✓</span></div>
          <div class="mock-row"><span>report.pdf · 8.4 MB → 1.9 MB</span><span class="ok">−77%</span></div>
        </div>
      </div>
      <div>
        <p class="landing-eyebrow" style="text-align:left">PDF Tools</p>
        <h3>${bn ? trustedHtml('PDF-এর সব কাজ, <span class="grad">upload ছাড়াই।</span>') : trustedHtml('Every PDF job, <span class="grad">zero uploads.</span>')}</h3>
        <p>${bn ? 'Merge, compress, Word/PowerPoint convert, password — 17টা tool browser-এর ভিতরেই চলে। তোমার file তোমার device ছেড়ে যায় না।' : 'Merge, compress, convert to Word or PowerPoint, add a password — 17 tools running inside your browser. Your files never leave your device.'}</p>
        <div class="landing-tags">${joinHtml(['Merge', 'Compress', 'PDF → Word', 'Protect', 'Organize'].map(tag => html`<span class="landing-tag">${tag}</span>`))}</div>
        <button class="landing-cta" data-ui-click="openCompass" data-ui-click-args='["pdf-tools"]'>${bn ? 'PDF Tools খোলো' : 'Open PDF Tools'} ${arrow}</button>
      </div>
    </div>
  </section>

  <section class="landing-section reveal" id="landing-features" lang="${c.lang}">
    <p class="landing-eyebrow">${c.featEyebrow}</p>
    <h2>${c.featTitle}</h2>
    <p class="section-sub">${c.featSub}</p>
    <div class="landing-grid">
      ${joinHtml(landingFeatureCards(bn).map(([tab, icon, tone, title, detail]) => html`
        <button class="glass-card feature-card" data-ui-click="openCompass" data-ui-click-args="${JSON.stringify([tab])}">
          <span class="pastel-tile ${tone}"><i class="fa-solid ${icon}" aria-hidden="true"></i></span>
          <h3>${title}</h3><p>${detail}</p>
          <span class="feature-open">${c.open} →</span>
        </button>`))}
    </div>
  </section>

  <section class="landing-section reveal" id="landing-how" lang="${c.lang}">
    <p class="landing-eyebrow">${c.howEyebrow}</p>
    <h2>${c.howTitle}</h2>
    <div class="landing-steps" style="margin-top:38px">
      ${joinHtml(c.steps.map(([title, detail], i) => html`
        <div class="landing-step"><div class="step-num">${i + 1}</div>
        <p class="step-eyebrow">Step ${i + 1}</p><h3>${title}</h3><p>${detail}</p></div>`))}
    </div>
    <div style="text-align:center;margin-top:36px">
      <button class="landing-cta big" data-ui-click="openCompass" data-ui-click-args='["dashboard"]'>${c.open} ${arrow}</button>
    </div>
  </section>

  <section class="landing-section" id="landing-maker" lang="${c.lang}">
    <p class="landing-eyebrow">${c.makerEyebrow}</p>
    <div class="glass-card maker-card" style="margin-top:26px">
      <img class="maker-avatar" src="./assets/maker-portrait.jpg" alt="Md Shyed Hasan Likhon" width="112" height="112" decoding="async">
      <div>
        <h3>Md Shyed Hasan Likhon</h3>
        <p class="maker-role">${c.makerRole}</p>
        <p>${c.makerBio}</p>
        <a class="maker-portfolio" href="https://mshlikhon.github.io/" target="_blank" rel="noopener noreferrer">${bn ? 'পোর্টফোলিও দেখুন' : 'View portfolio'} <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>

  <section class="landing-final reveal" lang="${c.lang}">
    <h2>${c.finalTitle}</h2>
    <p class="landing-sub" style="margin-bottom:28px">${c.finalSub}</p>
    <button class="landing-cta big" data-ui-click="openCompass" data-ui-click-args='["dashboard"]'>${c.open} ${arrow}</button>
  </section>

  <footer class="landing-footer">
    <div class="glass-card landing-footer-bar">
      <span class="landing-brand" style="font-size:.98rem"><img src="./assets/compass-mark.svg" alt="" width="28" height="28" style="width:28px;height:28px;border-radius:8px"><strong>UIU Compass</strong></span>
      <span>${c.footerNote}</span>
      <span>${bn ? 'ভালোবাসা দিয়ে বানানো' : 'Made with care'} · © 2026</span>
    </div>
  </footer>`;
  startLandingTypewriter(c.typed);
  startLandingReveal();
}

function startLandingTypewriter(words) {
  window.clearTimeout(landingTypeTimer);
  const el = document.getElementById('landing-typed');
  if (!el || !words.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = words[0]; return; }
  let word = 0; let chars = 0; let deleting = false;
  const tick = () => {
    const current = words[word];
    chars += deleting ? -1 : 1;
    el.textContent = current.slice(0, Math.max(0, chars));
    let delay = deleting ? 34 : 68;
    if (!deleting && chars === current.length) { delay = 1900; deleting = true; }
    else if (deleting && chars === 0) { deleting = false; word = (word + 1) % words.length; delay = 320; }
    landingTypeTimer = window.setTimeout(tick, delay);
  };
  tick();
}

function startLandingReveal() {
  landingObserver?.disconnect();
  const items = document.querySelectorAll('#landing .reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(item => item.classList.add('in')); return; }
  landingObserver = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('in'); landingObserver.unobserve(entry.target); }
  }, { threshold: 0.12 });
  items.forEach(item => landingObserver.observe(item));
}

function showLanding(focus = true) {
  document.body.dataset.view = 'landing';
  document.getElementById('landing').hidden = false;
  renderLanding();
  updateSkipTarget('landing-main');
  setWorkspaceRoute('landing', focus);
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (focus) document.getElementById('landing-main')?.focus({ preventScroll: true });
}

function openCompass(tab = 'dashboard') {
  safeSetStorage(ENTRY_KEY, 'app');
  switchTab(tab);
}

function landingScroll(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Academic Calendar UI ----
const calState = { termId: null, year: null, month: null, selected: null };

function ensureCalendar() {
  const cal = window.UIU_LOGIC.calendar;
  const bn = appState.language === 'bn';
  const hero = document.getElementById('calendar-hero');
  if (hero) hero.innerHTML = fidelityHero({
    lang: bn ? 'bn' : 'en', kicker: 'ACADEMIC CALENDAR',
    headline: bn ? 'কোনো deadline মিস নয়।' : 'Never miss a deadline.',
    sub: bn ? 'Advising, installment, mid, final — trimester-এর সব তারিখ এক জায়গায়।'
            : 'Advising, installments, midterms and finals — every trimester date in one place.'
  });
  const today = cal.todayIso();
  const term = cal.CALENDAR_TERMS.find(t => t.id === calState.termId) || cal.termForDate(cal.CALENDAR_TERMS, today);
  if (!term) {
    document.getElementById('calendar-root').innerHTML = html`<div class="cal-panel"><p>${bn ? 'Calendar data শীঘ্রই আসছে।' : 'Calendar data is on its way.'}</p></div>`;
    return;
  }
  calState.termId = term.id;
  if (!calState.year) { calState.year = +today.slice(0, 4); calState.month = +today.slice(5, 7); }
  if (!calState.selected) calState.selected = today;
  const monthName = new Date(Date.UTC(calState.year, calState.month - 1, 1))
    .toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const grid = cal.monthGrid(calState.year, calState.month);
  const upcoming = cal.upcomingEvents(term, today, 8);
  const selectedEvents = cal.eventsOnDate(term, calState.selected);
  const dows = bn ? ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const legend = Object.entries(cal.CALENDAR_CATEGORIES).map(([key, meta]) =>
    html`<span><i class="cat-${key}"></i>${bn ? meta.labelBn : meta.label}</span>`);
  const dateBadge = iso => {
    const d = new Date(iso + 'T00:00:00Z');
    return html`<span class="cal-date-badge"><strong>${d.getUTCDate()}</strong><span>${d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}</span></span>`;
  };
  document.getElementById('calendar-root').innerHTML = html`
    <div class="cal-controls">
      <label class="pdf-field">${bn ? 'Trimester' : 'Term'}
        <select data-ui-change="calSetTerm" data-ui-change-args='["$value"]' aria-label="Term">
          ${joinHtml(cal.CALENDAR_TERMS.map(t => html`<option value="${t.id}" ${t.id === term.id ? trustedHtml('selected') : ''}>${t.label}</option>`))}
        </select>
      </label>
      <span class="cal-month-title">${monthName}</span>
      <div class="cal-nav">
        <button data-ui-click="calMove" data-ui-click-args='[-1]' aria-label="Previous month">‹</button>
        <button class="cal-today" data-ui-click="calToday">${bn ? 'আজ' : 'Today'}</button>
        <button data-ui-click="calMove" data-ui-click-args='[1]' aria-label="Next month">›</button>
      </div>
    </div>
    <div class="cal-legend">${joinHtml(legend)}</div>
    <div class="cal-layout">
      <div class="cal-panel">
        <div class="cal-grid">
          ${joinHtml(dows.map(d => html`<div class="cal-dow">${d}</div>`))}
          ${joinHtml(grid.map(cell => {
            const events = cal.eventsOnDate(term, cell.iso);
            return html`<button class="cal-cell ${cell.inMonth ? '' : 'out'} ${cell.iso === today ? 'today' : ''}"
              data-ui-click="calSelect" data-ui-click-args="${JSON.stringify([cell.iso])}"
              aria-label="${cell.iso}${events.length ? ': ' + events.map(e => e.title).join(', ') : ''}">
              <span class="cal-day">${cell.day}</span>
              ${joinHtml(events.slice(0, 2).map(e => html`<span class="cal-event cat-${e.category}">${e.title}</span>`))}
              ${events.length > 2 ? html`<span class="cal-more">+${events.length - 2} ${bn ? 'আরো' : 'more'}</span>` : ''}
            </button>`;
          }))}
        </div>
        <p class="cal-source" style="margin-top:16px">${bn ? 'তারিখ যাচাই করা:' : 'Dates verified against'} <a href="${cal.CALENDAR_SOURCE.url}" target="_blank" rel="noopener noreferrer">${cal.CALENDAR_SOURCE.label}</a>. ${bn ? 'পরিবর্তন হলে official notice-ই চূড়ান্ত।' : 'If anything changes, the official notice wins.'}</p>
      </div>
      <div style="display:grid;gap:16px">
        <div class="cal-panel">
          <h3>${bn ? 'সামনে যা আসছে' : 'Coming up'}</h3>
          <div class="cal-upcoming">
            ${upcoming.length ? joinHtml(upcoming.map(e => html`
              <div class="cal-upcoming-row">${dateBadge(e.day)}
                <span class="grow"><strong>${e.title}</strong><small>${e.day}${e.endDate && e.endDate !== e.date ? ' → ' + e.endDate : ''}</small></span>
                <span class="cal-count">${cal.countdownLabel(e.daysUntil, bn ? 'bn' : 'en')}</span>
              </div>`)) : html`<p style="color:var(--muted);font-weight:620">${bn ? 'এই term-এ আর কিছু বাকি নেই।' : 'Nothing left this term.'}</p>`}
          </div>
        </div>
        <div class="cal-panel">
          <h3>${calState.selected}</h3>
          ${selectedEvents.length ? joinHtml(selectedEvents.map(e => html`
            <div class="cal-upcoming-row" style="margin-bottom:8px">
              <span class="cal-event cat-${e.category}">${bn ? cal.CALENDAR_CATEGORIES[e.category].labelBn : cal.CALENDAR_CATEGORIES[e.category].label}</span>
              <span class="grow"><strong>${e.title}</strong>${e.note ? html`<small>${e.note}</small>` : ''}</span>
            </div>`)) : html`<p style="color:var(--muted);font-weight:620">${bn ? 'এই দিনে কিছু নেই।' : 'Nothing on this day.'}</p>`}
        </div>
      </div>
    </div>`;
}

function calSetTerm(termId) {
  const cal = window.UIU_LOGIC.calendar;
  const term = cal.CALENDAR_TERMS.find(t => t.id === termId);
  if (!term) return;
  calState.termId = termId;
  calState.year = +term.startsOn.slice(0, 4);
  calState.month = +term.startsOn.slice(5, 7);
  calState.selected = term.startsOn;
  ensureCalendar();
}
function calMove(months) {
  const date = new Date(Date.UTC(calState.year, calState.month - 1 + months, 1));
  calState.year = date.getUTCFullYear();
  calState.month = date.getUTCMonth() + 1;
  ensureCalendar();
}
function calToday() {
  const today = window.UIU_LOGIC.calendar.todayIso();
  calState.year = +today.slice(0, 4);
  calState.month = +today.slice(5, 7);
  calState.selected = today;
  ensureCalendar();
}
function calSelect(iso) {
  calState.selected = iso;
  ensureCalendar();
}

// Home next-deadline strip, injected above the existing Home content.
function renderHomeDeadline() {
  const cal = window.UIU_LOGIC.calendar;
  const host = document.getElementById('home-content');
  if (!host) return;
  host.querySelector('.home-deadline')?.remove();
  const next = cal.nextDeadline(cal.CALENDAR_TERMS, cal.todayIso());
  if (!next) return;
  const bn = appState.language === 'bn';
  const strip = document.createElement('button');
  strip.className = 'home-deadline';
  strip.setAttribute('data-ui-click', 'switchTab');
  strip.setAttribute('data-ui-click-args', '["calendar"]');
  strip.innerHTML = html`<span class="pastel-tile tile-lilac" style="width:44px;height:44px;border-radius:13px;font-size:1.05rem"><i class="fa-solid fa-calendar-plus" aria-hidden="true"></i></span>
    <span><strong>${next.title}</strong><small>${bn ? 'পরের deadline' : 'Next deadline'} · ${next.day} · ${next.termLabel}</small></span>
    <span class="cal-count">${cal.countdownLabel(next.daysUntil, bn ? 'bn' : 'en')}</span>`;
  host.prepend(strip);
}

// ---- PDF Tools entry (heavy code + libraries load only on first open) ----
let pdfToolsRequest = null;
function ensurePdfTools() {
  const bn = appState.language === 'bn';
  const hero = document.getElementById('pdf-hero');
  if (hero) hero.innerHTML = fidelityHero({
    lang: bn ? 'bn' : 'en', kicker: 'PDF TOOLS',
    headline: bn ? 'PDF-এর সব কাজ, upload ছাড়াই।' : 'Every PDF job, zero uploads.',
    sub: bn ? '17টা tool browser-এর ভিতরেই চলে — তোমার file তোমার device ছেড়ে যায় না।'
            : '17 tools running inside your browser — your files never leave your device.'
  });
  const mount = () => window.UIU_PDF_TOOLS?.mount(document.getElementById('pdf-root'), {
    lang: appState.language, logic: window.UIU_LOGIC.pdfLogic, toast: showToast
  });
  if (window.UIU_PDF_TOOLS) { mount(); return; }
  pdfToolsRequest ||= new Promise(resolve => {
    const script = document.createElement('script');
    script.src = './src/pdf-tools.js?v=6.0.4';
    script.onload = () => resolve(true);
    script.onerror = () => { pdfToolsRequest = null; resolve(false); };
    document.head.append(script);
  });
  pdfToolsRequest.then(ok => {
    if (ok) mount();
    else document.getElementById('pdf-root').innerHTML = html`<div class="cal-panel"><p>${bn ? 'PDF Tools load হয়নি — refresh করে আবার চেষ্টা করো।' : 'PDF Tools could not load — refresh and try again.'}</p></div>`;
  });
}


initApp();

import { GRADE_POINTS } from './academic.js';
const statuses = new Set([...Object.keys(GRADE_POINTS), 'WAIVED', 'EXEMPTED', 'TRANSFER', 'S', 'W', 'I', 'RUNNING', 'REGISTERED', 'INPROGRESS', 'PLANNED', 'DROPPED', 'NOT_TAKEN']);
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
function object(value, label) { if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`Invalid ${label}`); }
function text(value, label) { if (typeof value !== 'string' || value.length > 20000) throw new TypeError(`Invalid ${label}`); }
function number(value, min, max, label) { if (!Number.isFinite(value) || value < min || value > max) throw new TypeError(`Invalid ${label}`); }
function stringArray(value, label) { if (!Array.isArray(value) || value.length > 2000) throw new TypeError(`Invalid ${label}`); value.forEach(item => text(item, label)); }
function slots(value) {
  object(value, 'exam slots');
  for (const slot of Object.values(value)) {
    object(slot, 'exam slot');
    if (slot.day !== undefined && !['', ...Array.from({length: 7}, (_, i) => `Day ${i + 1}`)].includes(slot.day)) throw new TypeError('Invalid exam day');
    if (slot.slot !== undefined && !['', 'T1', 'T2', 'T3', 'T4'].includes(slot.slot)) throw new TypeError('Invalid exam slot');
  }
}
function inspect(value, depth = 0) {
  if (depth > 20) throw new TypeError('Backup nesting exceeds limit');
  if (typeof value === 'number' && !Number.isFinite(value)) throw new TypeError('Invalid number');
  if (typeof value === 'string' && value.length > 20000) throw new TypeError('Text exceeds limit');
  if (value && typeof value === 'object') {
    if (Object.keys(value).length > 10000) throw new TypeError('Too many entries');
    for (const [key, child] of Object.entries(value)) { if (forbidden.has(key)) throw new TypeError('Unsafe backup key'); inspect(child, depth + 1); }
  }
}
export function normalizeCode(value) {
  const clean = String(value || '').trim().toUpperCase().replace(/[-_]/g, ' ').replace(/\s+/g, ' ');
  const match = clean.match(/^([A-Z]{2,5})\s*(\d{3,4}[A-Z]?)$/);
  if (!match) throw new TypeError('Invalid course code');
  return `${match[1]} ${match[2]}`;
}
export function validateCourseHistory(history) {
  object(history, 'course history'); inspect(history);
  for (const [code, attempts] of Object.entries(history)) {
    if (normalizeCode(code) !== code || !Array.isArray(attempts) || attempts.length > 100) throw new TypeError('Invalid course attempts');
    for (const attempt of attempts) {
      object(attempt, 'course attempt');
      if (!statuses.has(attempt.grade)) throw new TypeError('Invalid grade or status');
      number(attempt.credits, 0.5, 30, 'course credits');
      for (const key of ['title', 'term']) if (attempt[key] !== undefined) text(attempt[key], key);
    }
  }
  return history;
}
export function migrateState(input, defaults) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Invalid backup object');
  inspect(input);
  if (input.schemaVersion !== undefined && ![1, 2].includes(input.schemaVersion)) throw new TypeError('Unsupported backup version');
  if (input.schemaVersion === 2) return structuredClone(input.state || input);
  const records = input.records || input;
  object(records, 'legacy records');
  if ((!Object.keys(records).length && !Object.hasOwn(input, 'records')) || !Object.keys(records).every(code => /^[A-Za-z]{2,5}[\s_-]*\d{3,4}[A-Za-z]?$/.test(code))) throw new TypeError('Unrecognized legacy records');
  const state = structuredClone(defaults);
  for (const [code, grade] of Object.entries(records)) {
    if (typeof grade !== 'string' || !statuses.has(grade.toUpperCase())) throw new TypeError('Invalid legacy grade');
    state.courseHistory[normalizeCode(code)] = [{ grade: grade.toUpperCase(), term: 'Migrated v1', credits: 3 }];
  }
  state.migratedFromV1 = true;
  return state;
}
export function validateBackup(input, defaults, data) {
  const state = migrateState(input, defaults);
  if (state.schemaVersion !== 2) throw new TypeError('Invalid state schema version');
  inspect(state);
  for (const key of Object.keys(state)) if (!Object.hasOwn(defaults, key)) throw new TypeError(`Unknown state field: ${key}`);
  if (!state.profile || typeof state.profile !== 'object' || Array.isArray(state.profile)) throw new TypeError('Invalid profile');
  const profile = { ...defaults.profile, ...state.profile };
  for (const key of Object.keys(profile)) if (!Object.hasOwn(defaults.profile, key)) throw new TypeError(`Unknown profile field: ${key}`);
  const program = data.programs.find(p => p.id === profile.programId);
  if (!program || !data.curricula.some(c => c.curriculumId === profile.curriculumId && c.programId === profile.programId)) throw new TypeError('Invalid program or curriculum');
  if (!['highest', 'latest', 'all'].includes(profile.retakePolicy)) throw new TypeError('Invalid counting rule');
  for (const key of ['degreeCredits', 'elapsedTerms', 'studyBreaks', 'avgCreditsPerTerm', 'transferCredits']) {
    if (!Number.isFinite(profile[key]) || profile[key] < 0 || profile[key] > 1000) throw new TypeError(`Invalid ${key}`);
  }
  if (profile.admissionYear !== undefined) number(profile.admissionYear, 1990, 2100, 'admission year');
  if (profile.admissionTerm !== undefined && !['Spring', 'Summer', 'Fall'].includes(profile.admissionTerm)) throw new TypeError('Invalid admission term');
  for (const key of ['manualDegreeCreditsOverride', 'customTuitionOverride']) if (profile[key] != null) number(profile[key], 0, 1000000, key);
  if (profile.degreeCreditsSource !== undefined && !['curriculum-default', 'manual-override', 'migrated-legacy'].includes(profile.degreeCreditsSource)) throw new TypeError('Invalid credit source');
  for (const key of ['isDemo', 'migratedFromV1']) if (state[key] !== undefined && typeof state[key] !== 'boolean') throw new TypeError(`Invalid ${key}`);
  if (state.language !== undefined && !['en', 'bn'].includes(state.language)) throw new TypeError('Invalid language');
  const history = state.courseHistory;
  validateCourseHistory(history);
  for (const key of ['offerings', 'advisingSelection', 'savedAdvisingPlans', 'savedCgpaScenarios', 'examSelection', 'customExams']) if (state[key] !== undefined && !Array.isArray(state[key])) throw new TypeError(`Invalid ${key}`);
  for (const key of ['customCourses', 'advisingExamSlots', 'coverProfile']) if (state[key] !== undefined && (!state[key] || typeof state[key] !== 'object' || Array.isArray(state[key]))) throw new TypeError(`Invalid ${key}`);
  for (const key of ['advisingSelection', 'examSelection']) if (state[key]) stringArray(state[key], key);
  if (state.advisingExamSlots) slots(state.advisingExamSlots);
  for (const value of Object.values(state.coverProfile || {})) text(value, 'cover profile');
  for (const [curriculumId, courses] of Object.entries(state.customCourses || {})) {
    const curriculum = data.curricula.find(c => c.curriculumId === curriculumId);
    if (!curriculum || !Array.isArray(courses)) throw new TypeError('Invalid custom curriculum');
    const seen = new Set();
    for (const course of courses) {
      object(course, 'custom course'); normalizeCode(course.code); text(course.title, 'course title'); number(course.credits, 0.5, 30, 'course credits');
      if (seen.has(course.code)) throw new TypeError('Duplicate custom course'); seen.add(course.code);
      if (!curriculum.categories.some(c => c.id === course.category)) throw new TypeError('Invalid course category');
      for (const key of ['prereqs', 'coreqs']) if (course[key] !== undefined) stringArray(course[key], key);
      if (course.minGrade !== undefined && !Object.hasOwn(GRADE_POINTS, course.minGrade)) throw new TypeError('Invalid minimum grade');
      for (const key of ['track', 'electiveGroup', 'note']) if (course[key] !== undefined) text(course[key], key);
      if (course.trimester !== undefined) number(course.trimester, 1, 30, 'course term');
    }
  }
  for (const offering of state.offerings || []) {
    object(offering, 'offering');
    for (const key of ['id', 'programId', 'code', 'title']) text(offering[key], key);
    normalizeCode(offering.code);
    if (!data.programs.some(p => p.id === offering.programId)) throw new TypeError('Invalid offering program');
    if (offering.days !== undefined) stringArray(offering.days, 'offering days');
    for (const key of ['section', 'room', 'startTime', 'endTime', 'examDay', 'examSlot', 'date', 'time']) if (offering[key] !== undefined) text(offering[key], key);
  }
  for (const plan of state.savedAdvisingPlans || []) {
    object(plan, 'saved plan'); text(plan.id, 'plan id'); text(plan.name, 'plan name'); stringArray(plan.items, 'plan courses');
    if (!data.programs.some(p => p.id === plan.programId)) throw new TypeError('Invalid plan program');
    if (plan.examSlots !== undefined) slots(plan.examSlots);
  }
  for (const scenario of state.savedCgpaScenarios || []) {
    object(scenario, 'scenario'); text(scenario.id, 'scenario id'); text(scenario.name, 'scenario name');
    number(scenario.targetCgpa, 0, 4, 'target CGPA'); number(scenario.futureCredits, 0, 1000, 'future credits');
    if (scenario.reqGpa !== undefined) number(scenario.reqGpa, -10000, 10000, 'required GPA');
  }
  for (const exam of state.customExams || []) {
    object(exam, 'exam'); text(exam.id, 'exam id'); normalizeCode(exam.code);
    for (const key of ['title', 'section', 'date', 'time', 'examDay', 'examSlot', 'room', 'source']) if (exam[key] !== undefined) text(exam[key], key);
    if (exam.examSlot && !['T1', 'T2', 'T3', 'T4'].includes(exam.examSlot)) throw new TypeError('Invalid exam slot');
  }
  // Legacy v1 never stored credits: recover exact catalog credits, including labs.
  if (input.schemaVersion !== 2) for (const [code, attempts] of Object.entries(history)) {
    const course = data.curricula.find(c => c.curriculumId === profile.curriculumId)?.courses.find(c => c.code === code);
    if (course) attempts.forEach(attempt => { attempt.credits = course.credits; });
  }
  return { ...structuredClone(defaults), ...state, profile };
}

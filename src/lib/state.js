import { GRADE_POINTS } from './academic.js';
const statuses = new Set([...Object.keys(GRADE_POINTS), 'WAIVED', 'EXEMPTED', 'TRANSFER', 'S', 'W', 'I', 'RUNNING', 'REGISTERED', 'INPROGRESS', 'PLANNED', 'DROPPED', 'NOT_TAKEN']);
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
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
export function migrateState(input, defaults) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Invalid backup object');
  inspect(input);
  if (input.schemaVersion !== undefined && ![1, 2].includes(input.schemaVersion)) throw new TypeError('Unsupported backup version');
  if (input.schemaVersion === 2) return structuredClone(input.state || input);
  const records = input.records || input;
  if (!Object.keys(records).length || !Object.keys(records).every(code => /^[A-Za-z]{2,5}[\s_-]*\d{3,4}[A-Za-z]?$/.test(code))) throw new TypeError('Unrecognized legacy records');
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
  inspect(state);
  for (const key of Object.keys(state)) if (!Object.hasOwn(defaults, key)) throw new TypeError(`Unknown state field: ${key}`);
  if (!state.profile || typeof state.profile !== 'object' || Array.isArray(state.profile)) throw new TypeError('Invalid profile');
  const profile = { ...defaults.profile, ...state.profile };
  const program = data.programs.find(p => p.id === profile.programId);
  if (!program || !data.curricula.some(c => c.curriculumId === profile.curriculumId && c.programId === profile.programId)) throw new TypeError('Invalid program or curriculum');
  if (!['highest', 'latest', 'all'].includes(profile.retakePolicy)) throw new TypeError('Invalid counting rule');
  for (const key of ['degreeCredits', 'elapsedTerms', 'studyBreaks', 'avgCreditsPerTerm', 'transferCredits']) {
    if (!Number.isFinite(profile[key]) || profile[key] < 0 || profile[key] > 1000) throw new TypeError(`Invalid ${key}`);
  }
  const history = state.courseHistory;
  if (!history || typeof history !== 'object' || Array.isArray(history)) throw new TypeError('Invalid course history');
  for (const [code, attempts] of Object.entries(history)) {
    if (normalizeCode(code) !== code || !Array.isArray(attempts) || attempts.length > 100) throw new TypeError('Invalid course attempts');
    for (const a of attempts) {
      if (!a || !statuses.has(a.grade) || !Number.isFinite(a.credits) || a.credits <= 0 || a.credits > 30 || (a.title !== undefined && typeof a.title !== 'string') || (a.term !== undefined && typeof a.term !== 'string')) throw new TypeError('Invalid course attempt');
    }
  }
  for (const key of ['offerings', 'advisingSelection', 'savedAdvisingPlans', 'savedCgpaScenarios', 'examSelection', 'customExams']) if (state[key] !== undefined && !Array.isArray(state[key])) throw new TypeError(`Invalid ${key}`);
  for (const key of ['customCourses', 'advisingExamSlots', 'coverProfile']) if (state[key] !== undefined && (!state[key] || typeof state[key] !== 'object' || Array.isArray(state[key]))) throw new TypeError(`Invalid ${key}`);
  return { ...structuredClone(defaults), ...state, profile };
}

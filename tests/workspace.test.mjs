import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import * as academic from '../src/lib/academic.js';
import * as markup from '../src/lib/html.js';
import * as state from '../src/lib/state.js';
import * as planner from '../src/lib/planner.js';
import * as ucam from '../src/lib/ucam.js';
import * as coreFlows from '../src/core-flows.js';


const data = JSON.parse(readFileSync(new URL('../src/data.json', import.meta.url)));
const source = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
function workspace(fields = {}) {
  const storage = new Map();
  const context = vm.createContext({
    window: { UIU_COMPASS_DATA: data, UIU_LOGIC: { ...academic, ...markup, ...state, ...planner, ...ucam, ...coreFlows } },
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    document: { getElementById: id => fields[id] }, structuredClone, console
  });
  vm.runInContext(source.replace(/initApp\(\);\s*$/, ''), context);
  // Stub the rendering boundary only; exercise actual state transitions,
  // sample loading and backup validation against the production dataset.
  vm.runInContext(`
    refreshAllViews = () => {}; switchTab = () => {};
    populateProgramAndCurriculumSelectors = () => {}; syncSetupInputsFromState = () => {};
    syncRunningToSimulator = () => {}; showToast = () => {}; applyLanguageStrings = () => {};
  `, context);
  return { storage, run: code => vm.runInContext(code, context) };
}
test('all existing panels map to one of five primary destinations', () => {
  const { run } = workspace();
  assert.equal(run('Object.keys(WORKSPACE_GROUPS).length'), 5);
  for (const [panel, parent] of Object.entries({ dashboard: 'dashboard', graduation: 'dashboard', record: 'record', curriculum: 'record', advising: 'advising', cgpa: 'cgpa', retakes: 'cgpa', calculator: 'tools', fees: 'tools', exams: 'tools', tools: 'tools', reports: 'tools', settings: 'tools', 'tools-hub': 'tools', manual: 'tools' })) assert.equal(run(`workspaceGroup('${panel}')`), parent);
});
test('onboarding resumes empty workspaces and silently skips existing records', () => {
  const { storage, run } = workspace();
  run('initializeWorkspaceUX()'); assert.equal(run('onboardingStep'), 1);
  storage.set('uiu_compass_onboarding_v1', 'admission');
  run('initializeWorkspaceUX()'); assert.equal(run('onboardingStep'), 2);
  storage.set('uiu_compass_onboarding_v1', 'courses');
  run('initializeWorkspaceUX()'); assert.equal(run('onboardingStep'), 3);
  run(`appState.courseHistory = {'CSE 1111':[{grade:'B',credits:3}]}; initializeWorkspaceUX()`);
  assert.equal(run('onboardingStep'), 4);
  assert.equal(storage.get('uiu_compass_onboarding_v1'), 'done');
});
test('sample opt-in populates grades and exit restores the previous profile', () => {
  const { storage, run } = workspace();
  run(`appState.profile.admissionYear = 2024; appState.profile.programId = 'EEE'; appState.profile.curriculumId = 'eee-2024'`);
  // Use the actual default curriculum identifier from the dataset.
  run(`appState.profile.curriculumId = PROGRAMS.find(p => p.id === 'EEE').defaultCurriculumId`);
  const previous = run('JSON.stringify(appState)');
  run('trySampleData()');
  assert.equal(run('appState.isDemo'), true);
  assert.ok(run('Object.keys(appState.courseHistory).length') > 20);
  assert.equal(storage.get('uiu_compass_before_demo'), previous);
  run('removeDemoData()');
  assert.equal(run('appState.profile.programId'), 'EEE');
  assert.equal(run('appState.profile.admissionYear'), 2024);
  assert.equal(run('Object.keys(appState.courseHistory).length'), 0);
  assert.equal(run('appState.isDemo'), false);
});
test('sample mode cannot overwrite an existing academic record', () => {
  const { storage, run } = workspace();
  run(`appState.courseHistory = {'CSE 1111':[{grade:'A',credits:3}]}`);
  const previous = run('JSON.stringify(appState)');
  run('trySampleData()');
  assert.equal(run('JSON.stringify(appState)'), previous);
  assert.equal(storage.has('uiu_compass_before_demo'), false);
});

test('first manual grade returns to Home with the real GPA', () => {
  const fields = Object.fromEntries(Object.entries({
    'manual-rec-code': 'CSE 1111', 'manual-rec-title': '', 'manual-rec-credits': '3',
    'manual-rec-status': 'B+', 'manual-rec-term': '261'
  }).map(([id, value]) => [id, { value }]));
  const { run } = workspace(fields);
  run(`let destination = ''; let notice = ''; switchTab = tab => { destination = tab; };
    showToast = text => { notice = text; }; firstResultPending = true; addManualCourseAttempt();`);
  assert.equal(run('destination'), 'dashboard');
  assert.match(run('notice'), /3\.33/);
  assert.equal(run('appState.courseHistory["CSE 1111"][0].grade'), 'B+');
});

test('UCAM import retains the selected grade and reveals the first real GPA', () => {
  const { run } = workspace({ 'ucam-replace-records': { checked: false } });
  run(`let destination = ''; let notice = ''; switchTab = tab => { destination = tab; };
    showToast = text => { notice = text; }; firstResultPending = true;
    parsedUcamRows = window.UIU_LOGIC.parseUcam(
      '261    CSE 2215    Data Structure and Algorithms I    3.00    B-', getActiveCurriculum().courses
    );
    applyParsedUcamCourses();`);
  assert.equal(run('destination'), 'dashboard');
  assert.match(run('notice'), /2\.67/);
  assert.equal(run('appState.courseHistory["CSE 2215"][0].grade'), 'B-');
});

test('undo restores pre-import history without wiping unrelated workspace settings', () => {
  const { run } = workspace({ 'ucam-replace-records': { checked: false } });
  run(`parsedUcamRows = window.UIU_LOGIC.parseUcam('261    CSE 2215    Data Structure and Algorithms I    3.00    B-', getActiveCurriculum().courses);
    applyParsedUcamCourses();
    appState.language = 'bn';
    undoCourseImport();`);
  assert.equal(run('Object.keys(appState.courseHistory).length'), 0);
  assert.equal(run('appState.language'), 'bn');
});

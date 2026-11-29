import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import * as academic from '../src/lib/academic.js';
import * as markup from '../src/lib/html.js';
import * as state from '../src/lib/state.js';

const data = JSON.parse(readFileSync(new URL('../src/data.json', import.meta.url)));
const source = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
function workspace() {
  const storage = new Map();
  const context = vm.createContext({
    window: { UIU_COMPASS_DATA: data, UIU_LOGIC: { ...academic, ...markup, ...state } },
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    console
  });
  vm.runInContext(source.replace(/initApp\(\);\s*$/, ''), context);
  // Stub the rendering boundary only; exercise actual state transitions,
  // sample loading and backup validation against the production dataset.
  vm.runInContext(`
    refreshAllViews = () => {}; switchTab = () => {};
    populateProgramAndCurriculumSelectors = () => {}; syncSetupInputsFromState = () => {};
    syncRunningToSimulator = () => {}; showToast = () => {};
  `, context);
  return { storage, run: code => vm.runInContext(code, context) };
}
test('all existing panels map to one of five primary destinations', () => {
  const { run } = workspace();
  assert.equal(run('Object.keys(WORKSPACE_GROUPS).length'), 5);
  for (const [panel, parent] of Object.entries({ dashboard: 'dashboard', graduation: 'dashboard', record: 'record', curriculum: 'record', advising: 'advising', cgpa: 'cgpa', retakes: 'cgpa', fees: 'tools', exams: 'tools', tools: 'tools', reports: 'tools', settings: 'tools', manual: 'tools' })) assert.equal(run(`workspaceGroup('${panel}')`), parent);
});
test('onboarding resumes empty workspaces and silently skips existing records', () => {
  const { storage, run } = workspace();
  run('initializeWorkspaceUX()'); assert.equal(run('onboardingStep'), 1);
  storage.set('uiu_compass_onboarding_v1', 'courses');
  run('initializeWorkspaceUX()'); assert.equal(run('onboardingStep'), 2);
  run(`appState.courseHistory = {'CSE 1111':[{grade:'B',credits:3}]}; initializeWorkspaceUX()`);
  assert.equal(run('onboardingStep'), 3);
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

import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import * as academic from '../src/lib/academic.js';
import * as markup from '../src/lib/html.js';
import * as state from '../src/lib/state.js';

const data = JSON.parse(readFileSync(new URL('../src/data.json', import.meta.url)));
const source = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const context = vm.createContext({
  window: { UIU_COMPASS_DATA: data, UIU_LOGIC: { ...academic, ...markup, ...state } },
  localStorage: { getItem: () => null, setItem() {} },
  console
});
// Evaluate declarations only; never start the UI or fake its calculations.
vm.runInContext(source.replace(/initApp\(\);\s*$/, ''), context);
const resolve = (grades, rule = 'highest') => JSON.parse(vm.runInContext(
  `JSON.stringify(resolveCourseRecord('CSE 1111', ${JSON.stringify(rule)}, ${JSON.stringify(grades.map(grade => ({ grade, credits: 3 })))}))`, context));

test('baseline: highest and latest count different retake results', () => {
  assert.equal(resolve(['A', 'B'], 'highest').point, 4);
  assert.equal(resolve(['A', 'B'], 'latest').point, 3);
  assert.equal(resolve(['B', 'A'], 'all').point, 3.5);
});
test('baseline: non-graded status handling', () => {
  for (const grade of ['WAIVED', 'TRANSFER', 'S']) {
    assert.equal(resolve([grade]).status, 'COMPLETED');
    assert.equal(resolve([grade]).point, null);
  }
  for (const [grade, status] of Object.entries({ W: 'WITHDRAWN', I: 'INCOMPLETE', RUNNING: 'RUNNING', PLANNED: 'PLANNED', DROPPED: 'NOT_TAKEN' })) {
    assert.equal(resolve([grade]).status, status);
  }
});
test('baseline: running retake preserves earned result', () => {
  const result = resolve(['B', 'RUNNING']);
  assert.equal(result.point, 3);
  assert.equal(result.hasRunningRetake, true);
});
test('regression: all-attempt average uses positive weighted result', () => {
  const result = resolve(['A', 'F'], 'all');
  assert.equal(result.point, 2);
  assert.equal(result.status, 'COMPLETED');
});
test('baseline: legacy migration preserves recognized course keys', () => {
  const result = JSON.parse(vm.runInContext(`JSON.stringify(migrateLegacyV1Data({records:{'cse1111':'A'}}))`, context));
  assert.equal(result.courseHistory['CSE 1111'][0].grade, 'A');
  assert.equal(result.schemaVersion, 2);
});

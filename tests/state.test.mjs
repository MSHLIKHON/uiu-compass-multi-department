import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateBackup } from '../src/lib/state.js';
const data = JSON.parse(readFileSync(new URL('../src/data.json', import.meta.url)));
const defaults = { schemaVersion: 2, profile: { programId: 'CSE', curriculumId: 'cse-summer-2026', retakePolicy: 'highest', degreeCredits: 141, elapsedTerms: 0, studyBreaks: 0, avgCreditsPerTerm: 12, transferCredits: 0 }, courseHistory: {} };
test('legacy records migrate and v2 roundtrips', () => {
  const state = validateBackup({ records: { CSE1111: 'A' } }, { ...defaults, migratedFromV1: false }, data);
  assert.equal(state.courseHistory['CSE 1111'][0].grade, 'A');
  assert.deepEqual(validateBackup({ schemaVersion: 2, state: defaults }, defaults, data), defaults);
});
test('hostile and malformed restores fail without mutating defaults', () => {
  for (const input of [null, [], {}, { hello: 'world' }, { schemaVersion: 99 }, JSON.parse('{"__proto__":{"polluted":true}}'), { schemaVersion: 2, state: { ...defaults, courseHistory: [] } }, { schemaVersion: 2, state: { ...defaults, profile: { ...defaults.profile, retakePolicy: 'evil' } } }]) assert.throws(() => validateBackup(input, defaults, data));
  assert.deepEqual(defaults.courseHistory, {});
  assert.equal({}.polluted, undefined);
});

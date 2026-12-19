import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importRowIssue, courseAvailability, ucamCsvToTsv } from '../src/core-flows.js';
import { normalizeCode } from '../src/lib/state.js';

test('preview reports a fix before saving invalid course results', () => {
  assert.match(importRowIssue({ code: 'CSE 2215', credits: 0, grade: 'B-' }, normalizeCode), /0.5 and 30/);
  assert.match(importRowIssue({ code: 'CSE 2215', credits: 3, grade: 'UNKNOWN' }, normalizeCode), /Choose the grade/);
  assert.equal(importRowIssue({ code: 'CSE 2215', credits: 3, grade: 'B-' }, normalizeCode), '');
});

test('picker explains prerequisites and concurrent courses using planner data', () => {
  assert.deepEqual(courseAvailability({ eligibility: { missingPrereqs: ['CSE 1325'], missingCoreqs: [] } }, []),
    ['Locked', 'Needs CSE 1325 first']);
  assert.equal(courseAvailability({ eligibility: { missingPrereqs: [], missingCoreqs: ['CSE 1325'] } }, ['CSE 1325'])[0], 'Eligible');
});

test('CSV import retains quoted course titles', () => {
  assert.equal(ucamCsvToTsv('233,CSE 2215,"Algorithms, Part I",3,B-'), '233\tCSE 2215\tAlgorithms, Part I\t3\tB-');
});

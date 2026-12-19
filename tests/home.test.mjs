import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { termTrend } from '../src/home.js';
import { createPlanner } from '../src/lib/planner.js';

const data = JSON.parse(readFileSync(new URL('../src/data.json', import.meta.url)));

test('Home trend applies the repeat policy at each historical cutoff', () => {
  const state = {
    profile: { curriculumId: 'cse-summer-2026', programId: 'CSE', retakePolicy: 'latest',
      transferCredits: 0, elapsedTerms: 0, studyBreaks: 0, avgCreditsPerTerm: 12 },
    courseHistory: {
      'CSE 1111': [{ grade: 'F', credits: 3, term: '261' }, { grade: 'B', credits: 3, term: '262' }],
      'CSE 1112': [{ grade: 'RUNNING', credits: 1, term: '263' }]
    },
    customCourses: {},
    offerings: []
  };
  const trend = termTrend(data, state);
  assert.deepEqual(trend.map(({ term, cgpa }) => [term, cgpa]), [['261', 0], ['262', 3]]);
  assert.equal(trend.at(-1).cgpa, createPlanner(data, state).computeAcademicMetrics().cgpa);
});

test('Home trend accepts the expanded terms saved by UCAM import', () => {
  const state = {
    profile: { curriculumId: 'cse-summer-2026', programId: 'CSE', retakePolicy: 'highest',
      transferCredits: 0, elapsedTerms: 0, studyBreaks: 0, avgCreditsPerTerm: 12 },
    courseHistory: { 'CSE 1111': [{ grade: 'B-', credits: 3, term: 'Fall 2023 (233)' }] },
    customCourses: {}, offerings: []
  };
  assert.equal(termTrend(data, state)[0].cgpa, 2.67);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createPlanner } from '../src/lib/planner.js';
import { projectTerm } from '../src/lib/academic.js';
const data = JSON.parse(readFileSync(new URL('../src/data.json', import.meta.url)));
const state = (courseHistory = {}, curriculumId = 'cse-summer-2026', programId = 'CSE') => ({ profile: { curriculumId, programId, retakePolicy: 'highest', transferCredits: 0, elapsedTerms: 0, studyBreaks: 0, avgCreditsPerTerm: 12 }, courseHistory, customCourses: {}, offerings: [] });
test('production planner distinguishes graded, waived, dropped and current credits', () => {
  const input = state({ 'CSE 1111': [{grade:'B',credits:3}], 'CSE 1112': [{grade:'WAIVED',credits:1}], 'MATH 1151': [{grade:'DROPPED',credits:3}], 'ENG 1011': [{grade:'RUNNING',credits:3}] });
  const metrics = createPlanner(data, input).computeAcademicMetrics();
  assert.equal(metrics.actualCompletedCredits, 4); assert.equal(metrics.gradedCredits, 3); assert.equal(metrics.cgpa, 3); assert.equal(metrics.runningCredits, 3);
});
test('unverified curricula never receive ready status', () => {
  const curriculum = data.curricula.find(c => c.curriculumId === 'ce-2025');
  const input = state(Object.fromEntries(curriculum.courses.map(c => [c.code, [{grade:'A',credits:c.credits}]])), curriculum.curriculumId, 'CE');
  assert.notEqual(createPlanner(data, input).computeAcademicMetrics().auditOverallStatus, 'Potentially ready for adviser review');
});
test('term simulator honors lower/latest and all-attempt retakes without duplicate counting', () => {
  const courses = [{code:'CSE 1111',credits:3}]; const history = {'CSE 1111':[{grade:'A',credits:3}]};
  assert.deepEqual(projectTerm(courses,history,[{code:'CSE 1111',grade:'B',credits:3}],{},'highest'), {creditDelta:0,pointDelta:0});
  assert.deepEqual(projectTerm(courses,history,[{code:'CSE 1111',grade:'B',credits:3}],{},'latest'), {creditDelta:0,pointDelta:-3});
  assert.deepEqual(projectTerm(courses,history,[{code:'CSE 1111',grade:'B',credits:3}],{'CSE 1111':'A'},'all'), {creditDelta:3,pointDelta:9});
});

test('Fall 2023 BSCSE defaults to 138 credits without shifting other cohorts', () => {
  const input = state({}, 'cse-spring-2021');
  Object.assign(input.profile, { admissionYear: 2023, admissionTerm: 'Fall' });
  assert.equal(createPlanner(data, input).computeAcademicMetrics().reqDegreeCredits, 138);
  input.profile.admissionTerm = 'Summer';
  assert.equal(createPlanner(data, input).computeAcademicMetrics().reqDegreeCredits, 137);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveRecord, calculateTotals, evaluateEligibility, retakeProjection } from '../src/lib/academic.js';
import { calculateFees, calculateScholarship } from '../src/lib/finance.js';
const courses = [{ code: 'CSE 1111', credits: 3 }];
const history = grades => ({ 'CSE 1111': grades.map(grade => ({ grade })) });
test('all-attempt CGPA counts A then F as 2.00 with six graded credits', () => {
  const totals = calculateTotals(courses, history(['A', 'F']), 'all');
  assert.equal(totals.cgpa, 2); assert.equal(totals.graded, 6);
});
test('all three rules and orderings have defined CGPA', () => {
  assert.equal(calculateTotals(courses, history(['A', 'B']), 'highest').cgpa, 4);
  assert.equal(calculateTotals(courses, history(['A', 'B']), 'latest').cgpa, 3);
  assert.equal(calculateTotals(courses, history(['A', 'B']), 'all').cgpa, 3.5);
  assert.equal(calculateTotals(courses, history(['F', 'A']), 'all').cgpa, 2);
});
test('statuses never inflate graded totals', () => {
  for (const grade of ['W', 'I', 'S', 'WAIVED', 'TRANSFER', 'DROPPED', 'RUNNING', 'PLANNED']) {
    const totals = calculateTotals(courses, history([grade]));
    assert.equal(totals.cgpa, null); assert.equal(totals.graded, 0);
    assert.equal(totals.earned, ['S', 'WAIVED', 'TRANSFER'].includes(grade) ? 3 : 0);
  }
  assert.equal(resolveRecord([{ grade: 'B' }, { grade: 'RUNNING' }]).hasRunningRetake, true);
});
test('retake cost counts equal/lower grades and later attempts at full tuition', () => {
  assert.equal(retakeProjection(courses, history(['B']), { 'CSE 1111': 'C' }, 'highest', 100).fee, 150);
  const projection = retakeProjection(courses, history(['C', 'B']), { 'CSE 1111': 'A' }, 'latest', 100);
  assert.equal(projection.fee, 300); assert.equal(projection.after.cgpa, 4);
});
test('prerequisite OR and concurrent corequisite gates', () => {
  const course = { prereqs: ['CSE 1111|OTHER 1111', 'CREDITS_3'], coreqs: ['LAB 1111'] };
  assert.equal(evaluateEligibility(course, { ...history(['A']), 'LAB 1111': [{ grade: 'PLANNED' }] }, 3).eligible, true);
  assert.equal(evaluateEligibility(course, history(['A']), 2).eligible, false);
});
test('waivers affect regular tuition only; first repeat discount is independent', () => {
  assert.deepEqual(calculateFees({ regularCredits: 3, nonWaivableCredits: 1, retakeCredits: 3, perCredit: 100, waiverPercent: 50 }), { waiverDiscount: 150, retakeDiscount: 150, total: 400, remaining: 400 });
  assert.equal(calculateFees({ retakeCredits: 3, perCredit: 100, firstRetake: false }).total, 300);
  for (const waiverPercent of [-1, 101, Infinity, NaN]) assert.throws(() => calculateFees({ waiverPercent }));
  assert.equal(calculateFees({ regularCredits: 3, perCredit: 100, waiverPercent: 100, paid: 400 }).remaining, 0);
});
test('scholarship thresholds and incomplete-grade exclusion do not grant false savings', () => {
  const program = { code: 'BSCSE', minScholarshipCredits: 9, minUnderdevelopedQuotaCredits: 9 };
  assert.equal(calculateScholarship(program, 'MERIT_50', 3.5, false, 9, 100).estSavings, 450);
  assert.equal(calculateScholarship(program, 'MERIT_50', 3.49, false, 9, 100).estSavings, 0);
  assert.equal(calculateScholarship(program, 'MERIT_50', 3.5, true, 9, 100).estSavings, 0);
  assert.equal(calculateScholarship(program, 'MERIT_50', 3.5, false, 8, 100).estSavings, 0);
});

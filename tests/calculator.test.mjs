import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateCgpa } from '../src/lib/calculator.js';
import { GRADE_POINTS } from '../src/lib/academic.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('semester GPA is credit-weighted using repo grade points', () => {
  const result = calculateCgpa({ rows: [
    { name: 'CSE 2215', credits: 3, grade: 'A' },
    { name: 'MAT 2205', credits: 3, grade: 'B+' },
    { name: 'CSE 2216', credits: 1, grade: 'A-' }
  ] });
  assert.equal(result.semesterCredits, 7);
  close(result.semesterGpa, (3 * 4 + 3 * 3.33 + 1 * 3.67) / 7);
  close(result.cumulativeCgpa, result.semesterGpa);
  assert.deepEqual(result.errors, []);
});

test('cumulative CGPA combines previous record with the new semester', () => {
  const result = calculateCgpa({
    previousCgpa: 3.5, previousCredits: 60,
    rows: [{ name: 'Course 1', credits: 3, grade: 'A' }]
  });
  close(result.semesterGpa, 4);
  assert.equal(result.totalCredits, 63);
  close(result.cumulativeCgpa, (3.5 * 60 + 12) / 63);
});

test('every grade maps to the repo point table, including F at zero', () => {
  for (const [grade, point] of Object.entries(GRADE_POINTS)) {
    const result = calculateCgpa({ rows: [{ credits: 3, grade }] });
    assert.equal(result.rows[0].points, point, grade);
    assert.equal(result.semesterCredits, 3, grade);
    close(result.semesterGpa, point);
  }
});

test('ungraded rows are ignored while filling the form, F still counts', () => {
  const result = calculateCgpa({ rows: [
    { name: 'Done', credits: 3, grade: 'F' },
    { name: 'Not graded yet', credits: 3, grade: '' },
    { name: '', credits: '', grade: '' }
  ] });
  assert.equal(result.semesterCredits, 3);
  close(result.semesterGpa, 0);
});

test('empty calculator shows no GPA instead of a misleading zero', () => {
  const result = calculateCgpa({ rows: [{ name: 'Course 1', credits: 3, grade: '' }] });
  assert.equal(result.semesterGpa, null);
  assert.equal(result.cumulativeCgpa, null);
  assert.equal(result.totalCredits, 0);
});

test('invalid previous record is reported and excluded from cumulative', () => {
  const tooHigh = calculateCgpa({ previousCgpa: 4.5, previousCredits: 30, rows: [{ credits: 3, grade: 'A' }] });
  assert.ok(tooHigh.errors.length > 0);
  assert.equal(tooHigh.cumulativeCgpa, null);
  close(tooHigh.semesterGpa, 4);

  const missingCgpa = calculateCgpa({ previousCredits: 30, rows: [{ credits: 3, grade: 'A' }] });
  assert.ok(missingCgpa.errors.some(message => message.includes('current CGPA')));
});

test('invalid grade or credits are reported per course', () => {
  const result = calculateCgpa({ rows: [
    { credits: 3, grade: 'E' },
    { credits: 0, grade: 'A' },
    { credits: 'abc', grade: 'B' }
  ] });
  assert.equal(result.errors.length, 3);
  assert.equal(result.semesterCredits, 0);
  assert.equal(result.semesterGpa, null);
});

test('string inputs from form fields are accepted', () => {
  const result = calculateCgpa({
    previousCgpa: '3.50', previousCredits: '60',
    rows: [{ name: 'Course 1', credits: '3', grade: 'a-' }]
  });
  close(result.semesterGpa, 3.67);
  close(result.cumulativeCgpa, (3.5 * 60 + 3 * 3.67) / 63);
});

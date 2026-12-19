import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateDatasets } from '../src/lib/schema.js';
const data = JSON.parse(readFileSync(new URL('../src/data.json', import.meta.url)));
const routines = JSON.parse(readFileSync(new URL('../src/exam-routines.json', import.meta.url)));
test('production schema accepts current data and rejects structural violations', () => {
  assert.equal(validateDatasets(data, routines), true);
  for (const mutate of [d => {delete d.programs[0].verifiedOn;}, d => {d.curricula[0].courses.push(d.curricula[0].courses[0]);}, d => {d.curricula[0].courses[0].prereqs = ['MISSING 1234'];}, d => {d.curricula[0].courses[0].prereqs = [d.curricula[0].courses[0].code];}, d => {d.curricula[0].totalDegreeCredits++;}]) {
    const copy = structuredClone(data); mutate(copy); assert.throws(() => validateDatasets(copy, routines));
  }
});
function source(url) { assert.match(url, /^https:\/\//); new URL(url); }
function date(value) { assert.match(value, /^\d{4}-\d{2}-\d{2}$/); assert.ok(Number.isFinite(Date.parse(value))); }
test('every program declares provenance and a verification date', () => {
  for (const p of data.programs) { source(p.sourceUrl); date(p.lastVerified); }
});
test('curricula have unique codes, valid prerequisite graphs and balanced categories', () => {
  for (const curriculum of data.curricula) {
    const courses = new Map(curriculum.courses.map(c => [c.code, c]));
    assert.equal(courses.size, curriculum.courses.length, curriculum.curriculumId);
    assert.equal(curriculum.categories.reduce((sum, c) => sum + c.requiredCredits, 0), curriculum.totalDegreeCredits, curriculum.curriculumId);
    const done = new Set();
    function visit(code, path = new Set()) {
      assert.ok(!path.has(code), `Prerequisite cycle at ${code}`);
      if (done.has(code)) return;
      const next = new Set([...path, code]);
      for (const requirement of courses.get(code).prereqs || []) {
        if (requirement.startsWith('CREDITS_')) { assert.ok(Number(requirement.slice(8)) > 0); continue; }
        for (const child of requirement.split('|').map(x => x.trim())) { assert.ok(courses.has(child), `${code} references missing ${child}`); visit(child, next); }
      }
      for (const coreq of courses.get(code).coreqs || []) assert.ok(courses.has(coreq), `${code} missing corequisite ${coreq}`);
      done.add(code);
    }
    for (const code of courses.keys()) visit(code);
  }
});
test('exam routine sources and slots follow their declared shape', () => {
  for (const routine of Object.values(routines)) {
    source(routine.source); date(routine.verifiedDate);
    assert.ok(data.programs.some(p => p.id === routine.programId));
    for (const [code, value] of Object.entries(routine.courses)) {
      assert.match(code, /^[A-Z]{2,5} \d{3,4}[A-Z]?$/);
      assert.ok(value.day === null || /^Day [1-9]\d*$/.test(value.day));
      assert.ok(value.slot === null || /^T[1-3]$/.test(value.slot));
      assert.equal(value.day === null, value.slot === null);
    }
  }
});

test('Spring 2027 BSCSE records updated slots, labs and final-only exams', () => {
  const current = routines['cse-bscse-spring-2027'];
  assert.deepEqual(current.courses['MATH 2183'], { day: 'Day 5', slot: 'T3' });
  assert.deepEqual(current.courses['CSE 4531'], { day: 'Day 6', slot: 'T3', finalOnly: true });
  assert.deepEqual(current.courses['CSE 2216'], { day: null, slot: null });
});

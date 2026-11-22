export const GRADE_POINTS = Object.freeze({ A: 4, 'A-': 3.67, 'B+': 3.33, B: 3, 'B-': 2.67, 'C+': 2.33, C: 2, 'C-': 1.67, 'D+': 1.33, D: 1, F: 0 });

export function resolveRecord(attempts = [], rule = 'highest', points = GRADE_POINTS) {
  const valid = attempts.filter(a => String(a.grade).toUpperCase() !== 'DROPPED');
  const graded = valid.filter(a => Object.hasOwn(points, a.grade));
  const last = valid.at(-1);
  const base = { attempts: valid, isRetake: valid.length > 1, isWaived: false, gradedCount: graded.length };
  if (graded.length) {
    const latest = graded.at(-1);
    const chosen = rule === 'highest' ? graded.reduce((a, b) => points[a.grade] > points[b.grade] ? a : b) : latest;
    const point = rule === 'all' ? graded.reduce((sum, a) => sum + points[a.grade], 0) / graded.length : points[chosen.grade];
    return { ...base, status: point > 0 ? 'COMPLETED' : 'FAILED', grade: chosen.grade, point, hasRunningRetake: ['RUNNING', 'REGISTERED', 'INPROGRESS'].includes(last?.grade) };
  }
  if (valid.some(a => ['WAIVED', 'EXEMPTED', 'TRANSFER', 'S'].includes(a.grade))) return { ...base, status: 'COMPLETED', grade: 'WAIVED', point: null, isWaived: true, hasRunningRetake: ['RUNNING', 'REGISTERED', 'INPROGRESS'].includes(last?.grade) };
  const status = ['RUNNING', 'REGISTERED', 'INPROGRESS'].includes(last?.grade) ? 'RUNNING' : last?.grade === 'PLANNED' ? 'PLANNED' : valid.some(a => a.grade === 'I') ? 'INCOMPLETE' : valid.some(a => a.grade === 'W') ? 'WITHDRAWN' : 'NOT_TAKEN';
  return { ...base, status, grade: last?.grade ?? null, point: null };
}

export function calculateTotals(courses, history, rule = 'highest') {
  let earned = 0, running = 0, planned = 0, graded = 0, gradePoints = 0;
  for (const course of courses) {
    const r = resolveRecord(history[course.code] || [], rule);
    const credits = course.credits;
    if (r.status === 'COMPLETED') earned += credits;
    if (r.status === 'RUNNING' || r.hasRunningRetake) running += credits;
    if (r.status === 'PLANNED') planned += credits;
    if (r.point !== null) { const weight = credits * (rule === 'all' ? r.gradedCount : 1); graded += weight; gradePoints += weight * r.point; }
  }
  return { earned, running, planned, graded, gradePoints, cgpa: graded ? gradePoints / graded : null };
}

export function evaluateEligibility(course, history, completedCredits, rule = 'highest') {
  const completed = code => resolveRecord(history[code] || [], rule).status === 'COMPLETED';
  const missingPrereqs = (course.prereqs || []).filter(req => req.startsWith('CREDITS_') ? completedCredits < Number(req.slice(8)) : !req.split('|').some(code => completed(code.trim())));
  const missingCoreqs = (course.coreqs || []).filter(code => !['COMPLETED', 'RUNNING', 'PLANNED'].includes(resolveRecord(history[code] || [], rule).status));
  return { missingPrereqs, missingCoreqs, eligible: !missingPrereqs.length && !missingCoreqs.length };
}

export function retakeProjection(courses, history, selections, rule = 'highest', tuition = 0) {
  const future = structuredClone(history);
  let credits = 0, fee = 0;
  for (const [code, grade] of Object.entries(selections)) {
    const course = courses.find(c => c.code === code);
    if (!course || !Object.hasOwn(GRADE_POINTS, grade)) continue;
    const attempts = future[code] || [];
    const priorGraded = attempts.filter(a => Object.hasOwn(GRADE_POINTS, a.grade)).length;
    credits += course.credits;
    fee += course.credits * tuition * (priorGraded === 1 ? 0.5 : 1);
    future[code] = [...attempts, { grade, credits: course.credits }];
  }
  return { before: calculateTotals(courses, history, rule), after: calculateTotals(courses, future, rule), credits, fee };
}

export function projectTerm(courses, history, simulated, retakes = {}, rule = 'highest') {
  const selections = new Map(Object.entries(retakes).map(([code, grade]) => [code, { code, grade }]));
  for (const row of simulated) selections.set(row.code, row);
  let creditDelta = 0, pointDelta = 0;
  for (const [code, row] of selections) {
    if (!Object.hasOwn(GRADE_POINTS, row.grade)) continue;
    const credits = courses.find(c => c.code === code)?.credits ?? row.credits;
    if (!Number.isFinite(credits) || credits <= 0) continue;
    const attempts = history[code] || [];
    const before = resolveRecord(attempts, rule);
    const after = resolveRecord([...attempts, { grade: row.grade, credits }], rule);
    const beforeCredits = before.point === null ? 0 : credits * (rule === 'all' ? before.gradedCount : 1);
    const afterCredits = credits * (rule === 'all' ? after.gradedCount : 1);
    creditDelta += afterCredits - beforeCredits;
    pointDelta += afterCredits * after.point - beforeCredits * (before.point || 0);
  }
  return { creditDelta, pointDelta };
}

import { GRADE_POINTS } from './academic.js';

/**
 * Simple grade-only CGPA calculator (Tools).
 *
 * Deliberately independent of the saved academic record: a student can
 * type a previous CGPA + completed credits and a list of course grades
 * and get a semester GPA and a new cumulative CGPA. Grade points come
 * from the same GRADE_POINTS table the rest of Compass uses.
 *
 * Rows with no grade yet are ignored (not counted as zero), so the
 * outputs update sensibly while the form is being filled in. An F is a
 * real grade: it counts its credits at 0.00 points.
 */
export function calculateCgpa(input = {}, gradePoints = GRADE_POINTS) {
  const errors = [];
  const previousCgpa = parseOptionalNumber(input.previousCgpa);
  const previousCredits = parseOptionalNumber(input.previousCredits) ?? 0;

  if (previousCgpa !== null && (previousCgpa < 0 || previousCgpa > 4)) {
    errors.push('Current CGPA must be between 0.00 and 4.00.');
  }
  if (!Number.isFinite(previousCredits) || previousCredits < 0) {
    errors.push('Completed credits cannot be negative.');
  }
  if (previousCredits > 0 && previousCgpa === null) {
    errors.push('Enter your current CGPA, or set completed credits to 0.');
  }

  const rows = (Array.isArray(input.rows) ? input.rows : []).map((row, index) => {
    const credits = parseOptionalNumber(row?.credits);
    const grade = typeof row?.grade === 'string' ? row.grade.trim().toUpperCase() : '';
    const counted = grade !== '' && Object.hasOwn(gradePoints, grade)
      && credits !== null && credits > 0;
    if (grade !== '' && !Object.hasOwn(gradePoints, grade)) {
      errors.push(`Course ${index + 1}: choose a grade from the list.`);
    }
    if (grade !== '' && (credits === null || credits <= 0)) {
      errors.push(`Course ${index + 1}: credits must be more than 0.`);
    }
    const points = counted ? gradePoints[grade] : null;
    return {
      name: typeof row?.name === 'string' ? row.name : '',
      credits: credits ?? 0,
      grade,
      points,
      counted,
      weightedPoints: counted ? points * credits : 0
    };
  });

  const semesterCredits = rows.reduce((sum, row) => sum + (row.counted ? row.credits : 0), 0);
  const semesterPoints = rows.reduce((sum, row) => sum + row.weightedPoints, 0);
  const semesterGpa = semesterCredits > 0 ? semesterPoints / semesterCredits : null;

  // A retake earns term points but replaces credits already in the baseline.
  let replaced = 0, oldPoints = 0, adjustment = 0;
  const rule = input.rule || 'highest';
  rows.forEach((row, index) => {
    const source = input.rows[index];
    if (!source?.retake || !row.counted) return;
    if (!Object.hasOwn(gradePoints, source.oldGrade)) {
      errors.push(`Course ${index + 1}: select the previous grade.`);
      return;
    }
    const old = gradePoints[source.oldGrade];
    replaced += row.credits;
    oldPoints += old * row.credits;
    if (rule !== 'all') {
      const next = rule === 'highest' ? Math.max(old, row.points) : row.points;
      adjustment += (next - old) * row.credits - row.weightedPoints;
    }
  });
  if (replaced > previousCredits) errors.push('Include all retake credits in your previous GPA credits.');
  else if (replaced && previousCgpa !== null) {
    const rest = previousCgpa * previousCredits - oldPoints;
    const tolerance = previousCredits * 0.005 + 1e-8;
    if (rest < -tolerance || rest > (previousCredits - replaced) * 4 + tolerance)
      errors.push('Check your previous grades, CGPA and GPA credits.');
  }
  const validPrevious = errors.length === 0;
  const totalCredits = (validPrevious ? previousCredits : 0) + semesterCredits - (validPrevious && rule !== 'all' ? replaced : 0);
  const cumulativeCgpa = validPrevious && totalCredits > 0
    ? Math.min(4, Math.max(0, ((previousCgpa ?? 0) * previousCredits + semesterPoints + adjustment) / totalCredits))
    : null;

  return {
    rows,
    semesterCredits,
    semesterGpa,
    previousCgpa,
    previousCredits: validPrevious ? previousCredits : 0,
    totalCredits,
    cumulativeCgpa,
    errors
  };
}

function parseOptionalNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

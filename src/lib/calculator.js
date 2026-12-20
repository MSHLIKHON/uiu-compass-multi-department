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

  const validPrevious = errors.length === 0;
  const totalCredits = (validPrevious ? previousCredits : 0) + semesterCredits;
  const cumulativeCgpa = validPrevious && totalCredits > 0
    ? ((previousCgpa ?? 0) * previousCredits + semesterPoints) / totalCredits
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

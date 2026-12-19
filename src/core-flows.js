export function importRowIssue(row, normalizeCode) {
  try { normalizeCode(row.code); }
  catch { return 'Enter a course code such as CSE 2215.'; }
  if (!Number.isFinite(row.credits) || row.credits < 0.5 || row.credits > 30)
    return 'Enter a credit value between 0.5 and 30.';
  if (row.grade === 'UNKNOWN') return 'Choose the grade shown in UCAM.';
  return '';
}

export function courseAvailability(course, selected) {
  const { missingPrereqs, missingCoreqs } = course.eligibility;
  if (missingPrereqs.length) return ['Locked', `Needs ${missingPrereqs.join(', ')} first`];
  const together = missingCoreqs.filter(code => !selected.includes(code));
  if (together.length) return ['Take together', `Add ${together.join(', ')} in the same term`];
  if (course.isRetakeCandidate) return ['Retake', 'Compare a new grade in Retakes'];
  const status = { COMPLETED: 'Completed', RUNNING: 'In progress', PLANNED: 'Planned', INCOMPLETE: 'Incomplete', FAILED: 'Failed', WITHDRAWN: 'Withdrawn' };
  return status[course.academicStatus]
    ? [status[course.academicStatus], 'From your course record']
    : ['Eligible', 'All course requirements are met'];
}

// Split CSV fields without treating commas inside quoted course titles as columns.
export function ucamCsvToTsv(csv) {
  const fields = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < csv.length; index++) {
    const char = csv[index];
    if (char === '"' && quoted && csv[index + 1] === '"') { field += '"'; index++; }
    else if (char === '"' && (quoted || !field)) quoted = !quoted;
    else if (!quoted && [',', '\n', '\r'].includes(char)) {
      fields.push(field, char === ',' ? '\t' : char === '\r' ? '' : '\n');
      field = '';
      if (char === '\r' && csv[index + 1] !== '\n') fields.push('\n');
    } else field += char === '\n' && quoted ? ' ' : char;
  }
  if (quoted) throw new Error('A quoted CSV field is incomplete.');
  return fields.join('') + field;
}

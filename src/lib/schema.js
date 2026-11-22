function ensure(condition, message) { if (!condition) throw new TypeError(message); }
function source(value) { ensure(typeof value === 'string' && /^https:\/\//.test(value), 'Missing HTTPS source URL'); new URL(value); }
function date(value) { ensure(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value).toISOString().slice(0, 10) === value, 'Invalid verifiedOn date'); }
export function validateDatasets(data, routines) {
  ensure(data && Array.isArray(data.programs) && Array.isArray(data.curricula) && data.grades, 'Invalid academic dataset');
  const programs = new Set();
  for (const program of data.programs) {
    ensure(typeof program.id === 'string' && !programs.has(program.id), 'Duplicate program ID'); programs.add(program.id);
    source(program.sourceUrl); date(program.verifiedOn);
    for (const key of ['defaultCredits', 'tuitionPerCredit', 'termFee', 'labFeePerTerm']) ensure(Number.isFinite(program[key]) && program[key] >= 0, `Invalid program ${key}`);
  }
  const curriculumIds = new Set();
  for (const curriculum of data.curricula) {
    ensure(programs.has(curriculum.programId) && typeof curriculum.curriculumId === 'string' && !curriculumIds.has(curriculum.curriculumId), 'Invalid curriculum identity');
    curriculumIds.add(curriculum.curriculumId); date(curriculum.verifiedOn);
    ensure(Array.isArray(curriculum.sourceUrls) && curriculum.sourceUrls.length > 0, 'Missing curriculum sources'); curriculum.sourceUrls.forEach(source);
    ensure(Array.isArray(curriculum.categories) && Array.isArray(curriculum.courses), 'Invalid curriculum structure');
    const categories = new Set(); let required = 0;
    for (const category of curriculum.categories) { ensure(typeof category.id === 'string' && !categories.has(category.id) && Number.isFinite(category.requiredCredits) && category.requiredCredits >= 0, 'Invalid category'); categories.add(category.id); required += category.requiredCredits; }
    ensure(required === curriculum.totalDegreeCredits, `Category credits do not balance: ${curriculum.curriculumId}`);
    const courses = new Map();
    for (const course of curriculum.courses) {
      ensure(typeof course.code === 'string' && /^[A-Z]{2,6} \d{3,4}[A-Z]?$/.test(course.code) && !courses.has(course.code), 'Duplicate or invalid course code');
      ensure(typeof course.title === 'string' && Number.isFinite(course.credits) && course.credits > 0 && course.credits <= 30 && categories.has(course.category), `Invalid course: ${course.code}`);
      for (const key of ['prereqs', 'coreqs']) ensure(course[key] === undefined || Array.isArray(course[key]) && course[key].every(value => typeof value === 'string'), 'Invalid prerequisite list');
      courses.set(course.code, course);
    }
    const done = new Set();
    function visit(code, path = new Set()) {
      ensure(!path.has(code), `Prerequisite cycle: ${code}`); if (done.has(code)) return;
      const next = new Set([...path, code]);
      for (const requirement of courses.get(code).prereqs || []) {
        if (requirement.startsWith('CREDITS_')) { ensure(Number.isFinite(Number(requirement.slice(8))) && Number(requirement.slice(8)) > 0, 'Invalid credit gate'); continue; }
        for (const child of requirement.split('|').map(value => value.trim())) { ensure(courses.has(child), `Missing prerequisite: ${child}`); visit(child, next); }
      }
      for (const coreq of courses.get(code).coreqs || []) ensure(courses.has(coreq), `Missing corequisite: ${coreq}`);
      done.add(code);
    }
    for (const code of courses.keys()) visit(code);
  }
  for (const program of data.programs) ensure(data.curricula.some(c => c.curriculumId === program.defaultCurriculumId && c.programId === program.id), 'Invalid default curriculum');
  ensure(routines && typeof routines === 'object' && !Array.isArray(routines), 'Invalid exam dataset');
  for (const routine of Object.values(routines)) {
    source(routine.source); date(routine.verifiedOn); ensure(programs.has(routine.programId), 'Invalid routine program');
    ensure(routine.courses && typeof routine.courses === 'object' && !Array.isArray(routine.courses), 'Invalid routine courses');
    for (const [code, entry] of Object.entries(routine.courses)) {
      ensure(/^[A-Z]{2,6} \d{3,4}[A-Z]?$/.test(code) && entry && typeof entry === 'object', 'Invalid exam course');
      ensure(entry.day === null && entry.slot === null || /^Day [1-7]$/.test(entry.day) && /^T[1-4]$/.test(entry.slot), 'Invalid exam day/slot');
    }
  }
  return true;
}

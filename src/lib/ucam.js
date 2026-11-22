const GRADE_KEYS = ['A','A-','B+','B','B-','C+','C','C-','D+','D','F'];
const UCAM_CODE_BLACKLIST = new Set([
  'FALL', 'SPRING', 'SUMMER', 'TERM', 'TRIMESTER', 'SEMESTER', 'YEAR', 'BATCH',
  'DATE', 'SLIP', 'ROOM', 'PAGE', 'CODE', 'TOTAL', 'NAME', 'STUDENT', 'CREDIT',
  'CREDITS', 'GRADE', 'POINT', 'POINTS', 'CGPA', 'TGPA', 'GPA', 'STATUS',
  'REMARKS', 'SECTION', 'SEC', 'DEPT', 'CAMPUS', 'DEGREE', 'MAJOR', 'MINOR',
  'PROGRAM', 'PROG', 'COURSE', 'COURSES', 'LEVEL', 'CURRICULUM'
]);

const UCAM_STATUS_MAP = {
  'WAIVED': 'WAIVED',
  'EXEMPTED': 'WAIVED',
  'TRANSFER': 'WAIVED',
  'EXEMPTION': 'WAIVED',
  'EX': 'WAIVED',
  'TR': 'WAIVED',
  'WVD': 'WAIVED',
  'W': 'W',
  'WITHDRAW': 'W',
  'WITHDRAWN': 'W',
  'WD': 'W',
  'I': 'I',
  'INCOMPLETE': 'I',
  'INC': 'I',
  'S': 'S',
  'SATISFACTORY': 'S',
  'P': 'S',
  'PASS': 'S',
  'U': 'U',
  'UNSATISFACTORY': 'U',
  'RUNNING': 'RUNNING',
  'RUNNING COURSE': 'RUNNING',
  'RUNNINGCOURSE': 'RUNNING',
  'REGISTERED': 'RUNNING',
  'ENROLLED': 'RUNNING',
  'INPROGRESS': 'RUNNING',
  'IN PROGRESS': 'RUNNING',
  'ONGOING': 'RUNNING',
  'TAKEN': 'RUNNING',
  'DP': 'DROPPED',
  'DROPPED': 'DROPPED',
  'DROP': 'DROPPED',
  'PLANNED': 'PLANNED'
};

function normalizeUcamGradeOrStatusToken(token) {
  if (!token) return null;
  const raw = String(token).trim();
  const up = raw.toUpperCase();
  const clean = up.replace(/[^A-Z+-]/g, '');

  // 1. Direct letter grade check
  if (GRADE_KEYS.includes(clean)) return clean;

  // 2. Direct map lookup
  if (UCAM_STATUS_MAP[up]) return UCAM_STATUS_MAP[up];
  if (UCAM_STATUS_MAP[clean]) return UCAM_STATUS_MAP[clean];

  // 3. Status string pattern matching
  if (up === 'DP' || up.includes('DROP')) return 'DROPPED';
  if (up.includes('RUNNING') || up.includes('REGISTER') || up.includes('ENROLL') || up.includes('ONGOING')) return 'RUNNING';
  if (up.includes('WITHDRAW')) return 'W';
  if (up.includes('INCOMPLETE')) return 'I';
  if (up.includes('WAIVE') || up.includes('EXEMPT') || up.includes('TRANSFER')) return 'WAIVED';
  if (up === 'S' || up.includes('SATISFAC')) return 'S';
  if (up === 'U' || up.includes('UNSATISFAC')) return 'U';

  return null;
}

function normalizeUcamTermString(termStr) {
  if (!termStr) return '';
  const s = termStr.trim();
  // UIU 3-digit term code e.g. 241 -> Spring 2024 (241)
  const m3 = s.match(/^([12][0-9])([123])$/);
  if (m3) {
    const yr = '20' + m3[1];
    const tName = m3[2] === '1' ? 'Spring' : (m3[2] === '2' ? 'Summer' : 'Fall');
    return `${tName} ${yr} (${s})`;
  }
  return s;
}

function detectUcamGradeAdvanced(remainingTokens, point) {
  if (!remainingTokens || remainingTokens.length === 0) return 'UNKNOWN';

  // Check 2-word combinations first (e.g. "Running Course")
  for (let i = 0; i < remainingTokens.length - 1; i++) {
    const combo = `${remainingTokens[i]} ${remainingTokens[i + 1]}`;
    const normCombo = normalizeUcamGradeOrStatusToken(combo);
    if (normCombo) return normCombo;
  }

  // 1. If point is identified, look right before point
  if (point !== null) {
    const ptStr = point.toFixed(2);
    const ptStrShort = String(point);
    for (let i = remainingTokens.length - 1; i >= 0; i--) {
      const cleanToken = remainingTokens[i].replace(/[(),]/g, '');
      if (cleanToken === ptStr || cleanToken === ptStrShort || parseFloat(cleanToken) === point) {
        if (i > 0) {
          const cand = normalizeUcamGradeOrStatusToken(remainingTokens[i - 1]);
          if (cand) return cand;
        }
      }
    }
  }

  // 2. Look for status or grade tokens right-to-left
  for (let i = remainingTokens.length - 1; i >= 0; i--) {
    const norm = normalizeUcamGradeOrStatusToken(remainingTokens[i]);
    if (norm) return norm;
  }

  // 3. Fallback for section vs single letter grade (e.g. Sec A, Grade B)
  const letterTokens = [];
  remainingTokens.forEach(t => {
    const clean = t.toUpperCase().replace(/[^A-Z]/g, '');
    if (GRADE_KEYS.includes(clean)) letterTokens.push(clean);
  });
  if (letterTokens.length >= 2) {
    return letterTokens[letterTokens.length - 1];
  } else if (letterTokens.length === 1) {
    return letterTokens[0];
  }

  return 'UNKNOWN';
}

export function parseUcam(rawInput, catalog = []) {
  const lookupCourseByCodeSmart = code => catalog.find(c => c.code === code) || null;
  const normalizeCourseCode = code => String(code).trim().toUpperCase().replace(/([A-Z])(?=\d)/, "$1 ");
  const raw = typeof rawInput === 'string' ? rawInput.trim() : '';
  const parsedUcamRows = [];

  if (!raw) {
    return [];
  }

  const rawLines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const attemptTracker = {};

  // Detect if text is vertical (one cell per line)
  let codeCount = 0;
  let shortLineCount = 0;
  rawLines.forEach(l => {
    const m = l.match(/^([A-Z]{2,5})\s*[-_]?\s*(\d{3,4}[A-Z]?)$/i);
    if (m && !UCAM_CODE_BLACKLIST.has(m[1].toUpperCase())) codeCount++;
    if (l.split(/\s+/).length <= 2) shortLineCount++;
  });
  const isVertical = codeCount >= 2 && (shortLineCount / rawLines.length) > 0.45;

  let currentTermContext = '';

  if (isVertical) {
    let i = 0;
    while (i < rawLines.length) {
      const line = rawLines[i];
      const tMatch = line.match(/\b(1[89][123]|2[0-9][123]|(?:Spring|Summer|Fall)\s*20\d\d)\b/i);
      if (tMatch && !line.match(/\b[A-Z]{2,5}\s*\d{3,4}\b/i)) {
        currentTermContext = normalizeUcamTermString(tMatch[0]);
      }

      const cMatch = line.match(/^([A-Z]{2,5})\s*[-_]?\s*(\d{3,4}[A-Z]?)$/i);
      if (cMatch && !UCAM_CODE_BLACKLIST.has(cMatch[1].toUpperCase())) {
        const code = normalizeCourseCode(`${cMatch[1]} ${cMatch[2]}`);
        const catCourse = lookupCourseByCodeSmart(code);

        let rowTerm = currentTermContext;
        if (!rowTerm && i > 0) {
          const prev = rawLines[i - 1];
          const ptMatch = prev.match(/\b(1[89][123]|2[0-9][123]|(?:Spring|Summer|Fall)\s*20\d\d)\b/i);
          if (ptMatch) rowTerm = normalizeUcamTermString(ptMatch[0]);
        }

        let title = catCourse ? catCourse.title : '';
        let credits = catCourse ? catCourse.credits : null;
        let grade = 'UNKNOWN';
        let point = null;

        let j = i + 1;
        while (j < rawLines.length && j <= i + 9) {
          const nextL = rawLines[j];
          if (nextL.match(/^([A-Z]{2,5})\s*[-_]?\s*(\d{3,4}[A-Z]?)$/i) && !UCAM_CODE_BLACKLIST.has(nextL.split(/\s+/)[0].toUpperCase())) {
            break;
          }
          const crM = nextL.match(/^([0-6](\.[05]0?)?)$/);
          if (crM && credits === null) {
            credits = parseFloat(crM[1]);
          } else if (/^(4\.00?|3\.67|3\.33|3\.00?|2\.67|2\.33|2\.00?|1\.67|1\.33|1\.00?|0\.00?)$/.test(nextL)) {
            point = parseFloat(nextL);
          } else {
            const normG = normalizeUcamGradeOrStatusToken(nextL);
            if (normG) {
              grade = normG;
            } else if (!title && nextL.length > 3 && !/^\d+$/.test(nextL)) {
              title = nextL;
            }
          }
          j++;
        }

        if (credits === null) credits = catCourse ? catCourse.credits : 3.0;
        if (!title) title = catCourse ? catCourse.title : 'Detected UCAM Course';

        attemptTracker[code] = (attemptTracker[code] || 0) + 1;
        const attemptNo = attemptTracker[code];
        const finalTerm = rowTerm || `Term-${attemptNo}`;

        const isDropped = (grade === 'DROPPED');
        const isRunning = (grade === 'RUNNING');
        const selected = (grade !== 'UNKNOWN' && !isDropped);

        const warnings = [];
        if (!catCourse) warnings.push('Non-curriculum/Elective course');
        if (grade === 'UNKNOWN') warnings.push('Please verify grade');
        if (isDropped) warnings.push('Dropped registration (Dp) — excluded from records');
        if (isRunning) warnings.push('Currently ongoing trimester (Running Course)');
        if (attemptNo > 1) warnings.push(`Repeat Attempt #${attemptNo}`);

        parsedUcamRows.push({
          idx: parsedUcamRows.length,
          selected,
          code,
          title,
          credits,
          term: finalTerm,
          attemptNo,
          grade,
          point,
          warnings
        });
        i = j - 1;
      }
      i++;
    }
  } else {
    // Horizontal line-by-line parsing
    rawLines.forEach((line, lineIdx) => {
      // 1. Check for Trimester header lines (e.g. "Trimester: Spring 2024" or "Fall 2023")
      const headerTermMatch = line.match(/\b(1[89][123]|2[0-9][123]|(?:Spring|Summer|Fall)\s*20\d\d)\b/i);
      const isHeaderLine = /^(Trimester|Term|Semester|Academic\s+Year|---|\*\*\*)/i.test(line) ||
                           (/^((?:Spring|Summer|Fall)\s*20\d\d|2[0-9][123])$/i.test(line));
      if (headerTermMatch && isHeaderLine) {
        currentTermContext = normalizeUcamTermString(headerTermMatch[0]);
        return;
      }

      // 2. Extract Course Code
      const codeMatch = line.match(/\b([A-Z]{2,5})\s*[-_]?\s*(\d{3,4}[A-Z]?)\b/i);
      if (!codeMatch) return;

      const prefix = codeMatch[1].toUpperCase();
      if (UCAM_CODE_BLACKLIST.has(prefix)) {
        // Line starts with a blacklisted word like FALL 2024: record as term context if applicable
        if (headerTermMatch) currentTermContext = normalizeUcamTermString(headerTermMatch[0]);
        return;
      }

      const code = normalizeCourseCode(`${codeMatch[1]} ${codeMatch[2]}`);
      const catCourse = lookupCourseByCodeSmart(code);

      // 3. Determine Term for this course
      let term = currentTermContext;
      const lineTermMatch = line.match(/\b(1[89][123]|2[0-9][123]|(?:Spring|Summer|Fall)\s*20\d\d)\b/i);
      if (lineTermMatch && lineTermMatch.index !== codeMatch.index) {
        term = normalizeUcamTermString(lineTermMatch[0]);
      }

      attemptTracker[code] = (attemptTracker[code] || 0) + 1;
      const attemptNo = attemptTracker[code];
      if (!term) term = `Term-${attemptNo}`;

      // 4. Parse columns / text
      const cells = line.includes('\t')
        ? line.split('\t').map(c => c.trim()).filter(Boolean)
        : (line.includes('|') ? line.split('|').map(c => c.trim()).filter(Boolean) : []);

      let grade = 'UNKNOWN';
      let point = null;
      let credits = catCourse ? catCourse.credits : null;
      let title = catCourse ? catCourse.title : '';

      if (cells.length >= 4) {
        // Tab-separated or pipe-separated table copy
        let codeIdx = cells.findIndex(c => c.replace(/\s+/g, '').toUpperCase().includes(code.replace(/\s+/g, '')));
        if (codeIdx === -1) codeIdx = 1;

        if (cells[codeIdx + 1] && isNaN(parseFloat(cells[codeIdx + 1]))) {
          title = cells[codeIdx + 1];
        }

        // Search for credits
        for (let c = codeIdx + 1; c < cells.length; c++) {
          const val = cells[c];
          if (/^([0-6](\.[05]0?)?)$/.test(val)) {
            credits = parseFloat(val);
            break;
          }
        }

        // Search for grade and grade point from right to left
        for (let c = cells.length - 1; c >= codeIdx + 1; c--) {
          const cellVal = cells[c];
          if (!cellVal) continue;

          // Check if cell is a grade point
          if (/^(4\.00?|3\.67|3\.33|3\.00?|2\.67|2\.33|2\.00?|1\.67|1\.33|1\.00?|0\.00?|0)$/.test(cellVal)) {
            point = parseFloat(cellVal);
            if (c > codeIdx + 1) {
              const prevVal = cells[c - 1];
              const normPrev = normalizeUcamGradeOrStatusToken(prevVal);
              if (normPrev) {
                grade = normPrev;
                break;
              }
            }
          }

          const norm = normalizeUcamGradeOrStatusToken(cellVal);
          if (norm) {
            grade = norm;
            break;
          }
        }
      } else {
        // Space-separated plain text
        const codeEnd = codeMatch.index + codeMatch[0].length;
        let tail = line.slice(codeEnd).trim();

        // Strip known course title to prevent false token collisions (e.g. "English I")
        if (catCourse && catCourse.title) {
          const escTitle = catCourse.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          tail = tail.replace(new RegExp('^' + escTitle + '\\s*', 'i'), '').trim();
        }

        // Extract numbers in tail: first number is credits, last number is grade point
        const numMatches = [...tail.matchAll(/\b(\d+(?:\.\d{1,2})?)\b/g)];
        if (numMatches.length >= 2) {
          const firstVal = parseFloat(numMatches[0][1]);
          const lastVal = parseFloat(numMatches[numMatches.length - 1][1]);
          if (firstVal >= 0.5 && firstVal <= 6.0) credits = firstVal;
          if (lastVal >= 0.0 && lastVal <= 4.0) point = lastVal;
        } else if (numMatches.length === 1) {
          const val = parseFloat(numMatches[0][1]);
          if (val <= 6.0 && credits === null) credits = val;
        }

        const remainingTokens = tail.split(/\s+/).filter(Boolean);
        grade = detectUcamGradeAdvanced(remainingTokens, point);
      }

      if (credits === null || isNaN(credits)) {
        credits = catCourse ? catCourse.credits : 3.0;
      }
      if (!title) {
        title = catCourse ? catCourse.title : 'Detected UCAM Course';
      }

      const isDropped = (grade === 'DROPPED');
      const isRunning = (grade === 'RUNNING');
      const selected = (grade !== 'UNKNOWN' && !isDropped);

      const warnings = [];
      if (!catCourse) warnings.push('Non-curriculum/Elective course');
      if (grade === 'UNKNOWN') warnings.push('Please verify grade');
      if (isDropped) warnings.push('Dropped registration (Dp) — excluded from records');
      if (isRunning) warnings.push('Currently ongoing trimester (Running Course)');
      if (attemptNo > 1) warnings.push(`Repeat Attempt #${attemptNo}`);

      parsedUcamRows.push({
        idx: parsedUcamRows.length,
        selected,
        code,
        title,
        credits,
        term,
        attemptNo,
        grade,
        point,
        warnings
      });
    });
  }

  return parsedUcamRows;
}


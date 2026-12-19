import { cohortDegreeCredits } from './cohorts.js';
import { resolveRecord } from './academic.js';

export function createPlanner(DATA_BUNDLE, appState) {
const PROGRAMS=DATA_BUNDLE.programs;
const CURRICULA=DATA_BUNDLE.curricula;
const UIU_GRADES=DATA_BUNDLE.grades;
const GRADE_KEYS=Object.keys(UIU_GRADES).filter(g=>UIU_GRADES[g].point!==null);
function getProgramById(progId) {
  return PROGRAMS.find(p => p.id === progId) || PROGRAMS[0];
}


function getCurriculumById(currId) {
  return CURRICULA.find(c => c.curriculumId === currId) || CURRICULA[0];
}


function getActiveProgram() {
  return getProgramById(appState.profile.programId);
}


function getActiveCurriculum() {
  const base = getCurriculumById(appState.profile.curriculumId);
  const extras = (appState.customCourses && appState.customCourses[base.curriculumId]) || [];
  const mergedMap = new Map();
  base.courses.forEach(c => mergedMap.set(c.code, { ...c }));
  extras.forEach(c => mergedMap.set(c.code, { ...c, isCustom: true }));
  return {
    ...base,
    courses: Array.from(mergedMap.values())
  };
}


function getEffectiveDegreeCredits() {
  const p = appState.profile;
  if ((p.degreeCreditsSource === 'manual-override' || p.degreeCreditsSource === 'migrated-legacy') && p.manualDegreeCreditsOverride && p.manualDegreeCreditsOverride > 0) {
    return Number(p.manualDegreeCreditsOverride);
  }
  const curr = getActiveCurriculum();
  return cohortDegreeCredits(p, curr) || 141;
}


function normalizeCourseCode(rawCode) {
  const cleaned = String(rawCode || '').trim().toUpperCase().replace(/[-_]/g, ' ').replace(/\s+/g, ' ');
  const m = cleaned.match(/^([A-Z]{2,5})\s*(\d{3,4}[A-Z]?)$/);
  if (m) return `${m[1]} ${m[2]}`;
  return cleaned;
}


function resolveCourseRecord(code, retakePolicyOverride = null, attemptsOverride = null) {
  return resolveRecord(attemptsOverride || appState.courseHistory[code] || [], retakePolicyOverride || appState.profile.retakePolicy || "highest");
}


function evaluateCourseEligibility(course, completedCreditsTotal, activeCurrCoursesMap) {
  const missingPrereqs = [];
  const missingCoreqs = [];
  let requiredCreditsThreshold = 0;

  (course.prereqs || []).forEach(req => {
    if (req.startsWith('CREDITS_')) {
      const needed = parseFloat(req.replace('CREDITS_', '')) || 85;
      requiredCreditsThreshold = Math.max(requiredCreditsThreshold, needed);
      if (completedCreditsTotal < needed) {
        missingPrereqs.push(`${needed} Completed Cr (Have ${completedCreditsTotal.toFixed(1)} Cr)`);
      }
    } else if (req.includes('|')) {
      // OR prerequisite group e.g. "CSE 1111|DS 1501"
      const options = req.split('|').map(s => s.trim());
      const anyMet = options.some(opt => resolveCourseRecord(opt).status === 'COMPLETED');
      if (!anyMet) {
        missingPrereqs.push(`One of (${options.join(' OR ')})`);
      }
    } else {
      const rec = resolveCourseRecord(req);
      if (rec.status !== 'COMPLETED') {
        missingPrereqs.push(req);
      }
    }
  });

  (course.coreqs || []).forEach(coreq => {
    const rec = resolveCourseRecord(coreq);
    if (rec.status !== 'COMPLETED' && rec.status !== 'RUNNING' && rec.status !== 'PLANNED') {
      missingCoreqs.push(coreq);
    }
  });

  const prereqsMet = missingPrereqs.length === 0;
  const coreqsMet = missingCoreqs.length === 0;

  return {
    prereqsMet,
    coreqsMet,
    eligible: prereqsMet && coreqsMet,
    eligibleWithCoreq: prereqsMet && !coreqsMet,
    missingPrereqs,
    missingCoreqs,
    requiredCreditsThreshold
  };
}


function diagnosePrerequisiteGraph(courses) {
  const courseMap = new Map();
  courses.forEach(c => courseMap.set(c.code, c));

  const missingDefinitions = [];
  const invalidCodes = [];
  const circularChains = [];

  courses.forEach(c => {
    if (!/^[A-Z]{2,6}\s+\d{3,4}[A-Z]?$/.test(c.code)) {
      invalidCodes.push(c.code);
    }
    (c.prereqs || []).forEach(p => {
      if (p.startsWith('CREDITS_')) return;
      const parts = p.split('|').map(s => s.trim());
      parts.forEach(code => {
        if (!courseMap.has(code)) {
          missingDefinitions.push(`${c.code} -> ${code}`);
        }
      });
    });
  });

  // Cycle detection via DFS
  const visited = new Set();
  const inStack = new Set();

  function dfs(code, path) {
    if (inStack.has(code)) {
      circularChains.push([...path, code].join(' -> '));
      return;
    }
    if (visited.has(code)) return;
    visited.add(code);
    inStack.add(code);
    const c = courseMap.get(code);
    if (c) {
      (c.prereqs || []).forEach(p => {
        if (!p.startsWith('CREDITS_') && !p.includes('|') && courseMap.has(p)) {
          dfs(p, [...path, code]);
        }
      });
    }
    inStack.delete(code);
  }

  courses.forEach(c => dfs(c.code, []));

  return {
    valid: missingDefinitions.length === 0 && invalidCodes.length === 0 && circularChains.length === 0,
    missingDefinitions,
    invalidCodes,
    circularChains
  };
}


function computeAcademicMetrics() {
  const curr = getActiveCurriculum();
  const prog = getActiveProgram();
  const reqDegreeCredits = getEffectiveDegreeCredits();
  const policy = appState.profile.retakePolicy || 'highest';

  const currCourseMap = new Map();
  const unlocksMap = new Map();
  curr.courses.forEach(c => {
    currCourseMap.set(c.code, c);
    unlocksMap.set(c.code, []);
  });
  curr.courses.forEach(c => {
    (c.prereqs || []).forEach(p => {
      if (unlocksMap.has(p)) unlocksMap.get(p).push(c.code);
    });
  });

  let passedCourseCredits = 0;
  let runningCredits = 0;
  let plannedCredits = 0;
  let gradedCredits = 0;
  let totalGradePoints = 0;
  const gradeCounts = {};
  GRADE_KEYS.forEach(g => { gradeCounts[g] = 0; });

  const categoryStats = {};
  curr.categories.forEach(cat => {
    categoryStats[cat.id] = {
      ...cat,
      completedCredits: 0,
      runningCredits: 0,
      plannedCredits: 0,
      coursesCompleted: 0
    };
  });

  const trackStats = {};
  (curr.tracks || []).forEach(tr => {
    trackStats[tr.id] = {
      ...tr,
      completedCourses: [],
      runningCourses: [],
      completedCredits: 0,
      qualified: false
    };
  });

  // Also check any courses in courseHistory that may or may not be in curr.courses
  const allKnownCodes = new Set([...curr.courses.map(c => c.code), ...Object.keys(appState.courseHistory)]);
  let hasUnresolvedIncomplete = false;
  let failedCompulsoryCount = 0;
  let multiAttemptCount = 0;

  allKnownCodes.forEach(code => {
    const catalogMatch = lookupCourseByCodeSmart(code);
    const histAttempts = appState.courseHistory[code] || [];
    const lastAttempt = histAttempts.length > 0 ? histAttempts[histAttempts.length - 1] : null;

    const cObj = currCourseMap.get(code) || (catalogMatch ? {
      ...catalogMatch,
      category: curr.categories[0] ? curr.categories[0].id : 'General'
    } : {
      code,
      title: (lastAttempt && lastAttempt.title) || 'Custom / Historical Course',
      credits: (lastAttempt && lastAttempt.credits) || 3.0,
      category: curr.categories[0] ? curr.categories[0].id : 'General'
    });
    const rec = resolveCourseRecord(code, policy);
    if (rec.isRetake) multiAttemptCount++;

    const catStat = categoryStats[cObj.category];

    if (rec.status === 'RUNNING') {
      runningCredits += cObj.credits;
      if (catStat) catStat.runningCredits += cObj.credits;
      if (cObj.track && trackStats[cObj.track]) {
        trackStats[cObj.track].runningCourses.push(cObj);
      }
    } else if (rec.status === 'PLANNED') {
      plannedCredits += cObj.credits;
      if (catStat) catStat.plannedCredits += cObj.credits;
    } else if (rec.status === 'INCOMPLETE') {
      hasUnresolvedIncomplete = true;
    } else if (rec.status === 'FAILED') {
      gradeCounts['F'] = (gradeCounts['F'] || 0) + 1;
      const mult = policy === 'all' ? (rec.gradedCount || 1) : 1;
      gradedCredits += cObj.credits * mult;
      if (!cObj.electiveGroup) failedCompulsoryCount++;
      if (rec.hasRunningRetake) {
        runningCredits += cObj.credits;
        if (catStat) catStat.runningCredits += cObj.credits;
      }
    } else if (rec.status === 'COMPLETED') {
      passedCourseCredits += cObj.credits;
      if (rec.grade && gradeCounts[rec.grade] !== undefined) {
        gradeCounts[rec.grade] = (gradeCounts[rec.grade] || 0) + 1;
      }
      const mult = policy === 'all' ? (rec.gradedCount || 1) : 1;
      if (rec.point !== null && rec.point !== undefined) {
        gradedCredits += cObj.credits * mult;
        totalGradePoints += cObj.credits * rec.point * mult;
      }
      if (rec.hasRunningRetake) {
        runningCredits += cObj.credits;
        if (catStat) catStat.runningCredits += cObj.credits;
      }

      if (catStat) {
        catStat.completedCredits += cObj.credits;
        catStat.coursesCompleted++;
      }
      if (cObj.track && trackStats[cObj.track] && rec.grade && UIU_GRADES[rec.grade] && UIU_GRADES[rec.grade].point !== null) {
        const minG = trackStats[cObj.track].minGrade || 'D';
        if (UIU_GRADES[rec.grade].point >= UIU_GRADES[minG].point) {
          trackStats[cObj.track].completedCourses.push({ ...cObj, grade: rec.grade });
          trackStats[cObj.track].completedCredits += cObj.credits;
        }
      }
    }
  });

  // Finalize track qualification
  Object.values(trackStats).forEach(ts => {
    ts.qualified = ts.completedCourses.length >= ts.minCourses && ts.completedCredits >= ts.minCredits;
  });

  // Transfer / manual additional completed credits
  const transferCr = Math.max(0, Number(appState.profile.transferCredits) || 0);
  const actualCompletedCredits = passedCourseCredits + transferCr;
  const rawCgpa = gradedCredits > 0 ? (totalGradePoints / gradedCredits) : 0;
  const cgpa = Math.round((rawCgpa + Number.EPSILON) * 100) / 100;

  // Expected Completed Credits (Section 4)
  const elapsedTerms = Math.max(0, Number(appState.profile.elapsedTerms) || 0);
  const studyBreaks = Math.max(0, Number(appState.profile.studyBreaks) || 0);
  const avgLoad = Math.max(3, Number(appState.profile.avgCreditsPerTerm) || 12);
  const effectiveAttendedTerms = Math.max(0, elapsedTerms - studyBreaks);
  const expectedCompletedCredits = Math.min(reqDegreeCredits, effectiveAttendedTerms * avgLoad);
  const paceDifference = actualCompletedCredits - expectedCompletedCredits;

  let paceStatus = 'Approximately on track';
  let paceColor = 'emerald';
  if (paceDifference >= 4.0) {
    paceStatus = 'Ahead of suggested pace';
    paceColor = 'emerald';
  } else if (paceDifference <= -4.0) {
    paceStatus = 'Behind suggested pace';
    paceColor = 'amber';
  }

  // Classify every curriculum course with its 12-status model
  const offeredCodesSet = new Set(
    appState.offerings
      .filter(o => o.programId === prog.id)
      .map(o => normalizeCourseCode(o.code))
  );

  const classifiedCourses = curr.courses.map(c => {
    const rec = resolveCourseRecord(c.code, policy);
    const elig = evaluateCourseEligibility(c, actualCompletedCredits, currCourseMap);
    const isOfferedNow = offeredCodesSet.has(c.code);
    const unlocks = unlocksMap.get(c.code) || [];
    const catStat = categoryStats[c.category];
    const isCategoryFulfilled = catStat && catStat.completedCredits >= catStat.requiredCredits;

    let academicStatus = rec.status;
    if (rec.status === 'NOT_TAKEN') {
      if (elig.eligible) academicStatus = 'ELIGIBLE';
      else if (elig.eligibleWithCoreq) academicStatus = 'ELIGIBLE_COREQ';
      else academicStatus = 'LOCKED';
    }

    const isRetakeCandidate =
      rec.status === 'FAILED' ||
      (rec.status === 'COMPLETED' && rec.point !== null && rec.point <= 2.67);

    return {
      ...c,
      record: rec,
      eligibility: elig,
      academicStatus,
      isRetakeCandidate,
      isOfferedNow,
      unlocks,
      isCategoryFulfilled
    };
  });

  // Graduation Audit Evaluation (Section 10)
  let fulfilledCategoriesCount = 0;
  curr.categories.forEach(cat => {
    if (categoryStats[cat.id].completedCredits >= cat.requiredCredits) {
      fulfilledCategoriesCount++;
    }
  });

  // Check Capstone / FYDP / Internship rule
  const capRule = curr.capstoneRule || { requiredCredits: 6, requiredCourses: [], minGrade: 'C' };
  let capstoneCreditsDone = 0;
  let capstoneMinGradeMet = true;
  curr.courses.filter(c => c.isCapstone).forEach(c => {
    const r = resolveCourseRecord(c.code, policy);
    if (r.status === 'COMPLETED') {
      capstoneCreditsDone += c.credits;
      if (UIU_GRADES[r.grade].point < UIU_GRADES[capRule.minGrade || 'C'].point) {
        capstoneMinGradeMet = false;
      }
    }
  });
  const capstoneMet = capstoneCreditsDone >= (capRule.requiredCredits || 3) && capstoneMinGradeMet;

  const creditsMet = actualCompletedCredits >= reqDegreeCredits;
  const cgpaMet = gradedCredits > 0 && cgpa >= (curr.minGraduationCgpa || 2.0);
  const categoriesMet = fulfilledCategoriesCount === curr.categories.length;
  const noFailedOrIncomplete = failedCompulsoryCount === 0 && !hasUnresolvedIncomplete;

  // Never show "Ready to graduate" when curriculum is partial/unverified or history incomplete
  let auditOverallStatus = 'Requirements remaining';
  let auditBadgeColor = 'amber';

  if (curr.verificationStatus !== 'Verified') {
    auditOverallStatus = creditsMet && cgpaMet ? 'Manual verification required' : 'Data incomplete';
    auditBadgeColor = 'sky';
  } else if (creditsMet && cgpaMet && categoriesMet && capstoneMet && noFailedOrIncomplete) {
    auditOverallStatus = 'Potentially ready for adviser review';
    auditBadgeColor = 'emerald';
  } else if (cgpa >= 2.0 && paceDifference >= -6.0 && !hasUnresolvedIncomplete && failedCompulsoryCount === 0) {
    auditOverallStatus = 'On track';
    auditBadgeColor = 'emerald';
  }

  return {
    program: prog,
    curriculum: curr,
    reqDegreeCredits,
    passedCourseCredits,
    transferCr,
    actualCompletedCredits,
    runningCredits,
    plannedCredits,
    gradedCredits,
    totalGradePoints,
    cgpa,
    gradeCounts,
    expectedCompletedCredits,
    effectiveAttendedTerms,
    paceDifference,
    paceStatus,
    paceColor,
    categoryStats,
    fulfilledCategoriesCount,
    trackStats,
    classifiedCourses,
    unlocksMap,
    capstoneCreditsDone,
    capstoneMet,
    capstoneMinGradeMet,
    creditsMet,
    cgpaMet,
    categoriesMet,
    hasUnresolvedIncomplete,
    failedCompulsoryCount,
    multiAttemptCount,
    auditOverallStatus,
    auditBadgeColor
  };
}


function lookupCourseByCodeSmart(rawInput) {
  if (!rawInput) return null;
  // Support inputs like "CSE 2215", "cse2215", or "CSE 2215 — Data Structure..."
  const cleanPart = String(rawInput).split(/[—\-|]/)[0].trim();
  const normalized = normalizeCourseCode(cleanPart);
  const compact = cleanPart.replace(/\s+/g, '').toUpperCase();

  // 1. Search active curriculum first
  const activeCurr = getActiveCurriculum();
  for (const c of activeCurr.courses) {
    if (c.code.toUpperCase() === normalized || c.code.replace(/\s+/g, '').toUpperCase() === compact) {
      return c;
    }
  }
  // 2. Search all curricula as fallback
  for (const curr of CURRICULA) {
    for (const c of curr.courses) {
      if (c.code.toUpperCase() === normalized || c.code.replace(/\s+/g, '').toUpperCase() === compact) {
        return c;
      }
    }
  }
  // 3. Search offerings as fallback
  for (const off of (appState.offerings || [])) {
    if (off.code.toUpperCase() === normalized || off.code.replace(/\s+/g, '').toUpperCase() === compact) {
      return { code: off.code, title: off.title, credits: 3.0 };
    }
  }
  return null;
}

return {computeAcademicMetrics,evaluateCourseEligibility,diagnosePrerequisiteGraph};
}


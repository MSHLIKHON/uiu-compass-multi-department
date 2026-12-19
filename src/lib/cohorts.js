// Cohort-specific credit total supplied for BSCSE Fall 2023.
// The existing catalog and category rules still apply.
export function cohortDegreeCredits(profile, curriculum) {
  if (profile.programId === 'CSE' && Number(profile.admissionYear) === 2023 && profile.admissionTerm === 'Fall') return 138;
  return Number(curriculum.totalDegreeCredits);
}

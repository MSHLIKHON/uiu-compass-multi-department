function nonnegative(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new TypeError(`Invalid ${name}`);
  return value;
}
export function calculateFees({ regularCredits = 0, nonWaivableCredits = 0, retakeCredits = 0, perCredit = 0, waiverPercent = 0, firstRetake = true, fixedCharges = 0, previousBalance = 0, paid = 0 }) {
  if (typeof firstRetake !== 'boolean') throw new TypeError('Invalid retake flag');
  for (const [key, value] of Object.entries({ regularCredits, nonWaivableCredits, retakeCredits, perCredit, fixedCharges, paid })) nonnegative(value, key);
  if (!Number.isFinite(waiverPercent) || waiverPercent < 0 || waiverPercent > 100 || !Number.isFinite(previousBalance)) throw new TypeError('Invalid waiver or balance');
  const waiverDiscount = regularCredits * perCredit * waiverPercent / 100;
  const retakeDiscount = firstRetake ? retakeCredits * perCredit * 0.5 : 0;
  const total = (regularCredits + nonWaivableCredits + retakeCredits) * perCredit - waiverDiscount - retakeDiscount + fixedCharges + previousBalance;
  return { waiverDiscount, retakeDiscount, total, remaining: Math.max(0, total - paid) };
}

export function calculateScholarship(prog, cat, qualGpa, hasIncompleteOrImp, regCr, perCredit) {
  nonnegative(qualGpa, 'qualifying GPA'); nonnegative(regCr, 'registered credits'); nonnegative(perCredit, 'tuition');
  if (qualGpa > 4 || typeof hasIncompleteOrImp !== 'boolean') throw new TypeError('Invalid scholarship input');
  const rulesMap = {
    MERIT_100: { pct: 100, minGpa: 3.50, minCr: prog.minScholarshipCredits, name: 'Merit Scholarship (Top 2% — 100%)' },
    MERIT_50:  { pct: 50,  minGpa: 3.50, minCr: prog.minScholarshipCredits, name: 'Merit Scholarship (Next 4% — 50%)' },
    MERIT_25:  { pct: 25,  minGpa: 3.50, minCr: prog.minScholarshipCredits, name: 'Merit Scholarship (Next 4% — 25%)' },
    ADM_50:    { pct: 50,  minGpa: 3.50, minCr: prog.minScholarshipCredits, name: 'Admission Result Waiver (50%)' },
    ADM_25:    { pct: 25,  minGpa: 3.50, minCr: prog.minScholarshipCredits, name: 'Admission Result Waiver (25%)' },
    FF_100:    { pct: 100, minGpa: 2.50, minCr: prog.minScholarshipCredits, name: 'Freedom Fighters Children Quota (100%)' },
    REGIONAL_100: { pct: 100, minGpa: 3.00, minCr: prog.minUnderdevelopedQuotaCredits, name: 'Underdeveloped Region Meritorious Quota (100%)' },
    SIBLING_20: { pct: 20, minGpa: 3.00, minCr: prog.minScholarshipCredits, name: 'Sibling / Spouse / Alumni Sibling Waiver (20%)' },
    DIPLOMA_25: { pct: 25, minGpa: 3.00, minCr: prog.minScholarshipCredits, name: 'Diploma / Ethnic & Tribal Waiver (25%)' },
    EMP_40:     { pct: 40, minGpa: 3.00, minCr: prog.minScholarshipCredits, name: 'UIU Employee Family Waiver (40%)' }
  };

  const rule = rulesMap[cat] || rulesMap.MERIT_50;
  const missing = [];
  if (qualGpa < rule.minGpa) missing.push(`Minimum GPA ${rule.minGpa.toFixed(2)} required (Entered: ${qualGpa.toFixed(2)})`);
  if (regCr < rule.minCr) missing.push(`Minimum ${rule.minCr} registered credits required for ${prog.code} (Entered: ${regCr} Cr)`);
  if (hasIncompleteOrImp) missing.push(`Students applying for 'I' grade or improvement exam are ineligible in the following term`);

  const estSavings = missing.length === 0 ? (regCr * perCredit * (rule.pct / 100)) : 0;
  return { rule, missing, estSavings };
}

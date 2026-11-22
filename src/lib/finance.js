function nonnegative(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new TypeError(`Invalid ${name}`);
  return value;
}
export function calculateFees({ regularCredits = 0, nonWaivableCredits = 0, retakeCredits = 0, perCredit = 0, waiverPercent = 0, firstRetake = true, fixedCharges = 0, previousBalance = 0, paid = 0 }) {
  for (const [key, value] of Object.entries({ regularCredits, nonWaivableCredits, retakeCredits, perCredit, fixedCharges, paid })) nonnegative(value, key);
  if (!Number.isFinite(waiverPercent) || waiverPercent < 0 || waiverPercent > 100 || !Number.isFinite(previousBalance)) throw new TypeError('Invalid waiver or balance');
  const waiverDiscount = regularCredits * perCredit * waiverPercent / 100;
  const retakeDiscount = firstRetake ? retakeCredits * perCredit * 0.5 : 0;
  const total = (regularCredits + nonWaivableCredits + retakeCredits) * perCredit - waiverDiscount - retakeDiscount + fixedCharges + previousBalance;
  return { waiverDiscount, retakeDiscount, total, remaining: Math.max(0, total - paid) };
}

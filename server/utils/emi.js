// EMI utility
// P: principal, r: annual interest rate in percent, n: tenure in months
function calculateEmi(principal, annualRatePercent, months) {
  const P = Number(principal);
  const n = Number(months);
  if (!P || !n || n <= 0) return 0;
  const monthlyRate = Number(annualRatePercent) / 12 / 100;
  if (monthlyRate === 0) return P / n;
  const pow = Math.pow(1 + monthlyRate, n);
  const emi = (P * monthlyRate * pow) / (pow - 1);
  return Number(emi.toFixed(2));
}

function calculateTotals(principal, annualRatePercent, months) {
  const emi = calculateEmi(principal, annualRatePercent, months);
  const totalRepayment = Number((emi * months).toFixed(2));
  const totalInterest = Number((totalRepayment - Number(principal)).toFixed(2));
  return { emi, totalInterest, totalRepayment };
}

module.exports = { calculateEmi, calculateTotals };

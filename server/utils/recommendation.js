const products = require('../data/products');
const { calculateTotals } = require('./emi');

function pickProduct({ loan, income, existingEmi, employmentType, purpose, riskProfile }) {
  const rules = products.filter((p) => {
    if (loan > p.maxAmount) return false;
    if (p.minIncome && income < p.minIncome) return false;
    if (p.requiresExistingEmi && existingEmi <= 0) return false;
    return true;
  });

  if (rules.length === 0) {
    return products.find((p) => p.id === 'bnpl');
  }

  if (existingEmi > 0) {
    const topup = rules.find((p) => p.id === 'topup');
    if (topup) return topup;
  }

  if (riskProfile === 'high') {
    return rules.sort((a, b) => a.interest - b.interest)[0];
  }

  if (purpose.toLowerCase().includes('business') || purpose.toLowerCase().includes('sme')) {
    return rules.find((p) => p.id === 'secured') || rules[0];
  }

  return rules.sort((a, b) => a.interest - b.interest)[0];
}

function recommendationSummary(product, totals, loan, income, tenure) {
  const ratio = income ? Number(((totals.emi * 100) / income).toFixed(1)) : 0;
  return {
    product: product.name,
    interestRate: product.interest,
    emi: totals.emi,
    totalInterest: totals.totalInterest,
    totalRepayment: totals.totalRepayment,
    affordability: ratio,
    tenure
  };
}

module.exports = { pickProduct, recommendationSummary };

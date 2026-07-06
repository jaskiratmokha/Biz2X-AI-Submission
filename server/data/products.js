// Simple mock product catalog and eligibility rules
module.exports = [
  {
    id: 'personal',
    name: 'Personal Loan',
    interest: 11,
    minIncome: 30000,
    maxAmount: 1000000
  },
  {
    id: 'salary_advance',
    name: 'Salary Advance',
    interest: 8,
    minIncome: 20000,
    maxAmount: 100000
  },
  {
    id: 'secured',
    name: 'Secured Loan',
    interest: 9,
    minIncome: 15000,
    maxAmount: 5000000
  },
  {
    id: 'bnpl',
    name: 'BNPL',
    interest: 15,
    maxAmount: 50000
  },
  {
    id: 'topup',
    name: 'Top-up Loan',
    interest: 10,
    requiresExistingEmi: true,
    maxAmount: 500000
  }
];

const express = require('express');
const router = express.Router();
const products = require('../data/products');
const { calculateTotals } = require('../utils/emi');
const { generateExplanation } = require('../services/llm');
const { pickProduct, recommendationSummary } = require('../utils/recommendation');

// Simple validation helper
function parseNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

router.post('/', async (req, res) => {
  try {
    const { loanAmount, income, existingEmi, employmentType, purpose, tenure } = req.body;

    const loan = parseNumber(loanAmount);
    const inc = parseNumber(income);
    const existing = parseNumber(existingEmi);
    const months = parseNumber(tenure);
    const { riskProfile = 'medium' } = req.body;

    if (loan <= 0 || months <= 0) {
      return res.status(400).json({ error: 'Invalid loan amount or tenure' });
    }

    const chosen = pickProduct({
      loan,
      income: inc,
      existingEmi: existing,
      employmentType,
      purpose,
      riskProfile
    });

    const interestRate = chosen.interest;
    const totals = calculateTotals(loan, interestRate, months);
    const recommendation = recommendationSummary(chosen, totals, loan, inc, months);

    // Prepare AI prompt payload and collect optional media/metadata
    const { pdfBase64, imageBase64, imageMediaType, metadata } = req.body || {};
    const aiPayload = {
      income: inc,
      loanAmount: loan,
      employmentType: employmentType || 'N/A',
      product: chosen.name,
      interestRate,
      emi: totals.emi,
      totalRepayment: totals.totalRepayment,
      riskProfile
    };

    const options = {};
    let attachmentNote = '';
    if (pdfBase64) {
      options.pdfBase64 = pdfBase64;
      attachmentNote = 'A PDF attachment is included for context.';
    }
    if (imageBase64) {
      options.imageBase64 = imageBase64;
      if (imageMediaType) options.imageMediaType = imageMediaType;
      attachmentNote = `An image attachment is included for context${imageMediaType ? ` (type: ${imageMediaType})` : ''}.`;
    }
    if (metadata) {
      options.metadata = metadata;
      attachmentNote += ` Metadata is also provided: ${JSON.stringify(metadata)}.`;
    }

    // Ask the LLM to return structured JSON for clean UI rendering
    const jsonPrompt = `You are a responsible AI loan advisor.\n\nCustomer Profile:\nIncome: ${aiPayload.income}\nLoan Amount: ${aiPayload.loanAmount}\nEmployment: ${aiPayload.employmentType}\nRisk Profile: ${aiPayload.riskProfile}\nRecommended Product: ${aiPayload.product}\nInterest Rate: ${aiPayload.interestRate}%\nEMI: ${aiPayload.emi}\nTotal Repayment: ${aiPayload.totalRepayment}\n${attachmentNote ? `\n${attachmentNote}\n` : '\n'}Respond ONLY with a compact JSON object (no markdown, no surrounding text). Use this exact JSON schema and nothing else:\n{\n  "summary": "one short paragraph",\n  "pros": ["short strings"],\n  "cons": ["short strings"],\n  "tenure_note": "short guidance",\n  "disclaimer": "one short sentence"\n}`;

    // send prompt via the llm service; pass options so media/metadata can be included
    const aiRaw = await generateExplanation(process.env.LLM_TOKEN, { ...aiPayload, promptOverride: jsonPrompt }, options);

    // try to parse JSON response, including JSON embedded inside markdown/code blocks
    let aiExplanation = aiRaw;
    if (typeof aiRaw === 'string') {
      const txt = aiRaw.trim();
      // attempt direct parse
      try { aiExplanation = JSON.parse(txt); }
      catch (e1) {
        // attempt to extract JSON substring between first { and last }
        const first = txt.indexOf('{');
        const last = txt.lastIndexOf('}');
        if (first !== -1 && last !== -1 && last > first) {
          const candidate = txt.substring(first, last + 1);
          try { aiExplanation = JSON.parse(candidate); }
          catch (e2) { aiExplanation = { summary: txt }; }
        } else {
          aiExplanation = { summary: txt };
        }
      }
    }

    const response = {
      product: chosen.name,
      interestRate,
      emi: totals.emi,
      totalInterest: totals.totalInterest,
      totalRepayment: totals.totalRepayment,
      aiExplanation,
      disclaimer: 'Final approval depends on underwriting and verification.'
    };

    if (req.userHistory) {
      req.userHistory.push({
        userId: req.user.id,
        timestamp: new Date().toISOString(),
        input: { loanAmount: loan, income: inc, existingEmi: existing, employmentType, purpose, tenure: months, riskProfile },
        response
      });
    }

    return res.json(response);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

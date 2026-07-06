const express = require('express');
const router = express.Router();
const { generateExplanation } = require('../services/llm');

/**
 * Follow-up question endpoint
 * Takes a user's question about a recommendation and returns a conversational answer
 */
router.post('/', async (req, res) => {
  try {
    const { question, recommendation } = req.body;

    if (!question || !recommendation) {
      return res.status(400).json({ error: 'Missing question or recommendation data' });
    }

    // Build context from the recommendation
    const { product, interestRate, emi, totalRepayment, totalInterest } = recommendation;
    const aiExplanation = recommendation.aiExplanation || {};
    const summary = typeof aiExplanation === 'string' ? aiExplanation : aiExplanation.summary || '';

    // Create a follow-up prompt that includes the original recommendation context
    const followUpPrompt = `You are a helpful Biz2X Load Advisor assistant. The user has been presented with the following loan recommendation:

Product: ${product}
Interest Rate: ${interestRate}%
Monthly EMI: ${emi}
Total Repayment: ${totalRepayment}
Total Interest: ${totalInterest}
Recommendation Summary: ${summary}

Now the user is asking: "${question}"

Please answer their question in a conversational, helpful manner. Keep your response concise and focused on helping them understand the loan recommendation better. If the question is not related to the recommendation, politely redirect them back to the loan recommendation context.`;

    const answer = await generateExplanation(
      process.env.LLM_TOKEN,
      { promptOverride: followUpPrompt },
      {}
    );

    // Return the answer as plain text
    const answerText = typeof answer === 'string' ? answer : (answer.summary || JSON.stringify(answer));

    return res.json({
      question,
      answer: answerText
    });
  } catch (err) {
    console.error('Follow-up error:', err);
    return res.status(500).json({ error: 'Failed to get answer' });
  }
});

module.exports = router;

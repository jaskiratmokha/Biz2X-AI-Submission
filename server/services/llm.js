
const axios = require('axios');

const LLM_URL = 'https://llm-wrapper-741152993481.asia-south1.run.app/llm/query';

/**
 * Generate concise explanation using the external LLM wrapper.
 * Supports optional pdf/image base64 payloads and metadata passthrough.
 * Enable detailed logs by setting `LLM_DEBUG=true` in env.
 */
async function generateExplanation(token, payload = {}, options = {}) {
  if (!token) {
    return 'LLM token not configured. Explanation unavailable.';
  }

  const { income, loanAmount, employmentType, product, interestRate, emi, totalRepayment } = payload;

  // Use promptOverride if provided (used when caller wants a specific JSON output format)
  const prompt = payload.promptOverride || `You are a responsible Biz2X Load Advisor.\n\nCustomer Profile:\nIncome: ${income}\nLoan Amount: ${loanAmount}\nEmployment: ${employmentType}\nRecommended Product: ${product}\nInterest Rate: ${interestRate}%\nEMI: ${emi}\nTotal Repayment: ${totalRepayment}\n\nExplain:\n- Why this product fits\n- Pros\n- Cons\n- Short vs long tenure\n- Never guarantee approval\n- Keep the explanation concise.`;

  const body = { prompt };

  // Attach optional media and metadata if provided.
  if (options.pdfBase64) body.pdfBase64 = options.pdfBase64;
  if (options.imageBase64) {
    const supportedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (options.imageMediaType && supportedTypes.includes(options.imageMediaType)) {
      body.imageBase64 = options.imageBase64;
      body.imageMediaType = options.imageMediaType;
    } else if (!options.imageMediaType) {
      body.imageBase64 = options.imageBase64;
    } else if (process.env.LLM_DEBUG === 'true') {
      console.debug('Skipping unsupported imageMediaType:', options.imageMediaType);
    }
  }
  if (options.metadata) body.metadata = options.metadata;

  const sendRequest = async (payload) => {
    if (process.env.LLM_DEBUG === 'true') console.debug('LLM request body:', JSON.stringify(payload));
    const resp = await axios.post(LLM_URL, payload, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      timeout: 15000
    });
    return resp.data;
  };

  try {
    const data = await sendRequest(body);
    if (process.env.LLM_DEBUG === 'true') {
      console.debug('LLM response status:', data?.status || 'unknown');
      console.debug('LLM response raw:', JSON.stringify(data));
    }

    if (!data) return 'No explanation returned from LLM.';
    if (typeof data === 'string') return data;
    if (data.output) return data.output;
    if (data.response) return data.response;
    if (data.result) return data.result;
    if (data.choices && data.choices[0]) {
      const c = data.choices[0];
      if (c.text) return c.text;
      if (c.message && c.message.content) return c.message.content;
    }
    return JSON.stringify(data);
  } catch (err) {
    const imageFailure = options.imageBase64 && err.response && err.response.data && typeof err.response.data.message === 'string' && err.response.data.message.includes('Could not process image');
    if (imageFailure) {
      if (process.env.LLM_DEBUG === 'true') {
        try {
          console.error('LLM image processing failure, retrying without image:', err.response.data);
        } catch (e) {
          console.error('LLM logging error:', e && e.toString());
        }
      }

      const fallbackBody = { prompt };
      if (options.pdfBase64) fallbackBody.pdfBase64 = options.pdfBase64;
      if (options.metadata) fallbackBody.metadata = options.metadata;

      try {
        const retryData = await sendRequest(fallbackBody);
        if (typeof retryData === 'string') return retryData;
        if (retryData.output) return retryData.output;
        if (retryData.response) return retryData.response;
        if (retryData.result) return retryData.result;
        if (retryData.choices && retryData.choices[0]) {
          const c = retryData.choices[0];
          if (c.text) return c.text;
          if (c.message && c.message.content) return c.message.content;
        }
        return JSON.stringify(retryData);
      } catch (retryErr) {
        if (process.env.LLM_DEBUG === 'true') {
          try {
            console.error('LLM retry error after removing image:', retryErr.response ? retryErr.response.data : retryErr.toString());
          } catch (e) {
            console.error('LLM logging error:', e && e.toString());
          }
        }
      }
    }

    if (process.env.LLM_DEBUG === 'true') {
      try {
        console.error('LLM request error:', err.toJSON ? err.toJSON() : err.toString());
        if (err.response) console.error('LLM response error data:', err.response.data);
      } catch (e) {
        console.error('LLM logging error:', e && e.toString());
      }
    }
    return 'AI explanation unavailable (LLM request failed).';
  }
}

module.exports = { generateExplanation };

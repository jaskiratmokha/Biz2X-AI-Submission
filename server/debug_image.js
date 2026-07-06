const axios = require('axios');
const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8').split(/\r?\n/).reduce((m, l) => {
  const [k, ...rest] = l.split('=');
  if (k) m[k] = rest.join('=');
  return m;
}, {});

const body = {
  prompt: 'You are a responsible Biz2X Load Advisor. Explain this only as JSON.',
  imageBase64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=',
  imageMediaType: 'image/png'
};

axios.post('https://llm-wrapper-741152993481.asia-south1.run.app/llm/query', body, {
  headers: { Authorization: `Bearer ${env.LLM_TOKEN}`, 'Content-Type': 'application/json' },
  timeout: 20000
})
  .then((res) => {
    console.log('STATUS', res.status);
    console.log('DATA', JSON.stringify(res.data, null, 2));
  })
  .catch((err) => {
    if (err.response) {
      console.error('ERROR_STATUS', err.response.status);
      console.error('ERROR_DATA', JSON.stringify(err.response.data, null, 2));
    } else {
      console.error('ERROR', err.message);
    }
    process.exit(1);
  });

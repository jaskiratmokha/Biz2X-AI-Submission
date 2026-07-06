const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const auth = require('./middleware/auth');
const recommend = require('./routes/recommend');
const followup = require('./routes/followup');
const history = require('./routes/history');

app.use('/recommend', auth, recommend);
app.use('/followup', auth, followup);
app.use('/history', auth, history);

const PORT = process.env.PORT || 4000;

// Fallback error handler for request body parsing limits and other errors.
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload too large. Please send a smaller file or reduce the request size.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

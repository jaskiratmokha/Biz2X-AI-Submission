const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  if (!req.userHistory) {
    return res.status(200).json({ history: [] });
  }
  res.json({ history: req.userHistory });
});

module.exports = router;

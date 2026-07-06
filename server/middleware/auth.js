const users = require('../data/users');

// Mock token-based access control for prototype.
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = parts[1];
  const user = users[token];
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  req.user = { id: user.id, name: user.name, email: user.email };
  req.userHistory = user.history;
  next();
}

module.exports = authMiddleware;

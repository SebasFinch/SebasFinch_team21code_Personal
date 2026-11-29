const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const authorization = req.get('authorization');

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authorization Required'
    });
  }

  const token = authorization.slice('Bearer '.length).trim();

  if (!token) {
    return res.status(401).json({
      error: 'Authorization Required'
    });
  }

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not configured');

    return res.status(500).json({
      error: 'Server Configuration Error'
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (typeof payload.sub !== 'string') {
      return res.status(401).json({
        error: 'Invalid or Expired Token'
      });
    }

    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({
      error: 'Invalid or Expired Token'
    });
  }
}

module.exports = requireAuth;

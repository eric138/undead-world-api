import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  // Fail loud at boot, not at first request.
  throw new Error('JWT_SECRET is missing — add it to .env');
}

/** Sign a short payload; expiry comes from env so tests can shorten it. */
export function signToken(user) {
  return jwt.sign(
    { sub: user.id, name: user.character_name },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/** Express middleware: verifies `Authorization: Bearer <jwt>` and attaches req.user. */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET); // { sub, name, iat, exp }
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
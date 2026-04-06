import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const TOKEN_REFRESH_THRESHOLD = Number.parseInt(process.env.TOKEN_REFRESH_THRESHOLD, 10) || 300;

const signToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

const verifyToken = (req, res, next) => {
  const token = req.cookies?.accessToken;

  if (!token) {
    return res.status(401).json({ message: 'Access token not found' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;

    const currentTime = Math.floor(Date.now() / 1000);
    const timeToExpire = decoded.exp - currentTime;

    if (timeToExpire < TOKEN_REFRESH_THRESHOLD) {
      const { exp, iat, ...payload } = decoded;
      const refreshedToken = signToken(payload);

      res.cookie('accessToken', refreshedToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60,
      });
    }

    next();
  } catch {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

export default verifyToken;

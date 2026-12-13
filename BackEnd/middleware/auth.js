const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const User = require("../models/user");

const browseLimiter = rateLimit({
  windowMs: 30 * 1000,
  max: 90,
  standardHeaders: true,
  legacyHeaders: false,
  message: "too many attempts, try again later",
});

const crudLimiter = rateLimit({
  windowMs: 3 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: "too many attempts, try again later",
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: "too many attempts, try again later",
});

function createTokens(user) {
  const payload = {
    id: user.id,
    name: user.username,
    email: user.email,
    role: user.role,
  };
  return {
    refreshToken: jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: "14d",
    }),
    accessToken: jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
      expiresIn: "15m",
    }),
  };
}

function createAccessToken(user) {
  return jwt.sign(
    {
      id: user.id,
      name: user.username,
      email: user.email,
      role: user.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" },
  );
}

function authenticateAccessToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;
  if (!token) {
    return res.status(401).json({ message: "authentication required" });
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (error, payload) => {
    if (error) {
      return res.status(401).json({ message: "invalid or expired token" });
    }
    req.user = payload;
    next();
  });
}

async function authenticateRefreshToken(req, res, next) {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: "refresh token required" });
    }

    const user = await User.findOne({
      "sessions.refreshToken": refreshToken,
      "sessions.expiresAt": { $gt: new Date() },
    });
    if (!user) {
      return res
        .status(401)
        .json({ message: "invalid or expired refresh token" });
    }

    jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET,
      (error, payload) => {
        if (error) {
          return res
            .status(401)
            .json({ message: "invalid or expired refresh token" });
        }
        req.user = payload;
        next();
      },
    );
  } catch (error) {
    next(error);
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res
      .status(403)
      .json({ message: "administrator access required" });
  }
  next();
}

module.exports = {
  browseLimiter,
  loginLimiter,
  crudLimiter,
  createTokens,
  createAccessToken,
  authenticateRefreshToken,
  authenticateAccessToken,
  requireAdmin,
};

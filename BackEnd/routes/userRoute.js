const express = require("express");
const router = express.Router();
const User = require("../models/user");
const bcrypt = require("bcrypt");
const {
  browseLimiter,
  loginLimiter,
  crudLimiter,
  createTokens,
  createAccessToken,
  authenticateRefreshToken,
  authenticateAccessToken,
  requireAdmin,
} = require("../middleware/auth");

function publicUser(user) {
  const result = user.toObject();
  delete result.password;
  delete result.sessions;
  return result;
}

router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    if (!req.body || typeof req.body.email !== "string" || typeof req.body.password !== "string") {
      return res.status(400).json({ message: "email and password are required" });
    }

    const user = await User.findOne({ email: req.body.email.trim().toLowerCase() });
    if (!user) return res.status(401).json({ message: "invalid credentials" });

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) return res.status(401).json({ message: "invalid credentials" });

    const { refreshToken, accessToken } = createTokens(user);
    const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    user.sessions.push({
      refreshToken,
      expiresAt,
      userAgent: req.get("user-agent") || "",
    });
    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 14 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      await User.updateOne(
        { "sessions.refreshToken": refreshToken },
        { $pull: { sessions: { refreshToken } } },
      );
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });
    res.status(200).json({ message: "session removed" });
  } catch (error) {
    next(error);
  }
});

router.post("/refresh", authenticateRefreshToken, (req, res) => {
  res.json({
    accessToken: createAccessToken(req.user),
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

router.get("/", browseLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const users = await User.find();
    res.json(users.map(publicUser));
  } catch (error) {
    next(error);
  }
});

router.get("/:id", browseLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "user not found" });
    res.json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

router.post("/", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    if (
      typeof req.body.username !== "string" ||
      typeof req.body.email !== "string" ||
      typeof req.body.password !== "string" ||
      typeof req.body.role !== "string"
    ) {
      return res.status(400).json({ message: "username, email, password and role are required" });
    }

    if (req.body.password.length < 8) {
      return res.status(400).json({ message: "password must be at least 8 characters" });
    }

    const password = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({
      username: req.body.username.trim(),
      email: req.body.email.trim().toLowerCase(),
      password,
      role: req.body.role,
      extra: req.body.extra,
    });
    res.status(201).json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

router.put("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const updates = {
      username: req.body.username,
      email: req.body.email ? req.body.email.toLowerCase() : undefined,
      role: req.body.role,
      extra: req.body.extra,
    };
    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

    if (req.body.password) {
      updates.password = await bcrypt.hash(req.body.password, 12);
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: "user not found" });
    res.json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "user not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;

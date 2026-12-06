const express = require("express");
const router = express.Router();
const Info = require("../models/info");
const {
  browseLimiter,
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
} = require("../middleware/auth");

router.get("/", browseLimiter, async (req, res, next) => {
  try {
    res.json(await Info.find());
  } catch (error) {
    next(error);
  }
});

router.get("/:id", browseLimiter, async (req, res, next) => {
  try {
    const info = await Info.findById(req.params.id);
    if (!info) return res.status(404).json({ message: "info not found" });
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.post("/", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const info = await Info.create(req.body);
    res.status(201).json(info);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const info = await Info.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!info) return res.status(404).json({ message: "info not found" });
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const info = await Info.findByIdAndDelete(req.params.id);
    if (!info) return res.status(404).json({ message: "info not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
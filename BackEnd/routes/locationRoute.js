const express = require("express");
const router = express.Router();
const Location = require("../models/location");
const {
  imageUpload,
  saveWithImages,
  deleteImages,
  collectPublicIds,
} = require("../middleware/cloudinaryImages");
const {
  browseLimiter,
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
} = require("../middleware/auth");

router.get("/", browseLimiter, async (req, res, next) => {
  try {
    res.json(await Location.find());
  } catch (error) {
    next(error);
  }
});

router.get("/:id", browseLimiter, async (req, res, next) => {
  try {
    const location = await Location.findById(req.params.id);
    if (!location) return res.status(404).json({ message: "location not found" });
    res.json(location);
  } catch (error) {
    next(error);
  }
});

router.post("/", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, async (req, res, next) => {
  try {
    const location = await saveWithImages(
      req,
      null,
      (payload) => Location.create(payload),
      ["mainImage", "images"],
      true,
    );
    res.status(201).json(location);
  } catch (error) {
    next(error);
  }
});

async function updateLocation(req, res, next) {
  try {
    const existing = await Location.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "location not found" });
    const location = await saveWithImages(
      req,
      existing,
      (payload) => {
        delete payload._id;
        existing.set(payload);
        return existing.save();
      },
      ["mainImage", "images"],
      true,
    );
    res.json(location);
  } catch (error) {
    next(error);
  }
}

router.put("/:id", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, updateLocation);
router.patch("/:id", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, updateLocation);

router.delete("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const location = await Location.findByIdAndDelete(req.params.id);
    if (!location) return res.status(404).json({ message: "location not found" });
    await deleteImages(collectPublicIds(location));
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
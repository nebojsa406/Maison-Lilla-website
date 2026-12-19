const express = require("express");
const router = express.Router();
const Service = require("../models/services");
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

function preventCaching(_req, res, next) {
  res.set("Cache-Control", "no-store");
  next();
}

router.get("/", preventCaching, browseLimiter, async (req, res, next) => {
  try {
    res.json(await Service.find());
  } catch (error) {
    next(error);
  }
});

router.get("/:id", preventCaching, browseLimiter, async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "service not found" });
    res.json(service);
  } catch (error) {
    next(error);
  }
});

// Multipart writes send service fields as JSON in `data`; image files use `mainImage` or `galleryImages`.
router.post("/", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, async (req, res, next) => {
  try {
    const service = await saveWithImages(
      req,
      null,
      (payload) => Service.create(payload),
      ["mainImage", "galleryImages"],
    );
    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
});

async function updateService(req, res, next) {
  try {
    const existing = await Service.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "service not found" });
    const service = await saveWithImages(
      req,
      existing,
      (payload) => {
        delete payload._id;
        existing.set(payload);
        return existing.save();
      },
      ["mainImage", "galleryImages"],
    );
    res.json(service);
  } catch (error) {
    next(error);
  }
}

// PATCH appends repeated `galleryImages` uploads; `galleryImages[index]` replaces one.
// Include the remaining gallery list in `data` to remove entries; removed Cloudinary images are deleted.
router.put("/:id", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, updateService);
router.patch("/:id", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, updateService);

router.delete("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: "service not found" });
    await deleteImages(collectPublicIds(service));
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
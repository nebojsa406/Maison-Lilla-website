const express = require("express");
const router = express.Router();
const Service = require("../models/services");
const {
  imageUpload,
  uploadImage,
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

async function saveServiceWithImages(req, existing, save) {
  let payload;
  try {
    payload =
      typeof req.body?.data === "string"
        ? JSON.parse(req.body.data)
        : req.body;
  } catch {
    const error = new Error("data must be valid JSON");
    error.status = 400;
    throw error;
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    const error = new Error("data must be a JSON object");
    error.status = 400;
    throw error;
  }

  const previousIds = collectPublicIds(existing);
  const uploaded = [];
  try {
    for (const file of req.files || []) {
      const match = /^services\[(\d+)\]\.(mainImage|galleryImages)$/.exec(
        file.fieldname,
      );
      const serviceIndex = match ? Number(match[1]) : -1;
      const isCategoryImage =
        file.fieldname === "mainImage" || file.fieldname === "categoryImages";
      if (
        !isCategoryImage &&
        (!match ||
          !Array.isArray(payload.services) ||
          !payload.services[serviceIndex])
      ) {
        const error = new Error(`Image field is not allowed: ${file.fieldname}`);
        error.status = 400;
        throw error;
      }

      const image = await uploadImage(file);
      uploaded.push(image);
      if (file.fieldname === "mainImage") {
        payload.mainImageUrl = image.url;
        payload.mainImagePublicId = image.publicId;
        continue;
      }
      if (file.fieldname === "categoryImages") {
        payload.images = [...(Array.isArray(payload.images) ? payload.images : []), image];
        continue;
      }

      const nestedService = payload.services[serviceIndex];
      if (match[2] === "mainImage") {
        nestedService.mainImage = image;
      } else {
        nestedService.galleryImages = [
          ...(Array.isArray(nestedService.galleryImages)
            ? nestedService.galleryImages
            : []),
          image,
        ];
      }
    }

    const document = await save(payload);
    const currentIds = new Set(collectPublicIds(document));
    await deleteImages(
      previousIds.filter((publicId) => !currentIds.has(publicId)),
    );
    return document;
  } catch (error) {
    await deleteImages(uploaded.map((image) => image.publicId));
    throw error;
  }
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

// Multipart writes send service fields as JSON in `data`; image fields target category or offering images.
router.post("/", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, async (req, res, next) => {
  try {
    const service = await saveServiceWithImages(req, null, (payload) =>
      Service.create(payload),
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
    const service = await saveServiceWithImages(req, existing, (payload) => {
        delete payload._id;
        existing.set(payload);
        return existing.save();
      });
    res.json(service);
  } catch (error) {
    next(error);
  }
}

// Include each remaining image in `data` to retain it; removed Cloudinary images are deleted.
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
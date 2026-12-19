const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const {
  browseLimiter,
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
} = require("../middleware/auth");

const {
  createLocation,
  getLocations,
  getLocationById,
  updateLocation,
  deleteLocation,
  removeImage,
} = require("../controllers/locationController");

function preventCaching(_req, res, next) {
  res.set("Cache-Control", "no-store");
  next();
}

// Accept main images, gallery images, and section images
const locationUploads = upload.fields([
  { name: "mainImage", maxCount: 1 },
  { name: "images", maxCount: 20 },

  // Section main images
  ...Array.from({ length: 10 }, (_, i) => ({
    name: `sectionMain_${i}`,
    maxCount: 1,
  })),

  // Section galleries
  ...Array.from({ length: 10 }, (_, i) => ({
    name: `sectionImages_${i}`,
    maxCount: 20,
  })),
]);

router.post(
  "/",
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
  locationUploads,
  createLocation,
);

router.get("/", preventCaching, browseLimiter, getLocations);

router.get("/:id", preventCaching, browseLimiter, getLocationById);

router.put(
  "/:id",
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
  locationUploads,
  updateLocation,
);

router.patch(
  "/:id",
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
  locationUploads,
  updateLocation,
);

router.delete(
  "/:id",
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
  deleteLocation,
);

router.delete(
  "/:id/image",
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
  removeImage,
);

module.exports = router;

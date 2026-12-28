const multer = require("multer");
const cloudinary = require("../config/cloudinary");

const parseImageUploads = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 30 },
  fileFilter(req, file, callback) {
    if (!file.mimetype.startsWith("image/")) {
      const error = new Error("Only image files are allowed");
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
}).any();

function imageUpload(req, res, next) {
  parseImageUploads(req, res, (error) => {
    if (error) {
      if (error.code?.startsWith("LIMIT_")) error.status = 400;
      return next(error);
    }
    next();
  });
}

function getPayload(req) {
  if (typeof req.body?.data === "string") {
    try {
      const payload = JSON.parse(req.body.data);
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new Error("data must be a JSON object");
      }
      return payload;
    } catch (error) {
      error.status = 400;
      throw error;
    }
  }
  return { ...(req.body || {}) };
}

function uploadImage(file) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: "maison-lilla", resource_type: "image" },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error("Cloudinary returned no result"));
          resolve({ url: result.secure_url, publicId: result.public_id });
        },
      )
      .end(file.buffer);
  });
}

function collectPublicIds(value, ids = []) {
  if (!value || typeof value !== "object") return ids;
  if (typeof value.toObject === "function") value = value.toObject();
  if (Array.isArray(value)) {
    value.forEach((item) => collectPublicIds(item, ids));
    return ids;
  }
  Object.entries(value).forEach(([key, item]) => {
    if (
      (key === "publicId" || key === "mainImagePublicId") &&
      typeof item === "string" &&
      item
    ) {
      ids.push(item);
    } else if (item && typeof item === "object") {
      collectPublicIds(item, ids);
    }
  });
  return ids;
}

async function deleteImages(publicIds) {
  const uniqueIds = [...new Set(publicIds.filter(Boolean))];
  await Promise.allSettled(
    uniqueIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId, { resource_type: "image" }),
    ),
  );
}

async function saveWithImages(req, existingDocument, save, allowedFields) {
  const payload = getPayload(req);
  const previousIds = collectPublicIds(existingDocument);
  const uploaded = [];

  try {
    for (const file of req.files || []) {
      const fieldName = file.fieldname.replace(/\[\d+\]$/, "");
      if (!allowedFields.includes(fieldName)) {
        const error = new Error(`Image field is not allowed: ${file.fieldname}`);
        error.status = 400;
        throw error;
      }

      const image = await uploadImage(file);
      uploaded.push(image);

      if (fieldName === "mainImage") {
        payload.mainImage = image;
      } else if (fieldName === "galleryImages") {
        payload.galleryImages = [
          ...(Array.isArray(payload.galleryImages)
            ? payload.galleryImages
            : (existingDocument?.galleryImages || []).map((item) =>
                item.toObject ? item.toObject() : item,
              )),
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

module.exports = {
  imageUpload,
  uploadImage,
  saveWithImages,
  deleteImages,
  collectPublicIds,
};

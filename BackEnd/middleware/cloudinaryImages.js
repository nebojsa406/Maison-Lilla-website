const multer = require("multer");
const cloudinary = require("../config/cloudinary");

const parseImageUploads = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 20 },
  fileFilter(req, file, callback) {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"].includes(file.mimetype)) {
      const error = new Error("only JPEG, PNG, WebP, GIF, and AVIF images are allowed");
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
}).any();

function imageUpload(req, res, next) {
  parseImageUploads(req, res, (error) => {
    if (error && error.code && error.code.startsWith("LIMIT_")) error.status = 400;
    next(error);
  });
}

function getPayload(req) {
  const body = req.body || {};
  if (typeof body.data !== "string") return { ...body };
  try {
    const payload = JSON.parse(body.data);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("data must be a JSON object");
    }
    return payload;
  } catch (error) {
    error.status = 400;
    throw error;
  }
}

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "maison-lilla", resource_type: "image" }, (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error("Cloudinary returned no upload result"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      })
      .end(file.buffer);
  });
}

function collectPublicIds(value, ids = []) {
  if (!value || typeof value !== "object") return ids;
  if (typeof value.toObject === "function") value = value.toObject();
  if (Array.isArray(value)) {
    value.forEach((item) => collectPublicIds(item, ids));
  } else {
    if (typeof value.publicId === "string" && value.publicId) ids.push(value.publicId);
    Object.values(value).forEach((item) => collectPublicIds(item, ids));
  }
  return ids;
}

async function deleteImages(publicIds) {
  const uniqueIds = [...new Set(publicIds)];
  await Promise.all(
    uniqueIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId, { resource_type: "image" }),
    ),
  );
}

function validFieldName(fieldname, allowedFields, allowSections) {
  const listFields = allowedFields
    .filter((field) => field === "images" || field === "galleryImages")
    .join("|");
  return (
    allowedFields.includes(fieldname) ||
    (listFields && new RegExp(`^(?:${listFields})\\[\\d+\\]$`).test(fieldname)) ||
    (allowSections && /^section\[\d+\]\.(mainImage|images(?:\[\d+\])?)$/.test(fieldname))
  );
}

function getNestedList(value, sectionIndex, property) {
  return value && Array.isArray(value.section) && value.section[sectionIndex]
    ? value.section[sectionIndex][property]
    : undefined;
}

function setImageList(list, index, images, fieldname) {
  if (index === null) return list.concat(images);
  if (images.length !== 1 || index > list.length) {
    const error = new Error(`${fieldname} must refer to an existing image or the next list position`);
    error.status = 400;
    throw error;
  }
  if (index === list.length) list.push(images[0]);
  else list[index] = images[0];
  return list;
}

function mergePatchedSections(payload, existingDocument) {
  const previousSections = existingDocument.toObject().section || [];
  if (!Array.isArray(payload.section)) {
    payload.section = previousSections;
    return;
  }
  payload.section = payload.section.map((section, index) => ({
    ...(previousSections[index] || {}),
    ...section,
  }));
}

function updateImageList(payload, existingDocument, fieldname, images, isPatch) {
  const indexedTopLevel = fieldname.match(/^(images|galleryImages)\[(\d+)\]$/);
  if (indexedTopLevel) {
    const [, property, rawIndex] = indexedTopLevel;
    const list = Array.isArray(payload[property])
      ? payload[property]
      : isPatch
        ? existingDocument.toObject()[property] || []
        : [];
    payload[property] = setImageList(list.slice(), Number(rawIndex), images, fieldname);
    return;
  }

  const indexedSection = fieldname.match(/^section\[(\d+)\]\.images(?:\[(\d+)\])?$/);
  if (indexedSection) {
    const sectionIndex = Number(indexedSection[1]);
    const section = payload.section && payload.section[sectionIndex];
    if (!section) {
      const error = new Error(`section image field refers to missing section ${sectionIndex}`);
      error.status = 400;
      throw error;
    }

    const previousList = existingDocument
      ? getNestedList(existingDocument.toObject(), sectionIndex, "images") || []
      : [];
    const list = Array.isArray(section.images)
      ? section.images
      : isPatch
        ? previousList
        : [];
    const imageIndex = indexedSection[2] === undefined ? null : Number(indexedSection[2]);
    section.images = setImageList(list.slice(), imageIndex, images, fieldname);
    return;
  }

  if (fieldname === "images" || fieldname === "galleryImages") {
    const list = Array.isArray(payload[fieldname])
      ? payload[fieldname]
      : isPatch
        ? existingDocument.toObject()[fieldname] || []
        : [];
    payload[fieldname] = list.concat(images);
  }
}

async function saveWithImages(req, existingDocument, save, allowedFields, allowSections = false) {
  const payload = getPayload(req);
  const isPatch = req.method === "PATCH" && existingDocument;
  const filesByField = new Map();

  for (const file of req.files || []) {
    if (!validFieldName(file.fieldname, allowedFields, allowSections)) {
      const error = new Error(`unsupported image field: ${file.fieldname}`);
      error.status = 400;
      throw error;
    }
    const files = filesByField.get(file.fieldname) || [];
    files.push(file);
    filesByField.set(file.fieldname, files);
  }

  for (const [fieldname, files] of filesByField) {
    const isSingleImage = fieldname === "mainImage" || /\.mainImage$/.test(fieldname);
    const isIndexedImage = /\[\d+\]$/.test(fieldname);
    if ((isSingleImage || isIndexedImage) && files.length > 1) {
      const error = new Error(`${fieldname} accepts one image`);
      error.status = 400;
      throw error;
    }
  }

  if (allowSections && isPatch && (payload.section || [...filesByField.keys()].some((field) => field.startsWith("section[")))) {
    mergePatchedSections(payload, existingDocument);
  }

  const uploadedImages = [];
  let document;
  try {
    for (const [fieldname, files] of filesByField) {
      const images = [];
      for (const file of files) {
        const image = await uploadToCloudinary(file);
        images.push(image);
        uploadedImages.push(image);
      }

      if (fieldname === "mainImage") {
        payload.mainImage = images[0];
      } else if (fieldname.endsWith(".mainImage")) {
        const match = fieldname.match(/^section\[(\d+)\]\.mainImage$/);
        const sectionIndex = Number(match[1]);
        if (!payload.section || !payload.section[sectionIndex]) {
          const error = new Error(`section image field refers to missing section ${sectionIndex}`);
          error.status = 400;
          throw error;
        }
        payload.section[sectionIndex].mainImage = images[0];
      } else {
        updateImageList(payload, existingDocument, fieldname, images, isPatch);
      }
    }

    document = await save(payload);
  } catch (error) {
    const uploadedIds = uploadedImages.map((image) => image.publicId);
    if (uploadedIds.length) {
      try {
        await deleteImages(uploadedIds);
      } catch (cleanupError) {
        console.error("failed to clean up Cloudinary uploads", cleanupError);
      }
    }
    throw error;
  }

  const previousIds = collectPublicIds(existingDocument);
  const currentIds = new Set(collectPublicIds(document));
  await deleteImages(previousIds.filter((publicId) => !currentIds.has(publicId)));
  return document;
}

module.exports = { imageUpload, saveWithImages, deleteImages, collectPublicIds };

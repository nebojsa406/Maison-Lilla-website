const Location = require("../models/location");
const cloudinary = require("../config/cloudinary");

const getRequestData = (body = {}) => {
  if (typeof body.data === "string") {
    const data = JSON.parse(body.data);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("data must be a JSON object");
    }
    return data;
  }

  if (!Object.keys(body).length) return {};

  const data = { ...body };
  delete data.data;
  return data;
};

// Upload a single image to Cloudinary
const uploadImage = (file, folder = "locations") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    stream.end(file.buffer);
  });
};

// Delete image from Cloudinary
const deleteImage = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });
  } catch (error) {
    console.error("Cloudinary deletion failed:", publicId, error);
    throw error;
  }
};

// Delete multiple images
const deleteImages = async (images = []) => {
  const ids = images.map((image) => image?.publicId).filter(Boolean);

  for (const id of [...new Set(ids)]) {
    await deleteImage(id);
  }
};

// Get all image references from a location
const getAllImages = (location) => {
  const images = [];

  if (location.mainImage?.publicId) {
    images.push(location.mainImage);
  }

  if (location.mainImagePublicId) {
    images.push({
      publicId: location.mainImagePublicId,
    });
  }

  if (Array.isArray(location.images)) {
    images.push(...location.images);
  }

  for (const section of location.section || []) {
    if (section.mainImage?.publicId) {
      images.push(section.mainImage);
    }

    if (section.mainImagePublicId) {
      images.push({
        publicId: section.mainImagePublicId,
      });
    }

    if (Array.isArray(section.images)) {
      images.push(...section.images);
    }
  }

  return images;
};

// CREATE LOCATION
exports.createLocation = async (req, res) => {
  try {
    const data = getRequestData(req.body);

    const location = new Location(data);

    const uploaded = [];

    try {
      // Main image
      if (req.files?.mainImage?.[0]) {
        const image = await uploadImage(req.files.mainImage[0]);

        uploaded.push(image);

        location.mainImage = image;
        location.mainImageUrl = image.url;
        location.mainImagePublicId = image.publicId;
      }

      // Gallery images
      if (req.files?.images) {
        const images = await Promise.all(
          req.files.images.map((file) => uploadImage(file)),
        );

        uploaded.push(...images);
        location.images = [...(location.images || []), ...images];
      }

      // Section images
      for (let i = 0; i < (location.section || []).length; i++) {
        const mainFile = req.files?.[`sectionMain_${i}`]?.[0];

        if (mainFile) {
          const image = await uploadImage(mainFile);
          uploaded.push(image);

          location.section[i].mainImage = image;
          location.section[i].mainImageUrl = image.url;
          location.section[i].mainImagePublicId = image.publicId;
        }

        const sectionFiles = req.files?.[`sectionImages_${i}`] || [];

        if (sectionFiles.length) {
          const images = await Promise.all(
            sectionFiles.map((file) => uploadImage(file)),
          );

          uploaded.push(...images);

          location.section[i].images = [
            ...(location.section[i].images || []),
            ...images,
          ];
        }
      }

      await location.save();

      res.status(201).json({
        success: true,
        message: "Location created successfully",
        location,
      });
    } catch (error) {
      // Roll back uploads if database save fails
      await deleteImages(uploaded).catch(console.error);
      throw error;
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL LOCATIONS
exports.getLocations = async (req, res) => {
  try {
    const locations = await Location.find().sort({
      _id: -1,
    });

    res.status(200).json({
      success: true,
      count: locations.length,
      locations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE LOCATION
exports.getLocationById = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    res.status(200).json({
      success: true,
      location,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE LOCATION
exports.updateLocation = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    const data = getRequestData(req.body);

    // Save old image references for cleanup after successful save
    const oldImages = getAllImages(location);
    const uploaded = [];

    try {
      // Update ordinary fields, including nested fields.
      // Arrays and objects supplied here replace their old values.
      Object.keys(data).forEach((key) => {
        location.set(key, data[key]);
      });

      // Replace main image if a new one is supplied
      if (req.files?.mainImage?.[0]) {
        const image = await uploadImage(req.files.mainImage[0]);

        uploaded.push(image);

        location.mainImage = image;
        location.mainImageUrl = image.url;
        location.mainImagePublicId = image.publicId;
      }

      // Append gallery images
      if (req.files?.images?.length) {
        const images = await Promise.all(
          req.files.images.map((file) => uploadImage(file)),
        );

        uploaded.push(...images);

        location.images.push(...images);
      }

      // Section images
      for (let i = 0; i < (location.section || []).length; i++) {
        const mainFile = req.files?.[`sectionMain_${i}`]?.[0];

        if (mainFile) {
          const image = await uploadImage(mainFile);
          uploaded.push(image);

          location.section[i].mainImage = image;
          location.section[i].mainImageUrl = image.url;
          location.section[i].mainImagePublicId = image.publicId;
        }

        const sectionFiles = req.files?.[`sectionImages_${i}`] || [];

        if (sectionFiles.length) {
          const images = await Promise.all(
            sectionFiles.map((file) => uploadImage(file)),
          );

          uploaded.push(...images);

          location.section[i].images.push(...images);
        }
      }

      await location.save();

      // Delete old images only after database save succeeds.
      // Retain images that are still referenced by the document.
      const currentIds = new Set(
        getAllImages(location)
          .map((image) => image.publicId)
          .filter(Boolean),
      );

      const removedIds = [
        ...new Set(oldImages.map((image) => image.publicId).filter(Boolean)),
      ].filter((id) => !currentIds.has(id));

      await deleteImages(removedIds.map((publicId) => ({ publicId })));

      res.status(200).json({
        success: true,
        message: "Location updated successfully",
        location,
      });
    } catch (error) {
      // Don't leave newly uploaded images behind on failed update
      await deleteImages(uploaded).catch(console.error);
      throw error;
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE LOCATION
exports.deleteLocation = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    const images = getAllImages(location);

    // Delete document first so failed Cloudinary cleanup
    // doesn't leave a location that appears deleted.
    await location.deleteOne();

    let cleanupError = null;

    try {
      await deleteImages(images);
    } catch (error) {
      cleanupError = error.message;
    }

    res.status(200).json({
      success: true,
      message: "Location deleted successfully",
      cloudinaryCleanupError: cleanupError,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// REMOVE A SPECIFIC IMAGE
exports.removeImage = async (req, res) => {
  try {
    const { imageType, publicId, sectionIndex } = req.body;

    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    let removed = false;

    if (
      imageType === "mainImage" &&
      location.mainImage?.publicId === publicId
    ) {
      location.mainImage = { url: "", publicId: "" };
      location.mainImageUrl = "";
      location.mainImagePublicId = "";
      removed = true;
    }

    if (
      imageType === "images" &&
      location.images.some((img) => img.publicId === publicId)
    ) {
      location.images = location.images.filter(
        (img) => img.publicId !== publicId,
      );
      removed = true;
    }

    if (Number.isInteger(sectionIndex) && location.section[sectionIndex]) {
      const section = location.section[sectionIndex];

      if (
        imageType === "sectionMain" &&
        (
          section.mainImage?.publicId === publicId ||
          section.mainImagePublicId === publicId
        )
      ) {
        section.mainImage = { url: "", publicId: "" };
        section.mainImageUrl = "";
        section.mainImagePublicId = "";
        removed = true;
      }

      if (
        imageType === "sectionImages" &&
        section.images.some((img) => img.publicId === publicId)
      ) {
        section.images = section.images.filter(
          (img) => img.publicId !== publicId,
        );
        removed = true;
      }
    }

    if (!removed) {
      return res.status(404).json({
        success: false,
        message: "Image not found in this location",
      });
    }

    await location.save();

    await deleteImage(publicId);

    res.status(200).json({
      success: true,
      message: "Image removed successfully",
      location,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

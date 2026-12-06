const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    headline: {
      type: String,
      required: true,
    },
    shortDescription: {
      type: String,
      default: "",
    },
    longDescription: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    time: {
      type: Number,
      required: true,
      min: 1,
    },
    mainImage: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    galleryImages: [
      {
        url: String,
        publicId: String,
      },
    ],

    extra: { type: String, required: false },
  },
  { versionKey: false },
);

module.exports = mongoose.model("service", serviceSchema);

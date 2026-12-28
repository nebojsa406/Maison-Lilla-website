const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subTitle: { type: String, required: true },
    shortDescription: { type: String, required: true },
    longDescription: { type: String, required: true },

    mainImageUrl: { type: String, default: "" },
    mainImagePublicId: { type: String, default: "" },

    images: [
      {
        url: String,
        publicId: String,
      },
    ],

    services: [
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
      },
    ],

    extra: { type: String, required: false },
  },
  { versionKey: false },
);

module.exports = mongoose.model("service", serviceSchema);

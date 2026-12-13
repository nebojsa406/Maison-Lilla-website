require("dotenv").config();
const mongoose = require("mongoose");
const Location = require("./location");

const mockData = [
  {
    title: "The Gentleman's Barber",
    subTitle: "More than just a haircut",
    shortDescription:
      "A modern barbershop dedicated to timeless style, precision haircuts, and premium grooming experiences.",
    longDescription:
      "Welcome to The Gentleman's Barber, where traditional barbering meets modern style. Our experienced barbers combine classic techniques with contemporary trends to deliver personalized grooming services. Whether you're looking for a fresh fade, a classic haircut, or a perfectly shaped beard, we make sure you leave looking and feeling your best. Relax in our comfortable atmosphere and enjoy a professional grooming experience tailored to your style.",
    location: {
      street: "Main Street 25",
      city: "Ljubljana",
      postal: "1000",
    },
    street: "Main Street 25",
    city: "Ljubljana",
    postal: "1000",
    mainImage: {
      url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1",
      publicId: "barbershop/main",
    },
    mainImageUrl:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1",
    mainImagePublicId: "barbershop/main",
    images: [
      {
        url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1",
        publicId: "barbershop/gallery-1",
      },
      {
        url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033",
        publicId: "barbershop/gallery-2",
      },
      {
        url: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a",
        publicId: "barbershop/gallery-3",
      },
    ],
    section: [
      {
        title: "Classic Haircuts",
        subTitle: "A timeless look, every time",
        shortDescription:
          "Professional haircuts tailored to your personality and style.",
        longDescription:
          "Our barbers specialize in classic and contemporary haircuts. From traditional scissor cuts to modern fades, we take the time to understand your preferences and create a look that suits you perfectly. Every haircut includes attention to detail, professional styling, and a finishing touch.",
        mainImage: {
          url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033",
          publicId: "barbershop/haircuts",
        },
        mainImageUrl:
          "https://images.unsplash.com/photo-1621605815971-fbc98d665033",
        mainImagePublicId: "barbershop/haircuts",
        images: [
          {
            url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033",
            publicId: "barbershop/haircuts-1",
          },
          {
            url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1",
            publicId: "barbershop/haircuts-2",
          },
        ],
        extra:
          "Every haircut includes a consultation and professional styling.",
      },
      {
        title: "Beard Grooming",
        subTitle: "Sharp lines. Perfect finish.",
        shortDescription:
          "Keep your beard looking clean, healthy, and perfectly shaped.",
        longDescription:
          "A well-groomed beard makes all the difference. Our beard grooming services include precise trimming, shaping, neckline detailing, and professional finishing products. Whether you prefer a short and clean beard or a fuller natural look, our barbers will help you maintain your ideal style.",
        mainImage: {
          url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033",
          publicId: "barbershop/beard",
        },
        mainImageUrl:
          "https://images.unsplash.com/photo-1621605815971-fbc98d665033",
        mainImagePublicId: "barbershop/beard",
        images: [
          {
            url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033",
            publicId: "barbershop/beard-1",
          },
        ],
        extra: "Professional beard shaping and detailing for every style.",
      },
      {
        title: "Our Atmosphere",
        subTitle: "Relax and enjoy the experience",
        shortDescription:
          "A welcoming space where quality service meets a comfortable atmosphere.",
        longDescription:
          "We believe visiting a barbershop should be more than just getting a haircut. Our shop combines modern interior design with traditional barber culture. Enjoy a friendly atmosphere, professional service, and attention to every detail. From the moment you walk in, our goal is to make you feel comfortable and welcome.",
        mainImage: {
          url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1",
          publicId: "barbershop/atmosphere",
        },
        mainImageUrl:
          "https://images.unsplash.com/photo-1503951914875-452162b0f3f1",
        mainImagePublicId: "barbershop/atmosphere",
        images: [
          {
            url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1",
            publicId: "barbershop/atmosphere-1",
          },
        ],
        extra: "Good conversations, great coffee, and even better haircuts.",
      },
    ],
    extra:
      "Walk-ins are welcome, but appointments are recommended. Contact us to book your next visit.",
  },
];

async function seedDatabase() {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is not configured");
    }

    await mongoose.connect(process.env.DATABASE_URL);

    for (const location of mockData) {
      await Location.findOneAndUpdate(
        { title: location.title },
        { $set: location },
        { upsert: true, returnDocument: "after", runValidators: true },
      );
    }

    console.log("Seed data saved successfully.");
  } catch (error) {
    console.error("Failed to seed database:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedDatabase();

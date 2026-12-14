require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/services");
const mockServices = require("../seeds/services");

async function seedServices() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  await mongoose.connect(process.env.DATABASE_URL);
  let inserted = 0;

  for (const service of mockServices) {
    const result = await Service.updateOne(
      { headline: service.headline },
      { $setOnInsert: service },
      { upsert: true, runValidators: true },
    );
    if (result.upsertedCount) inserted += 1;
  }

  console.log(`Service seed complete: inserted ${inserted} of ${mockServices.length} mock services.`);
}

seedServices()
  .catch((error) => {
    console.error("Failed to seed services:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

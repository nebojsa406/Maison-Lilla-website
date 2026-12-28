require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/services");

function normalizeImage(image) {
  if (!image) return { url: "", publicId: "" };
  if (typeof image === "string") return { url: image, publicId: "" };
  return {
    url: typeof image.url === "string" ? image.url : "",
    publicId: typeof image.publicId === "string" ? image.publicId : "",
  };
}

function normalizeImages(images) {
  return Array.isArray(images) ? images.map(normalizeImage) : [];
}

function mapLegacyService(document) {
  const headline =
    document.headline || document.serviceName || document.title || "";
  const price = Number(document.price);
  const time = Number(document.time);
  if (!headline.trim()) return { error: "missing service name" };
  if (
    document.price === null ||
    document.price === "" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    return { error: "invalid price" };
  }
  if (
    document.time === null ||
    document.time === "" ||
    !Number.isInteger(time) ||
    time < 1
  ) {
    return { error: "invalid duration" };
  }

  const shortDescription =
    document.shortDescription || document.subTitle || headline;
  const longDescription =
    document.longDescription || shortDescription;
  const mainImage = normalizeImage(
    document.mainImage || {
      url: document.mainImageUrl,
      publicId: document.mainImagePublicId,
    },
  );
  const galleryImages = normalizeImages(
    document.galleryImages || document.images,
  );

  const migrated = {
    title: document.title || headline,
    subTitle: document.subTitle || shortDescription,
    shortDescription,
    longDescription,
    mainImageUrl: mainImage.url,
    mainImagePublicId: mainImage.publicId,
    images: normalizeImages(document.images || document.galleryImages),
    services: [
      {
        headline,
        shortDescription,
        longDescription,
        price,
        time,
        mainImage,
        galleryImages,
      },
    ],
  };

  if (document.extra !== undefined && document.extra !== null) {
    migrated.extra =
      typeof document.extra === "string"
        ? document.extra
        : JSON.stringify(document.extra);
  }
  return { migrated };
}

async function migrateServices() {
  const apply = process.argv.includes("--apply");
  const unsupportedArgs = process.argv.slice(2).filter((arg) => arg !== "--apply");
  if (unsupportedArgs.length) {
    throw new Error(`Unknown argument: ${unsupportedArgs[0]}`);
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  await mongoose.connect(process.env.DATABASE_URL);
  const collection = mongoose.connection.db.collection(Service.collection.name);
  const backups = mongoose.connection.db.collection("services_legacy_backup");
  if (apply) {
    await backups.createIndex({ sourceId: 1 }, { unique: true });
  }

  const legacyDocuments = await collection
    .find({
      $and: [
        { $or: [{ services: { $exists: false } }, { services: null }] },
        {
          $or: [
            { headline: { $exists: true } },
            { serviceName: { $exists: true } },
          ],
        },
      ],
    })
    .toArray();

  let migratedCount = 0;
  let skippedCount = 0;
  for (const document of legacyDocuments) {
    const { migrated, error } = mapLegacyService(document);
    if (error) {
      skippedCount += 1;
      console.warn(`Skipped ${document._id}: ${error}`);
      continue;
    }

    if (!apply) {
      console.log(
        `Would migrate ${document._id}: "${migrated.title}" / "${migrated.services[0].headline}"`,
      );
      migratedCount += 1;
      continue;
    }

    await backups.updateOne(
      { sourceId: document._id },
      {
        $setOnInsert: {
          sourceId: document._id,
          original: document,
          backedUpAt: new Date(),
        },
      },
      { upsert: true },
    );
    const result = await collection.updateOne(
      {
        _id: document._id,
        $or: [{ services: { $exists: false } }, { services: null }],
      },
      {
        $set: migrated,
        $unset: {
          headline: "",
          serviceName: "",
          price: "",
          time: "",
          mainImage: "",
          galleryImages: "",
        },
      },
    );
    if (result.modifiedCount === 1) {
      migratedCount += 1;
    } else {
      console.warn(`Skipped ${document._id}: document changed during migration`);
      skippedCount += 1;
    }
  }

  console.log(
    `${apply ? "Migration" : "Dry run"} complete: ${migratedCount} ${
      apply ? "migrated" : "ready"
    }, ${skippedCount} skipped.`,
  );
  if (!apply) {
    console.log("Review the preview, back up your database, then rerun with --apply.");
  }
}

if (require.main === module) {
  migrateServices()
    .catch((error) => {
      console.error("Service migration failed:", error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    });
}

module.exports = { mapLegacyService };

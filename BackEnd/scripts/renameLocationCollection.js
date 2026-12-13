require("dotenv").config();
const mongoose = require("mongoose");

async function renameLocationCollection() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  await mongoose.connect(process.env.DATABASE_URL);

  const database = mongoose.connection.db;
  const collections = await database
    .listCollections({}, { nameOnly: true })
    .toArray();
  const names = new Set(collections.map((collection) => collection.name));

  if (names.has("loc") && names.has("location")) {
    throw new Error(
      'Both "loc" and "location" collections exist; refusing to overwrite or merge data automatically.',
    );
  }

  if (names.has("loc")) {
    await database.collection("loc").rename("location");
    console.log('Renamed collection "loc" to "location".');
  } else if (names.has("location")) {
    console.log('Collection is already named "location".');
  } else {
    console.log(
      'Neither collection exists; the "location" collection will be created when needed.',
    );
  }
}

renameLocationCollection()
  .catch((error) => {
    console.error("Failed to rename location collection:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

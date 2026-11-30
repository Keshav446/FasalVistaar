
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedCottonRecommendation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const recommendation = {
      state: "Rajasthan",
      agroClimaticZone: "Cotton-growing regions of Rajasthan",
      season: "Kharif",

      sowing:
        "Cotton is generally sown during the Kharif season. Sowing time depends on the cotton variety, irrigation availability and monsoon arrival. In irrigated areas, sowing is commonly planned around April-May, while rainfed sowing is aligned with the onset of monsoon. Confirm the suitable window for your region and variety with your local KVK.",

      irrigation:
        "Irrigation frequency should be decided according to soil type, rainfall and crop growth stage. Avoid both prolonged moisture stress and waterlogging. Give particular attention to moisture availability during flowering and boll development. Drip irrigation may be considered where suitable.",

      fertilizers:
        "Apply well-decomposed farmyard manure where available. Nitrogen, phosphorus and potassium doses should be based on soil testing, cotton variety and irrigation conditions. Avoid excessive nitrogen because it can promote vegetative growth at the expense of boll development. Follow the locally recommended split application schedule.",

      precautions: [
        "Choose a cotton variety or hybrid recommended for your agro-climatic zone.",
        "Use certified seeds from a reliable source.",
        "Maintain recommended plant spacing according to the selected variety.",
        "Monitor regularly for sucking pests and bollworm damage.",
        "Avoid excessive nitrogen application.",
        "Consult your nearest KVK for current pest-management and crop-production advice."
      ],

      source:
        "ICAR - Central Institute for Cotton Research (CICR)",

      sourceUrl:
        "https://cicr.org.in/",

      lastVerified: new Date(),
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "cotton" },
      { $set: { regionalRecommendations: [recommendation] } },
      { new: true }
    );

    if (!crop) {
      throw new Error("Cotton crop not found in database.");
    }

    console.log("Rajasthan Cotton Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedCottonRecommendation();


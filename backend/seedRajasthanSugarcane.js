
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedSugarcaneRecommendation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const recommendation = {
      state: "Rajasthan",
      agroClimaticZone: "Sugarcane-growing regions of Rajasthan",
      season: "Spring and Autumn",

      sowing:
        "Sugarcane planting time depends on the variety and local climate. Spring planting is generally carried out during February-March, while autumn planting may be undertaken during September-October in suitable areas. Confirm the planting window with the nearest sugarcane research centre or KVK.",

      irrigation:
        "Sugarcane requires adequate moisture throughout its long growing period. Irrigation frequency should depend on soil type, weather and rainfall. Pay particular attention during germination, tillering and grand growth stages. Avoid waterlogging and use drip irrigation where suitable.",

      fertilizers:
        "Apply well-decomposed farmyard manure before planting where available. Nitrogen, phosphorus and potassium requirements should be determined through soil testing and local recommendations. Apply nitrogen in suitable split doses rather than applying the entire quantity at planting.",

      precautions: [
        "Select a sugarcane variety suitable for your region.",
        "Use healthy, disease-free and certified planting material.",
        "Ensure proper drainage to prevent waterlogging.",
        "Maintain suitable spacing according to the selected variety.",
        "Monitor the crop for early signs of pests and diseases.",
        "Consult your nearest KVK for current planting and fertilizer recommendations."
      ],

      source:
        "ICAR - Sugarcane Breeding Institute",

      sourceUrl:
        "https://sugarcane.icar.gov.in/",

      lastVerified: new Date(),
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "sugarcane" },
      { $set: { regionalRecommendations: [recommendation] } },
      { new: true }
    );

    if (!crop) {
      throw new Error("Sugarcane crop not found in database.");
    }

    console.log("Rajasthan Sugarcane Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedSugarcaneRecommendation();

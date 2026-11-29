
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedRiceRecommendation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const recommendation = {
      state: "Rajasthan",
      agroClimaticZone: "Rice-growing regions of Rajasthan",
      season: "Kharif",

      sowing:
        "Rice is generally grown during the Kharif season. Nursery sowing is commonly undertaken around June, followed by transplanting after the seedlings are ready, depending on monsoon arrival and local conditions. Direct-seeded rice may follow a different schedule. Follow the variety-specific advice of your local KVK.",

      irrigation:
        "Maintain adequate soil moisture during establishment and active crop growth. Irrigation frequency depends on soil type, rainfall and cultivation method. Avoid unnecessary continuous flooding where water-saving practices are suitable. Ensure adequate water availability during flowering.",

      fertilizers:
        "Apply farmyard manure where available and determine nitrogen, phosphorus and potassium doses through soil testing. Nitrogen is generally applied in split doses during crop growth. The final fertilizer schedule should depend on rice variety, soil fertility and whether the crop is transplanted or direct-seeded.",

      precautions: [
        "Select a rice variety suitable for your region and water availability.",
        "Use healthy, certified seeds and healthy nursery seedlings.",
        "Prepare the field properly before transplanting.",
        "Avoid excessive water use and maintain suitable drainage.",
        "Monitor the crop regularly for weeds, pests and diseases.",
        "Consult your nearest KVK for current local recommendations."
      ],

      source:
        "ICAR - National Rice Research Institute; local KVK recommendations",

      sourceUrl:
        "https://icar-nrri.in/",

      lastVerified: new Date(),
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "rice" },
      { $set: { regionalRecommendations: [recommendation] } },
      { new: true }
    );

    if (!crop) {
      throw new Error("Rice crop not found in database.");
    }

    console.log("Rajasthan Rice Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedRiceRecommendation();

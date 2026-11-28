
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedGroundnutRecommendation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const recommendation = {
      state: "Rajasthan",
      agroClimaticZone: "Groundnut-growing regions of Rajasthan",
      season: "Kharif",

      sowing:
        "For rainfed groundnut, sowing is generally carried out with the onset of monsoon, around the last week of June or first week of July. For irrigated areas, sowing may be done in the second fortnight of June, depending on local conditions. Use healthy, certified seeds.",

      irrigation:
        "Rainfed groundnut generally depends on monsoon rainfall. In irrigated conditions, provide water according to soil moisture and crop requirement. Pay particular attention to moisture during pod development. Avoid waterlogging.",

      fertilizers:
        "The Rajasthan Agricultural Competitiveness Project reports applying 10-15 tonnes of farmyard manure per hectare before sowing. It also reports 50-60 kg P2O5 and 30-40 kg K2O per hectare. Nitrogen requirements may vary with soil fertility. Get your soil tested before deciding the final fertilizer dose.",

      precautions: [
        "Select a groundnut variety recommended for your agro-climatic zone.",
        "Use healthy and certified seeds.",
        "Ensure proper field drainage to prevent waterlogging.",
        "Maintain adequate soil moisture during pod development.",
        "Consult your nearest KVK for current variety and crop-management recommendations."
      ],

      source:
        "Rajasthan Agricultural Competitiveness Project - Value Chain Analysis: Groundnut",

      sourceUrl:
        "https://environment.rajasthan.gov.in/content/dam/agriculture/Rajasthan%20Agricultural%20Competitiveness%20Project/valuechainreport/RACP_VC_Groundnut.pdf",

      lastVerified: new Date(),
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "groundnut" },
      { $set: { regionalRecommendations: [recommendation] } },
      { new: true }
    );

    if (!crop) {
      throw new Error("Groundnut crop not found in database.");
    }

    console.log("Rajasthan Groundnut Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedGroundnutRecommendation();

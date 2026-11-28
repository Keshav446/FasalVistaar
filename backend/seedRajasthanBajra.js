
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedBajraRecommendation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    const recommendation = {
      state: "Rajasthan",

      agroClimaticZone:
        "Arid and Semi-Arid Regions of Rajasthan",

      season: "Kharif",

      sowing:
        "Rajasthan Agricultural Competitiveness Project recommends sowing Bajra from the last week of June to the first half of July, depending on monsoon arrival. The reported seed rate is 3-3.5 kg/ha for dibbling and approximately 5 kg/ha for drilling. Use healthy, certified seeds.",

      irrigation:
        "Bajra is drought tolerant and is commonly grown under rainfed conditions in Rajasthan. Irrigation may help crop establishment when the soil is dry after sowing. Pay attention to moisture availability around flowering and grain development stages.",

      fertilizers:
        "The Rajasthan Agricultural Competitiveness Project reports a blanket recommendation of 28:14:14 kg N:P2O5:K2O per acre for varieties and 32:16:16 kg per acre for hybrids when soil-test recommendations are unavailable. Under low-rainfall rainfed conditions, the report advises reducing the fertilizer dose. Confirm the appropriate dose through soil testing and local KVK guidance.",

      precautions: [
        "Select a Bajra variety or hybrid recommended for your agro-climatic zone.",
        "Use healthy, certified and weed-free seeds.",
        "Avoid waterlogging and ensure proper field drainage.",
        "Adjust fertilizer application according to soil fertility and rainfall.",
        "Consult your nearest KVK for current variety and crop-management advice."
      ],

      source:
        "Rajasthan Agricultural Competitiveness Project - Value Chain Analysis: Bajra",

      sourceUrl:
        "https://environment.rajasthan.gov.in/content/dam/agriculture/Rajasthan%20Agricultural%20Competitiveness%20Project/valuechainreport/RACP_VC_Bajra.pdf",

      lastVerified: new Date(),
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "bajra" },
      {
        $set: {
          regionalRecommendations: [recommendation],
        },
      },
      {
        new: true,
      }
    );

    if (!crop) {
      throw new Error("Bajra crop not found in database.");
    }

    console.log("Rajasthan Bajra Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedBajraRecommendation();

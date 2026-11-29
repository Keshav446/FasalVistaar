
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedMaizeRecommendation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const recommendation = {
      state: "Rajasthan",
      agroClimaticZone: "Maize-growing regions of Rajasthan",
      season: "Kharif",

      sowing:
        "The Rajasthan Agricultural Competitiveness Project reports a Kharif sowing window of 15 June to 20 July for irrigated fields and 25 June to 20 July for rainfed fields. Sowing should be adjusted according to monsoon arrival and local conditions. The report mentions a seed rate of approximately 8-10 kg per acre.",

      irrigation:
        "Maize in Rajasthan is predominantly grown during the Kharif season under rainfed conditions. Irrigation requirements depend on rainfall and soil moisture. Where irrigation is available, avoid moisture stress during flowering and grain development. Ensure proper drainage because waterlogging can damage the crop.",

      fertilizers:
        "Fertilizer requirements depend on soil fertility, variety and whether the crop is rainfed or irrigated. Apply well-decomposed farmyard manure before sowing where available. Use soil-test-based nitrogen, phosphorus and potassium recommendations. Nitrogen is generally applied in split doses rather than all at once. Consult your nearest KVK for the locally recommended dose.",

      precautions: [
        "Choose an early-maturing variety or hybrid recommended for your region.",
        "Use healthy and certified maize seeds.",
        "Maintain suitable row and plant spacing according to the selected variety.",
        "Avoid waterlogging and ensure proper field drainage.",
        "Monitor the crop regularly for downy mildew and other diseases.",
        "Consult your nearest KVK for current variety and crop-management advice."
      ],

      source:
        "Rajasthan Agricultural Competitiveness Project - Value Chain Analysis: Maize",

      sourceUrl:
        "https://environment.rajasthan.gov.in/content/dam/agriculture/Rajasthan%20Agricultural%20Competitiveness%20Project/valuechainreport/RACP_VC_Maize.pdf",

      lastVerified: new Date(),
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "maize" },
      { $set: { regionalRecommendations: [recommendation] } },
      { new: true }
    );

    if (!crop) {
      throw new Error("Maize crop not found in database.");
    }

    console.log("Rajasthan Maize Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedMaizeRecommendation();

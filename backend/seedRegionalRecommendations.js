
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedRegionalRecommendations = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    const regionalRecommendation = {
      state: "Rajasthan",
      district: "Jaipur",

      agroClimaticZone: "Zone III-A - Semi-Arid Eastern Plain",

      season: "Rabi",

      sowing:
        "For HD 3226 under irrigated, timely-sown conditions, ICAR-IARI lists 5-25 November as the sowing window. This variety-specific guidance should not be applied automatically to other varieties.",

      irrigation:
        "For HD 3226 under irrigated, timely-sown conditions, the first irrigation is recommended 21 days after sowing. Subsequent irrigation should be based on crop requirement.",

      fertilizers:
        "SKNAU Jobner recommends 125 kg Nitrogen, 25 kg P2O5 and 37 kg K2O per hectare for higher productivity and maximum net returns in wheat grown in Jaipur and Dausa. Actual application should be adjusted according to soil testing and local agricultural guidance.",

      precautions: [
        "Choose a wheat variety recommended for your local conditions.",
        "The HD 3226 sowing and irrigation guidance applies specifically to irrigated, timely-sown conditions.",
        "Get your soil tested before deciding the final fertilizer dose.",
        "Consult your nearest KVK for current local recommendations."
      ],

      source:
        "SKNAU Jobner - Rabi 2022-23; ICAR-IARI - HD 3226 variety guidance",

      sourceUrl:
        "https://www.sknau.ac.in/technologies"
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "wheat" },
      {
        $set: {
          regionalRecommendations: [regionalRecommendation]
        }
      },
      {
        new: true
      }
    );

    if (!crop) {
      throw new Error("Wheat crop not found. Run crop seeding first.");
    }

    console.log("Regional Wheat Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedRegionalRecommendations();

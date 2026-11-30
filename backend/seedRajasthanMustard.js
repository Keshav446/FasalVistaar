
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const seedMustardRecommendation = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    const recommendation = {
      state: "Rajasthan",

      agroClimaticZone:
        "Mustard-growing areas of Rajasthan",

      season: "Rabi",

      sowing:
        "SKN College of Agriculture, Jobner recommends sowing mustard between 10 and 25 October with spacing of 30 x 10-20 cm. Actual sowing time should be adjusted according to local conditions.",

      irrigation:
        "SKN College of Agriculture, Jobner reports irrigation at 0.6 IW/CPE ratio with hydrogel application of 2.5 kg/ha under studied conditions. Follow local irrigation advice according to soil moisture and water availability.",

      fertilizers:
        "SKN College of Agriculture, Jobner recommends 100:40:30 kg NPK per hectare for mustard-growing areas in Rajasthan. Get your soil tested and adjust the fertilizer dose according to local agricultural recommendations.",

      precautions: [
        "Choose a mustard variety recommended for your local region.",
        "Do not apply fertilizer blindly; get your soil tested first.",
        "Adjust irrigation according to soil moisture and water availability.",
        "Consult your nearest KVK for location-specific advice."
      ],

      source:
        "SKN College of Agriculture, Jobner - Agronomy Department",

      sourceUrl:
        "https://skncoa.sknau.ac.in/agronomy",

      lastVerified: new Date(),
    };

    const crop = await Crop.findOneAndUpdate(
      { slug: "mustard" },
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
      throw new Error("Mustard crop not found in database.");
    }

    console.log("Rajasthan Mustard Recommendation Added!");
    console.log(crop.regionalRecommendations);

  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedMustardRecommendation();

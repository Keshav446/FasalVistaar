
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const KharifSource =
  "https://www.pau.edu/content/ccil/pf/pp_kharif.pdf";

const RabiSource =
  "https://www.pau.edu/content/ccil/pf/pp_rabi.pdf";

const recommendations = [
  // 1. WHEAT
  {
    slug: "wheat",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "Central, South-Western and Sub-Mountainous regions of Punjab",
      season: "Rabi",
      sowing:
        "Wheat is generally sown during November in Punjab. Timely sowing is important to avoid terminal heat stress. Use certified varieties recommended by PAU, such as suitable PBW varieties, according to your area and sowing date.",
      irrigation:
        "The Crown Root Initiation (CRI) stage is critical for irrigation. Other important stages include tillering, flowering and grain filling. Schedule irrigation according to soil type and weather conditions. Avoid excessive watering.",
      fertilizers:
        "Apply nitrogen, phosphorus and potassium according to soil-test results and the latest PAU Rabi Package of Practices. Split nitrogen application according to the recommended schedule. Consider nutrient deficiencies only after proper diagnosis.",
      precautions: [
        "Use certified wheat varieties recommended by PAU.",
        "Prefer timely sowing to reduce terminal heat stress.",
        "Monitor yellow rust and brown rust regularly.",
        "Avoid excessive irrigation and waterlogging.",
        "Manage paddy residue using recommended conservation techniques.",
        "Consult the nearest KVK for local crop advice."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Package of Practices for Crops of Punjab, Rabi 2025-26",
      sourceUrl: RabiSource,
      lastVerified: new Date()
    }
  },

  // 2. RICE
  {
    slug: "rice",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "Central and irrigated rice-growing regions of Punjab",
      season: "Kharif",
      sowing:
        "Rice is mainly cultivated during the Kharif season. Nursery sowing and transplanting dates should follow the latest PAU recommendations and applicable Punjab government directions. Direct Seeded Rice (DSR) can be considered where field and soil conditions are suitable.",
      irrigation:
        "Manage irrigation according to the rice cultivation method and soil moisture. Avoid unnecessary continuous flooding where alternate wetting and drying or other water-saving methods are suitable. Maintain adequate moisture during flowering and grain formation.",
      fertilizers:
        "Use nitrogen, phosphorus and potassium according to soil testing and PAU recommendations for the selected variety. Apply nitrogen in recommended splits. Avoid excessive nitrogen, which can increase lodging and pest problems.",
      precautions: [
        "Use certified varieties recommended by PAU.",
        "Follow current government directions regarding transplanting dates.",
        "Monitor stem borer, leaf folder and planthoppers.",
        "Watch for bacterial leaf blight and rice blast.",
        "Avoid unnecessary flooding and excessive groundwater extraction.",
        "Manage paddy straw responsibly after harvesting."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Package of Practices for Crops of Punjab, Kharif 2026",
      sourceUrl: KharifSource,
      lastVerified: new Date()
    }
  },

  // 3. MUSTARD
  {
    slug: "mustard",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "Suitable Rabi oilseed-growing areas of Punjab",
      season: "Rabi",
      sowing:
        "Mustard and other rapeseed crops are grown during the Rabi season. Sowing time varies according to the crop type and variety. Prepare a fine seedbed and use certified varieties recommended by PAU. Follow the recommended spacing and sowing window.",
      irrigation:
        "Provide irrigation according to soil moisture and rainfall. Flowering and siliqua development are important stages. Avoid excessive irrigation and waterlogging.",
      fertilizers:
        "Apply nitrogen, phosphorus, potassium and sulphur according to soil-test results and the PAU recommendations for the selected mustard or rapeseed variety. Avoid applying nutrients without considering existing soil fertility.",
      precautions: [
        "Select varieties suitable for Punjab's climate.",
        "Maintain recommended plant spacing.",
        "Monitor mustard aphids during flowering.",
        "Watch for white rust and Alternaria blight.",
        "Avoid excessive irrigation.",
        "Consult KVK experts for pest and disease management."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Package of Practices for Crops of Punjab, Rabi 2025-26",
      sourceUrl: RabiSource,
      lastVerified: new Date()
    }
  },

  // 4. COTTON
  {
    slug: "cotton",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "South-Western cotton-growing belt of Punjab",
      season: "Kharif",
      sowing:
        "Cotton is mainly cultivated in the South-Western districts of Punjab. Spring sowing is generally followed, with timing depending on the variety and local conditions. Use only approved and regionally recommended cotton seed varieties or hybrids.",
      irrigation:
        "Provide irrigation according to soil moisture, rainfall and crop growth. Flowering and boll development are important stages. Avoid waterlogging and excessive irrigation.",
      fertilizers:
        "Apply balanced fertilizers according to soil testing and PAU recommendations for the selected cotton variety or hybrid. Nutrient requirements vary with soil type, crop duration and irrigation availability.",
      precautions: [
        "Use approved and certified cotton seed.",
        "Monitor pink bollworm and whitefly regularly.",
        "Follow integrated pest management practices.",
        "Remove and properly manage infested crop residues.",
        "Avoid repeated application of the same pesticide group.",
        "Follow PAU and KVK advice before pesticide application."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Package of Practices for Crops of Punjab, Kharif 2026",
      sourceUrl: KharifSource,
      lastVerified: new Date()
    }
  },

  // 5. MAIZE
  {
    slug: "maize",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "Suitable Kharif and irrigated spring maize-growing regions of Punjab",
      season: "Kharif and Spring",
      sowing:
        "Maize is cultivated during Kharif and spring seasons in suitable areas. PAU recommends different hybrids for different seasons. Select a locally recommended hybrid and follow the appropriate planting window, spacing and seed rate.",
      irrigation:
        "Maintain adequate moisture during germination, knee-high growth, tasseling, silking and grain filling. Moisture stress during flowering and silking can significantly affect grain development. Avoid waterlogging.",
      fertilizers:
        "Apply nitrogen, phosphorus and potassium according to soil testing and the PAU recommendations for the selected hybrid and growing season. Split nitrogen application as advised.",
      precautions: [
        "Use hybrids recommended for the selected season.",
        "Monitor fall armyworm and stem borer.",
        "Inspect leaves regularly for pest damage.",
        "Maintain proper field drainage.",
        "Avoid water stress during flowering.",
        "Consult KVK experts for integrated pest management."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Package of Practices for Kharif 2026 and Rabi 2025-26",
      sourceUrl: KharifSource,
      lastVerified: new Date()
    }
  },

  // 6. BAJRA
  {
    slug: "bajra",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "Suitable dry and semi-arid areas of Punjab",
      season: "Kharif",
      sowing:
        "Pearl millet is suitable mainly for warmer, relatively dry areas. Sowing is generally aligned with the onset of monsoon and adequate soil moisture. Its suitability and recommended variety should be confirmed with the local KVK because it is not a major crop throughout Punjab.",
      irrigation:
        "Bajra is relatively drought tolerant and can be grown under rainfed conditions. Provide protective irrigation during prolonged dry spells, especially around flowering and grain development, where irrigation is available.",
      fertilizers:
        "Use balanced fertilizers according to soil testing, rainfall and local recommendations. Avoid excessive nitrogen, especially in low-rainfall conditions. Consult the local KVK for crop-specific nutrient guidance.",
      precautions: [
        "Confirm local suitability before selecting bajra.",
        "Use drought-tolerant varieties recommended for the area.",
        "Sow after adequate rainfall and suitable soil moisture.",
        "Maintain proper drainage after heavy rainfall.",
        "Monitor downy mildew and other crop diseases.",
        "Avoid excessive fertilizer application in dry conditions."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Agricultural Extension and Crop Guidance",
      sourceUrl: KharifSource,
      lastVerified: new Date()
    }
  },

  // 7. SUGARCANE
  {
    slug: "sugarcane",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "Sugarcane-growing regions of Punjab",
      season: "Autumn and Spring Planting",
      sowing:
        "Sugarcane is planted during suitable autumn and spring planting windows. Use healthy setts from varieties recommended by PAU. Planting time, spacing and sett treatment should follow the latest regional package of practices.",
      irrigation:
        "Provide adequate moisture during germination, tillering and grand growth. Irrigation frequency depends on soil type, weather and rainfall. Avoid waterlogging and use suitable water-saving practices where possible.",
      fertilizers:
        "Apply well-decomposed farmyard manure where available. Apply nitrogen, phosphorus and potassium according to soil-test results and PAU's sugarcane recommendations. Split nitrogen application according to the recommended schedule.",
      precautions: [
        "Use healthy and disease-free planting material.",
        "Select varieties recommended for Punjab.",
        "Monitor early shoot borer and top borer.",
        "Watch for red rot and other major diseases.",
        "Maintain proper field drainage.",
        "Follow recommended irrigation and fertilizer schedules."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Package of Practices for Crops of Punjab, Kharif 2026 and Rabi 2025-26",
      sourceUrl: KharifSource,
      lastVerified: new Date()
    }
  },

  // 8. GROUNDNUT
  {
    slug: "groundnut",
    recommendation: {
      state: "Punjab",
      agroClimaticZone:
        "Locally suitable light-soil and well-drained areas of Punjab",
      season: "Kharif and Suitable Irrigated Seasons",
      sowing:
        "Groundnut is not a major crop across Punjab. Cultivation should be considered only in areas where soil, drainage, climate and market conditions are suitable. Kharif sowing is generally aligned with monsoon onset. Confirm suitable varieties and planting time with the nearest KVK before sowing.",
      irrigation:
        "Maintain adequate soil moisture during germination, flowering, pegging and pod development. Provide irrigation when rainfall is insufficient. Avoid waterlogging because underground pod development is sensitive to excess moisture.",
      fertilizers:
        "Apply organic manure where available. Groundnut requires balanced nutrition, including phosphorus, potassium, calcium and sulphur. Apply gypsum or other nutrient sources only according to soil-test results and local agricultural advice.",
      precautions: [
        "Confirm local suitability before cultivating groundnut.",
        "Prefer loose and well-drained soil.",
        "Use certified seeds of suitable varieties.",
        "Monitor leaf miner, white grubs and leaf spot diseases.",
        "Avoid prolonged drought and waterlogging.",
        "Consult the local KVK before deciding fertilizer application."
      ],
      source:
        "Punjab Agricultural University, Ludhiana - Agricultural Extension and Crop Guidance",
      sourceUrl: KharifSource,
      lastVerified: new Date()
    }
  }
];

const seedPunjabRecommendations = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in backend .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    for (const item of recommendations) {
      const crop = await Crop.findOne({ slug: item.slug });

      if (!crop) {
        console.log(`Crop not found: ${item.slug}`);
        continue;
      }

      // Preserve Rajasthan, Haryana and all other states.
      // Replace only the existing Punjab recommendation.
      const existingRecommendations =
        crop.regionalRecommendations || [];

      const otherStateRecommendations =
        existingRecommendations.filter(
          (recommendation) =>
            recommendation.state?.trim().toLowerCase() !== "punjab"
        );

      crop.regionalRecommendations = [
        ...otherStateRecommendations,
        item.recommendation
      ];

      await crop.save();

      console.log(`Punjab recommendation added: ${crop.name}`);
    }

    console.log("\n==================================");
    console.log("PUNJAB RECOMMENDATIONS SEEDED!");
    console.log("Total crops processed:", recommendations.length);
    console.log("Other state recommendations preserved.");
    console.log("==================================");

  } catch (error) {
    console.error("Seeding Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedPunjabRecommendations();

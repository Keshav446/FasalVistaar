
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const HAU_SOURCE =
  "https://hau.ac.in/page/publication-unit";

const HAU_CROP_SOURCE =
  "https://hau.ac.in/page/crops";

const recommendations = [
  // 1. WHEAT
  {
    slug: "wheat",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "North-Western Plains and semi-arid regions of Haryana",
      season: "Rabi",
      sowing:
        "Wheat is generally sown during October-November in Haryana. Use certified seeds of varieties recommended by CCSHAU for your region. Timely sowing, proper field preparation and suitable row spacing help establish a healthy crop.",
      irrigation:
        "Provide irrigation according to soil type and available water. Crown Root Initiation (CRI) is a critical stage, followed by tillering, flowering and grain filling. Avoid excessive irrigation and waterlogging.",
      fertilizers:
        "Apply nitrogen, phosphorus and potassium according to soil-test results and the CCSHAU recommended package for the selected variety. Split nitrogen application according to crop growth stages. Correct micronutrient deficiencies only when identified.",
      precautions: [
        "Use certified and locally recommended wheat varieties.",
        "Prefer timely sowing to avoid terminal heat stress.",
        "Avoid excessive irrigation and waterlogging.",
        "Monitor yellow rust, brown rust and aphids regularly.",
        "Consult the nearest KVK before using plant-protection chemicals."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Package of Practices for Rabi Crops",
      sourceUrl: HAU_SOURCE,
      lastVerified: new Date()
    }
  },

  // 2. RICE
  {
    slug: "rice",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "Rice-growing irrigated regions of Haryana",
      season: "Kharif",
      sowing:
        "Rice is generally cultivated during the Kharif season. Nursery raising and transplanting schedules depend on the variety, local conditions and water availability. Direct-seeded rice may be considered where suitable. Follow the latest CCSHAU recommendations for the selected rice variety and cultivation method.",
      irrigation:
        "Maintain suitable soil moisture during crop establishment and growth. Avoid unnecessary continuous flooding where water-saving methods are suitable. Pay special attention to water availability during flowering and grain formation.",
      fertilizers:
        "Apply farmyard manure where available and use nitrogen, phosphorus and potassium according to soil testing and the recommended package for the rice variety. Split nitrogen application as advised. Avoid excessive nitrogen.",
      precautions: [
        "Use certified seeds of varieties recommended for Haryana.",
        "Maintain proper field levelling and drainage.",
        "Monitor stem borer, leaf folder and planthopper.",
        "Watch for blast and bacterial leaf blight symptoms.",
        "Avoid unnecessary water use and excessive fertilizer application."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Package of Practices for Kharif Crops",
      sourceUrl: HAU_SOURCE,
      lastVerified: new Date()
    }
  },

  // 3. MUSTARD
  {
    slug: "mustard",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "Semi-arid and mustard-growing regions of Haryana",
      season: "Rabi",
      sowing:
        "Mustard is generally sown during October in Haryana, depending on the region and variety. Prepare a fine seedbed and sow certified seeds in rows. Follow the recommended sowing window and spacing for the selected variety as specified by CCSHAU.",
      irrigation:
        "Mustard is generally a relatively low-water-requirement crop. Irrigation may be needed according to soil moisture and rainfall. Flowering and siliqua development are important stages. Avoid waterlogging and excessive irrigation.",
      fertilizers:
        "Use balanced fertilizers based on soil-test results. Nitrogen, phosphorus, potassium and sulphur requirements depend on soil fertility and the selected variety. Follow the CCSHAU package for the appropriate mustard variety.",
      precautions: [
        "Use a locally recommended mustard variety.",
        "Maintain proper plant spacing.",
        "Monitor mustard aphids regularly, especially during flowering.",
        "Watch for Alternaria blight and white rust.",
        "Avoid excessive irrigation and indiscriminate pesticide use."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Package of Practices for Rabi Crops",
      sourceUrl: HAU_SOURCE,
      lastVerified: new Date()
    }
  },

  // 4. COTTON
  {
    slug: "cotton",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "Cotton-growing regions of western and south-western Haryana",
      season: "Kharif",
      sowing:
        "Cotton is generally planted during the spring and early summer planting window in Haryana. Use certified seed of varieties or hybrids recommended by CCSHAU. Select the planting time and spacing according to the cotton type and local agricultural advice.",
      irrigation:
        "Provide irrigation according to soil moisture, rainfall and crop stage. Flowering and boll development require adequate moisture. Avoid waterlogging and excessive irrigation.",
      fertilizers:
        "Apply nitrogen, phosphorus and potassium according to soil-test results and the recommended package for the selected cotton variety or hybrid. Nutrient requirements vary with soil type and irrigation conditions.",
      precautions: [
        "Use only approved and locally recommended cotton seed.",
        "Follow applicable seed and resistance-management guidelines.",
        "Monitor pink bollworm and whitefly regularly.",
        "Remove and properly manage infested crop residues.",
        "Avoid repeated use of the same pesticide group.",
        "Follow official advice before any chemical application."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Cotton Research and Package of Practices",
      sourceUrl: HAU_CROP_SOURCE,
      lastVerified: new Date()
    }
  },

  // 5. MAIZE
  {
    slug: "maize",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "Suitable irrigated and rainfed maize-growing regions of Haryana",
      season: "Kharif and Spring",
      sowing:
        "Maize can be cultivated during Kharif and suitable spring-season windows in Haryana. Spring maize is also included in CCSHAU's crop recommendations. Use regionally recommended hybrids and maintain suitable spacing and sowing depth.",
      irrigation:
        "Maintain adequate soil moisture during establishment, knee-high growth, tasseling, silking and grain filling. Flowering and silking are particularly sensitive to moisture stress. Avoid waterlogging.",
      fertilizers:
        "Maize requires balanced nutrition, particularly nitrogen. Apply nitrogen, phosphorus and potassium according to soil-test results and the recommended package for the selected hybrid. Split nitrogen application as advised.",
      precautions: [
        "Select hybrids recommended for the intended growing season.",
        "Monitor fall armyworm and stem borer regularly.",
        "Check plants for leaf damage and unusual symptoms.",
        "Maintain proper drainage during heavy rainfall.",
        "Consult KVK experts for pest identification and control."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Maize Research and Package of Practices",
      sourceUrl: HAU_SOURCE,
      lastVerified: new Date()
    }
  },

  // 6. BAJRA
  {
    slug: "bajra",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "Semi-arid and rainfed regions of Haryana",
      season: "Kharif",
      sowing:
        "Bajra is mainly grown during the Kharif season. Initiate sowing when suitable monsoon rainfall is received and field moisture is adequate. CCSHAU advises starting sowing after approximately 20-30 mm rainfall under normal monsoon conditions. Select suitable varieties according to rainfall and sowing conditions.",
      irrigation:
        "Bajra is commonly cultivated under rainfed conditions. Conserve soil moisture through timely interculture and weed management. If irrigation is available, provide protective irrigation during prolonged dry spells, particularly around flowering and grain development.",
      fertilizers:
        "Apply fertilizers according to soil testing and local recommendations. CCSHAU's published guidance for dryland crops includes 16 kg nitrogen and 8 kg P2O5 per acre for bajra and mustard. Treat this as a published dryland recommendation, not a universal dose; confirm suitability with the latest package and soil test.",
      precautions: [
        "Choose drought-tolerant varieties recommended for Haryana.",
        "Sow after adequate rainfall and suitable soil moisture.",
        "Use timely hoeing to control weeds and conserve moisture.",
        "Drain stagnant water after heavy rainfall.",
        "Monitor downy mildew and other crop diseases.",
        "Follow local KVK advice during delayed monsoon conditions."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Pearl Millet Crop Guidance",
      sourceUrl: HAU_CROP_SOURCE,
      lastVerified: new Date()
    }
  },

  // 7. SUGARCANE
  {
    slug: "sugarcane",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "Sugarcane-growing irrigated regions of Haryana",
      season: "Autumn and Spring Planting",
      sowing:
        "Sugarcane is planted during suitable autumn and spring windows in Haryana. Use healthy, disease-free planting material from varieties recommended by CCSHAU. Prepare furrows and maintain spacing according to the selected variety and planting season.",
      irrigation:
        "Sugarcane requires adequate moisture during germination, tillering and grand growth. Irrigation frequency depends on soil type, weather and crop stage. Use mulching and other moisture-conservation methods where suitable. Avoid prolonged waterlogging.",
      fertilizers:
        "Apply farmyard manure where available. Use nitrogen, phosphorus and potassium according to soil testing and the recommended sugarcane package. Split nitrogen application during crop growth. Sulphur and other nutrients should be applied according to soil status and official recommendations.",
      precautions: [
        "Use healthy and disease-free setts.",
        "Choose varieties recommended for Haryana.",
        "Monitor early shoot borer and top borer.",
        "Watch for red rot and other major diseases.",
        "Maintain proper field drainage.",
        "Avoid excessive irrigation and unbalanced fertilizer use."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Sugarcane Research and Package of Practices",
      sourceUrl: HAU_SOURCE,
      lastVerified: new Date()
    }
  },

  // 8. GROUNDNUT
  {
    slug: "groundnut",
    recommendation: {
      state: "Haryana",
      agroClimaticZone:
        "Suitable light-soil and locally recommended groundnut-growing areas of Haryana",
      season: "Kharif and suitable Summer Conditions",
      sowing:
        "Groundnut is a seasonal crop that can be grown in suitable parts of Haryana where soil, rainfall and irrigation conditions permit. Kharif sowing is generally aligned with the onset of monsoon. Use certified varieties recommended for the local area. Confirm local suitability and sowing time with the nearest KVK before planting.",
      irrigation:
        "Maintain adequate moisture during germination, flowering, pegging and pod development. If monsoon rainfall is insufficient, provide irrigation according to soil moisture. Avoid waterlogging, particularly because pod development takes place underground.",
      fertilizers:
        "Apply organic manure where available. Groundnut needs balanced nutrition, including phosphorus, potassium, calcium and sulphur. Apply gypsum or other nutrient sources only according to soil-test results and local agricultural recommendations. Avoid excessive nitrogen.",
      precautions: [
        "Confirm that groundnut is suitable for your soil and local agro-climatic conditions.",
        "Prefer loose, well-drained soil for proper peg penetration and pod development.",
        "Use certified and locally recommended seed varieties.",
        "Monitor leaf miner, white grubs and leaf spot diseases.",
        "Avoid waterlogging and prolonged moisture stress.",
        "Consult the nearest KVK for variety and nutrient recommendations."
      ],
      source:
        "CCS Haryana Agricultural University, Hisar - Agricultural Crop Guidance; IMD Agromet Advisory",
      sourceUrl: HAU_CROP_SOURCE,
      lastVerified: new Date()
    }
  }
];

const seedHaryanaRecommendations = async () => {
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

      // Preserve all other states and replace only Haryana's entry.
      const existingRecommendations =
        crop.regionalRecommendations || [];

      const otherStateRecommendations =
        existingRecommendations.filter(
          (recommendation) =>
            recommendation.state?.trim().toLowerCase() !== "haryana"
        );

      crop.regionalRecommendations = [
        ...otherStateRecommendations,
        item.recommendation
      ];

      await crop.save();

      console.log(`Haryana recommendation added: ${crop.name}`);
    }

    console.log("\n==================================");
    console.log("HARYANA RECOMMENDATIONS SEEDED!");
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

seedHaryanaRecommendations();

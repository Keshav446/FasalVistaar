
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const ICAR_FERTILIZER_SOURCE =
  "https://www.icar-ciah.org/include/pdf/advisory/2026/jun_2026/GFR_district_wise_03062026.pdf";

const CSAUK_SOURCE =
  "https://csauk.ac.in/en/article/cropping-system";

const UP_AGRICULTURE_SOURCE =
  "https://agridarshan.up.gov.in/";

const recommendations = [
  // 1. WHEAT
  {
    slug: "wheat",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "Western Plain, Central Plain, Bundelkhand, Eastern Plain and North-Eastern Plain regions",
      season: "Rabi",
      sowing:
        "Wheat is primarily grown during the Rabi season in Uttar Pradesh. Sowing generally takes place from late October to November, depending on the region and variety. Use certified varieties recommended by the local agricultural university. Timely sowing helps reduce terminal heat stress.",
      irrigation:
        "Crown Root Initiation (CRI) is a critical irrigation stage. Other important stages include tillering, flowering and grain filling. Schedule irrigation according to soil type, rainfall and water availability. Avoid waterlogging.",
      fertilizers:
        "Apply nitrogen, phosphorus and potassium according to district-specific soil-test results and the latest agricultural recommendations. The ICAR district-wise fertilizer guidance provides different nutrient recommendations for Uttar Pradesh districts. Split nitrogen application according to crop requirements.",
      precautions: [
        "Use certified and locally recommended wheat varieties.",
        "Complete sowing within the recommended regional window.",
        "Monitor yellow rust, brown rust and aphids.",
        "Avoid excessive irrigation and waterlogging.",
        "Check soil nutrient status before fertilizer application.",
        "Consult the nearest KVK for variety-specific guidance."
      ],
      source:
        "ICAR - District-wise General Fertilizer Recommendations for Major Crops in India, June 2026; State Agricultural Universities",
      sourceUrl: ICAR_FERTILIZER_SOURCE,
      lastVerified: new Date()
    }
  },

  // 2. RICE
  {
    slug: "rice",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "Western Plain, Central Plain, Eastern Plain and North-Eastern Plain regions",
      season: "Kharif",
      sowing:
        "Rice is mainly cultivated during the Kharif season. Nursery preparation and transplanting schedules depend on the variety, monsoon conditions and local water availability. Direct-seeded rice may be considered in suitable fields. Follow the latest recommendations of the local agricultural university.",
      irrigation:
        "Maintain adequate soil moisture during establishment and crop growth. Avoid unnecessary continuous flooding where water-saving methods are suitable. Pay special attention to moisture availability during flowering and grain formation. Drain excess water when required.",
      fertilizers:
        "Apply nitrogen, phosphorus and potassium according to district-specific soil testing and crop recommendations. Split nitrogen application according to the selected variety and cultivation method. Avoid excessive nitrogen application.",
      precautions: [
        "Use certified rice varieties suitable for the local region.",
        "Maintain proper field levelling and drainage.",
        "Monitor stem borer, leaf folder and brown planthopper.",
        "Watch for bacterial leaf blight and blast disease.",
        "Avoid unnecessary water stagnation.",
        "Dry harvested grain properly before storage."
      ],
      source:
        "ICAR - District-wise General Fertilizer Recommendations for Major Crops in India; IMD Agrometeorological Advisories",
      sourceUrl: ICAR_FERTILIZER_SOURCE,
      lastVerified: new Date()
    }
  },

  // 3. MUSTARD
  {
    slug: "mustard",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "Western Plain, Central Plain, Bundelkhand and Eastern Plain regions",
      season: "Rabi",
      sowing:
        "Mustard is commonly cultivated during the Rabi season. Sowing generally takes place during October, with timing adjusted according to the variety and local climate. Use certified seeds recommended by the agricultural university. Maintain proper spacing and sowing depth.",
      irrigation:
        "Mustard generally requires limited but timely irrigation. Flowering and siliqua development are important stages. Irrigate according to soil moisture and rainfall. Avoid excessive irrigation and waterlogging.",
      fertilizers:
        "Apply nitrogen, phosphorus, potassium and sulphur according to soil-test results and the recommended package for the selected variety. Nutrient requirements vary with soil fertility and cropping system. Avoid applying fertilizer without considering existing soil nutrients.",
      precautions: [
        "Choose varieties suitable for the local agro-climatic zone.",
        "Maintain recommended plant spacing.",
        "Monitor mustard aphids, especially during flowering.",
        "Watch for Alternaria blight and white rust.",
        "Avoid excessive irrigation.",
        "Consult KVK experts for pest identification and management."
      ],
      source:
        "Chandra Shekhar Azad University of Agriculture and Technology, Kanpur - Cropping System Guidance; IMD Agromet Advisory",
      sourceUrl: CSAUK_SOURCE,
      lastVerified: new Date()
    }
  },

  // 4. COTTON
  {
    slug: "cotton",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "Suitable Western Plain and South-Western regions of Uttar Pradesh",
      season: "Kharif",
      sowing:
        "Cotton is cultivated in suitable parts of western and south-western Uttar Pradesh. Planting generally takes place during the spring and early summer window, depending on local conditions and the selected variety. Confirm regional suitability and planting dates with the nearest KVK.",
      irrigation:
        "Provide irrigation according to soil moisture, rainfall and crop stage. Flowering and boll development are important stages. Avoid excessive irrigation and prolonged waterlogging.",
      fertilizers:
        "Apply balanced fertilizers according to soil-test results and recommendations for the selected cotton variety or hybrid. Nitrogen, phosphorus and potassium requirements vary with soil fertility, irrigation and crop duration.",
      precautions: [
        "Confirm cotton suitability for your district before planting.",
        "Use certified and officially recommended seed varieties.",
        "Monitor pink bollworm, whitefly and aphids regularly.",
        "Follow integrated pest management practices.",
        "Remove and properly manage infested crop residues.",
        "Avoid repeated use of the same pesticide group."
      ],
      source:
        "Uttar Pradesh Agriculture Department; ICAR Agricultural Crop Guidance",
      sourceUrl: UP_AGRICULTURE_SOURCE,
      lastVerified: new Date()
    }
  },

  // 5. MAIZE
  {
    slug: "maize",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "Central Plain, Eastern Plain, North-Eastern Plain and suitable Bundelkhand regions",
      season: "Kharif, Rabi and Spring",
      sowing:
        "Maize is cultivated during different seasons in Uttar Pradesh. Kharif sowing generally follows the onset of monsoon, while Rabi and spring maize are grown in suitable irrigated areas. Choose hybrids and planting windows according to the season and local agricultural recommendations.",
      irrigation:
        "Maintain adequate soil moisture during germination, knee-high growth, tasseling, silking and grain filling. Flowering and silking are especially sensitive to moisture stress. Avoid waterlogging.",
      fertilizers:
        "Apply nitrogen, phosphorus and potassium according to district-specific soil-test results and the selected maize hybrid. Nutrient requirements vary between Kharif, Rabi and spring maize. Split nitrogen application according to local recommendations.",
      precautions: [
        "Select hybrids recommended for the intended growing season.",
        "Monitor fall armyworm and stem borer regularly.",
        "Inspect leaves for unusual feeding damage.",
        "Maintain proper field drainage.",
        "Avoid moisture stress during flowering.",
        "Consult the nearest KVK for pest management."
      ],
      source:
        "ICAR - District-wise General Fertilizer Recommendations for Major Crops in India; CSAUK Crop Guidance",
      sourceUrl: ICAR_FERTILIZER_SOURCE,
      lastVerified: new Date()
    }
  },

  // 6. BAJRA
  {
    slug: "bajra",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "South-Western Semi-Arid, Central Plain and suitable Bundelkhand regions",
      season: "Kharif",
      sowing:
        "Bajra is cultivated mainly in the drier parts of Uttar Pradesh, including suitable areas of Agra, Aligarh and nearby districts. Sowing generally takes place with the onset of monsoon when sufficient soil moisture is available. Select drought-tolerant varieties recommended for the local region.",
      irrigation:
        "Bajra is relatively drought tolerant and is commonly cultivated under rainfed conditions. Provide protective irrigation during prolonged dry spells, especially around flowering and grain development, if water is available. Avoid waterlogging.",
      fertilizers:
        "Apply balanced fertilizers according to soil testing, rainfall and local recommendations. Fertilizer requirements should be adjusted for rainfed conditions. Avoid excessive nitrogen where moisture availability is limited.",
      precautions: [
        "Confirm the suitability of bajra for your district.",
        "Use drought-tolerant varieties recommended locally.",
        "Sow after adequate rainfall and suitable soil moisture.",
        "Maintain drainage after heavy rainfall.",
        "Monitor downy mildew and other crop diseases.",
        "Use moisture-conservation practices in rainfed fields."
      ],
      source:
        "Uttar Pradesh Government - Agro-Climatic Zones and Crop Information",
      sourceUrl: "https://niveshmitra.up.nic.in/Agro.aspx",
      lastVerified: new Date()
    }
  },

  // 7. SUGARCANE
  {
    slug: "sugarcane",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "Western Plain, Central Plain and Eastern sugarcane-growing regions",
      season: "Autumn and Spring Planting",
      sowing:
        "Sugarcane is an important commercial crop in Uttar Pradesh. Planting is generally undertaken during autumn and spring seasons, depending on local conditions. Use healthy setts from varieties recommended by the regional agricultural university and sugarcane research institutions.",
      irrigation:
        "Provide adequate moisture during germination, tillering and grand growth. Irrigation frequency depends on soil type, weather and rainfall. Maintain proper drainage during heavy rainfall and avoid prolonged waterlogging.",
      fertilizers:
        "Apply well-decomposed farmyard manure where available. Use nitrogen, phosphorus and potassium according to district-specific soil-test results and the recommended sugarcane package. Split nitrogen application during crop growth as advised.",
      precautions: [
        "Use healthy and disease-free planting material.",
        "Select varieties recommended for your region.",
        "Monitor early shoot borer and top borer.",
        "Watch for red rot and other major diseases.",
        "Maintain suitable field drainage.",
        "Avoid excessive irrigation and unbalanced fertilizer use."
      ],
      source:
        "ICAR - District-wise General Fertilizer Recommendations for Major Crops in India; Uttar Pradesh Agriculture Department",
      sourceUrl: ICAR_FERTILIZER_SOURCE,
      lastVerified: new Date()
    }
  },

  // 8. GROUNDNUT
  {
    slug: "groundnut",
    recommendation: {
      state: "Uttar Pradesh",
      agroClimaticZone:
        "Bundelkhand, South-Western Semi-Arid and suitable Central Plain regions",
      season: "Kharif",
      sowing:
        "Groundnut is cultivated in suitable areas of Uttar Pradesh, including parts of Bundelkhand. Kharif sowing generally takes place with the onset of monsoon. Use certified varieties recommended for the local soil and climate. Confirm suitability and planting time with the nearest KVK.",
      irrigation:
        "Maintain adequate soil moisture during germination, flowering, pegging and pod development. Provide irrigation when rainfall is insufficient. Avoid waterlogging because underground pod development is sensitive to excess moisture.",
      fertilizers:
        "Apply well-decomposed organic manure where available. Groundnut requires balanced nutrition, including phosphorus, potassium, calcium and sulphur. Apply gypsum or other nutrient sources according to soil-test results and local recommendations. Avoid excessive nitrogen.",
      precautions: [
        "Confirm local suitability before cultivating groundnut.",
        "Prefer loose, well-drained soil for proper pod development.",
        "Use certified and locally recommended seed varieties.",
        "Monitor leaf miner, white grubs and leaf spot diseases.",
        "Avoid prolonged drought and waterlogging.",
        "Consult the nearest KVK for variety and fertilizer guidance."
      ],
      source:
        "Chandra Shekhar Azad University of Agriculture and Technology, Kanpur - Cropping System Guidance; ICAR Agricultural Guidance",
      sourceUrl: CSAUK_SOURCE,
      lastVerified: new Date()
    }
  }
];

const seedUttarPradeshRecommendations = async () => {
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

      // Preserve Rajasthan, Haryana, Punjab and all other states.
      // Replace only Uttar Pradesh's existing recommendation.
      const existingRecommendations =
        crop.regionalRecommendations || [];

      const otherStateRecommendations =
        existingRecommendations.filter(
          (recommendation) =>
            recommendation.state?.trim().toLowerCase() !==
            "uttar pradesh"
        );

      crop.regionalRecommendations = [
        ...otherStateRecommendations,
        item.recommendation
      ];

      await crop.save();

      console.log(`Uttar Pradesh recommendation added: ${crop.name}`);
    }

    console.log("\n==================================");
    console.log("UTTAR PRADESH RECOMMENDATIONS SEEDED!");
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

seedUttarPradeshRecommendations();

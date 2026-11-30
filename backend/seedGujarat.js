
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const agroSource =
  "https://www.icar-crida.res.in/assets_c/img/Books/2025/GUJARAT_Promising_Climate_Book_4-11-25.pdf";

const naturalFarmingSource =
  "https://www.naturalfarming.niti.gov.in/wp-content/uploads/2022/11/Package-of-Practices-Gujarat-.pdf";

const recommendations = [
  {
    slug: "wheat",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "North Gujarat, Middle Gujarat, South Gujarat and suitable Saurashtra regions",
      season: "Rabi",
      sowing:
        "Generally November is the main sowing period. Sowing time varies according to district, soil moisture, irrigation availability and variety.",
      irrigation:
        "Provide irrigation according to soil moisture and crop stage. Crown Root Initiation (CRI), tillering, flowering and grain filling are important stages. Avoid waterlogging.",
      fertilizers:
        "Apply nutrients according to soil testing and recommendations of the relevant Gujarat agricultural university. Consider soil type and the preceding crop before deciding fertilizer doses.",
      precautions: [
        "Select varieties recommended for the local agro-climatic zone.",
        "Use certified and healthy seeds.",
        "Monitor rust diseases, aphids and other locally prevalent pests.",
        "Avoid excessive irrigation and fertilizer application."
      ],
      source: "ICAR-CRIDA – Gujarat agro-ecosystems and cropping systems",
      sourceUrl: agroSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "rice",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "South Gujarat Heavy Rainfall Zone, South Gujarat, Middle Gujarat and suitable Bhal and Coastal areas",
      season: "Kharif",
      sowing:
        "Rice is mainly grown during the monsoon season. Nursery raising, transplanting or direct seeding should be planned according to local rainfall, irrigation and district recommendations.",
      irrigation:
        "Maintain suitable soil moisture during establishment and critical growth stages. Manage field drainage during heavy rainfall and avoid unnecessary water use.",
      fertilizers:
        "Use soil-test-based nutrient management and recommendations from the local agricultural university. Nutrient requirements vary with soil type and cultivation method.",
      precautions: [
        "Use locally recommended rice varieties.",
        "Use healthy seedlings for transplanting.",
        "Maintain proper drainage during heavy rainfall.",
        "Monitor weeds, stem borer and blast disease."
      ],
      source: "ICAR-CRIDA – Gujarat agro-climatic zones; NITI Aayog – Gujarat natural farming package",
      sourceUrl: naturalFarmingSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "mustard",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "North Gujarat and Middle Gujarat, along with other suitable Rabi-growing areas",
      season: "Rabi",
      sowing:
        "Generally October to November, depending on local climate, soil moisture and variety. Confirm the suitable sowing window with the nearest KVK.",
      irrigation:
        "Provide irrigation according to soil moisture and crop stage. Avoid excess irrigation and waterlogging, particularly in poorly drained fields.",
      fertilizers:
        "Apply nutrients based on soil-test results and local agricultural university recommendations. Sulphur and other nutrients should be supplied according to soil conditions.",
      precautions: [
        "Choose varieties suitable for the local region.",
        "Maintain recommended plant spacing.",
        "Monitor aphids and Alternaria blight.",
        "Avoid excessive irrigation and nitrogen application."
      ],
      source: "ICAR-CRIDA – Gujarat agro-climatic zones and cropping systems",
      sourceUrl: agroSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "cotton",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "Saurashtra, North Gujarat, Middle Gujarat and South Gujarat cotton-growing regions",
      season: "Kharif",
      sowing:
        "Generally around the onset of the monsoon. Sowing time varies by region, rainfall, soil moisture and cotton variety.",
      irrigation:
        "Rainfed cotton depends on monsoon distribution. Where irrigation is available, schedule it according to soil moisture and crop stage. Ensure proper drainage during heavy rainfall.",
      fertilizers:
        "Use soil-test-based nutrient management and recommendations from the relevant agricultural university. Adjust nutrient application according to soil type, variety and expected yield.",
      precautions: [
        "Select varieties suitable for the local region and cultivation conditions.",
        "Use quality seed from reliable sources.",
        "Monitor sucking pests and bollworm regularly.",
        "Avoid waterlogging during heavy rainfall.",
        "Follow locally approved integrated pest management practices."
      ],
      source: "ICAR-CRIDA – Gujarat agro-ecosystems; NITI Aayog – Gujarat natural farming package",
      sourceUrl: naturalFarmingSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "maize",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "Middle Gujarat, North Gujarat and suitable South Gujarat regions",
      season: "Mainly Kharif; Rabi cultivation in suitable irrigated areas",
      sowing:
        "Kharif maize is generally sown with the onset of the monsoon. Rabi cultivation is possible in suitable irrigated areas according to local agricultural recommendations.",
      irrigation:
        "Maintain adequate soil moisture during germination, flowering and grain formation. Avoid water stagnation during the monsoon.",
      fertilizers:
        "Apply nutrients according to soil-test results and local agricultural university recommendations. Requirements vary with season, hybrid, soil and irrigation availability.",
      precautions: [
        "Choose varieties or hybrids suitable for the local season.",
        "Maintain proper plant spacing.",
        "Monitor fall armyworm and other locally prevalent pests.",
        "Ensure good drainage during heavy rainfall."
      ],
      source: "ICAR-CRIDA – Gujarat agro-climatic zones and cropping systems",
      sourceUrl: agroSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "bajra",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "North Gujarat, North-West Arid Zone, North Saurashtra and other dry regions",
      season: "Kharif",
      sowing:
        "Generally with the onset of the monsoon, when sufficient soil moisture is available. Sowing time should be adjusted according to local rainfall.",
      irrigation:
        "Usually grown under rainfed conditions in dry areas. Where irrigation is available, provide protective irrigation during prolonged dry spells and critical growth stages.",
      fertilizers:
        "Use soil-test-based nutrient management. Adjust fertilizer application according to rainfall, soil fertility and local agricultural university recommendations.",
      precautions: [
        "Prefer locally recommended drought-tolerant varieties.",
        "Ensure timely sowing with adequate soil moisture.",
        "Maintain proper spacing and weed control.",
        "Monitor downy mildew and other locally prevalent diseases."
      ],
      source: "ICAR-CRIDA – Gujarat agro-climatic zones and cropping systems",
      sourceUrl: agroSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "sugarcane",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "South Gujarat Heavy Rainfall Zone, South Gujarat and suitable irrigated pockets of Middle Gujarat",
      season: "Planting season varies by region and local practice",
      sowing:
        "Planting time depends on local climate, irrigation availability and variety. Follow recommendations from the nearest agricultural university or KVK.",
      irrigation:
        "Sugarcane requires adequate water throughout its long growing period. Adjust irrigation according to soil type, rainfall and crop growth stage. Avoid waterlogging.",
      fertilizers:
        "Use soil-test-based nutrient management and local sugarcane recommendations. Account for organic manure and nutrients supplied through other sources.",
      precautions: [
        "Use healthy and disease-free planting material.",
        "Select varieties recommended for the local region.",
        "Ensure proper drainage during heavy rainfall.",
        "Monitor early shoot borer and red rot.",
        "Use water efficiently in areas with limited irrigation."
      ],
      source: "ICAR-CRIDA – Gujarat agro-ecosystems; NITI Aayog – Gujarat natural farming package",
      sourceUrl: naturalFarmingSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "groundnut",
    recommendation: {
      state: "Gujarat",
      agroClimaticZone:
        "North Saurashtra, South Saurashtra, North Saurashtra and suitable North Gujarat regions",
      season: "Mainly Kharif",
      sowing:
        "Generally around the onset of the monsoon, when adequate soil moisture is available. Sowing time varies according to rainfall and local variety recommendations.",
      irrigation:
        "Groundnut is commonly grown under rainfed conditions in many regions. Avoid waterlogging. Where irrigation is available, manage moisture during flowering, pegging and pod development.",
      fertilizers:
        "Apply nutrients according to soil-test results and local recommendations. Pay attention to calcium and sulphur requirements based on soil conditions.",
      precautions: [
        "Prefer well-drained, suitable soils.",
        "Use healthy seeds of locally recommended varieties.",
        "Avoid water stagnation during the monsoon.",
        "Monitor leaf spots and other locally prevalent diseases.",
        "Harvest at suitable maturity to reduce pod losses."
      ],
      source: "ICAR-CRIDA – Gujarat agro-climatic zones; NITI Aayog – Gujarat natural farming package",
      sourceUrl: naturalFarmingSource,
      lastVerified: new Date()
    }
  }
];

const seedGujaratRecommendations = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for Gujarat seeding");

    for (const item of recommendations) {
      const crop = await Crop.findOne({ slug: item.slug });

      if (!crop) {
        console.log(`Crop not found: ${item.slug}`);
        continue;
      }

      const existingRecommendations = crop.regionalRecommendations || [];

      const otherStateRecommendations = existingRecommendations.filter(
        (recommendation) =>
          recommendation.state?.trim().toLowerCase() !== "gujarat"
      );

      crop.regionalRecommendations = [
        ...otherStateRecommendations,
        item.recommendation
      ];

      await crop.save();

      console.log(`Updated Gujarat recommendation: ${item.slug}`);
    }

    console.log("Gujarat recommendations seeded successfully!");
  } catch (error) {
    console.error("Error seeding Gujarat recommendations:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedGujaratRecommendations();

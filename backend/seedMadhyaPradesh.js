
require("dotenv").config();

const mongoose = require("mongoose");
const Crop = require("./models/Crop");

const ICARSource = "https://icar.gov.in/en/node/17271";
const MPESSource =
  "https://static.investindia.gov.in/s3fs-public/2023-03/MPES%202022-23_English.pdf";
const IISSSource = "https://iiss.res.in/rnd.php";

const recommendations = [
  {
    slug: "wheat",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Central Narmada Valley, Vindhya Plateau, Malwa Plateau, Gird Region and other suitable wheat-growing zones",
      season: "Rabi",
      sowing:
        "Generally November is the main sowing period. The suitable window varies with region, variety and previous crop. Follow the local agriculture university advisory.",
      irrigation:
        "Provide irrigation according to soil moisture and crop stage. Pay particular attention to crown root initiation and flowering. Avoid waterlogging.",
      fertilizers:
        "Use soil-test-based nutrient management. ICAR guidance identifies wheat as a major crop in Madhya Pradesh. Nutrient requirements should be adjusted to soil fertility and the preceding crop, especially soybean.",
      precautions: [
        "Select varieties recommended for the local agro-climatic zone.",
        "Use healthy, certified seed.",
        "Monitor weeds, rust and other locally prevalent diseases.",
        "Avoid excessive irrigation and fertilizer application."
      ],
      source: "ICAR – Madhya Pradesh agricultural profile; ICAR-IISS Bhopal",
      sourceUrl: IISSSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "rice",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Kymore Plateau and Satpura Hills, eastern Madhya Pradesh and other suitable areas",
      season: "Kharif",
      sowing:
        "Generally during the monsoon season. Transplanting or direct seeding should be planned according to rainfall, irrigation availability and local recommendations.",
      irrigation:
        "Maintain suitable soil moisture during establishment and critical growth stages. Avoid unnecessary continuous flooding where water-saving practices are suitable.",
      fertilizers:
        "Apply nutrients based on soil testing and local agricultural university recommendations. Adjust nitrogen management according to the rice establishment method and field conditions.",
      precautions: [
        "Use locally recommended varieties.",
        "Use healthy seedlings for transplanting.",
        "Maintain field drainage during heavy rainfall.",
        "Monitor weeds, stem borer and blast disease."
      ],
      source: "Madhya Pradesh Economic Survey – agro-climatic and cropping patterns",
      sourceUrl: MPESSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "mustard",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Gird Region, Bundelkhand, Vindhya Plateau and suitable Rabi-growing areas",
      season: "Rabi",
      sowing:
        "Generally October to November, depending on local climate, soil moisture and variety. Follow district-specific sowing advisories.",
      irrigation:
        "Provide irrigation when required according to soil moisture and crop stage. Avoid excess irrigation, especially in poorly drained fields.",
      fertilizers:
        "Use soil-test-based fertilizer application. Sulphur and other nutrients should be supplied according to soil deficiency and local recommendations.",
      precautions: [
        "Choose varieties suitable for the local region.",
        "Maintain recommended plant spacing.",
        "Monitor aphids and Alternaria blight.",
        "Avoid waterlogging and excessive nitrogen application."
      ],
      source: "ICAR – Madhya Pradesh agricultural profile and regional crop patterns",
      sourceUrl: ICARSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "cotton",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Malwa Plateau, Nimar Plains and Jhabua Hills; particularly suitable cotton-growing pockets",
      season: "Kharif",
      sowing:
        "Generally around the onset of monsoon. Sowing time varies by district, rainfall and cotton variety. Follow local agricultural university advisories.",
      irrigation:
        "Rainfed cotton depends on monsoon distribution. Where irrigation is available, schedule it according to soil moisture and crop stage. Ensure proper drainage.",
      fertilizers:
        "Base fertilizer application on soil testing and local recommendations. Nutrient requirements vary with soil type, variety and expected yield.",
      precautions: [
        "Grow cotton only in suitable local soil and climate conditions.",
        "Use locally recommended varieties and quality seed.",
        "Monitor sucking pests and bollworm regularly.",
        "Avoid waterlogging during heavy rainfall."
      ],
      source: "ICAR – Madhya Pradesh agricultural profile and agro-climatic information",
      sourceUrl: ICARSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "maize",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Central Narmada Valley, Malwa Plateau, Satpura Plateau and other suitable maize-growing areas",
      season: "Kharif and Rabi in suitable regions",
      sowing:
        "Kharif maize is generally sown with the onset of monsoon. Rabi maize is grown in suitable irrigated areas according to local recommendations.",
      irrigation:
        "Ensure adequate moisture during germination, flowering and grain formation. Avoid water stagnation, especially during the monsoon.",
      fertilizers:
        "Use soil-test-based nutrient management. Fertilizer requirements depend on season, hybrid, soil type and irrigation availability.",
      precautions: [
        "Select varieties or hybrids suitable for the local season.",
        "Maintain proper plant population and spacing.",
        "Monitor fall armyworm and other locally prevalent pests.",
        "Ensure good drainage during heavy rainfall."
      ],
      source: "ICAR – Madhya Pradesh agricultural profile",
      sourceUrl: ICARSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "bajra",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Gird Region, Bundelkhand and other relatively dry and suitable areas",
      season: "Kharif",
      sowing:
        "Generally with the onset of monsoon, depending on local rainfall and soil moisture. Bajra is more suitable for selected dry areas than as a uniform state-wide recommendation.",
      irrigation:
        "Usually grown under rainfed conditions. Provide protective irrigation if available during prolonged dry spells and critical growth stages.",
      fertilizers:
        "Apply nutrients according to soil testing, rainfall conditions and local agricultural university recommendations. Avoid excessive fertilizer use in low-rainfall areas.",
      precautions: [
        "Prefer locally recommended drought-tolerant varieties.",
        "Ensure timely sowing with adequate soil moisture.",
        "Maintain proper spacing and weed control.",
        "Monitor downy mildew and locally prevalent pests."
      ],
      source: "Madhya Pradesh Economic Survey – agro-climatic zones and cropping patterns",
      sourceUrl: MPESSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "sugarcane",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Suitable irrigated pockets of Narmada Valley, Malwa and other sugarcane-growing areas",
      season: "Planting season varies by region and local practice",
      sowing:
        "Planting time depends on local climate, irrigation availability and variety. Follow recommendations from the nearest Krishi Vigyan Kendra or agriculture university.",
      irrigation:
        "Sugarcane requires adequate water throughout its long growing period. Irrigation frequency should be adjusted according to soil type, rainfall and crop stage.",
      fertilizers:
        "Use soil-test-based nutrient management and local crop recommendations. Account for organic manure and nutrients supplied through other sources.",
      precautions: [
        "Use healthy, disease-free setts from reliable sources.",
        "Choose varieties recommended for the local region.",
        "Ensure proper drainage during heavy rainfall.",
        "Monitor early shoot borer and red rot."
      ],
      source: "ICAR – Madhya Pradesh agricultural profile and regional crop information",
      sourceUrl: ICARSource,
      lastVerified: new Date()
    }
  },
  {
    slug: "groundnut",
    recommendation: {
      state: "Madhya Pradesh",
      agroClimaticZone:
        "Suitable light and well-drained soils in selected regions of Madhya Pradesh",
      season: "Mainly Kharif in suitable areas",
      sowing:
        "Generally around the onset of monsoon, when sufficient soil moisture is available. Confirm suitability and sowing time with local agricultural experts.",
      irrigation:
        "Avoid waterlogging. Where irrigation is available, provide water according to soil moisture and crop growth stage, especially during flowering and pod development.",
      fertilizers:
        "Use soil-test-based nutrient management. Groundnut has specific nutrient requirements, including calcium and sulphur, which should be managed according to local soil conditions.",
      precautions: [
        "Prefer well-drained, suitable soils.",
        "Use healthy seed of locally recommended varieties.",
        "Avoid water stagnation during monsoon.",
        "Monitor leaf spots and other locally prevalent diseases."
      ],
      source: "ICAR – Madhya Pradesh agricultural profile and regional crop information",
      sourceUrl: ICARSource,
      lastVerified: new Date()
    }
  }
];

const seedMadhyaPradeshRecommendations = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for Madhya Pradesh seeding");

    for (const item of recommendations) {
      const crop = await Crop.findOne({ slug: item.slug });

      if (!crop) {
        console.log(`Crop not found: ${item.slug}`);
        continue;
      }

      const existingRecommendations = crop.regionalRecommendations || [];

      const otherStateRecommendations = existingRecommendations.filter(
        (recommendation) =>
          recommendation.state?.trim().toLowerCase() !==
          "madhya pradesh"
      );

      crop.regionalRecommendations = [
        ...otherStateRecommendations,
        item.recommendation
      ];

      await crop.save();

      console.log(`Updated Madhya Pradesh recommendation: ${item.slug}`);
    }

    console.log("Madhya Pradesh recommendations seeded successfully!");
  } catch (error) {
    console.error("Error seeding Madhya Pradesh recommendations:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedMadhyaPradeshRecommendations();

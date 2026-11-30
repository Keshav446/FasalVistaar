
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Crop = require("./models/Crop");

const crops = [
  // 1. WHEAT
  {
    name: "Wheat",
    hindi: "Gehu",
    category: "Cereal",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795889026/wheat.jpg",
    slug: "wheat",

    description:
      "Wheat is an important Rabi cereal crop grown for its nutritious grains. It is commonly used to prepare flour and other food products.",

    growingSeason: [
      "Wheat is primarily grown during the Rabi season.",
      "Sowing generally takes place from October to December, depending on the region.",
      "Harvesting usually takes place from February to April.",
    ],

    soil:
      "Wheat grows best in fertile, well-drained loamy and clay-loamy soils with good water-holding capacity. Avoid highly saline and waterlogged fields.",

    climate:
      "Wheat requires cool weather during vegetative growth and relatively warm, dry weather during grain maturity. Excessive heat during grain filling can reduce yield.",

    sowing:
      "Prepare a well-levelled and fine seedbed. Sow certified, regionally recommended seeds in rows using a seed drill. Maintain suitable row spacing and sowing depth according to the variety and local agricultural recommendations.",

    fertilizers:
      "Apply well-decomposed farmyard manure where available. Nitrogen, phosphorus and potassium should be supplied according to soil-test results and the recommended dose for the selected variety. Split nitrogen application according to crop growth stages.",

    irrigation:
      "Provide irrigation according to soil moisture and crop requirements. Crown Root Initiation (CRI), tillering, flowering and grain filling are important stages. Avoid excessive irrigation and waterlogging.",

    commonPests: [
      "Termites",
      "Aphids",
      "Armyworms",
      "Brown rust",
      "Yellow rust",
      "Loose smut",
    ],

    harvesting:
      "Harvest when the plants turn golden yellow and the grains become hard and mature. Dry the harvested crop properly before threshing and store the grain in a clean, dry and pest-free place.",
  },

  // 2. RICE
  {
    name: "Rice",
    hindi: "Dhan",
    category: "Cereal",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795889026/rice.jpg",
    slug: "rice",

    description:
      "Rice is a major food crop cultivated in many parts of India. It can be grown through transplanting or direct seeding depending on water availability and farming conditions.",

    growingSeason: [
      "Rice is mainly grown during the Kharif season.",
      "Nursery preparation and sowing generally begin with the onset of monsoon.",
      "In irrigated areas, rice may also be cultivated during other suitable seasons.",
      "Harvesting time depends on the variety and local climate.",
    ],

    soil:
      "Rice grows well in clayey, clay-loam and other soils that can retain moisture. Fields should have proper levelling and drainage facilities. Soil suitability depends on the cultivation method and variety.",

    climate:
      "Rice generally requires warm and humid conditions with sufficient water availability. Suitable temperatures and rainfall vary according to the variety and growth stage.",

    sowing:
      "Rice can be cultivated through nursery raising followed by transplanting or through direct seeding. Use certified seeds and maintain appropriate plant spacing. Prepare and level the field according to the selected cultivation method.",

    fertilizers:
      "Use farmyard manure and balanced fertilizers based on soil testing. Nitrogen, phosphorus and potassium requirements vary with soil fertility, variety and cultivation method. Split nitrogen application according to recommended crop stages.",

    irrigation:
      "Maintain suitable soil moisture throughout crop growth. Transplanted rice often requires shallow water during selected stages, but continuous flooding is not always necessary. Avoid prolonged water stress during flowering and grain formation.",

    commonPests: [
      "Yellow stem borer",
      "Leaf folder",
      "Brown planthopper",
      "Gall midge",
      "Rice hispa",
      "Blast disease",
      "Sheath blight",
      "Bacterial leaf blight",
    ],

    harvesting:
      "Harvest when most grains have matured and the panicles turn golden yellow. Drain the field before harvesting where appropriate. Thresh and dry the grains properly before safe storage.",
  },

  // 3. MUSTARD
  {
    name: "Mustard",
    hindi: "Sarson",
    category: "Oilseed",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795889025/mustard.jxl",
    slug: "mustard",

    description:
      "Mustard is an important Rabi oilseed crop grown for its seeds, which are used to produce edible oil and other food products.",

    growingSeason: [
      "Mustard is primarily cultivated during the Rabi season.",
      "Sowing generally takes place from October to November.",
      "Harvesting usually takes place from February to March, depending on the variety and region.",
    ],

    soil:
      "Mustard grows well in well-drained loamy, sandy-loam and clay-loam soils. Avoid waterlogged fields. Proper drainage and suitable soil fertility support healthy crop growth.",

    climate:
      "Mustard generally prefers cool and dry weather during vegetative growth. Relatively dry conditions during maturity are beneficial. High temperatures during flowering and seed formation can affect productivity.",

    sowing:
      "Prepare a fine and well-levelled seedbed. Sow certified seeds in rows at a shallow depth using a suitable seed drill. Maintain recommended spacing and avoid overcrowding.",

    fertilizers:
      "Apply well-decomposed organic manure where available. Use nitrogen, phosphorus, potassium and sulphur according to soil-test results and local agricultural recommendations. Split nitrogen application where recommended.",

    irrigation:
      "Mustard generally requires limited but timely irrigation. Important stages include flowering and siliqua (pod) development. Avoid excessive irrigation and waterlogging.",

    commonPests: [
      "Mustard aphid",
      "Painted bug",
      "Mustard sawfly",
      "Diamondback moth",
      "Alternaria blight",
      "White rust",
      "Downy mildew",
    ],

    harvesting:
      "Harvest when most siliquae turn yellowish and seeds develop their characteristic colour. Avoid excessive delay because mature pods may shatter. Dry the harvested plants and thresh carefully.",
  },

  // 4. COTTON
  {
    name: "Cotton",
    hindi: "Kapas",
    category: "Cash Crop",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795889026/cotton.jpg",
    slug: "cotton",

    description:
      "Cotton is an important commercial fibre crop used in the textile industry. It requires proper crop management, pest monitoring and suitable water management.",

    growingSeason: [
      "Cotton is mainly grown during the Kharif season in rainfed regions.",
      "Sowing generally takes place around the onset of monsoon.",
      "Irrigated cotton may have different planting windows depending on the region.",
      "Harvesting takes place in multiple pickings as cotton bolls mature.",
    ],

    soil:
      "Cotton grows well in deep, fertile and well-drained black cotton soils and suitable loamy soils. The soil should provide adequate moisture retention while allowing excess water to drain.",

    climate:
      "Cotton requires warm temperatures, sufficient sunlight and a relatively long frost-free growing period. Dry weather during boll opening and harvesting is beneficial.",

    sowing:
      "Prepare the field properly and use certified seeds of a variety or hybrid recommended for the region. Sow at the locally recommended spacing and depth. Maintain appropriate plant population and avoid waterlogging.",

    fertilizers:
      "Apply farmyard manure where available. Fertilizer requirements depend on the cotton variety, soil fertility and irrigation conditions. Apply nitrogen, phosphorus and potassium based on soil testing and local recommendations.",

    irrigation:
      "Provide irrigation according to soil moisture and crop growth. Flowering, boll formation and boll development are important stages. Avoid waterlogging and excessive irrigation.",

    commonPests: [
      "Pink bollworm",
      "American bollworm",
      "Whitefly",
      "Aphids",
      "Jassids",
      "Thrips",
      "Cotton leaf curl disease",
      "Bacterial blight",
    ],

    harvesting:
      "Harvest cotton when the bolls open fully and the fibre becomes dry. Pick mature cotton in multiple rounds. Keep harvested cotton clean and dry to maintain fibre quality.",
  },

  // 5. MAIZE
  {
    name: "Maize",
    hindi: "Makka",
    category: "Cereal",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795878706/maize.jpg",
    slug: "maize",

    description:
      "Maize is a versatile cereal crop used for food, animal feed and industrial purposes. It can be cultivated during different seasons depending on irrigation and regional climate.",

    growingSeason: [
      "Maize is commonly grown during the Kharif season.",
      "It can also be cultivated during Rabi and summer seasons in suitable irrigated regions.",
      "Sowing and harvesting schedules depend on the selected variety and local climate.",
    ],

    soil:
      "Maize grows well in fertile, well-drained loamy and sandy-loam soils. It requires adequate soil moisture and does not tolerate prolonged waterlogging.",

    climate:
      "Maize prefers warm weather with adequate sunlight and moderate moisture. Very high temperatures and moisture stress during flowering and grain filling can reduce yield.",

    sowing:
      "Prepare a fine seedbed and sow certified seeds in rows. Use a seed drill or suitable planting method. Maintain recommended plant spacing and sowing depth according to the variety.",

    fertilizers:
      "Apply organic manure where available. Maize requires balanced nutrition, particularly nitrogen. Apply nitrogen, phosphorus and potassium according to soil-test results and regional recommendations. Split nitrogen application as advised.",

    irrigation:
      "Maintain adequate soil moisture during crop growth. Important stages include knee-high growth, tasseling, silking and grain filling. Avoid waterlogging, especially during early growth.",

    commonPests: [
      "Fall armyworm",
      "Stem borer",
      "Shoot fly",
      "Aphids",
      "Turcicum leaf blight",
      "Maydis leaf blight",
      "Post-flowering stalk rot",
    ],

    harvesting:
      "Harvest when the husks turn dry and the kernels become hard. Allow cobs to dry properly before shelling. Dry the grains to a safe moisture level before storage.",
  },

  // 6. BAJRA
  {
    name: "Bajra",
    hindi: "Pearl Millet",
    category: "Millet",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795889026/bajra.jpg",
    slug: "bajra",

    description:
      "Bajra, also known as pearl millet, is a drought-tolerant cereal crop suitable for dry and semi-arid regions. It is an important source of food and animal fodder.",

    growingSeason: [
      "Bajra is mainly cultivated during the Kharif season.",
      "Sowing generally takes place with the onset of monsoon, commonly during June and July.",
      "Harvesting usually takes place during September and October, depending on the variety and region.",
    ],

    soil:
      "Bajra can grow in sandy, sandy-loam and light-textured soils. It performs well in relatively low-fertility conditions but requires proper drainage. Avoid prolonged waterlogging.",

    climate:
      "Bajra is well suited to hot and dry climates. It tolerates drought better than many other cereal crops. Adequate moisture during establishment and flowering supports better production.",

    sowing:
      "Prepare the field with suitable tillage and sow certified seeds in rows after the onset of monsoon. Maintain recommended spacing and seed depth. Use varieties or hybrids suitable for the local rainfall conditions.",

    fertilizers:
      "Apply well-decomposed farmyard manure where available. Fertilizer application should be based on soil testing, rainfall conditions and the selected variety. Avoid excessive nitrogen, particularly under low-rainfall conditions.",

    irrigation:
      "Bajra is generally grown under rainfed conditions. Provide protective irrigation when necessary, especially during flowering and grain development. Avoid excessive watering.",

    commonPests: [
      "Shoot fly",
      "Stem borer",
      "White grubs",
      "Downy mildew",
      "Ergot",
      "Smut disease",
      "Rust",
    ],

    harvesting:
      "Harvest when the earheads become mature and the grains harden. Cut the earheads or plants depending on the harvesting method. Dry the earheads properly before threshing and storage.",
  },

  // 7. SUGARCANE
  {
    name: "Sugarcane",
    hindi: "Ganna",
    category: "Cash Crop",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795889027/sugarcane.jpg",
    slug: "sugarcane",

    description:
      "Sugarcane is a long-duration commercial crop mainly cultivated for sugar production, jaggery and other industrial products. It requires careful management of nutrients and irrigation.",

    growingSeason: [
      "Sugarcane is a long-duration crop and can be planted in different seasons depending on the region.",
      "Common planting seasons include autumn, spring and special regional planting windows.",
      "The crop generally takes around 10 to 18 months to mature, depending on the variety and growing conditions.",
    ],

    soil:
      "Sugarcane grows well in deep, fertile, well-drained loamy and clay-loamy soils. The soil should have good water-holding capacity and sufficient depth for root development.",

    climate:
      "Sugarcane requires a warm and humid climate with adequate sunlight and a long growing period. Moderate dry conditions during maturity can help improve sugar accumulation.",

    sowing:
      "Prepare the field thoroughly and plant healthy, disease-free sugarcane setts from recommended varieties. Plant the setts in properly prepared furrows at the locally recommended spacing and depth.",

    fertilizers:
      "Apply well-decomposed farmyard manure where available. Sugarcane has a high nutrient requirement, so apply nitrogen, phosphorus and potassium according to soil-test results and the recommended schedule for the region. Split nitrogen application during crop growth.",

    irrigation:
      "Sugarcane requires regular moisture, especially during germination, tillering and grand growth stages. Adjust irrigation according to rainfall, soil type and crop stage. Avoid prolonged waterlogging and use mulching or suitable water-saving methods where practical.",

    commonPests: [
      "Early shoot borer",
      "Top shoot borer",
      "Internode borer",
      "Pyrilla",
      "White grubs",
      "Red rot",
      "Smut",
      "Wilt disease",
    ],

    harvesting:
      "Harvest when the canes reach physiological maturity and the crop develops suitable sugar content. Cut the canes close to the ground and transport them for processing as soon as practical after harvesting.",
  },

  // 8. GROUNDNUT
  {
    name: "Groundnut",
    hindi: "Moongfali",
    category: "Oilseed",
    image: "https://res.cloudinary.com/yamd18m3/image/upload/v1795889025/groundnut.jpg",
    slug: "groundnut",

    description:
      "Groundnut is an important oilseed and legume crop. Its seeds are used for edible oil, food products and animal feed. The crop develops its pods underground.",

    growingSeason: [
      "Groundnut is commonly cultivated during the Kharif season under rainfed conditions.",
      "Sowing generally takes place with the onset of monsoon.",
      "In suitable irrigated regions, groundnut can also be grown during Rabi or summer seasons.",
      "Crop duration depends on the variety and growing conditions.",
    ],

    soil:
      "Groundnut grows best in well-drained sandy-loam and loamy soils that allow easy penetration of pegs and development of underground pods. Avoid heavy, compact and waterlogged soils. A loose soil structure supports better pod formation and harvesting.",

    climate:
      "Groundnut prefers warm temperatures, good sunlight and moderate rainfall. Adequate soil moisture is important during flowering, pegging and pod development. Prolonged waterlogging and drought can affect pod formation.",

    sowing:
      "Prepare a loose and well-levelled seedbed. Use healthy, certified seeds of a locally recommended variety. Sow at a suitable depth and spacing. Avoid damaging the seed coat while shelling and handling seeds. Ensure good soil moisture during germination.",

    fertilizers:
      "Apply well-decomposed farmyard manure where available. Groundnut requires balanced nutrition, particularly phosphorus, potassium, calcium and sulphur. Apply fertilizers and gypsum where recommended according to soil-test results and local agricultural guidance. Avoid excessive nitrogen application.",

    irrigation:
      "Groundnut generally requires adequate moisture during flowering, pegging, pod formation and pod filling. Provide irrigation when rainfall is insufficient. Avoid excessive irrigation and waterlogging, particularly during the later stages of crop growth.",

    commonPests: [
      "Leaf miner",
      "Tobacco caterpillar",
      "Aphids",
      "Thrips",
      "White grubs",
      "Termites",
      "Tikka leaf spot",
      "Rust",
      "Collar rot",
      "Stem rot",
    ],

    harvesting:
      "Harvest when the plants show maturity symptoms such as yellowing leaves and mature pods. Check pod maturity before harvesting. Dig the plants carefully to avoid leaving pods in the soil. Dry the pods properly before storage and maintain suitable storage conditions to prevent fungal growth.",
  },
];

const seedCrops = async () => {
  try {
    await connectDB();

    for (const crop of crops) {
      await Crop.findOneAndUpdate(
        { slug: crop.slug },
        { $set: crop },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );

      console.log(`Updated: ${crop.name}`);
    }

    console.log("\nAll 8 crops seeded successfully!");
    console.log("General farming information updated.");
    console.log("Existing regional recommendations preserved.");
  } catch (error) {
    console.error("Error seeding crops:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCrops();

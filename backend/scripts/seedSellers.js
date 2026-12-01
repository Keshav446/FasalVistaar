// Adds / refreshes demo Seller shops and stock linked to ShopProduct records:
//   node scripts/seedSellers.js
// Never deletes anything and never overwrites existing User accounts.
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const Seller = require("../models/Seller");
const ShopProduct = require("../models/ShopProduct");
const User = require("../models/User");

const sellersData = [
  {
    ownerEmail: "demo.seller.jaipur@fasalvistaar.local",
    ownerName: "Rameshwar Sharma",
    name: "Kisan Seva Krishi Kendra",
    area: "Muhana, Jaipur",
    address: "Shop 12, Krishi Upaj Mandi Road, Muhana, Jaipur, Rajasthan",
    phone: "+91 98290 11201",
    rating: 4.6,
    verified: true,
    location: { lat: 26.8095, lng: 75.7662 },
    stockItems: [
      { productName: "Urea (46% N)", brand: "IFFCO", price: 266, quantity: 140 },
      { productName: "DAP (18-46-0)", brand: "Coromandel", price: 1350, quantity: 65 },
      { productName: "Single Super Phosphate – SSP (0-16-0)", brand: "Coromandel", price: 560, quantity: 80 },
      { productName: "NPK 10-26-26", brand: "IFFCO", price: 1470, quantity: 45 },
      { productName: "Mustard Seed RH-749", brand: "NSC", price: 520, quantity: 90 },
      { productName: "Wheat Seed HD-2967", brand: "NSC", price: 2000, quantity: 55 },
      { productName: "Zinc Sulphate (21% Zn)", brand: "Coromandel", price: 450, quantity: 35 },
    ],
  },
  {
    ownerEmail: "demo.seller.sikar@fasalvistaar.local",
    ownerName: "Mahendra Choudhary",
    name: "Annadata Agro & Irrigation",
    area: "Piprali Circle, Sikar",
    address: "Plot 4, Station Road, Piprali Circle, Sikar, Rajasthan",
    phone: "+91 94140 22304",
    rating: 4.5,
    verified: true,
    location: { lat: 27.6094, lng: 75.1398 },
    stockItems: [
      { productName: "Drip Irrigation Kit (1 acre)", brand: "Jain", price: 24500, quantity: 12 },
      { productName: "Inline Drip Kit (1 acre)", brand: "Netafim", price: 31000, quantity: 8 },
      { productName: "Economy Drip Kit (0.5 acre)", brand: "Finolex", price: 12400, quantity: 15 },
      { productName: "Sprinkler Set (10 nozzles)", brand: "Finolex", price: 9800, quantity: 20 },
      { productName: "Mini Sprinkler Set (12 nozzles)", brand: "Jain", price: 7200, quantity: 18 },
      { productName: "Bajra Seed HHB 67 Improved", brand: "NSC", price: 340, quantity: 75 },
      { productName: "Chickpea Seed Pusa 372", brand: "NSC", price: 2850, quantity: 30 },
    ],
  },
  {
    ownerEmail: "demo.seller.alwar@fasalvistaar.local",
    ownerName: "Sunita Devi Jat",
    name: "Bhumi Organic & Beej Bhandar",
    area: "Behror Road, Alwar",
    address: "Near Bus Stand, Behror Road, Alwar, Rajasthan",
    phone: "+91 98281 33409",
    rating: 4.3,
    verified: true,
    location: { lat: 27.553, lng: 76.6346 },
    stockItems: [
      { productName: "Vermicompost (organic manure)", brand: "Krishi Organics", price: 450, quantity: 110 },
      { productName: "Neem Cake Fertilizer", brand: "Krishi Organics", price: 780, quantity: 60 },
      { productName: "Bio NPK Liquid Mix", brand: "GreenGro", price: 780, quantity: 25 },
      { productName: "Mustard Seed Pusa Bold", brand: "NSC", price: 460, quantity: 50 },
      { productName: "Wheat Seed DBW-187", brand: "NSC", price: 2150, quantity: 40 },
      { productName: "Boron 20%", brand: "Coromandel", price: 320, quantity: 45 },
    ],
  },
  {
    ownerEmail: "demo.seller.ludhiana@fasalvistaar.local",
    ownerName: "Harpreet Singh Gill",
    name: "Malwa Farm Inputs & Pumps",
    area: "Gill Road, Ludhiana",
    address: "Gill Road Grain Market, Ludhiana, Punjab",
    phone: "+91 98140 44512",
    rating: 4.7,
    verified: true,
    location: { lat: 30.8712, lng: 75.8476 },
    stockItems: [
      { productName: "Urea (46% N)", brand: "IFFCO", price: 266, quantity: 200 },
      { productName: "NPK 12-32-16", brand: "IFFCO", price: 1450, quantity: 70 },
      { productName: "Muriate of Potash – MOP (0-0-60)", brand: "IPL", price: 1800, quantity: 50 },
      { productName: "Rice Seed Pusa Basmati 1121", brand: "NSC", price: 1100, quantity: 85 },
      { productName: "Rice Seed PR-126", brand: "NSC", price: 650, quantity: 95 },
      { productName: "Solar Water Pump 3 HP DC", brand: "Shakti", price: 210000, quantity: 4 },
    ],
  },
  {
    ownerEmail: "demo.seller.kota@fasalvistaar.local",
    ownerName: "Vinod Kumar Verma",
    name: "Desi Beej & Kheti Kendra",
    area: "Chhawani, Kota",
    address: "Chhawani Main Market, Kota, Rajasthan",
    phone: "+91 94142 55618",
    rating: 3.9,
    verified: false,
    location: { lat: 25.1636, lng: 75.8406 },
    stockItems: [
      { productName: "Wheat Seed HD-3086", brand: "NSC", price: 2100, quantity: 35 },
      { productName: "Wheat Seed – Loose (uncertified)", brand: "Local", price: 1120, quantity: 60 },
      { productName: "Ammonium Sulphate (20.6% N)", brand: "FACT", price: 950, quantity: 40 },
      { productName: "NPK 20-20-0-13", brand: "IFFCO", price: 1250, quantity: 55 },
      { productName: "Drip Lateral Roll 16 mm (400 m)", brand: "Jain", price: 4800, quantity: 22 },
      { productName: "Rain Gun Sprinkler (1.5 inch)", brand: "Kisan Kraft", price: 6500, quantity: 10 },
      { productName: "Solar Water Pump 5 HP DC", brand: "Shakti", price: 320000, quantity: 2 },
    ],
  },
];

async function getOrCreateDemoOwner(entry) {
  let user = await User.findOne({ email: entry.ownerEmail });
  if (user) return user;

  // `User.location` is a String in `models/User.js`
  user = await User.create({
    name: entry.ownerName,
    email: entry.ownerEmail,
    password: `DemoSeller#${Math.random().toString(36).slice(2, 12)}!1A`,
    phone: entry.phone,
    location: entry.area,
    businessName: entry.name,
    role: "seller",
  });
  return user;
}

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const allProducts = await ShopProduct.find({}).lean();
  const productMap = new Map(
    allProducts.map((p) => [`${p.name.toLowerCase()}::${p.brand.toLowerCase()}`, p])
  );

  let upserted = 0;
  let modified = 0;
  const missingProducts = [];

  for (const entry of sellersData) {
    const ownerUser = await getOrCreateDemoOwner(entry);
    const stock = [];

    for (const item of entry.stockItems) {
      const key = `${item.productName.toLowerCase()}::${item.brand.toLowerCase()}`;
      const match = productMap.get(key);

      if (!match) {
        missingProducts.push(`${item.productName} (${item.brand})`);
        continue;
      }

      stock.push({
        product: match._id,
        price: item.price ?? match.price,
        quantity: item.quantity,
      });
    }

    const sellerDoc = {
      owner: ownerUser._id,
      name: entry.name,
      area: entry.area,
      address: entry.address,
      phone: entry.phone,
      rating: entry.rating,
      verified: entry.verified,
      location: entry.location,
      stock,
    };

    const res = await Seller.updateOne(
      { name: entry.name },
      { $set: sellerDoc },
      { upsert: true, runValidators: true }
    );

    upserted += res.upsertedCount || 0;
    modified += res.modifiedCount || 0;
  }

  console.log(
    `Sellers ready: ${upserted} added, ${modified} updated (${sellersData.length} sellers processed).`
  );
  if (missingProducts.length) {
    console.log("Skipped products not found in ShopProduct:", [
      ...new Set(missingProducts),
    ]);
  }

  await mongoose.disconnect();
})().catch((e) => {
  console.error("Seller seed failed:", e.message);
  process.exit(1);
});
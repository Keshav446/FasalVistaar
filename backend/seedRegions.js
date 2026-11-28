
require("dotenv").config();

const mongoose = require("mongoose");
const Region = require("./models/Region");

const regions = [
  // 28 States
  { state: "Andhra Pradesh", stateCode: "AP", type: "State" },
  { state: "Arunachal Pradesh", stateCode: "AR", type: "State" },
  { state: "Assam", stateCode: "AS", type: "State" },
  { state: "Bihar", stateCode: "BR", type: "State" },
  { state: "Chhattisgarh", stateCode: "CG", type: "State" },
  { state: "Goa", stateCode: "GA", type: "State" },
  { state: "Gujarat", stateCode: "GJ", type: "State" },
  { state: "Haryana", stateCode: "HR", type: "State" },
  { state: "Himachal Pradesh", stateCode: "HP", type: "State" },
  { state: "Jharkhand", stateCode: "JH", type: "State" },
  { state: "Karnataka", stateCode: "KA", type: "State" },
  { state: "Kerala", stateCode: "KL", type: "State" },
  { state: "Madhya Pradesh", stateCode: "MP", type: "State" },
  { state: "Maharashtra", stateCode: "MH", type: "State" },
  { state: "Manipur", stateCode: "MN", type: "State" },
  { state: "Meghalaya", stateCode: "ML", type: "State" },
  { state: "Mizoram", stateCode: "MZ", type: "State" },
  { state: "Nagaland", stateCode: "NL", type: "State" },
  { state: "Odisha", stateCode: "OD", type: "State" },
  { state: "Punjab", stateCode: "PB", type: "State" },
  { state: "Rajasthan", stateCode: "RJ", type: "State" },
  { state: "Sikkim", stateCode: "SK", type: "State" },
  { state: "Tamil Nadu", stateCode: "TN", type: "State" },
  { state: "Telangana", stateCode: "TS", type: "State" },
  { state: "Tripura", stateCode: "TR", type: "State" },
  { state: "Uttar Pradesh", stateCode: "UP", type: "State" },
  { state: "Uttarakhand", stateCode: "UK", type: "State" },
  { state: "West Bengal", stateCode: "WB", type: "State" },

  // 8 Union Territories
  { state: "Andaman and Nicobar Islands", stateCode: "AN", type: "Union Territory" },
  { state: "Chandigarh", stateCode: "CH", type: "Union Territory" },
  { state: "Dadra and Nagar Haveli and Daman and Diu", stateCode: "DH", type: "Union Territory" },
  { state: "Delhi", stateCode: "DL", type: "Union Territory" },
  { state: "Jammu and Kashmir", stateCode: "JK", type: "Union Territory" },
  { state: "Ladakh", stateCode: "LA", type: "Union Territory" },
  { state: "Lakshadweep", stateCode: "LD", type: "Union Territory" },
  { state: "Puducherry", stateCode: "PY", type: "Union Territory" },
];

const seedRegions = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const region of regions) {
      await Region.findOneAndUpdate(
        { stateCode: region.stateCode },
        { $set: region },
        { upsert: true, new: true }
      );
    }

    console.log("All 36 Indian regions seeded successfully!");
  } catch (error) {
    console.error("Region Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

seedRegions();

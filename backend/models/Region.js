
const mongoose = require("mongoose");

const regionSchema = new mongoose.Schema(
  {
    state: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    stateCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["State", "Union Territory"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Region = mongoose.model("Region", regionSchema);

module.exports = Region;

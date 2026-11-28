
const Region = require("../models/Region");

const getAllStates = async (req, res) => {
  try {
    const regions = await Region.find()
      .select("state stateCode type -_id")
      .sort({ state: 1 });

    return res.status(200).json({
      success: true,
      count: regions.length,
      data: regions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch states",
      error: error.message,
    });
  }
};

module.exports = {
  getAllStates,
};


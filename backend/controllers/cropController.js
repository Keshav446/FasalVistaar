
const Crop = require("../models/Crop");

// GET all crops
const getAllCrops = async (req, res) => {
    try {
        const { search, category } = req.query;

        const filter = {};

        // Search by crop name or Hindi name
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: escapedSearch, $options: "i" } },
                { hindi: { $regex: escapedSearch, $options: "i" } },
            ];
        }

        // Filter by category
        if (category) {
            filter.category = category;
        }

        const crops = await Crop.find(filter)
            .select("name hindi category image slug")
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: crops.length,
            data: crops,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch crops",
            error: error.message,
        });
    }
};

// GET single crop by slug

const getCropBySlug = async (req, res) => {
    console.log("UPDATED CROP CONTROLLER HIT!");
    console.log("Query Parameters:", req.query);
    try {
        const { slug } = req.params;
        const { state } = req.query;

        const crop = await Crop.findOne({ slug });
        console.log("Regional Recommendations:", crop?.regionalRecommendations);
        if (!crop) {
            return res.status(404).json({
                success: false,
                message: "Crop not found",
            });
        }

        let regionalRecommendation = null;

        if (state) {
            const recommendations = crop.regionalRecommendations || [];

            regionalRecommendation = recommendations.find(
                (item) =>
                    item.state?.trim().toLowerCase() ===
                    state.trim().toLowerCase()
            );
        }

        return res.status(200).json({
            success: true,
            data: {
                ...crop.toObject(),
                regionalRecommendation,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch crop details",
            error: error.message,
        });
    }
};


module.exports = {
    getAllCrops,
    getCropBySlug,
};

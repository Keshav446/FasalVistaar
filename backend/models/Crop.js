
const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        hindi: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            enum: ["Cereal", "Oilseed", "Cash Crop", "Millet"],
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        image: {
            type: String,
            default: "",
        },

        description: {
            type: String,
            default: "",
        },

        growingSeason: {
            type: [String],
            default: [],
        },

        soil: {
            type: String,
            default: "",
        },

        climate: {
            type: String,
            default: "",
        },

        sowing: {
            type: String,
            default: "",
        },

        irrigation: {
            type: String,
            default: "",
        },

        fertilizers: {
            type: String,
            default: "",
        },

        commonPests: {
            type: [String],
            default: [],
        },

        harvesting: {
            type: String,
            default: "",
        },
        regionalRecommendations: [
            {
                state: {
                    type: String,
                    trim: true,
                },

                district: {
                    type: String,
                    trim: true,
                },

                agroClimaticZone: {
                    type: String,
                    trim: true,
                },

                season: {
                    type: String,
                    trim: true,
                },

                sowing: {
                    type: String,
                    trim: true,
                },

                irrigation: {
                    type: String,
                    trim: true,
                },

                fertilizers: {
                    type: String,
                    trim: true,
                },

                precautions: [
                    {
                        type: String,
                    },
                ],

                source: {
                    type: String,
                    trim: true,
                },

                sourceUrl: {
                    type: String,
                    trim: true,
                },

                lastVerified: {
                    type: Date,
                },
            },
        ],
    },

    {
        timestamps: true,
    }
);

const Crop = mongoose.model("Crop", cropSchema);

module.exports = Crop;

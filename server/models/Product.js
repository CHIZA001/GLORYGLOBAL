const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        productCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },

        productName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        supplier: {
            type: String,
            trim: true,
            default: ""
        },

        brand: {
            type: String,
            trim: true,
            default: ""
        },

        size: {
            type: String,
            trim: true,
            default: ""
        },

        model: {
            type: String,
            trim: true,
            default: ""
        },

        partNumber: {
            type: String,
            trim: true,
            default: ""
        },

        specifications: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },

        costPrice: {
            type: Number,
            required: true,
            min: 0
        },

        sellingPrice: {
            type: Number,
            required: true,
            min: 0
        },

        quantity: {
            type: Number,
            default: 0,
            min: 0
        },

        lowStockLevel: {
            type: Number,
            default: 5,
            min: 0
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);
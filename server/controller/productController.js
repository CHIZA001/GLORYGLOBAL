const Product = require("../models/Product");
const ProductCounter = require("../models/ProductCounter");

// GENERATE PRODUCT CODE PREFIX
const generateProductPrefix = (productName) => {
    const words = productName
        .toUpperCase()
        .replace(/[^A-Z0-9\s]/g, "")
        .trim()
        .split(/\s+/);

    if (words.length === 1) {
        return words[0].substring(0, 4);
    }

    return words[0].charAt(0) + words[1].substring(0, 3);
};
// CREATE PRODUCT
const createProduct = async (req, res) => {
    try {
        const {
            productName,
            category,
            supplier,
            brand,
            size,
            model,
            partNumber,
            specifications,
            costPrice,
            sellingPrice,
            quantity,
            lowStockLevel,
            description
        } = req.body;

        // VALIDATE REQUIRED FIELDS
        if (
            !productName ||
            !category ||
            costPrice === undefined ||
            sellingPrice === undefined
        ) {
            return res.status(400).json({
                message: "Please provide product name, category, cost price and selling price."
            });
        }

        // GENERATE PRODUCT CODE
        const prefix = generateProductPrefix(productName);

        const counter = await ProductCounter.findOneAndUpdate(
            { prefix },
            { $inc: { sequence: 1 } },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        const productCode = `GLG-${prefix}-${String(counter.sequence).padStart(4, "0")}`;

        // CREATE PRODUCT
        const product = await Product.create({
            productCode,
            productName,
            category,
            supplier: supplier || "",
            brand: brand || "",
            size: size || "",
            model: model || "",
            partNumber: partNumber || "",
            specifications: specifications || {},
            costPrice: Number(costPrice),
            sellingPrice: Number(sellingPrice),
            quantity: Number(quantity ?? 0),
            lowStockLevel: Number(lowStockLevel ?? 5),
            description: description || ""
        });

        return res.status(201).json({
            message: "Product created successfully",
            product
        });

    } catch (error) {
        console.error("Create Product Error:", error);

        return res.status(500).json({
            message: "Failed to create product",
            error: error.message
        });
    }
};


// Get all products
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            count: products.length,
            products
        });

    } catch (error) {
        console.error("Error fetching products:", error);

        res.status(500).json({
            message: "Server error while fetching products"
        });
    }
};


// Get product by product code
const getProductByCode = async (req, res) => {
    try {
        const { productCode } = req.params;

        const product = await Product.findOne({ productCode });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            product
        });

    } catch (error) {
        console.error("Error fetching product:", error);

        res.status(500).json({
            message: "Server error while fetching product"
        });
    }
};


// Update product
const updateProduct = async (req, res) => {
    try {
        const { productCode } = req.params;

        const product = await Product.findOne({ productCode });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const {
            productName,
            category,
            supplier,
            costPrice,
            sellingPrice,
            lowStockLevel,
            description
        } = req.body;

        if (productName !== undefined) {
            product.productName = productName;
        }

        if (category !== undefined) {
            product.category = category;
        }

        if (supplier !== undefined) {
            product.supplier = supplier;
        }

        if (costPrice !== undefined) {
            product.costPrice = costPrice;
        }

        if (sellingPrice !== undefined) {
            product.sellingPrice = sellingPrice;
        }

        if (lowStockLevel !== undefined) {
            product.lowStockLevel = lowStockLevel;
        }

        if (description !== undefined) {
            product.description = description;
        }

        await product.save();

        res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        console.error("Error updating product:", error);

        res.status(500).json({
            message: "Server error while updating product"
        });
    }
};


// Delete product
const deleteProduct = async (req, res) => {
    try {
        const { productCode } = req.params;

        const product = await Product.findOneAndDelete({ productCode });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully",
            product
        });

    } catch (error) {
        console.error("Error deleting product:", error);

        res.status(500).json({
            message: "Server error while deleting product"
        });
    }
};


// Export controller functions
module.exports = {
    createProduct,
    getAllProducts,
    getProductByCode,
    updateProduct,
    deleteProduct
};
require("dotenv").config();

const mongoose = require("mongoose");
const cors = require("cors");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 5000;
const path = require("path");

// IMPORT ROUTES
const staffRoutes = require("./routes/staffRoutes");
const productRoutes = require("./routes/productRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const salesRoutes = require("./routes/salesRoutes");
const reportRoutes = require("./routes/reportRoutes");

// MIDDLEWARE
app.use(express.json());
app.use(cors());

// SERVE FRONTEND
app.use(express.static(path.join(__dirname, "../public")));

// STAFF ROUTES
app.use("/api/staff", staffRoutes);

// PRODUCT ROUTES
app.use("/api/products", productRoutes);

// INVENTORY ROUTES
app.use("/api/inventory", inventoryRoutes);

// SALES ROUTES
app.use("/api/sales", salesRoutes);

// REPORT ROUTES
app.use("/api/reports", reportRoutes);

// HOME ROUTE
app.get("/", (req, res) => {
    res.send(
        "Welcome to Glory Global Merchandise Inventory Management System"
    );
});

// CONNECT TO MONGODB ATLAS
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Connected to MongoDB Atlas");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection error:", err.message);
    });
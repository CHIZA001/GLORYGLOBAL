const express = require("express");
const router = express.Router();

const {
    createSale,
    getAllSales,
    getSaleBySaleNumber,
    addSalePayment,
    getSalesSummary
} = require("../controller/salesController");

// CREATE SALE
router.post("/", createSale);

// GET ALL SALES
router.get("/", getAllSales);

// GET SALES SUMMARY
router.get("/summary", getSalesSummary);

// GET INDIVIDUAL SALE
router.get("/:saleNumber", getSaleBySaleNumber);

// RECORD ADDITIONAL PAYMENT
router.post("/:saleNumber/payments", addSalePayment);

module.exports = router;

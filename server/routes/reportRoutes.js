const express = require("express");

const {
    generateInventoryPdf
} = require("../controller/reportController");

const router = express.Router();

// GENERATE INVENTORY PDF REPORT
router.get("/inventory/pdf", generateInventoryPdf);

module.exports = router;
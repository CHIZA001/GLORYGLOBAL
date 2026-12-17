const PDFDocument = require("pdfkit");
const InventoryTransaction = require("../models/inventoryTransaction");

// GENERATE INVENTORY REPORT AS PDF
const generateInventoryPdf = async (req, res) => {
    try {
        const {
            type = "ALL",
            startDate,
            endDate,
            search = ""
        } = req.query;

        // VALIDATE TRANSACTION TYPE
        const allowedTypes = ["ALL", "IN", "OUT", "ADJUSTMENT"];

        const selectedType = type.toUpperCase();

        if (!allowedTypes.includes(selectedType)) {
            return res.status(400).json({
                message: "Invalid transaction type."
            });
        }

        // VALIDATE DATE FORMAT
        const parseDate = (value, endOfDay = false) => {
            if (!value) return null;

            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                throw new Error("Invalid date format.");
            }

            const time = endOfDay
                ? "23:59:59.999"
                : "00:00:00.000";

            const date = new Date(
                `${value}T${time}+01:00`
            );

            if (Number.isNaN(date.getTime())) {
                throw new Error("Invalid date supplied.");
            }

            return date;
        };

        const start = parseDate(startDate);
        const end = parseDate(endDate, true);

        if (start && end && start > end) {
            return res.status(400).json({
                message: "Start date cannot be after end date."
            });
        }

        // BUILD DATABASE FILTER
        const filter = {};

        if (selectedType !== "ALL") {
            filter.transactionType = selectedType;
        }

        if (start || end) {
            filter.createdAt = {};

            if (start) {
                filter.createdAt.$gte = start;
            }

            if (end) {
                filter.createdAt.$lte = end;
            }
        }

        // FETCH INVENTORY TRANSACTIONS
        let transactions = await InventoryTransaction.find(filter)
            .populate("product", "productCode productName")
            .sort({ createdAt: -1 })
            .lean();

        // SEARCH PRODUCT, CODE, REASON OR STAFF
        if (search.trim()) {
            const searchValue = search.trim().toLowerCase();

            transactions = transactions.filter((transaction) => {
                const productName =
                    transaction.product?.productName || "";

                const productCode =
                    transaction.product?.productCode || "";

                const reason =
                    transaction.reason || "";

                const performedBy =
                    transaction.performedBy || "";

                return (
                    productName.toLowerCase().includes(searchValue) ||
                    productCode.toLowerCase().includes(searchValue) ||
                    reason.toLowerCase().includes(searchValue) ||
                    performedBy.toLowerCase().includes(searchValue)
                );
            });
        }

        // CALCULATE REPORT TOTALS
        const totalStockIn = transactions
            .filter(item => item.transactionType === "IN")
            .reduce((total, item) => total + item.quantity, 0);

        const totalStockOut = transactions
            .filter(item => item.transactionType === "OUT")
            .reduce((total, item) => total + item.quantity, 0);

        const totalAdjustments = transactions
            .filter(item => item.transactionType === "ADJUSTMENT")
            .length;

        // CREATE PDF
        const doc = new PDFDocument({
            size: "A4",
            layout: "landscape",
            margins: {
                top: 35,
                bottom: 35,
                left: 30,
                right: 30
            }
        });

        const filename = `GLG-Inventory-Report-${Date.now()}.pdf`;

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}"`
        );

        doc.pipe(res);

        // PDF TITLE
        doc
            .fontSize(20)
            .fillColor("#12372a")
            .text("GLORY GLOBAL MERCHANDISE", {
                align: "center"
            });

        doc
            .moveDown(0.4)
            .fontSize(14)
            .fillColor("#333333")
            .text("INVENTORY TRANSACTION REPORT", {
                align: "center"
            });

        doc
            .moveDown(0.4)
            .fontSize(9)
            .fillColor("#666666")
            .text(`Generated: ${new Date().toLocaleString("en-NG", {
                timeZone: "Africa/Lagos"
            })}`, {
                align: "center"
            });

        doc.moveDown(1);

        // REPORT FILTER INFORMATION
        doc.fontSize(9).fillColor("#222222");

        doc.text(`Transaction Type: ${selectedType}`);
        doc.text(`Start Date: ${startDate || "All dates"}`);
        doc.text(`End Date: ${endDate || "All dates"}`);
        doc.text(`Search: ${search || "None"}`);

        doc.moveDown(1);

        // REPORT SUMMARY
        doc
            .fontSize(12)
            .fillColor("#12372a")
            .text("REPORT SUMMARY");

        doc.moveDown(0.4);

        doc
            .fontSize(9)
            .fillColor("#222222")
            .text(`Total Transactions: ${transactions.length}`);

        doc.text(`Total Stock In Quantity: ${totalStockIn}`);
        doc.text(`Total Stock Out Quantity: ${totalStockOut}`);
        doc.text(`Total Adjustments: ${totalAdjustments}`);

        doc.moveDown(1);

        // TABLE COLUMNS
        const columns = [
            { title: "DATE", width: 90 },
            { title: "OPERATION", width: 75 },
            { title: "PRODUCT", width: 140 },
            { title: "QTY", width: 40 },
            { title: "PREVIOUS", width: 60 },
            { title: "NEW STOCK", width: 65 },
            { title: "REASON", width: 215 },
            { title: "STAFF", width: 75 }
        ];

        const tableWidth = columns.reduce(
            (total, column) => total + column.width,
            0
        );

        const startX = doc.x;
        let currentY = doc.y;

        // DRAW TABLE HEADER
        const drawTableHeader = () => {
            let x = startX;

            doc
                .rect(x, currentY, tableWidth, 25)
                .fill("#12372a");

            doc.fontSize(8).fillColor("#ffffff");

            columns.forEach((column) => {
                doc.text(
                    column.title,
                    x + 3,
                    currentY + 8,
                    {
                        width: column.width - 6,
                        height: 12
                    }
                );

                x += column.width;
            });

            currentY += 25;
        };

        // DRAW TABLE ROW
        const drawTableRow = (transaction) => {
            const row = [
                new Date(transaction.createdAt).toLocaleDateString("en-NG", {
                    timeZone: "Africa/Lagos"
                }),

                transaction.transactionType,

                `${transaction.product?.productCode || "Unknown"} - ${transaction.product?.productName || "Unknown"}`,

                String(transaction.quantity),

                String(transaction.previousQuantity),

                String(transaction.newQuantity),

                transaction.reason || "—",

                transaction.performedBy || "—"
            ];

            doc.fontSize(8).fillColor("#222222");

            const heights = row.map((value, index) => {
                return doc.heightOfString(String(value), {
                    width: columns[index].width - 8
                });
            });

            const rowHeight = Math.max(25, ...heights) + 8;

            // ADD NEW PAGE WHEN NECESSARY
            if (currentY + rowHeight > doc.page.height - 35) {
                doc.addPage();

                currentY = 35;

                drawTableHeader();
            }

            let x = startX;

            row.forEach((value, index) => {
                doc
                    .rect(
                        x,
                        currentY,
                        columns[index].width,
                        rowHeight
                    )
                    .stroke("#cccccc");

                doc.text(
                    String(value),
                    x + 4,
                    currentY + 5,
                    {
                        width: columns[index].width - 8,
                        height: rowHeight - 8
                    }
                );

                x += columns[index].width;
            });

            currentY += rowHeight;
        };

        // DRAW TRANSACTION TABLE
        drawTableHeader();

        if (transactions.length === 0) {
            doc
                .fontSize(10)
                .fillColor("#666666")
                .text(
                    "No inventory transactions matched the selected filters.",
                    startX,
                    currentY + 12
                );

        } else {
            transactions.forEach((transaction) => {
                drawTableRow(transaction);
            });
        }

        // FINISH PDF
        doc.end();

    } catch (error) {
        console.error("Inventory PDF report error:", error);

        if (!res.headersSent) {
            res.status(500).json({
                message: error.message ||
                    "Unable to generate inventory PDF."
            });
        }
    }
};

module.exports = {
    generateInventoryPdf
};
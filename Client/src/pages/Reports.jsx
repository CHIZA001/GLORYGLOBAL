import { useEffect, useState } from "react";

const API_URL = "/api";

function Reports() {
    const [history, setHistory] = useState([]);

    const [reportType, setReportType] = useState("ALL");
    const [search, setSearch] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState("");
    const [error, setError] = useState("");

    // LOAD INVENTORY TRANSACTIONS
    const loadInventoryReport = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/inventory/history`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load inventory reports."
                );
            }

            setHistory(data.history || []);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInventoryReport();
    }, []);

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString();
    };

    // FORMAT LOCAL DATE FOR FILTERING
    const getLocalDate = (date) => {
        const value = new Date(date);

        return (
            value.getFullYear() + "-" +
            String(value.getMonth() + 1).padStart(2, "0") + "-" +
            String(value.getDate()).padStart(2, "0")
        );
    };

    // FILTER REPORT DATA
    const filteredHistory = history.filter((transaction) => {
        const searchValue = search.toLowerCase();

        const productName =
            transaction.product?.productName || "";

        const productCode =
            transaction.product?.productCode || "";

        const reason =
            transaction.reason || "";

        const performedBy =
            transaction.performedBy || "";

        const matchesSearch =
            productName.toLowerCase().includes(searchValue) ||
            productCode.toLowerCase().includes(searchValue) ||
            reason.toLowerCase().includes(searchValue) ||
            performedBy.toLowerCase().includes(searchValue);

        const matchesType =
            reportType === "ALL" ||
            transaction.transactionType === reportType;

        const transactionDate = getLocalDate(
            transaction.createdAt
        );

        const matchesStartDate =
            !startDate || transactionDate >= startDate;

        const matchesEndDate =
            !endDate || transactionDate <= endDate;

        return (
            matchesSearch &&
            matchesType &&
            matchesStartDate &&
            matchesEndDate
        );
    });

    // REPORT SUMMARY
    const totalTransactions = filteredHistory.length;

    const totalStockIn = filteredHistory
        .filter((item) => item.transactionType === "IN")
        .reduce((total, item) => total + item.quantity, 0);

    const totalStockOut = filteredHistory
        .filter((item) => item.transactionType === "OUT")
        .reduce((total, item) => total + item.quantity, 0);

    const totalAdjustments = filteredHistory
        .filter((item) => item.transactionType === "ADJUSTMENT")
        .length;

    // RESET FILTERS
    const clearFilters = () => {
        setReportType("ALL");
        setSearch("");
        setStartDate("");
        setEndDate("");
    };

    // PRINT / SAVE AS PDF
    // DOWNLOAD INVENTORY REPORT AS PDF
    const downloadInventoryPdf = async () => {
        try {
            setDownloading(true);
            setDownloadError("");

            const params = new URLSearchParams();

            params.set("type", reportType);

            if (startDate) {
                params.set("startDate", startDate);
            }

            if (endDate) {
                params.set("endDate", endDate);
            }

            if (search.trim()) {
                params.set("search", search.trim());
            }

            const response = await fetch(
                `${API_URL}/reports/inventory/pdf?${params.toString()}`
            );

            if (!response.ok) {
                let message = "Unable to generate PDF report.";

                try {
                    const data = await response.json();
                    message = data.message || message;
                } catch {
                    // Keep the default error message.
                }

                throw new Error(message);
            }

            const blob = await response.blob();

            const downloadUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = downloadUrl;
            link.download = `GLG-Inventory-Report-${Date.now()}.pdf`;

            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(downloadUrl);

        } catch (error) {
            setDownloadError(error.message);

        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="container-fluid">

            <style>
                {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }

                        #inventory-report-print,
                        #inventory-report-print * {
                            visibility: visible;
                        }

                        #inventory-report-print {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                            padding: 15px;
                        }

                        .report-no-print {
                            display: none !important;
                        }

                        #inventory-report-print table {
                            width: 100%;
                            border-collapse: collapse;
                            font-size: 10px;
                        }

                        #inventory-report-print th,
                        #inventory-report-print td {
                            border: 1px solid #999 !important;
                            padding: 6px;
                        }

                        #inventory-report-print h3 {
                            margin-bottom: 5px;
                        }
                    }
                `}
            </style>

            {/* PAGE HEADER */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 report-no-print">

                <div>
                    <h3 className="fw-bold mb-1">
                        Reports Management
                    </h3>

                    <p className="text-muted mb-0">
                        Generate and review business reports.
                    </p>
                </div>

                <button
                    className="btn btn-outline-success"
                    onClick={loadInventoryReport}
                    disabled={loading}
                >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Refresh
                </button>

            </div>

            {/* REPORT CATEGORIES */}
            <div className="row g-3 mb-4 report-no-print">

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <i className="bi bi-box-seam fs-3 text-success"></i>
                            <h5 className="fw-bold mt-3">
                                Inventory Reports
                            </h5>
                            <p className="text-muted mb-0">
                                Stock movement and inventory records.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <i className="bi bi-cash-stack fs-3 text-success"></i>
                            <h5 className="fw-bold mt-3">
                                Sales Reports
                            </h5>
                            <p className="text-muted mb-0">
                                Sales and payment performance.
                            </p>
                            <span className="badge bg-secondary">
                                Coming later
                            </span>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <i className="bi bi-graph-up-arrow fs-3 text-success"></i>
                            <h5 className="fw-bold mt-3">
                                Business Performance
                            </h5>
                            <p className="text-muted mb-0">
                                Expenses and profit reports.
                            </p>
                            <span className="badge bg-secondary">
                                Coming later
                            </span>
                        </div>
                    </div>
                </div>

            </div>

            {/* INVENTORY REPORT */}
            <div
                className="card border-0 shadow-sm mb-4"
                id="inventory-report-print"
            >

                <div className="card-body">

                    <div className="mb-4">
                        <h3 className="fw-bold">
                            GLORY GLOBAL MERCHANDISE
                        </h3>

                        <h5 className="fw-bold">
                            Inventory Transaction Report
                        </h5>

                        <p className="text-muted mb-0">
                            Generated on: {new Date().toLocaleString()}
                        </p>
                    </div>

                    {/* FILTERS */}
                    <div className="row g-3 mb-4 report-no-print">

                        <div className="col-lg-4">
                            <label className="form-label">
                                Search
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Product, code, reason or staff..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="col-lg-2">
                            <label className="form-label">
                                Transaction Type
                            </label>

                            <select
                                className="form-select"
                                value={reportType}
                                onChange={(e) => setReportType(e.target.value)}
                            >
                                <option value="ALL">All Transactions</option>
                                <option value="IN">Stock In</option>
                                <option value="OUT">Stock Out</option>
                                <option value="ADJUSTMENT">Adjustment</option>
                            </select>
                        </div>

                        <div className="col-lg-2">
                            <label className="form-label">
                                Start Date
                            </label>

                            <input
                                type="date"
                                className="form-control"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>

                        <div className="col-lg-2">
                            <label className="form-label">
                                End Date
                            </label>

                            <input
                                type="date"
                                className="form-control"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>

                        <div className="col-lg-2 d-flex align-items-end">
                            <button
                                className="btn btn-outline-secondary w-100"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </button>
                        </div>

                    </div>

                    {/* SUMMARY */}
                    <div className="row g-3 mb-4">

                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <small className="text-muted">
                                    Total Transactions
                                </small>

                                <h4 className="fw-bold mb-0">
                                    {totalTransactions}
                                </h4>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <small className="text-muted">
                                    Stock In Quantity
                                </small>

                                <h4 className="fw-bold text-success mb-0">
                                    {totalStockIn}
                                </h4>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <small className="text-muted">
                                    Stock Out Quantity
                                </small>

                                <h4 className="fw-bold text-danger mb-0">
                                    {totalStockOut}
                                </h4>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="border rounded p-3">
                                <small className="text-muted">
                                    Adjustments
                                </small>

                                <h4 className="fw-bold text-warning mb-0">
                                    {totalAdjustments}
                                </h4>
                            </div>
                        </div>

                    </div>

                    {/* ERROR */}
                    {error && (
                        <div className="alert alert-danger report-no-print">
                            {error}
                        </div>
                    )}

                    {/* REPORT TABLE */}
                    <div className="table-responsive">

                        <table className="table table-hover table-bordered align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Product Code</th>
                                    <th>Product Name</th>
                                    <th>Operation</th>
                                    <th>Quantity</th>
                                    <th>Previous Stock</th>
                                    <th>New Stock</th>
                                    <th>Reason</th>
                                    <th>Performed By</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td colSpan="9" className="text-center py-4">
                                            Loading reports...
                                        </td>
                                    </tr>

                                ) : filteredHistory.length === 0 ? (

                                    <tr>
                                        <td colSpan="9" className="text-center py-4">
                                            No matching transactions found.
                                        </td>
                                    </tr>

                                ) : (

                                    filteredHistory.map((transaction) => (
                                        <tr key={transaction._id}>

                                            <td>
                                                {transaction.product?.productCode || "—"}
                                            </td>

                                            <td>
                                                {transaction.product?.productName || "—"}
                                            </td>

                                            <td>
                                                {transaction.transactionType}
                                            </td>

                                            <td>
                                                {transaction.quantity}
                                            </td>

                                            <td>
                                                {transaction.previousQuantity}
                                            </td>

                                            <td>
                                                {transaction.newQuantity}
                                            </td>

                                            <td>
                                                {transaction.reason || "—"}
                                            </td>

                                            <td>
                                                {transaction.performedBy || "—"}
                                            </td>

                                            <td>
                                                {formatDate(transaction.createdAt)}
                                            </td>

                                        </tr>
                                    ))

                                )}

                            </tbody>

                        </table>
                    </div>

                    {/* PRINT BUTTON */}
                    <div className="d-flex justify-content-end mt-3 report-no-print">

                        <button
                            className="btn btn-success"
                            onClick={downloadInventoryPdf}
                            disabled={loading || downloading}
                        >
                            <i className="bi bi-file-earmark-pdf me-2"></i>

                            {downloading ? "Generating PDF..." : "Download PDF"}
                        </button>
                        {downloadError && (
                            <div className="alert alert-danger mt-3 report-no-print">
                                {downloadError}
                            </div>
                        )}

                    </div>

                </div>
            </div>

            {/* AUTOMATIC REPORTS PLACEHOLDER */}
            <div className="card border-0 shadow-sm report-no-print">

                <div className="card-body">

                    <h5 className="fw-bold">
                        <i className="bi bi-clock-history text-success me-2"></i>
                        Automatic Daily Reports
                    </h5>

                    <p className="text-muted mb-0">
                        Daily scheduling and authorised email recipients
                        will be configured after the reporting backend and
                        user permissions have been implemented.
                    </p>

                </div>
            </div>

        </div>
    );
}

export default Reports;
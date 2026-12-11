import { useEffect, useState } from "react";

const API_URL = "/api";

function Inventory() {
    const [products, setProducts] = useState([]);
    const [history, setHistory] = useState([]);

    const [historySearch, setHistorySearch] = useState("");
    const [operationFilter, setOperationFilter] = useState("ALL");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [lowStock, setLowStock] = useState([]);
    const [outOfStock, setOutOfStock] = useState([]);

    const [lowStockCount, setLowStockCount] = useState(0);
    const [outOfStockCount, setOutOfStockCount] = useState(0);
    const [totalAlerts, setTotalAlerts] = useState(0);

    const [currentOperation, setCurrentOperation] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [form, setForm] = useState({
        productId: "",
        quantity: "",
        reason: "",
        performedBy: ""
    });

    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // LOAD PRODUCTS
    const loadProducts = async () => {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const data = await response.json();
        setProducts(data.products || []);
    };

    // LOAD INVENTORY HISTORY
    const loadInventoryHistory = async () => {
        const response = await fetch(`${API_URL}/inventory/history`);

        if (!response.ok) {
            throw new Error("Unable to load inventory history.");
        }

        const data = await response.json();
        setHistory(data.history || []);
    };

    // LOAD LOW STOCK ALERTS
    const loadLowStock = async () => {
        const response = await fetch(`${API_URL}/inventory/low-stock`);

        if (!response.ok) {
            throw new Error("Unable to load stock alerts.");
        }

        const data = await response.json();

        setLowStock(data.lowStock || []);
        setOutOfStock(data.outOfStock || []);

        setLowStockCount(data.lowStockCount || 0);
        setOutOfStockCount(data.outOfStockCount || 0);
        setTotalAlerts(data.totalAlerts || 0);
    };

    // LOAD ALL INVENTORY DATA
    const loadInventory = async () => {
        try {
            setLoading(true);
            setError("");

            await Promise.all([
                loadProducts(),
                loadInventoryHistory(),
                loadLowStock()
            ]);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    };

    // LOAD DATA WHEN PAGE OPENS
    useEffect(() => {
        loadInventory();
    }, []);

    // OPEN STOCK FORM
    const openStockForm = (operation) => {
        setCurrentOperation(operation);

        setForm({
            productId: "",
            quantity: "",
            reason: "",
            performedBy: ""
        });

        setStatus("");
        setShowForm(true);
    };

    // HANDLE FORM INPUTS
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // SUBMIT STOCK OPERATION
    const handleSubmit = async (event) => {
        event.preventDefault();

        const quantity = Number(form.quantity);

        if (
            !form.productId ||
            !form.reason.trim() ||
            !form.performedBy.trim()
        ) {
            setStatus("Please complete all fields.");
            return;
        }

        if (
            !Number.isInteger(quantity) ||
            quantity < (currentOperation === "ADJUSTMENT" ? 0 : 1)
        ) {
            setStatus("Enter a valid whole number quantity.");
            return;
        }

        let endpoint = "";

        let requestBody = {
            productId: form.productId,
            reason: form.reason.trim(),
            performedBy: form.performedBy.trim()
        };

        if (currentOperation === "IN") {
            endpoint = "/inventory/in";
            requestBody.quantity = quantity;
        }

        if (currentOperation === "OUT") {
            endpoint = "/inventory/out";
            requestBody.quantity = quantity;
        }

        if (currentOperation === "ADJUSTMENT") {
            endpoint = "/inventory/adjust";
            requestBody.newQuantity = quantity;
        }

        try {
            setSubmitting(true);
            setStatus("Processing...");

            const response = await fetch(`${API_URL}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Stock operation failed.");
            }

            setShowForm(false);
            setStatus("");

            await loadInventory();

        } catch (err) {
            setStatus(err.message);

        } finally {
            setSubmitting(false);
        }
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString();
    };

    // FILTER INVENTORY HISTORY
    const filteredHistory = history.filter((transaction) => {
        const search = historySearch.toLowerCase();

        const productName = transaction.product?.productName || "";
        const productCode = transaction.product?.productCode || "";
        const reason = transaction.reason || "";
        const performedBy = transaction.performedBy || "";

        const matchesSearch =
            productName.toLowerCase().includes(search) ||
            productCode.toLowerCase().includes(search) ||
            reason.toLowerCase().includes(search) ||
            performedBy.toLowerCase().includes(search);

        const matchesOperation =
            operationFilter === "ALL" ||
            transaction.transactionType === operationFilter;

        const transactionDate = new Date(transaction.createdAt);

        const localDate =
            transactionDate.getFullYear() + "-" +
            String(transactionDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(transactionDate.getDate()).padStart(2, "0");

        const matchesStartDate =
            !startDate || localDate >= startDate;

        const matchesEndDate =
            !endDate || localDate <= endDate;

        return (
            matchesSearch &&
            matchesOperation &&
            matchesStartDate &&
            matchesEndDate
        );
    });

    return (
        <div className="container-fluid">

            {/* PAGE HEADER */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>
                    <h3 className="fw-bold mb-1">
                        Inventory Management
                    </h3>

                    <p className="text-muted mb-0">
                        Monitor stock levels and manage inventory transactions.
                    </p>
                </div>

                <button
                    className="btn btn-outline-success"
                    onClick={loadInventory}
                    disabled={loading}
                >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Refresh
                </button>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* STOCK OVERVIEW */}
            <div className="row g-3 mb-4">

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">

                            <div className="text-muted mb-2">
                                Low Stock Products
                            </div>

                            <h2 className="fw-bold text-warning">
                                {lowStockCount}
                            </h2>

                            <small className="text-muted">
                                Products running low
                            </small>

                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">

                            <div className="text-muted mb-2">
                                Out of Stock
                            </div>

                            <h2 className="fw-bold text-danger">
                                {outOfStockCount}
                            </h2>

                            <small className="text-muted">
                                Products with zero stock
                            </small>

                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">

                            <div className="text-muted mb-2">
                                Total Stock Alerts
                            </div>

                            <h2 className="fw-bold text-success">
                                {totalAlerts}
                            </h2>

                            <small className="text-muted">
                                Products requiring attention
                            </small>

                        </div>
                    </div>
                </div>

            </div>

            {/* STOCK OPERATIONS */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">

                    <h5 className="fw-bold mb-3">
                        Stock Operations
                    </h5>

                    <div className="d-flex flex-wrap gap-2">

                        <button
                            className="btn btn-success"
                            onClick={() => openStockForm("IN")}
                        >
                            <i className="bi bi-plus-circle me-2"></i>
                            Stock In
                        </button>

                        <button
                            className="btn btn-danger"
                            onClick={() => openStockForm("OUT")}
                        >
                            <i className="bi bi-dash-circle me-2"></i>
                            Stock Out
                        </button>

                        <button
                            className="btn btn-warning"
                            onClick={() => openStockForm("ADJUSTMENT")}
                        >
                            <i className="bi bi-arrow-left-right me-2"></i>
                            Adjust Stock
                        </button>

                    </div>
                </div>
            </div>

            {/* STOCK OPERATION FORM */}
            {showForm && (
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">

                        <div className="d-flex justify-content-between align-items-center mb-3">

                            <h5 className="fw-bold mb-0">
                                {currentOperation === "IN" && "Add Stock"}
                                {currentOperation === "OUT" && "Remove Stock"}
                                {currentOperation === "ADJUSTMENT" && "Adjust Stock"}
                            </h5>

                            <button
                                className="btn-close"
                                onClick={() => setShowForm(false)}
                            ></button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Select Product
                                    </label>

                                    <select
                                        name="productId"
                                        className="form-select"
                                        value={form.productId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select a product
                                        </option>

                                        {products.map((product) => (
                                            <option
                                                key={product._id}
                                                value={product._id}
                                            >
                                                {product.productCode} - {product.productName} (Stock: {product.quantity})
                                            </option>
                                        ))}

                                    </select>
                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        {currentOperation === "IN" && "Quantity to Add"}
                                        {currentOperation === "OUT" && "Quantity to Remove"}
                                        {currentOperation === "ADJUSTMENT" && "New Stock Quantity"}
                                    </label>

                                    <input
                                        type="number"
                                        name="quantity"
                                        className="form-control"
                                        min={currentOperation === "ADJUSTMENT" ? 0 : 1}
                                        step="1"
                                        value={form.quantity}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Reason
                                    </label>

                                    <input
                                        type="text"
                                        name="reason"
                                        className="form-control"
                                        placeholder="Enter reason for transaction"
                                        value={form.reason}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Performed By
                                    </label>

                                    <input
                                        type="text"
                                        name="performedBy"
                                        className="form-control"
                                        placeholder="Enter staff name"
                                        value={form.performedBy}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            </div>

                            {status && (
                                <div className="alert alert-danger py-2">
                                    {status}
                                </div>
                            )}

                            <div className="d-flex gap-2">

                                <button
                                    type="submit"
                                    className="btn btn-success"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Processing..."
                                        : "Submit Transaction"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* STOCK ALERTS */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">

                    <h5 className="fw-bold mb-3">
                        Stock Alerts
                    </h5>

                    {outOfStock.length === 0 && lowStock.length === 0 ? (

                        <div className="alert alert-success mb-0">
                            All products have sufficient stock.
                        </div>

                    ) : (

                        <div className="row g-3">

                            {outOfStock.length > 0 && (
                                <div className="col-md-6">

                                    <h6 className="text-danger fw-bold">
                                        Out of Stock
                                    </h6>

                                    {outOfStock.map((product) => (
                                        <div
                                            key={product._id}
                                            className="border rounded p-3 mb-2"
                                        >
                                            <strong>
                                                {product.productCode}
                                            </strong>

                                            <div>
                                                {product.productName}
                                            </div>

                                            <small className="text-danger">
                                                Stock: 0
                                            </small>
                                        </div>
                                    ))}

                                </div>
                            )}

                            {lowStock.length > 0 && (
                                <div className="col-md-6">

                                    <h6 className="text-warning fw-bold">
                                        Low Stock
                                    </h6>

                                    {lowStock.map((product) => (
                                        <div
                                            key={product._id}
                                            className="border rounded p-3 mb-2"
                                        >
                                            <strong>
                                                {product.productCode}
                                            </strong>

                                            <div>
                                                {product.productName}
                                            </div>

                                            <small className="text-warning">
                                                Stock: {product.quantity}
                                            </small>
                                        </div>
                                    ))}

                                </div>
                            )}

                        </div>
                    )}

                </div>
            </div>

            {/* INVENTORY HISTORY */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">

                    <h5 className="fw-bold mb-3">
                        Inventory Transaction History
                    </h5>

                    {/* SEARCH AND FILTERS */}
                    <div className="row g-3 mb-3">

                        <div className="col-lg-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search product, reason or staff..."
                                value={historySearch}
                                onChange={(e) => setHistorySearch(e.target.value)}
                            />
                        </div>

                        <div className="col-lg-2">
                            <select
                                className="form-select"
                                value={operationFilter}
                                onChange={(e) => setOperationFilter(e.target.value)}
                            >
                                <option value="ALL">All Operations</option>
                                <option value="IN">Stock In</option>
                                <option value="OUT">Stock Out</option>
                                <option value="ADJUSTMENT">Adjustment</option>
                            </select>
                        </div>

                        <div className="col-lg-2">
                            <input
                                type="date"
                                className="form-control"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                title="Start Date"
                            />
                        </div>

                        <div className="col-lg-2">
                            <input
                                type="date"
                                className="form-control"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                title="End Date"
                            />
                        </div>

                        <div className="col-lg-2">
                            <button
                                className="btn btn-outline-secondary w-100"
                                onClick={() => {
                                    setHistorySearch("");
                                    setOperationFilter("ALL");
                                    setStartDate("");
                                    setEndDate("");
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>

                    </div>

                    {/* TRANSACTION TABLE */}
                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Product</th>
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
                                        <td
                                            colSpan="8"
                                            className="text-center py-4"
                                        >
                                            Loading inventory...
                                        </td>
                                    </tr>

                                ) : filteredHistory.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center py-4 text-muted"
                                        >
                                            No matching inventory transactions found.
                                        </td>
                                    </tr>

                                ) : (

                                    filteredHistory.map((transaction) => (
                                        <tr key={transaction._id}>

                                            <td>
                                                <strong>
                                                    {transaction.product?.productCode || "Unknown"}
                                                </strong>

                                                <div className="small text-muted">
                                                    {transaction.product?.productName || "Unknown"}
                                                </div>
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
                                                {transaction.reason}
                                            </td>

                                            <td>
                                                {transaction.performedBy}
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

                    <div className="text-muted small mt-2">
                        Showing {filteredHistory.length} of {history.length} transactions.
                    </div>

                </div>
            </div>

        </div>
    );
}

export default Inventory;
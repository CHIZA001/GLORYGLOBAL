const API_URL = "http://localhost:5000/api";

let currentOperation = "";

// LOAD PRODUCTS INTO DROPDOWN
async function loadProducts() {
    const productSelect = document.getElementById("productId");

    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const data = await response.json();

        productSelect.innerHTML = '<option value="">Select a product</option>';

        data.products.forEach(product => {
            const option = document.createElement("option");

            option.value = product._id;
            option.textContent = `${product.productCode} - ${product.productName} (Stock: ${product.quantity})`;

            productSelect.appendChild(option);
        });

    } catch (error) {
        productSelect.innerHTML = '<option value="">Failed to load products</option>';
        console.error(error);
    }
}


// SHOW STOCK FORM
function showStockForm(operation) {
    currentOperation = operation;

    const formSection = document.getElementById("stockFormSection");
    const title = document.getElementById("stockFormTitle");
    const quantityInput = document.getElementById("quantity");
    const quantityLabel = document.getElementById("quantityLabel");

    formSection.style.display = "block";

    if (operation === "IN") {
        title.textContent = "Add Stock";
        quantityLabel.textContent = "Quantity to Add";
        quantityInput.min = 1;
    }

    if (operation === "OUT") {
        title.textContent = "Remove Stock";
        quantityLabel.textContent = "Quantity to Remove";
        quantityInput.min = 1;
    }

    if (operation === "ADJUSTMENT") {
        title.textContent = "Adjust Stock";
        quantityLabel.textContent = "New Stock Quantity";
        quantityInput.min = 0;
    }

    document.getElementById("stockForm").reset();
    document.getElementById("inventoryStatus").textContent = "";
}


// HIDE STOCK FORM
function hideStockForm() {
    document.getElementById("stockFormSection").style.display = "none";
    document.getElementById("stockForm").reset();
}


// SUBMIT STOCK OPERATION
document.getElementById("stockForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const productId = document.getElementById("productId").value;
    const quantity = Number(document.getElementById("quantity").value);
    const reason = document.getElementById("reason").value.trim();
    const performedBy = document.getElementById("performedBy").value.trim();

    const status = document.getElementById("inventoryStatus");

    if (!productId || !reason || !performedBy) {
        status.textContent = "Please complete all fields.";
        return;
    }

    if (!Number.isInteger(quantity) || quantity < (currentOperation === "ADJUSTMENT" ? 0 : 1)) {
        status.textContent = "Enter a valid whole number quantity.";
        return;
    }

    let endpoint = "";
    let requestBody = {
        productId,
        reason,
        performedBy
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
        status.textContent = "Processing...";

        const response = await fetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Stock operation failed");
        }

        status.textContent = data.message;

        hideStockForm();

        await Promise.all([
            loadProducts(),
            loadInventoryHistory(),
            loadLowStock()
        ]);

    } catch (error) {
        status.textContent = error.message;
    }
});


// LOAD INVENTORY HISTORY
async function loadInventoryHistory() {
    const historyContainer = document.getElementById("inventoryHistory");

    try {
        const response = await fetch(`${API_URL}/inventory/history`);

        if (!response.ok) {
            throw new Error("Unable to load inventory history");
        }

        const data = await response.json();

        if (!data.history.length) {
            historyContainer.innerHTML = `
                <tr><td colspan="8">No inventory history found.</td></tr>
            `;
            return;
        }

        historyContainer.innerHTML = data.history.map(transaction => `
            <tr>
                <td>
                    ${escapeHTML(transaction.product?.productCode || "Unknown")}
                    - ${escapeHTML(transaction.product?.productName || "Unknown")}
                </td>
                <td>${escapeHTML(transaction.transactionType)}</td>
                <td>${transaction.quantity}</td>
                <td>${transaction.previousQuantity}</td>
                <td>${transaction.newQuantity}</td>
                <td>${escapeHTML(transaction.reason)}</td>
                <td>${escapeHTML(transaction.performedBy)}</td>
                <td>${new Date(transaction.createdAt).toLocaleString()}</td>
            </tr>
        `).join("");

    } catch (error) {
        historyContainer.innerHTML = `
            <tr><td colspan="8">${escapeHTML(error.message)}</td></tr>
        `;
    }
}


// LOAD LOW STOCK ALERTS
async function loadLowStock() {
    const container = document.getElementById("lowStockProducts");

    try {
        const response = await fetch(`${API_URL}/inventory/low-stock`);

        if (!response.ok) {
            throw new Error("Unable to load stock alerts");
        }

        const data = await response.json();

        document.getElementById("lowStockCount").textContent = data.lowStockCount;
        document.getElementById("outOfStockCount").textContent = data.outOfStockCount;
        document.getElementById("totalAlerts").textContent = data.totalAlerts;

        let html = "";

        if (data.outOfStock.length) {
            html += "<h3>Out of Stock</h3>";

            data.outOfStock.forEach(product => {
                html += `
                    <p>
                        ${escapeHTML(product.productCode)} -
                        ${escapeHTML(product.productName)}
                        (Stock: 0)
                    </p>
                `;
            });
        }

        if (data.lowStock.length) {
            html += "<h3>Low Stock</h3>";

            data.lowStock.forEach(product => {
                html += `
                    <p>
                        ${escapeHTML(product.productCode)} -
                        ${escapeHTML(product.productName)}
                        (Stock: ${product.quantity})
                    </p>
                `;
            });
        }

        if (!data.totalAlerts) {
            html = "<p>All products have sufficient stock.</p>";
        }

        container.innerHTML = html;

    } catch (error) {
        container.textContent = error.message;
    }
}


// ESCAPE HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// LOAD EVERYTHING WHEN PAGE OPENS
loadProducts();
loadInventoryHistory();
loadLowStock();
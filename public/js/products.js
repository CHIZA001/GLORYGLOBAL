const API_URL = "http://localhost:5000/api/products";

let products = [];
let editingProductCode = null;

// Load products from the backend
async function loadProducts() {
    const status = document.getElementById("productStatus");
    const container = document.getElementById("productsContainer");

    try {
        status.textContent = "Loading products...";

        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load products");
        }

        products = data.products || [];

        displayProducts(products);

        status.textContent = `${products.length} product(s) found.`;

    } catch (error) {
        status.textContent = "Error: " + error.message;
        container.innerHTML = "";
    }
}

// Display products
function displayProducts(productList) {
    const container = document.getElementById("productsContainer");

    if (productList.length === 0) {
        container.innerHTML = "<p>No products found.</p>";
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Product Code</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Supplier</th>
                    <th>Cost Price</th>
                    <th>Selling Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                </tr>
            </thead>

            <tbody>
                ${productList.map(product => `
                    <tr>
                        <td>${escapeHTML(product.productCode)}</td>
                        <td>${escapeHTML(product.productName)}</td>
                        <td>${escapeHTML(product.category)}</td>
                        <td>${escapeHTML(product.supplier)}</td>
                        <td>${formatMoney(product.costPrice)}</td>
                        <td>${formatMoney(product.sellingPrice)}</td>
                        <td>${product.quantity}</td>
                        <td>
                            <button onclick="editProduct('${escapeHTML(product.productCode)}')">
                                Edit
                            </button>

                            <button onclick="deleteProduct('${escapeHTML(product.productCode)}')">
                                Delete
                            </button>
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

// Show product form
function showProductForm() {
    editingProductCode = null;

    document.getElementById("productForm").reset();
    document.getElementById("formTitle").textContent = "Add New Product";

    const codeInput = document.getElementById("productCode");
    codeInput.disabled = false;

    document.getElementById("quantity").value = 0;
    document.getElementById("lowStockLevel").value = 5;

    document.getElementById("productFormSection").style.display = "block";
}

// Hide product form
function hideProductForm() {
    document.getElementById("productFormSection").style.display = "none";
}

// Save product
document.getElementById("productForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const product = {
        productCode: document.getElementById("productCode").value.trim(),
        productName: document.getElementById("productName").value.trim(),
        category: document.getElementById("category").value.trim(),
        supplier: document.getElementById("supplier").value.trim(),
        costPrice: Number(document.getElementById("costPrice").value),
        sellingPrice: Number(document.getElementById("sellingPrice").value),
        quantity: Number(document.getElementById("quantity").value || 0),
        lowStockLevel: Number(document.getElementById("lowStockLevel").value || 5),
        description: document.getElementById("description").value.trim()
    };

    try {
        let response;

        if (editingProductCode) {
            response = await fetch(
                `${API_URL}/${encodeURIComponent(editingProductCode)}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        productName: product.productName,
                        category: product.category,
                        supplier: product.supplier,
                        costPrice: product.costPrice,
                        sellingPrice: product.sellingPrice,
                        lowStockLevel: product.lowStockLevel,
                        description: product.description
                    })
                }
            );
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(product)
            });
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to save product");
        }

        alert(data.message);

        hideProductForm();
        loadProducts();

    } catch (error) {
        alert("Error: " + error.message);
    }
});

// Edit product
function editProduct(productCode) {
    const product = products.find(item => item.productCode === productCode);

    if (!product) {
        alert("Product not found.");
        return;
    }

    editingProductCode = product.productCode;

    document.getElementById("formTitle").textContent = "Edit Product";

    document.getElementById("productCode").value = product.productCode;
    document.getElementById("productCode").disabled = true;

    document.getElementById("productName").value = product.productName;
    document.getElementById("category").value = product.category;
    document.getElementById("supplier").value = product.supplier;
    document.getElementById("costPrice").value = product.costPrice;
    document.getElementById("sellingPrice").value = product.sellingPrice;
    document.getElementById("quantity").value = product.quantity;
    document.getElementById("lowStockLevel").value = product.lowStockLevel;
    document.getElementById("description").value = product.description || "";

    document.getElementById("productFormSection").style.display = "block";
}

// Delete product
async function deleteProduct(productCode) {
    const confirmed = confirm(
        `Are you sure you want to delete product ${productCode}?`
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(productCode)}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete product");
        }

        alert(data.message);
        loadProducts();

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// Search products
document.getElementById("searchProduct").addEventListener("input", function () {
    const searchTerm = this.value.toLowerCase();

    const filteredProducts = products.filter(product =>
        product.productCode.toLowerCase().includes(searchTerm) ||
        product.productName.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.supplier.toLowerCase().includes(searchTerm)
    );

    displayProducts(filteredProducts);
});

// Format currency
function formatMoney(amount) {
    return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

// Prevent HTML injection when displaying product text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Load products when page opens
loadProducts();
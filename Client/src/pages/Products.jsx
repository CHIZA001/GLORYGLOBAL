import { useEffect, useState } from "react";

const initialForm = {
  productName: "",
  category: "",
  supplier: "",
  brand: "",
  size: "",
  model: "",
  partNumber: "",
  specifications: "",
  costPrice: "",
  sellingPrice: "",
  quantity: 0,
  lowStockLevel: 5,
  description: "",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // GET ALL PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/products");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load products.");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // OPEN ADD PRODUCT MODAL
  const openForm = () => {
    setForm(initialForm);
    setFormError("");
    setShowForm(true);
  };

  // CLOSE ADD PRODUCT MODAL
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setForm(initialForm);
    setFormError("");
  };

  // ADD NEW PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");
      setSuccess("");

      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          supplier: form.supplier.trim(),
          brand: form.brand.trim(),
          size: form.size.trim(),
          model: form.model.trim(),
          partNumber: form.partNumber.trim(),
          specifications: form.specifications
            ? { details: form.specifications.trim() }
            : {},
          costPrice: Number(form.costPrice),
          sellingPrice: Number(form.sellingPrice),
          quantity: Number(form.quantity),
          lowStockLevel: Number(form.lowStockLevel),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product.");
      }

      setProducts((previousProducts) => [
        data.product,
        ...previousProducts,
      ]);

      setSuccess("Product added successfully!");
      setShowForm(false);
      setForm(initialForm);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // SEARCH PRODUCTS
  const filteredProducts = products.filter((product) => {
    const searchTerm = search.toLowerCase();

    return (
      product.productName?.toLowerCase().includes(searchTerm) ||
      product.productCode?.toLowerCase().includes(searchTerm) ||
      product.category?.toLowerCase().includes(searchTerm)
    );
  });

  // FORMAT CURRENCY
  const formatCurrency = (amount) => {
    return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
  };

  return (
    <div className="container-fluid">

      {/* PAGE HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Products</h2>
          <p className="text-muted mb-0">
            Manage your business products.
          </p>
        </div>

        <button
          className="btn btn-success"
          onClick={openForm}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Add Product
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="alert alert-success alert-dismissible">
          {success}

          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          ></button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="alert alert-danger">
          {error}

          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchProducts}
          >
            Retry
          </button>
        </div>
      )}

      {/* PRODUCTS TABLE CARD */}
      <div className="card border-0 shadow-sm">

        <div className="card-header bg-white py-3">
          <div className="row align-items-center">
            <div className="col-md-6">
              <h5 className="mb-0 fw-semibold">
                Product List
              </h5>
            </div>

            <div className="col-md-6 mt-3 mt-md-0">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search"></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success"></div>
              <p className="mt-2 text-muted">
                Loading products...
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">
                  <tr>
                    <th>Product Code</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Cost Price</th>
                    <th>Selling Price</th>
                    <th>Quantity</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center py-5 text-muted"
                      >
                        No products found.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => (
                      <tr key={product._id}>
                        <td className="fw-semibold">
                          {product.productCode}
                        </td>

                        <td>{product.productName}</td>

                        <td>{product.category}</td>

                        <td>
                          {formatCurrency(product.costPrice)}
                        </td>

                        <td>
                          {formatCurrency(product.sellingPrice)}
                        </td>

                        <td>{product.quantity}</td>

                        <td>
                          <span
                            className={`badge ${product.status === "Active"
                              ? "bg-success"
                              : "bg-secondary"
                              }`}
                          >
                            {product.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>

              </table>
            </div>
          )}
        </div>

        <div className="card-footer bg-white text-muted">
          Showing {filteredProducts.length} product(s)
        </div>

      </div>

      {/* ADD PRODUCT MODAL */}
      {showForm && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1055,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            overflowY: "auto",
            padding: "1rem",
          }}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            role="document"
            style={{
              maxWidth: "650px",
              margin: "0 auto",
              minHeight: "calc(100% - 2rem)",
              display: "flex",
              alignItems: "center",
            }}
          >
            <div
              className="modal-content border-0 shadow"
              style={{
                width: "100%",
                maxHeight: "calc(100vh - 2rem)",
                display: "flex",
                flexDirection: "column",
              }}
            >

              {/* MODAL HEADER */}
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold">
                    Add New Product
                  </h5>

                  <small className="text-muted">
                    Enter the product information below.
                  </small>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeForm}
                  disabled={saving}
                ></button>
              </div>

              {/* MODAL BODY */}
              <div
                className="modal-body"
                style={{
                  overflowY: "auto",
                  minHeight: 0,
                  flex: "1 1 auto",
                }}
              >

                {formError && (
                  <div className="alert alert-danger">
                    {formError}
                  </div>
                )}

                <form id="addProductForm" onSubmit={handleSubmit}>

                  <div className="row">

                    {/* PRODUCT CODE */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Product Code *
                      </label>

                      <input
                        type="text"
                        name="productCode"
                        className="form-control text-uppercase"
                        value={form.productCode}
                        onChange={(e) =>
                          setForm((previousForm) => ({
                            ...previousForm,
                            productCode: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="e.g. GLG-P002"
                        required
                      />
                    </div>

                    {/* PRODUCT NAME */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Product Name *
                      </label>

                      <input
                        type="text"
                        name="productName"
                        className="form-control"
                        value={form.productName}
                        onChange={handleChange}
                        placeholder="Enter product name"
                        required
                      />
                    </div>

                    {/* BRAND */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Brand (Optional)</label>
                      <input
                        type="text"
                        name="brand"
                        className="form-control"
                        value={form.brand}
                        onChange={handleChange}
                        placeholder="e.g. Honda"
                      />
                    </div>

                    {/* SIZE */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Size / Specification (Optional)</label>
                      <input
                        type="text"
                        name="size"
                        className="form-control"
                        value={form.size}
                        onChange={handleChange}
                        placeholder="e.g. B50, A50, 2 inches"
                      />
                    </div>

                    {/* MODEL */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Model (Optional)</label>
                      <input
                        type="text"
                        name="model"
                        className="form-control"
                        value={form.model}
                        onChange={handleChange}
                        placeholder="Enter model"
                      />
                    </div>

                    {/* PART NUMBER */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Part Number (Optional)</label>
                      <input
                        type="text"
                        name="partNumber"
                        className="form-control"
                        value={form.partNumber}
                        onChange={handleChange}
                        placeholder="Enter manufacturer's part number"
                      />
                    </div>

                    {/* ADDITIONAL SPECIFICATIONS */}
                    <div className="col-12 mb-3">
                      <label className="form-label">
                        Additional Specifications (Optional)
                      </label>
                      <textarea
                        name="specifications"
                        className="form-control"
                        rows="2"
                        value={form.specifications}
                        onChange={handleChange}
                        placeholder="Enter other product specifications"
                      ></textarea>
                    </div>

                    {/* SUPPLIER */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Supplier (Optional)
                      </label>

                      <input
                        type="text"
                        name="supplier"
                        className="form-control"
                        value={form.supplier}
                        onChange={handleChange}
                        placeholder="Enter supplier (optional)"
                      />
                    </div>

                    {/* COST PRICE */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Cost Price (₦) *
                      </label>

                      <input
                        type="number"
                        name="costPrice"
                        className="form-control"
                        value={form.costPrice}
                        onChange={handleChange}
                        min="0"
                        required
                      />
                    </div>

                    {/* SELLING PRICE */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Selling Price (₦) *
                      </label>

                      <input
                        type="number"
                        name="sellingPrice"
                        className="form-control"
                        value={form.sellingPrice}
                        onChange={handleChange}
                        min="0"
                        required
                      />
                    </div>

                    {/* INITIAL QUANTITY */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Initial Quantity
                      </label>

                      <input
                        type="number"
                        name="quantity"
                        className="form-control"
                        value={form.quantity}
                        onChange={handleChange}
                        min="0"
                      />
                    </div>

                    {/* LOW STOCK LEVEL */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Low Stock Level
                      </label>

                      <input
                        type="number"
                        name="lowStockLevel"
                        className="form-control"
                        value={form.lowStockLevel}
                        onChange={handleChange}
                        min="0"
                      />

                      <small className="text-muted">
                        Alert when stock reaches this quantity.
                      </small>
                    </div>

                    {/* DESCRIPTION */}
                    <div className="col-12 mb-3">
                      <label className="form-label">
                        Description (Optional)
                      </label>

                      <textarea
                        name="description"
                        className="form-control"
                        rows="3"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Enter product description (optional)"
                      ></textarea>
                    </div>

                  </div>

                </form>

              </div>

              {/* MODAL FOOTER */}
              <div className="modal-footer">

                <button
                  type="button"
                  className="btn btn-light"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  form="addProductForm"
                  className="btn btn-success"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg me-2"></i>
                      Save Product
                    </>
                  )}
                </button>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Products;
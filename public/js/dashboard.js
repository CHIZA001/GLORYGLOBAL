async function loadSummary() {
    const status = document.getElementById("status");
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    let url = "http://localhost:5000/api/sales/summary";

    const params = new URLSearchParams();

    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    if (params.toString()) {
        url += "?" + params.toString();
    }

    try {
        status.textContent = "Loading sales summary...";

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load summary");
        }

        const summary = data.summary;

        document.getElementById("totalSales").textContent =
            summary.totalSales || 0;

        document.getElementById("totalRevenue").textContent =
            formatMoney(summary.totalRevenue);

        document.getElementById("amountCollected").textContent =
            formatMoney(summary.amountCollected);

        document.getElementById("outstandingBalance").textContent =
            formatMoney(summary.outstandingBalance);

        document.getElementById("grossProfit").textContent =
            formatMoney(summary.grossProfit);

        status.textContent = "Sales summary loaded successfully.";
    } catch (error) {
        status.textContent = "Error: " + error.message;
    }
}

function formatMoney(amount) {
    return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

function clearFilter() {
    document.getElementById("startDate").value = "";
    document.getElementById("endDate").value = "";

    loadSummary();
}

loadSummary();
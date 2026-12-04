import { useEffect, useState } from "react";
import { Doughnut, Bar } from "react-chartjs-2";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recentSales, setRecentSales] = useState([]);
const [lowStockItems, setLowStockItems] = useState([]);  

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await fetch("/api/sales/summary");

        if (!response.ok) {
          throw new Error("Unable to load dashboard data.");
        }
        const data = await response.json();
setSummary(data.summary);

// Fetch recent sales
const salesResponse = await fetch("/api/sales");

if (!salesResponse.ok) {
  throw new Error("Unable to load recent sales.");
}

const salesData = await salesResponse.json();

const salesList = Array.isArray(salesData)
  ? salesData
  : salesData.sales || salesData.data || [];

setRecentSales(salesList.slice(0, 5));

// Fetch low-stock products
const stockResponse = await fetch("/api/inventory/low-stock");

if (!stockResponse.ok) {
  throw new Error("Unable to load low-stock products.");
}

const stockData = await stockResponse.json();

const stockList = Array.isArray(stockData)
  ? stockData
  : stockData.products || stockData.data || [];

setLowStockItems(stockList);
       
        
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  if (loading) return <p>Loading dashboard...</p>;

  if (error) return <p className="text-danger">{error}</p>;

  const paymentData = {
    labels: ["Collected", "Outstanding"],
    datasets: [
      {
        data: [
          summary?.amountCollected || 0,
          summary?.outstandingBalance || 0,
        ],
        backgroundColor: ["#12372a", "#e89b3c"],
        borderWidth: 0,
      },
    ],
  };

  const revenueData = {
    labels: ["Revenue", "Gross Profit"],
    datasets: [
      {
        label: "Amount (₦)",
        data: [
          summary?.totalRevenue || 0,
          summary?.grossProfit || 0,
        ],
        backgroundColor: ["#12372a", "#e89b3c"],
        borderRadius: 8,
      },
    ],
  };

  const cardData = [
    {
      title: "Total Sales",
      value: summary?.totalSales ?? 0,
      icon: "bi-cart-check",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(summary?.totalRevenue),
      icon: "bi-cash-stack",
    },
    {
      title: "Amount Collected",
      value: formatCurrency(summary?.amountCollected),
      icon: "bi-wallet2",
    },
    {
      title: "Outstanding Balance",
      value: formatCurrency(summary?.outstandingBalance),
      icon: "bi-hourglass-split",
    },
    {
      title: "Gross Profit",
      value: formatCurrency(summary?.grossProfit),
      icon: "bi-graph-up-arrow",
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold">Dashboard</h2>
        <p className="text-muted">
          Here's what's happening with your business.
        </p>
      </div>

      {/* BUSINESS STATISTICS */}
      <div className="row g-3 mb-4">
        {cardData.map((card) => (
          <div className="col-xl-4 col-md-6" key={card.title}>
            <div className="card border-0 shadow-sm p-3 h-100">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-2">{card.title}</p>
                  <h4 className="fw-bold mb-0">{card.value}</h4>
                </div>

                <div className="fs-3 text-success">
                  <i className={`bi ${card.icon}`}></i>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* BUSINESS CHARTS */}
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-4">Payment Overview</h5>

            <div style={{ maxWidth: "300px", margin: "auto" }}>
              <Doughnut
                data={paymentData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: "bottom",
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-4">Revenue & Profit</h5>

            <Bar
              data={revenueData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    display: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>
        </div>
      </div>
      {/* RECENT SALES AND LOW STOCK */}
<div className="row g-4 mt-2">

  {/* RECENT SALES */}
  <div className="col-lg-7">
    <div className="card border-0 shadow-sm p-4 h-100">
      <h5 className="fw-bold mb-3">Recent Sales</h5>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Sale Number</th>
              <th>Customer</th>
              <th>Salesperson</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            {recentSales.length > 0 ? (
              recentSales.map((sale) => (
                <tr key={sale._id || sale.saleNumber}>
                  <td>{sale.saleNumber}</td>
                  <td>{sale.customerName}</td>
                  <td>{sale.salesperson}</td>
                  <td>{formatCurrency(sale.total)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-muted">
                  No sales records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  {/* LOW STOCK ALERTS */}
  <div className="col-lg-5">
    <div className="card border-0 shadow-sm p-4 h-100">
      <h5 className="fw-bold mb-3">Low Stock Alerts</h5>

      {lowStockItems.length > 0 ? (
        lowStockItems.map((product) => (
          <div
            key={product._id}
            className="d-flex justify-content-between align-items-center border-bottom py-3"
          >
            <div>
              <strong>{product.productName}</strong>
              <div className="text-muted small">
                Stock remaining: {product.quantity}
              </div>
            </div>

            <span className="badge bg-danger">
              Low Stock
            </span>
          </div>
        ))
      ) : (
        <p className="text-muted">
          No low-stock products found.
        </p>
      )}
    </div>
  </div>

</div>
    </div>
  );
}

export default Dashboard;
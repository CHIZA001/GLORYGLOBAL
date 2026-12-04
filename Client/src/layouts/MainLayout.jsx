import { Outlet, NavLink } from "react-router-dom";

const navigation = [
  { name: "Dashboard", icon: "bi-grid-1x2-fill", path: "/" },
  { name: "Products", icon: "bi-box-seam", path: "/products" },
  { name: "Inventory", icon: "bi-boxes", path: "/inventory" },
  { name: "Sales", icon: "bi-cart3", path: "/sales" },
  { name: "Staff", icon: "bi-people", path: "/staff" },
  { name: "Expenses", icon: "bi-wallet2", path: "/expenses" },
  { name: "Reports", icon: "bi-bar-chart-line", path: "/reports" },
];

function MainLayout() {
  return (
    <div className="glory-app">

      <aside className="glory-sidebar">

        <div className="sidebar-brand">
          <div className="brand-icon">
            <i className="bi bi-buildings"></i>
          </div>

          <div>
            <h5>GLORY GLOBAL</h5>
            <span>MERCHANDISE</span>
          </div>
        </div>

        <div className="sidebar-section-title">
          MAIN MENU
        </div>

        <nav className="sidebar-navigation">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="sidebar-link">
            <i className="bi bi-gear"></i>
            <span>Settings</span>
          </NavLink>

          <div className="sidebar-user">
            <div className="user-avatar">A</div>

            <div>
              <strong>Administrator</strong>
              <small>System Admin</small>
            </div>
          </div>
        </div>

      </aside>

      <main className="glory-main">

        <header className="glory-topbar">
          <div>
            <h6>Business Management</h6>
            <small>Glory Global Merchandise</small>
          </div>

          <div className="topbar-actions">
            <button className="notification-button">
              <i className="bi bi-bell"></i>
            </button>

            <div className="topbar-date">
              <i className="bi bi-calendar3"></i>
              {new Date().toLocaleDateString("en-NG")}
            </div>
          </div>
        </header>

        <section className="glory-content">
          <Outlet />
        </section>

      </main>

    </div>
  );
}

export default MainLayout;
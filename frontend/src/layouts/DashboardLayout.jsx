
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { X } from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import "./DashboardLayout.css";

function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="dashboard-layout">
      <div
        className={`sidebar-overlay ${menuOpen ? "show" : ""}`}
        onClick={closeMenu}
      />

      <div className={`dashboard-sidebar ${menuOpen ? "open" : ""}`}>
        <button
          className="close-sidebar-button"
          onClick={closeMenu}
          aria-label="Close navigation menu"
        >
          <X size={22} />
        </button>

        <Sidebar onClose={closeMenu} />
      </div>

      <div className="dashboard-main">
        <Header onMenuClick={() => setMenuOpen(true)} />

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;

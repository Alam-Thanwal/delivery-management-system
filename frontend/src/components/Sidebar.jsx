import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  History,
  Settings,
  LogOut,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function Sidebar({ onClose }) {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const adminLinks = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Shipments",
      path: "/admin/shipments",
      icon: Package,
    },
    {
      name: "Riders",
      path: "/admin/riders",
      icon: Users,
    },
    {
      name: "Shipment History",
      path: "/admin/history",
      icon: History,
    },
  ];

  const deliveryLinks = [
    {
      name: "Dashboard",
      path: "/delivery/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Shipments",
      path: "/delivery/shipments",
      icon: Truck,
    },
    {
      name: "Shipment History",
      path: "/delivery/history",
      icon: History,
    },
  ];

  const links =
    user.role === "admin" ? adminLinks : deliveryLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Truck size={25} />
        </div>

        <h2>DeliveryPro</h2>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">
          {user.name?.charAt(0).toUpperCase() || "U"}
        </div>

        <div>
          <h4>{user.name || "User"}</h4>
          <p>{user.role || "Delivery"}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-heading">MENU</p>

        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={onClose}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}

        {user.role === "admin" && (
          <>
            <p className="nav-heading">PREFERENCES</p>

            <NavLink
              to="/admin/settings"
              onClick={onClose}
              className="nav-link"
            >
              <Settings size={19} />
              <span>Settings</span>
            </NavLink>
          </>
        )}
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={19} />
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;

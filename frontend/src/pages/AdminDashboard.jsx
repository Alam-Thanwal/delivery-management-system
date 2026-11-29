import { useEffect, useState } from "react";
import {
  Package,
  Truck,
  CheckCircle,
  AlertCircle,
  Users,
} from "lucide-react";

import API from "../services/api";
import "./Dashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalShipments: 0,
    outForDelivery: 0,
    delivered: 0,
    failedAttempts: 0,
    totalRiders: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [shipmentsResponse, ridersResponse] =
        await Promise.all([
          API.get("/shipments?limit=100"),
          API.get("/users/riders"),
        ]);

      const shipments =
        shipmentsResponse.data.shipments || [];

      const riders =
        ridersResponse.data.riders || [];

      setStats({
        totalShipments:
          shipmentsResponse.data.totalShipments ||
          shipments.length,

        outForDelivery: shipments.filter(
          (shipment) =>
            shipment.status === "OUT_FOR_DELIVERY"
        ).length,

        delivered: shipments.filter(
          (shipment) =>
            shipment.status === "DELIVERED"
        ).length,

        failedAttempts: shipments.filter(
          (shipment) =>
            shipment.status === "ATTEMPT_FAILED"
        ).length,

        totalRiders: riders.length,
      });
    } catch (error) {
      console.error(
        "Fetch dashboard data error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Total Shipments",
      value: stats.totalShipments,
      icon: Package,
      color: "blue",
    },
    {
      title: "Out for Delivery",
      value: stats.outForDelivery,
      icon: Truck,
      color: "orange",
    },
    {
      title: "Delivered",
      value: stats.delivered,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Failed Attempts",
      value: stats.failedAttempts,
      icon: AlertCircle,
      color: "red",
    },
    {
      title: "Total Riders",
      value: stats.totalRiders,
      icon: Users,
      color: "purple",
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <h1>Welcome to Admin Dashboard</h1>

          <p>
            Manage your shipments and delivery operations.
          </p>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      <div className="stats-grid">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="stat-card"
              key={stat.title}
            >
              <div
                className={`stat-icon ${stat.color}`}
              >
                <Icon size={24} />
              </div>

              <div className="stat-info">
                <p>{stat.title}</p>

                <h2>
                  {loading ? "..." : stat.value}
                </h2>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-placeholder">
        <Package size={35} />

        <h3>Shipment Overview</h3>

        <p>
          Your shipment analytics and recent activity
          will appear here.
        </p>
      </div>
    </div>
  );
}

export default AdminDashboard;
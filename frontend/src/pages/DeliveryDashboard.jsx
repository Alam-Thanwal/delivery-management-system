
import { useEffect, useState } from "react";
import {
  Package,
  Truck,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import API from "../services/api";
import "./Dashboard.css";

function DeliveryDashboard() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyShipments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/shipments/my-shipments"
      );

      setShipments(response.data.shipments || []);
    } catch (error) {
      console.error(
        "Fetch my shipments error:",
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
    fetchMyShipments();
  }, []);

  const totalShipments = shipments.length;

  const outForDelivery = shipments.filter(
    (shipment) =>
      shipment.status === "OUT_FOR_DELIVERY"
  ).length;

  const delivered = shipments.filter(
    (shipment) => shipment.status === "DELIVERED"
  ).length;

  const failedAttempts = shipments.filter(
    (shipment) =>
      shipment.status === "ATTEMPT_FAILED"
  ).length;

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">
          <h3>Unable to load dashboard</h3>
          <p>{error}</p>

          <button
            type="button"
            onClick={fetchMyShipments}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <h1>Delivery Dashboard</h1>

          <p>
            Track your assigned shipments and delivery
            performance.
          </p>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon">
            <Package size={22} />
          </div>

          <div>
            <p>My Shipments</p>
            <h2>{totalShipments}</h2>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon">
            <Truck size={22} />
          </div>

          <div>
            <p>Out for Delivery</p>
            <h2>{outForDelivery}</h2>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon">
            <CheckCircle size={22} />
          </div>

          <div>
            <p>Delivered</p>
            <h2>{delivered}</h2>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon">
            <AlertCircle size={22} />
          </div>

          <div>
            <p>Failed Attempts</p>
            <h2>{failedAttempts}</h2>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <div>
            <h2>Recent Shipments</h2>

            <p>
              Your latest assigned shipments.
            </p>
          </div>
        </div>

        {shipments.length === 0 ? (
          <div className="dashboard-empty">
            <Package size={30} />

            <h3>No shipments assigned</h3>

            <p>
              You currently have no shipments assigned
              to you.
            </p>
          </div>
        ) : (
          <div className="dashboard-shipment-list">
            {shipments.slice(0, 5).map((shipment) => (
              <div
                className="dashboard-shipment-item"
                key={shipment._id}
              >
                <div>
                  <strong>
                    {shipment.awbNumber}
                  </strong>

                  <p>
                    {shipment.customerName}
                  </p>
                </div>

                <span
                  className={`shipment-status status-${shipment.status.toLowerCase()}`}
                >
                  {shipment.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DeliveryDashboard;

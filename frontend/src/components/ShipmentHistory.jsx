import { useEffect, useState } from "react";
import {
  CheckCircle,
  Clock,
  Package,
  User,
  AlertCircle,
} from "lucide-react";

import API from "../services/api";
import "./ShipmentHistory.css";

function ShipmentHistory({ awbNumber }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/shipment-history/${awbNumber}`
      );

      setHistory(response.data.history || []);
    } catch (error) {
      console.error(
        "Fetch shipment history error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load shipment history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (awbNumber) {
      fetchHistory();
    }
  }, [awbNumber]);

  const formatStatus = (status) => {
    return status?.replaceAll("_", " ") || "UNKNOWN";
  };

  const formatDateTime = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getHistoryIcon = (status) => {
    if (
      status === "DELIVERED"
    ) {
      return <CheckCircle size={18} />;
    }

    if (
      status === "ATTEMPT_FAILED" ||
      status === "RETURNED"
    ) {
      return <AlertCircle size={18} />;
    }

    if (
      status === "PICKED_UP" ||
      status === "OUT_FOR_DELIVERY"
    ) {
      return <Package size={18} />;
    }

    return <Clock size={18} />;
  };

  if (loading) {
    return (
      <section className="shipment-history-card">
        <div className="shipment-history-header">
          <div>
            <h2>Shipment History</h2>
            <p>Loading status timeline...</p>
          </div>
        </div>

        <div className="shipment-history-state">
          Loading history...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="shipment-history-card">
        <div className="shipment-history-header">
          <div>
            <h2>Shipment History</h2>
            <p>Status timeline</p>
          </div>
        </div>

        <div className="shipment-history-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      </section>
    );
  }

  return (
    <section className="shipment-history-card">
      <div className="shipment-history-header">
        <div>
          <h2>Shipment History</h2>

          <p>
            Complete status and activity timeline.
          </p>
        </div>

        <span className="shipment-history-count">
          {history.length}{" "}
          {history.length === 1
            ? "Activity"
            : "Activities"}
        </span>
      </div>

      {history.length === 0 ? (
        <div className="shipment-history-empty">
          <Clock size={24} />

          <strong>No history available</strong>

          <p>
            No shipment activity has been recorded yet.
          </p>
        </div>
      ) : (
        <div className="shipment-history-timeline">
          {history.map((item, index) => (
            <div
              className="shipment-history-item"
              key={item._id || index}
            >
              <div className="shipment-history-line">
                <div className="shipment-history-icon">
                  {getHistoryIcon(item.status)}
                </div>

                {index !== history.length - 1 && (
                  <div className="shipment-history-connector" />
                )}
              </div>

              <div className="shipment-history-content">
                <div className="shipment-history-top">
                  <div>
                    <h3>
                      {formatStatus(item.status)}
                    </h3>

                    <span className="shipment-history-date">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                </div>

                {item.remarks && (
                  <div className="shipment-history-remarks">
                    <strong>Remarks</strong>

                    <p>{item.remarks}</p>
                  </div>
                )}

                {item.changedBy && (
                  <div className="shipment-history-user">
                    <User size={15} />

                    <span>
                      {item.changedBy.name ||
                        "Unknown User"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default ShipmentHistory;
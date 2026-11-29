
import { useEffect, useState } from "react";
import { Search, Plus } from "lucide-react";

import API from "../services/api";
import "./AdminShipments.css";
// import { useEffect, useState } from "react";
// import { Search, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

function AdminShipments() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const navigate = useNavigate();


  const fetchShipments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/shipments");

      setShipments(response.data.shipments || []);
    } catch (error) {
      console.error("Fetch shipments error:", error);

      setError(
        error.response?.data?.message ||
        "Failed to load shipments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const filteredShipments = shipments.filter((shipment) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      shipment.awbNumber?.toLowerCase().includes(searchText) ||
      shipment.customerName?.toLowerCase().includes(searchText) ||
      shipment.customerPhone?.includes(searchText) ||
      shipment.city?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" ||
      shipment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="shipments-page">
      <div className="shipments-header">
        <div>
          <h1>Shipments</h1>
          <p>Manage and track all delivery shipments.</p>
        </div>

        <button
          className="add-shipment-button"
          onClick={() => navigate("/admin/shipments/create")}
        >
          <Plus size={18} />
          <span>Create Shipment</span>
        </button>
      </div>

      <div className="shipments-toolbar">
        <div className="shipment-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by AWB, customer name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-button status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="CREATED">Created</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="PICKED_UP">Picked Up</option>
          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="ATTEMPT_FAILED">Attempt Failed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="RETURNED">Returned</option>
        </select>
      </div>

      {loading && (
        <div className="shipments-empty">
          <h3>Loading shipments...</h3>
          <p>Please wait while shipments are being loaded.</p>
        </div>
      )}

      {!loading && error && (
        <div className="shipments-empty">
          <h3>Unable to load shipments</h3>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filteredShipments.length === 0 && (
        <div className="shipments-empty">
          <h3>No shipments found</h3>
          <p>
            Try searching with a different AWB, customer name,
            phone number, or city.
          </p>
        </div>
      )}

      {!loading && !error && filteredShipments.length > 0 && (
        <>
          <div className="shipments-table-wrapper">
            <table className="shipments-table">
              <thead>
                <tr>
                  <th>AWB</th>
                  <th>Customer</th>
                  <th>City</th>
                  <th>COD</th>
                  <th>Rider</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredShipments.map((shipment) => (
                  <tr
                    key={shipment._id}
                    onClick={() =>
                      navigate(`/admin/shipments/${shipment.awbNumber}`)
                    }
                    className="shipment-row-clickable"
                  >
                    <td>{shipment.awbNumber}</td>

                    <td>
                      <strong>{shipment.customerName}</strong>
                      <span>{shipment.customerPhone}</span>
                    </td>

                    <td>{shipment.city}</td>

                    <td>₹{shipment.codAmount || 0}</td>

                    <td>
                      {shipment.assignedRider?.name || "Unassigned"}
                    </td>

                    <td>
                      <span
                        className={`shipment-status status-${shipment.status.toLowerCase()}`}
                      >
                        {shipment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="shipments-mobile-list">
            {filteredShipments.map((shipment) => (
              <div
                className="shipment-mobile-card shipment-row-clickable"
                key={shipment._id}
                onClick={() =>
                  navigate(`/admin/shipments/${shipment.awbNumber}`)
                }
              >
                <div className="shipment-mobile-top">
                  <strong>{shipment.awbNumber}</strong>

                  <span
                    className={`shipment-status status-${shipment.status.toLowerCase()}`}
                  >
                    {shipment.status}
                  </span>
                </div>

                <div className="shipment-mobile-info">
                  <p>
                    <span>Customer</span>
                    {shipment.customerName}
                  </p>

                  <p>
                    <span>City</span>
                    {shipment.city}
                  </p>

                  <p>
                    <span>COD</span>
                    ₹{shipment.codAmount || 0}
                  </p>

                  <p>
                    <span>Rider</span>
                    {shipment.assignedRider?.name ||
                      "Unassigned"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default AdminShipments;

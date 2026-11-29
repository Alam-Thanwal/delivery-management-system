
import { useEffect, useState } from "react";
import { Search, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";

import API from "../services/api";
import "./MyShipments.css";

function MyShipments() {
  const navigate = useNavigate();

  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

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
          "Failed to load shipments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyShipments();
  }, []);

  const filteredShipments = shipments.filter(
    (shipment) => {
      const searchText = search
        .toLowerCase()
        .trim();

      const matchesSearch =
        !searchText ||
        shipment.awbNumber
          ?.toLowerCase()
          .includes(searchText) ||
        shipment.customerName
          ?.toLowerCase()
          .includes(searchText) ||
        shipment.customerPhone?.includes(
          searchText
        ) ||
        shipment.city
          ?.toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        shipment.status === statusFilter;

      return matchesSearch && matchesStatus;
    }
  );

  return (
    <div className="my-shipments-page">
      <div className="my-shipments-header">
        <div>
          <h1>My Shipments</h1>

          <p>
            View and manage your assigned shipments.
          </p>
        </div>
      </div>

      <div className="my-shipments-toolbar">
        <div className="my-shipment-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search AWB, customer, phone or city..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>

        <select
          className="my-shipment-status-filter"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
        >
          <option value="ALL">
            All Status
          </option>

          <option value="ASSIGNED">
            Assigned
          </option>

          <option value="PICKED_UP">
            Picked Up
          </option>

          <option value="OUT_FOR_DELIVERY">
            Out for Delivery
          </option>

          <option value="DELIVERED">
            Delivered
          </option>

          <option value="ATTEMPT_FAILED">
            Attempt Failed
          </option>

          <option value="RETURNED">
            Returned
          </option>
        </select>
      </div>

      {loading && (
        <div className="my-shipments-empty">
          <Package size={30} />

          <h3>Loading shipments...</h3>

          <p>
            Please wait while your shipments are
            being loaded.
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="my-shipments-empty">
          <Package size={30} />

          <h3>Unable to load shipments</h3>

          <p>{error}</p>

          <button
            type="button"
            onClick={fetchMyShipments}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading &&
        !error &&
        filteredShipments.length === 0 && (
          <div className="my-shipments-empty">
            <Package size={30} />

            <h3>No shipments found</h3>

            <p>
              Try changing your search or status
              filter.
            </p>
          </div>
        )}

      {!loading &&
        !error &&
        filteredShipments.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className="my-shipments-table-wrapper">
              <table className="my-shipments-table">
                <thead>
                  <tr>
                    <th>AWB</th>
                    <th>Customer</th>
                    <th>City</th>
                    <th>COD</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredShipments.map(
                    (shipment) => (
                      <tr
                        key={shipment._id}
                        onClick={() =>
                          navigate(
                            `/delivery/shipments/${shipment.awbNumber}`
                          )
                        }
                        className="my-shipment-clickable"
                      >
                        <td>
                          <strong>
                            {shipment.awbNumber}
                          </strong>
                        </td>

                        <td>
                          <strong>
                            {shipment.customerName}
                          </strong>

                          <span>
                            {shipment.customerPhone}
                          </span>
                        </td>

                        <td>
                          {shipment.city}
                        </td>

                        <td>
                          ₹
                          {shipment.codAmount || 0}
                        </td>

                        <td>
                          <span
                            className={`shipment-status status-${shipment.status.toLowerCase()}`}
                          >
                            {shipment.status.replaceAll(
                              "_",
                              " "
                            )}
                          </span>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="my-shipments-mobile-list">
              {filteredShipments.map(
                (shipment) => (
                  <div
                    className="my-shipment-mobile-card my-shipment-clickable"
                    key={shipment._id}
                    onClick={() =>
                      navigate(
                        `/delivery/shipments/${shipment.awbNumber}`
                      )
                    }
                  >
                    <div className="my-shipment-mobile-top">
                      <strong>
                        {shipment.awbNumber}
                      </strong>

                      <span
                        className={`shipment-status status-${shipment.status.toLowerCase()}`}
                      >
                        {shipment.status.replaceAll(
                          "_",
                          " "
                        )}
                      </span>
                    </div>

                    <div className="my-shipment-mobile-info">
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
                        ₹
                        {shipment.codAmount || 0}
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>
          </>
        )}
    </div>
  );
}

export default MyShipments;

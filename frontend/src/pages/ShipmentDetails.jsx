
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Package,
  CreditCard,
  User,
  Eye,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import API from "../services/api";
import "./ShipmentDetails.css";

function ShipmentDetails() {
  const navigate = useNavigate();
  const { awbNumber } = useParams();

  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Assign Rider
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedRider, setSelectedRider] = useState("");
  const [riders, setRiders] = useState([]);
  const [ridersLoading, setRidersLoading] = useState(false);

  // Update Status
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchShipment = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/shipments/${awbNumber}`
      );

      setShipment(response.data.shipment);
    } catch (error) {
      console.error("Fetch shipment details error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load shipment details."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchRiders = async () => {
    try {
      setRidersLoading(true);

      const response = await API.get("/users/riders");

      setRiders(response.data.riders || []);
    } catch (error) {
      console.error("Fetch riders error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load riders."
      );
    } finally {
      setRidersLoading(false);
    }
  };

  const handleOpenAssignModal = () => {
    setShowAssignModal(true);
    setSelectedRider("");
    setError("");

    fetchRiders();
  };

  const handleCloseAssignModal = () => {
    setShowAssignModal(false);
    setSelectedRider("");
  };

  const handleAssignRider = async () => {
    if (!selectedRider) {
      return;
    }

    try {
      setError("");

      const response = await API.patch(
        `/shipments/${awbNumber}/assign`,
        {
          riderId: selectedRider,
        }
      );

      setShipment(response.data.shipment);

      handleCloseAssignModal();
    } catch (error) {
      console.error("Assign rider error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to assign rider."
      );
    }
  };

  const getNextStatuses = (currentStatus) => {
    const statusFlow = {
      CREATED: ["ASSIGNED", "CANCELLED"],
      ASSIGNED: ["PICKED_UP", "CANCELLED"],
      PICKED_UP: ["OUT_FOR_DELIVERY", "CANCELLED"],
      OUT_FOR_DELIVERY: [
        "DELIVERED",
        "ATTEMPT_FAILED",
      ],
      ATTEMPT_FAILED: [
        "OUT_FOR_DELIVERY",
        "RETURNED",
      ],
      DELIVERED: [],
      CANCELLED: [],
      RETURNED: [],
    };

    return statusFlow[currentStatus] || [];
  };

  const handleOpenStatusModal = () => {
    setSelectedStatus("");
    setError("");
    setShowStatusModal(true);
  };

  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setSelectedStatus("");
    setStatusUpdating(false);
  };

  const handleUpdateStatus = async () => {
    if (!selectedStatus) {
      return;
    }

    try {
      setError("");
      setStatusUpdating(true);

      const response = await API.patch(
        `/shipments/${awbNumber}/status`,
        {
          status: selectedStatus,
        }
      );

      setShipment(response.data.shipment);

      handleCloseStatusModal();
    } catch (error) {
      console.error(
        "Update shipment status error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to update shipment status."
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  useEffect(() => {
    fetchShipment();
  }, [awbNumber]);

  if (loading) {
    return (
      <div className="shipment-details-page">
        <div className="shipment-details-loading">
          Loading shipment details...
        </div>
      </div>
    );
  }

  if (error && !shipment) {
    return (
      <div className="shipment-details-page">
        <div className="shipment-details-header">
          <button
            className="shipment-details-back"
            type="button"
            onClick={() =>
              navigate("/admin/shipments")
            }
          >
            <ArrowLeft size={18} />
            <span>Back to Shipments</span>
          </button>
        </div>

        <div className="shipment-details-error">
          <h3>Unable to load shipment</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="shipment-details-page">
        <div className="shipment-details-error">
          <h3>Shipment not found</h3>

          <p>
            The requested shipment could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="shipment-details-page">
      {/* Header */}
      <div className="shipment-details-header">
        <button
          className="shipment-details-back"
          type="button"
          onClick={() =>
            navigate("/admin/shipments")
          }
        >
          <ArrowLeft size={18} />
          <span>Back to Shipments</span>
        </button>

        <div className="shipment-details-title">
          <div>
            <h1>Shipment Details</h1>

            <p>
              AWB:{" "}
              <strong>{shipment.awbNumber}</strong>
            </p>
          </div>

          <div className="shipment-details-status">
            <span
              className={`shipment-status status-${shipment.status.toLowerCase()}`}
            >
              {shipment.status}
            </span>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="shipment-details-error">
          <p>{error}</p>
        </div>
      )}

      {/* Details Grid */}
      <div className="shipment-details-grid">
        {/* Customer Information */}
        <div className="shipment-details-card">
          <div className="shipment-details-card-header">
            <div className="shipment-details-card-icon">
              <User size={19} />
            </div>

            <div>
              <h2>Customer Information</h2>
              <p>Receiver details</p>
            </div>
          </div>

          <div className="shipment-details-info">
            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Customer Name
              </span>

              <span className="shipment-details-value">
                {shipment.customerName || "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Phone
              </span>

              <span className="shipment-details-value">
                {shipment.customerPhone || "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Shipment Information */}
        <div className="shipment-details-card">
          <div className="shipment-details-card-header">
            <div className="shipment-details-card-icon">
              <Package size={19} />
            </div>

            <div>
              <h2>Shipment Information</h2>
              <p>Package details</p>
            </div>
          </div>

          <div className="shipment-details-info">
            <div className="shipment-details-row">
              <span className="shipment-details-label">
                AWB Number
              </span>

              <span className="shipment-details-value">
                {shipment.awbNumber || "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Shipment Type
              </span>

              <span className="shipment-details-value">
                {shipment.shipmentType || "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Weight
              </span>

              <span className="shipment-details-value">
                {shipment.weight
                  ? `${shipment.weight} kg`
                  : "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Assigned Rider
              </span>

              <span className="shipment-details-value">
                {shipment.assignedRider?.name ||
                  "Unassigned"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Pickup Date
              </span>

              <span className="shipment-details-value">
                {shipment.pickupDate
                  ? new Date(
                      shipment.pickupDate
                    ).toLocaleDateString("en-IN")
                  : "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Delivery Date
              </span>

              <span className="shipment-details-value">
                {shipment.deliveryDate
                  ? new Date(
                      shipment.deliveryDate
                    ).toLocaleDateString("en-IN")
                  : "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Attempt Count
              </span>

              <span className="shipment-details-value">
                {shipment.attemptCount ?? 0}
              </span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="shipment-details-card">
          <div className="shipment-details-card-header">
            <div className="shipment-details-card-icon">
              <MapPin size={19} />
            </div>

            <div>
              <h2>Delivery Address</h2>
              <p>Receiver location</p>
            </div>
          </div>

          <div className="shipment-details-info">
            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Address
              </span>

              <span className="shipment-details-value">
                {shipment.address || "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                City
              </span>

              <span className="shipment-details-value">
                {shipment.city || "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Pincode
              </span>

              <span className="shipment-details-value">
                {shipment.pincode || "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Information */}
        <div className="shipment-details-card">
          <div className="shipment-details-card-header">
            <div className="shipment-details-card-icon">
              <CreditCard size={19} />
            </div>

            <div>
              <h2>Payment Information</h2>
              <p>Payment and COD details</p>
            </div>
          </div>

          <div className="shipment-details-info">
            <div className="shipment-details-row">
              <span className="shipment-details-label">
                Payment Type
              </span>

              <span className="shipment-details-value">
                {shipment.paymentType || "-"}
              </span>
            </div>

            <div className="shipment-details-row">
              <span className="shipment-details-label">
                COD Amount
              </span>

              <span className="shipment-details-value">
                ₹{shipment.codAmount || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Remarks */}
        <div className="shipment-details-card full-width">
          <div className="shipment-details-card-header">
            <div className="shipment-details-card-icon">
              <Package size={19} />
            </div>

            <div>
              <h2>Remarks</h2>
              <p>Delivery instructions</p>
            </div>
          </div>

          <div className="shipment-details-value">
            {shipment.remarks ||
              "No remarks added."}
          </div>
        </div>
        {/* POD */}
<div className="shipment-details-card full-width">
  <div className="shipment-details-card-header">
    <div className="shipment-details-card-icon">
      <Package size={19} />
    </div>

    <div>
      <h2>Proof of Delivery</h2>
      <p>Delivery proof uploaded by rider</p>
    </div>
  </div>

  {shipment.podImage ? (
    <div className="shipment-pod">
      <div className="shipment-pod-preview">
        <img
          src={
            shipment.podImage.startsWith("http")
              ? shipment.podImage
              : `${
                  import.meta.env.VITE_API_URL?.replace(
                    "/api",
                    ""
                  ) || "https://delivery-management-system-qpjm.onrender.com"
                }/${shipment.podImage.replace(
                  /^\/+/,
                  ""
                )}`
          }
          alt={`POD for ${shipment.awbNumber}`}
        />
      </div>

      <a
        className="shipment-pod-view"
        href={
          shipment.podImage.startsWith("http")
            ? shipment.podImage
            : `${
                import.meta.env.VITE_API_URL?.replace(
                  "/api",
                  ""
                ) || "https://delivery-management-system-qpjm.onrender.com"
              }/${shipment.podImage.replace(
                /^\/+/,
                ""
              )}`
        }
        target="_blank"
        rel="noopener noreferrer"
      >
        <Eye size={17} />
        View Full POD
      </a>
    </div>
  ) : (
    <div className="shipment-pod-empty">
      <Package size={30} />

      <h3>POD Not Uploaded</h3>

      <p>
        The delivery rider has not uploaded proof of
        delivery yet.
      </p>
    </div>
  )}
</div>
      </div>

      {/* Shipment Actions */}
      <div className="shipment-details-actions">
        <div className="shipment-details-actions-header">
          <div>
            <h2>Shipment Actions</h2>

            <p>
              Manage rider assignment and shipment
              status.
            </p>
          </div>
        </div>

        <div className="shipment-details-actions-buttons">
          <button
            type="button"
            onClick={handleOpenAssignModal}
          >
            Assign Rider
          </button>

          <button
            type="button"
            onClick={handleOpenStatusModal}
          >
            Update Status
          </button>
        </div>
      </div>

      {/* Assign Rider Modal */}
      {showAssignModal && (
        <div className="shipment-modal-overlay">
          <div className="shipment-modal">
            <div className="shipment-modal-header">
              <div>
                <h2>Assign Rider</h2>

                <p>
                  Select a rider for this shipment.
                </p>
              </div>

              <button
                type="button"
                className="shipment-modal-close"
                onClick={handleCloseAssignModal}
                aria-label="Close assign rider modal"
              >
                ×
              </button>
            </div>

            <div className="shipment-modal-body">
              <label htmlFor="rider">
                Select Rider
              </label>

              <select
                id="rider"
                value={selectedRider}
                onChange={(e) =>
                  setSelectedRider(e.target.value)
                }
                disabled={ridersLoading}
              >
                <option value="">
                  {ridersLoading
                    ? "Loading riders..."
                    : "Select a rider"}
                </option>

                {riders.map((rider) => (
                  <option
                    key={rider._id}
                    value={rider._id}
                  >
                    {rider.name} ({rider.email})
                  </option>
                ))}
              </select>

              {!ridersLoading &&
                riders.length === 0 && (
                  <p className="shipment-modal-helper">
                    No delivery riders found.
                  </p>
                )}
            </div>

            <div className="shipment-modal-actions">
              <button
                type="button"
                className="shipment-modal-cancel"
                onClick={handleCloseAssignModal}
              >
                Cancel
              </button>

              <button
                type="button"
                className="shipment-modal-confirm"
                disabled={
                  !selectedRider || ridersLoading
                }
                onClick={handleAssignRider}
              >
                Assign Rider
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {showStatusModal && (
        <div className="shipment-modal-overlay">
          <div className="shipment-modal">
            <div className="shipment-modal-header">
              <div>
                <h2>Update Shipment Status</h2>

                <p>
                  Current status:{" "}
                  {shipment.status}
                </p>
              </div>

              <button
                type="button"
                className="shipment-modal-close"
                onClick={handleCloseStatusModal}
                aria-label="Close update status modal"
              >
                ×
              </button>
            </div>

            <div className="shipment-modal-body">
              <label htmlFor="shipment-status">
                Select New Status
              </label>

              <select
                id="shipment-status"
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value)
                }
                disabled={statusUpdating}
              >
                <option value="">
                  Select status
                </option>

                {getNextStatuses(
                  shipment.status
                ).map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status.replaceAll("_", " ")}
                  </option>
                ))}
              </select>

              {getNextStatuses(
                shipment.status
              ).length === 0 && (
                <p className="shipment-modal-helper">
                  No further status changes are
                  available.
                </p>
              )}
            </div>

            <div className="shipment-modal-actions">
              <button
                type="button"
                className="shipment-modal-cancel"
                onClick={handleCloseStatusModal}
                disabled={statusUpdating}
              >
                Cancel
              </button>

              <button
                type="button"
                className="shipment-modal-confirm"
                disabled={
                  !selectedStatus ||
                  statusUpdating
                }
                onClick={handleUpdateStatus}
              >
                {statusUpdating
                  ? "Updating..."
                  : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShipmentDetails;

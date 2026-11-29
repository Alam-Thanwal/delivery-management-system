import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  MapPin,
  Phone,
  User,
  IndianRupee,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import ShipmentHistory from "../components/ShipmentHistory";

import API from "../services/api";
import "./DeliveryShipmentDetails.css";

function DeliveryShipmentDetails() {
  const navigate = useNavigate();
  const { awbNumber } = useParams();

  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState("");

  const [podFile, setPodFile] = useState(null);
  const [podUploading, setPodUploading] = useState(false);

  const [codAmount, setCodAmount] = useState("");
  const [codCollecting, setCodCollecting] = useState(false);

  const [failureReason, setFailureReason] = useState("");

  const fetchShipment = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/shipments/${awbNumber}/delivery-details`
      );

      setShipment(response.data.shipment);
    } catch (error) {
      console.error(
        "Fetch delivery shipment error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load shipment details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipment();
  }, [awbNumber]);

  const getNextStatuses = () => {
    if (!shipment) {
      return [];
    }

    const statusFlow = {
      ASSIGNED: ["PICKED_UP"],

      PICKED_UP: ["OUT_FOR_DELIVERY"],

      OUT_FOR_DELIVERY: [
        "DELIVERED",
        "ATTEMPT_FAILED",
      ],

      ATTEMPT_FAILED: [
        "OUT_FOR_DELIVERY",
        "RETURNED",
      ],
    };

    return statusFlow[shipment.status] || [];
  };

  const handleStatusUpdate = async (nextStatus) => {
    if (
      nextStatus === "ATTEMPT_FAILED" &&
      !failureReason.trim()
    ) {
      setError("Please enter the failure reason.");
      return;
    }

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      const payload = {
        status: nextStatus,
      };

      if (nextStatus === "ATTEMPT_FAILED") {
        payload.remarks = failureReason.trim();
      }

      await API.patch(
        `/shipments/${awbNumber}/delivery-status`,
        payload
      );

      setSuccess(
        `Shipment status updated to ${nextStatus.replaceAll(
          "_",
          " "
        )}.`
      );

      setFailureReason("");

      await fetchShipment();
    } catch (error) {
      console.error(
        "Update delivery status error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to update shipment status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handlePODUpload = async () => {
    if (!podFile) {
      setError("Please select a POD image.");
      return;
    }

    try {
      setPodUploading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("pod", podFile);

      await API.patch(
        `/shipments/${awbNumber}/pod`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess("POD uploaded successfully.");
      setPodFile(null);

      await fetchShipment();
    } catch (error) {
      console.error("POD upload error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to upload POD."
      );
    } finally {
      setPodUploading(false);
    }
  };

  const handleCODCollection = async () => {
    if (!codAmount) {
      setError(
        "Please enter the collected COD amount."
      );
      return;
    }

    try {
      setCodCollecting(true);
      setError("");
      setSuccess("");

      await API.patch(
        `/shipments/${awbNumber}/cod-collection`,
        {
          collectedAmount: Number(codAmount),
        }
      );

      setSuccess("COD collected successfully.");
      setCodAmount("");

      await fetchShipment();
    } catch (error) {
      console.error(
        "COD collection error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to collect COD."
      );
    } finally {
      setCodCollecting(false);
    }
  };

  const formatStatus = (status) => {
    return status?.replaceAll("_", " ") || "-";
  };

  const formatDate = (date) => {
    if (!date) {
      return "Not available";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const nextStatuses = getNextStatuses();

  if (loading) {
    return (
      <div className="delivery-details-page">
        <div className="delivery-details-state">
          <Package size={30} />

          <h3>Loading shipment...</h3>

          <p>
            Please wait while shipment details are
            being loaded.
          </p>
        </div>
      </div>
    );
  }

  if (error && !shipment) {
    return (
      <div className="delivery-details-page">
        <button
          type="button"
          className="delivery-back-button"
          onClick={() =>
            navigate("/delivery/shipments")
          }
        >
          <ArrowLeft size={18} />
          Back to My Shipments
        </button>

        <div className="delivery-details-state error">
          <AlertCircle size={30} />

          <h3>Unable to load shipment</h3>

          <p>{error}</p>

          <button
            type="button"
            onClick={fetchShipment}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="delivery-details-page">
      <button
        type="button"
        className="delivery-back-button"
        onClick={() =>
          navigate("/delivery/shipments")
        }
      >
        <ArrowLeft size={18} />
        Back to My Shipments
      </button>

      <div className="delivery-details-header">
        <div>
          <div className="delivery-awb-row">
            <h1>{shipment.awbNumber}</h1>

            <span
              className={`shipment-status status-${shipment.status.toLowerCase()}`}
            >
              {formatStatus(shipment.status)}
            </span>
          </div>

          <p>
            View shipment information and update
            delivery status.
          </p>
        </div>
      </div>

      {success && (
        <div className="delivery-details-success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="delivery-details-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="delivery-details-grid">
        {/* Customer Details */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <User size={20} />

            <div>
              <h2>Customer Details</h2>
              <p>Recipient information</p>
            </div>
          </div>

          <div className="delivery-info-list">
            <div className="delivery-info-item">
              <span>Customer Name</span>

              <strong>
                {shipment.customerName || "-"}
              </strong>
            </div>

            <div className="delivery-info-item">
              <span>Phone</span>

              <a
                href={`tel:${shipment.customerPhone}`}
              >
                <Phone size={15} />

                {shipment.customerPhone || "-"}
              </a>
            </div>
          </div>
        </section>

        {/* Delivery Address */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <MapPin size={20} />

            <div>
              <h2>Delivery Address</h2>
              <p>Customer delivery location</p>
            </div>
          </div>

          <div className="delivery-address">
            <strong>
              {shipment.address || "-"}
            </strong>

            <p>
              {shipment.city || "-"}

              {shipment.pincode
                ? ` - ${shipment.pincode}`
                : ""}
            </p>
          </div>
        </section>

        {/* Shipment Information */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <Package size={20} />

            <div>
              <h2>Shipment Information</h2>
              <p>Package details</p>
            </div>
          </div>

          <div className="delivery-info-grid">
            <div className="delivery-info-item">
              <span>Shipment Type</span>

              <strong>
                {shipment.shipmentType || "-"}
              </strong>
            </div>

            <div className="delivery-info-item">
              <span>Weight</span>

              <strong>
                {shipment.weight
                  ? `${shipment.weight} kg`
                  : "-"}
              </strong>
            </div>

            <div className="delivery-info-item">
              <span>Pickup Date</span>

              <strong>
                {formatDate(shipment.pickupDate)}
              </strong>
            </div>

            <div className="delivery-info-item">
              <span>Delivery Date</span>

              <strong>
                {formatDate(shipment.deliveryDate)}
              </strong>
            </div>
          </div>
        </section>

        {/* Payment Details */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <IndianRupee size={20} />

            <div>
              <h2>Payment Details</h2>
              <p>Collection information</p>
            </div>
          </div>

          <div className="delivery-payment-box">
            <div>
              <span>Payment Type</span>

              <strong>
                {shipment.paymentType || "PREPAID"}
              </strong>
            </div>

            <div>
              <span>COD Amount</span>

              <strong>
                ₹{shipment.codAmount || 0}
              </strong>
            </div>
          </div>
        </section>

        {/* Delivery Actions */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <Package size={20} />

            <div>
              <h2>Delivery Actions</h2>
              <p>
                Update the current shipment status.
              </p>
            </div>
          </div>

          {/* Failure Reason */}
          {shipment.status === "OUT_FOR_DELIVERY" && (
            <div className="failure-reason-box">
              <label htmlFor="failureReason">
                Failure Reason
              </label>

              <textarea
                id="failureReason"
                rows="3"
                placeholder="Example: Customer not available, wrong address..."
                value={failureReason}
                onChange={(e) =>
                  setFailureReason(e.target.value)
                }
                disabled={updating}
              />

              <p>
                Required only when marking the shipment
                as ATTEMPT FAILED.
              </p>
            </div>
          )}

          {nextStatuses.length > 0 ? (
            <div className="delivery-action-buttons">
              {nextStatuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  disabled={
                    updating ||
                    (status === "ATTEMPT_FAILED" &&
                      !failureReason.trim())
                  }
                  onClick={() =>
                    handleStatusUpdate(status)
                  }
                >
                  {updating
                    ? "Updating..."
                    : `Mark ${formatStatus(status)}`}
                </button>
              ))}
            </div>
          ) : shipment.status === "DELIVERED" ? (
            <div className="pod-uploaded-box">
              <CheckCircle size={20} />

              <div>
                <strong>Shipment Delivered</strong>

                <p>
                  This shipment has been successfully
                  delivered.
                </p>
              </div>
            </div>
          ) : shipment.status === "RETURNED" ? (
            <div className="pod-disabled-box">
              <AlertCircle size={20} />

              <div>
                <strong>Shipment Returned</strong>

                <p>
                  This shipment has been returned and no
                  further delivery action is available.
                </p>
              </div>
            </div>
          ) : (
            <div className="pod-disabled-box">
              <AlertCircle size={20} />

              <p>
                No further delivery status action is
                available for this shipment.
              </p>
            </div>
          )}
        </section>

        {/* Proof of Delivery */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <Package size={20} />

            <div>
              <h2>Proof of Delivery</h2>

              <p>
                Upload POD after the shipment is
                delivered.
              </p>
            </div>
          </div>

          {shipment.podImage ? (
            <div className="pod-uploaded-box">
              <CheckCircle size={22} />

              <div>
                <strong>POD Uploaded</strong>

                <p>
                  Proof of delivery has already been
                  uploaded.
                </p>
              </div>
            </div>
          ) : shipment.status !== "DELIVERED" ? (
            <div className="pod-disabled-box">
              <AlertCircle size={20} />

              <p>
                POD can be uploaded only after the
                shipment is marked as delivered.
              </p>
            </div>
          ) : (
            <div className="pod-upload-area">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setPodFile(
                    e.target.files?.[0] || null
                  )
                }
              />

              {podFile && (
                <p className="pod-file-name">
                  Selected: {podFile.name}
                </p>
              )}

              <button
                type="button"
                className="pod-upload-button"
                disabled={
                  !podFile || podUploading
                }
                onClick={handlePODUpload}
              >
                {podUploading
                  ? "Uploading..."
                  : "Upload POD"}
              </button>
            </div>
          )}
        </section>

        {/* COD Collection */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <IndianRupee size={20} />

            <div>
              <h2>COD Collection</h2>
              <p>Collect cash from the customer.</p>
            </div>
          </div>

          {shipment.paymentType !== "COD" ? (
            <div className="pod-disabled-box">
              <AlertCircle size={20} />

              <p>
                This shipment does not have a COD
                payment.
              </p>
            </div>
          ) : shipment.status !== "DELIVERED" ? (
            <div className="pod-disabled-box">
              <AlertCircle size={20} />

              <p>
                COD can be collected only after the
                shipment is marked as delivered.
              </p>
            </div>
          ) : shipment.codCollected ? (
            <div className="pod-uploaded-box">
              <CheckCircle size={22} />

              <div>
                <strong>COD Collected</strong>

                <p>
                  ₹{shipment.codCollectedAmount || 0}{" "}
                  has been collected successfully.
                </p>
              </div>
            </div>
          ) : (
            <div className="cod-collection-area">
              <div className="cod-expected-amount">
                <span>Expected COD Amount</span>

                <strong>
                  ₹{shipment.codAmount || 0}
                </strong>
              </div>

              <div className="cod-input-group">
                <label htmlFor="codAmount">
                  Collected Amount
                </label>

                <div className="cod-input-wrapper">
                  <IndianRupee size={17} />

                  <input
                    id="codAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Enter collected amount"
                    value={codAmount}
                    onChange={(e) =>
                      setCodAmount(e.target.value)
                    }
                    disabled={codCollecting}
                  />
                </div>
              </div>

              <button
                type="button"
                className="cod-collect-button"
                disabled={
                  !codAmount || codCollecting
                }
                onClick={handleCODCollection}
              >
                {codCollecting
                  ? "Collecting..."
                  : "Collect COD"}
              </button>
            </div>
          )}
        </section>

        {/* Delivery Attempts */}
        <section className="delivery-details-card">
          <div className="delivery-card-title">
            <AlertCircle size={20} />

            <div>
              <h2>Delivery Attempts</h2>
              <p>Current attempt information</p>
            </div>
          </div>

          <div className="attempt-count-box">
            <strong>
              {shipment.attemptCount || 0}
            </strong>

            <span>
              Attempt
              {(shipment.attemptCount || 0) === 1
                ? ""
                : "s"}
            </span>
          </div>

          {shipment.remarks && (
            <div className="delivery-remarks">
              <span>Remarks</span>

              <p>{shipment.remarks}</p>
            </div>
          )}
        </section>

        {/* Shipment History */}
        <ShipmentHistory awbNumber={awbNumber} />
      </div>
    </div>
  );
}

export default DeliveryShipmentDetails;
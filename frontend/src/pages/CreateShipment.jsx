

import { useState } from "react";
import { ArrowLeft, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";

import API from "../services/api";
import "./CreateShipment.css";

function CreateShipment() {
  const navigate = useNavigate();

  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    address: "",
    city: "",
    pincode: "",
    shipmentType: "FORWARD",
    weight: "",
    paymentType: "COD",
    codAmount: "",
    remarks: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const phonePattern = /^[0-9]{10}$/;
    const pincodePattern = /^[0-9]{6}$/;

    if (!phonePattern.test(formData.customerPhone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!pincodePattern.test(formData.pincode)) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    if (Number(formData.weight) <= 0) {
      setError("Weight must be greater than 0.");
      return;
    }

    if (
      formData.paymentType === "COD" &&
      Number(formData.codAmount) <= 0
    ) {
      setError("COD amount must be greater than 0.");
      return;
    }

    try {
      setLoading(true);

      const shipmentData = {
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        address: formData.address,
        city: formData.city,
        pincode: formData.pincode,
        shipmentType: formData.shipmentType,
        weight: Number(formData.weight),
        codAmount:
          formData.paymentType === "COD"
            ? Number(formData.codAmount)
            : 0,
        paymentType: formData.paymentType,
        remarks: formData.remarks,
      };

      const response = await API.post(
        "/shipments",
        shipmentData
      );

      setSuccess(
        response.data?.message ||
          "Shipment created successfully."
      );

      setTimeout(() => {
        navigate("/admin/shipments");
      }, 800);
    } catch (error) {
      console.error("Create shipment error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to create shipment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-shipment-page">
      <div className="create-shipment-header">
        <div>
          <button
            className="back-button"
            onClick={() => navigate("/admin/shipments")}
          >
            <ArrowLeft size={18} />
            <span>Back to Shipments</span>
          </button>

          <h1>Create Shipment</h1>

          <p>
            Enter the customer and shipment details to create a
            new delivery.
          </p>
        </div>
      </div>

      <form
        className="shipment-form"
        onSubmit={handleSubmit}
      >
        {/* Customer Information */}

        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-icon">
              <Package size={20} />
            </div>

            <div>
              <h2>Customer Information</h2>
              <p>Enter the receiver's details.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="customerName">
                Customer Name
              </label>

              <input
                id="customerName"
                name="customerName"
                type="text"
                placeholder="Enter customer name"
                value={formData.customerName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="customerPhone">
                Customer Phone
              </label>

              <input
                id="customerPhone"
                name="customerPhone"
                type="tel"
                placeholder="Enter phone number"
                value={formData.customerPhone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="address">Address</label>

              <textarea
                id="address"
                name="address"
                rows="3"
                placeholder="Enter complete delivery address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="city">City</label>

              <input
                id="city"
                name="city"
                type="text"
                placeholder="Enter city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="pincode">Pincode</label>

              <input
                id="pincode"
                name="pincode"
                type="text"
                placeholder="Enter pincode"
                value={formData.pincode}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {/* Shipment Information */}

        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-icon">
              <Package size={20} />
            </div>

            <div>
              <h2>Shipment Information</h2>
              <p>Enter package and payment details.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="shipmentType">
                Shipment Type
              </label>

              <select
                id="shipmentType"
                name="shipmentType"
                value={formData.shipmentType}
                onChange={handleChange}
              >
                <option value="FORWARD">Forward</option>
                <option value="RETURN">Return</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="weight">Weight (kg)</label>

              <input
                id="weight"
                name="weight"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 1.5"
                value={formData.weight}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="paymentType">
                Payment Type
              </label>

              <select
                id="paymentType"
                name="paymentType"
                value={formData.paymentType}
                onChange={handleChange}
              >
                <option value="COD">Cash on Delivery</option>
                <option value="PREPAID">Prepaid</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="codAmount">
                COD Amount (₹)
              </label>

              <input
                id="codAmount"
                name="codAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 850"
                value={formData.codAmount}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="remarks">Remarks</label>

              <textarea
                id="remarks"
                name="remarks"
                rows="3"
                placeholder="Optional delivery instructions"
                value={formData.remarks}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {success && (
          <div className="shipment-form-success">
            {success}
          </div>
        )}

        {error && (
          <div className="shipment-form-error">
            {error}
          </div>
        )}

        {/* Form Actions */}

        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/admin/shipments")}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="create-button"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Shipment"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateShipment;

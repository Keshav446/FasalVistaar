
import React, { useState } from "react";

function ManualForm({ onVerify }) {
  const [formData, setFormData] = useState({
    productName: "",
    brand: "",
    batchNumber: "",
    category: "",
    registrationNumber: ""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!onVerify) {
      alert("Verification service is unavailable.");
      return;
    }

    try {
      setLoading(true);

      await onVerify({
        ...formData,
        method: "Manual Entry"
      });

    } catch (error) {
      console.error("Manual Form Error:", error);
      alert(error.message || "Unable to verify product.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-card">

      <div className="card-top">
        <div className="card-icon">✎</div>
        <span className="card-number">02</span>
      </div>

      <h3>Enter Product Details</h3>

      <p className="card-description">
        Don't have a QR code? Enter your product
        information manually.
      </p>

      <form className="product-form" onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Product Name</label>
          <input
            type="text"
            name="productName"
            placeholder="Enter product name"
            value={formData.productName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Brand / Manufacturer</label>
          <input
            type="text"
            name="brand"
            placeholder="Enter brand name"
            value={formData.brand}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Batch / Lot Number</label>
          <input
            type="text"
            name="batchNumber"
            placeholder="Enter batch number"
            value={formData.batchNumber}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Product Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            <option value="Fertilizer">Fertilizer</option>
            <option value="Seeds">Seeds</option>
            <option value="Irrigation">Irrigation</option>
          </select>
        </div>

        <div className="form-group">
          <label>Registration Number (Optional)</label>
          <input
            type="text"
            name="registrationNumber"
            placeholder="Enter registration number"
            value={formData.registrationNumber}
            onChange={handleChange}
          />
        </div>

        <button
          className="verify-btn"
          type="submit"
          disabled={loading}
        >
          {loading ? "Verifying..." : "Verify Product →"}
        </button>

      </form>
    </div>
  );
}

export default ManualForm;

import React, { useEffect, useState } from "react";
import VerificationBadge from "./VerificationBadge";
import "./VerificationResult.css";

function VerificationResult({ product, onConfirm }) {
  const isImageUpload = product.method === "Image Upload";
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    productName: product.productName || "",
    brand: product.brand || "",
    batchNumber: product.batchNumber || "",
    category: product.category || "",
  });

  const [confirmed, setConfirmed] = useState(product.detailsConfirmed || false);

  useEffect(() => {
    setFormData({
      productName: product.productName || "",
      brand: product.brand || "",
      batchNumber: product.batchNumber || "",
      category: product.category || "",
    });

    setConfirmed(product.detailsConfirmed || false);
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setConfirmed(false);
  };

  const handleConfirm = async () => {
    if (
      !formData.productName.trim() ||
      !formData.brand.trim() ||
      !formData.batchNumber.trim() ||
      !formData.category
    ) {
      alert("Please fill all product details before confirming.");
      return;
    }

    if (!onConfirm) {
      alert("Verification service is unavailable.");
      return;
    }

    const confirmedDetails = {
      ...formData,
      detailsConfirmed: true,
    };

    try {
      setLoading(true);
      await onConfirm(confirmedDetails);
      setConfirmed(true);
    } catch (error) {
      console.error("Confirmation Error:", error);
      alert(error.message || "Unable to verify product.");
    } finally {
      setLoading(false);
    }
  };

  const matchedFields = Array.isArray(product.matchedFields)
    ? product.matchedFields
    : [];

  const fields = ["Product Name", "Brand", "Batch Number", "Category"];
  const aiInfo = product.aiInfo;
  const showAiSection = !isImageUpload || confirmed;

  return (
    <section className="result-section">
      <div className="result-header">
        <div>
          <h2>Product Verification Report</h2>
          <p>Your submitted product information</p>
        </div>

        <VerificationBadge status={product.status} />
      </div>

      {isImageUpload ? (
        <>
          <div className="extracted-details">
            <h3>Review Product Details</h3>

            <p>
              Please check the details extracted from your product image. You
              can edit incorrect information before verification.
            </p>

            <div className="editable-details-grid">
              <div className="editable-field">
                <label>Product Name</label>
                <input
                  type="text"
                  name="productName"
                  value={formData.productName}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  disabled={confirmed}
                />
              </div>

              <div className="editable-field">
                <label>Manufacturer / Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="Enter brand"
                  disabled={confirmed}
                />
              </div>

              <div className="editable-field">
                <label>Batch / Lot Number</label>
                <input
                  type="text"
                  name="batchNumber"
                  value={formData.batchNumber}
                  onChange={handleChange}
                  placeholder="Check and enter correct batch number"
                  disabled={confirmed}
                />
              </div>

              <div className="editable-field">
                <label>Product Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  disabled={confirmed}
                >
                  <option value="">Select Category</option>
                  <option value="Fertilizer">Fertilizer</option>
                  <option value="Seeds">Seeds</option>
                  <option value="Irrigation">Irrigation</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              className="confirm-details-btn"
              onClick={handleConfirm}
              disabled={confirmed || loading}
            >
              {loading
                ? "Verifying Product..."
                : confirmed
                  ? "Verification Completed ✓"
                  : "Confirm & Verify Product"}
            </button>
          </div>

          {confirmed && product.status === "verified" && (
            <div className="verification-success-card">
              <div className="verification-card-header">
                <div className="verification-icon">✓</div>

                <div>
                  <h2>Product Details Matched!</h2>
                  <p>FasalVistaar Verification Report</p>
                </div>
              </div>

              <h3 className="verification-heading">Good Match!</h3>

              <p className="verification-description">
                This product's details match an active record in our database.
                Review the verification summary below before making your
                purchase.
              </p>

              <div className="verification-checklist">
                {fields.map((field) => {
                  const isMatched = matchedFields.includes(field);

                  return (
                    <div className="verification-check-row" key={field}>
                      <span
                        className={isMatched ? "check-icon" : "warning-icon"}
                      >
                        {isMatched ? "✓" : "!"}
                      </span>

                      <span>{field}</span>

                      <strong
                        className={
                          isMatched ? "matched-text" : "unmatched-text"
                        }
                      >
                        {isMatched ? "Matched" : "Not matched"}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="purchase-advice">
                <h4>Before You Buy</h4>

                <p>
                  Please confirm any unmatched details with the seller. Also
                  check the packaging seal, manufacturing date and expiry date
                  before purchasing.
                </p>
              </div>
            </div>
          )}

          {confirmed && product.status === "unverified" && (
            <div className="verification-failed-card">
              <h3>Product Could Not Be Verified</h3>

              <p>
                The submitted details did not sufficiently match our database
                records.
              </p>

              <p>
                Please recheck the product information and contact the seller
                before purchasing.
              </p>
            </div>
          )}

          {confirmed && product.status === "suspicious" && (
            <div className="verification-failed-card">
              <h3>Suspicious Product Record</h3>

              <p>
                Our database indicates that this product record is recalled or
                suspended.
              </p>

              <p>
                Avoid purchasing this product until its status has been
                clarified with the manufacturer.
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="result-grid">
          <div className="result-item">
            <span>Product Name</span>
            <strong>{product.productName}</strong>
          </div>

          <div className="result-item">
            <span>Manufacturer / Brand</span>
            <strong>{product.brand}</strong>
          </div>

          <div className="result-item">
            <span>Batch Number</span>
            <strong>{product.batchNumber}</strong>
          </div>

          <div className="result-item">
            <span>Category</span>
            <strong>{product.category}</strong>
          </div>

          <div className="result-item">
            <span>Verification Method</span>
            <strong>{product.method}</strong>
          </div>
        </div>
      )}

      {!isImageUpload && (
        <div className="result-message">
          {product.resultMessage || "Product verification completed."}
        </div>
      )}

      {showAiSection && (product.aiLoading || product.aiError || aiInfo) && (
        <div className="ai-product-guide">
          <h3>About This Product (AI Guide)</h3>

          {product.aiLoading && <p>Loading product details...</p>}

          {!product.aiLoading && product.aiError && <p>{product.aiError}</p>}

          {!product.aiLoading && aiInfo && (
            <>
              {aiInfo.overview && <p>{aiInfo.overview}</p>}

              {aiInfo.commonUses?.length > 0 && (
                <div>
                  <strong>Common Uses & Crops</strong>
                  <ul>
                    {aiInfo.commonUses.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {aiInfo.usageGuidance && (
                <p>
                  <strong>General Usage Guidance:</strong> {aiInfo.usageGuidance}
                </p>
              )}

              {aiInfo.safetyAndStorage?.length > 0 && (
                <div>
                  <strong>Safety & Storage</strong>
                  <ul>
                    {aiInfo.safetyAndStorage.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {aiInfo.labelChecklist?.length > 0 && (
                <div>
                  <strong>What to Check on Pack</strong>
                  <ul>
                    {aiInfo.labelChecklist.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {product.aiDisclaimer && (
                <small className="ai-disclaimer">{product.aiDisclaimer}</small>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

export default VerificationResult;
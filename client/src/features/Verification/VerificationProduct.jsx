import React, { useState } from "react";

import ProductSearch from "./Components/ProductSearch";
import ImageUpload from "./Components/ImageUpload";
import ManualForm from "./Components/ManualForm";
import VerificationResult from "./Components/VerificationResult";
import Navbar from "../../components/layout/Navbar";

import "./VerificationProduct.css";

function VerifyProduct() {
  const [result, setResult] = useState(null);

  // MANUAL VERIFICATION
  const handleVerify = async (details) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/verification/manual`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productName: details.productName.trim(),
            brand: details.brand.trim(),
            batchNumber: details.batchNumber.trim(),
            category: details.category.trim(),
            registrationNumber: details.registrationNumber || "",
          }),
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Manual verification failed.");
      }

      setResult({
        ...data.verification,
        detailsConfirmed: true,
      });
    } catch (error) {
      console.error("Manual Verification Error:", error);
      alert(error.message || "Unable to verify product.");
    }
  };

  // QR VERIFICATION
  const handleQRVerify = async (details) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/verification/qr`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            qrCodeId: details.qrCodeId,
          }),
        }
      );

      const responseText = await response.text();

      console.log("QR API Response:", responseText);
      console.log("QR API Status:", response.status);

      let data;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.error("QR Invalid JSON:", responseText);

        throw new Error(
          "Server returned an invalid response. Check your QR backend controller."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "QR verification failed."
        );
      }

      setResult({
        ...data.verification,
        detailsConfirmed: true,
      });
    } catch (error) {
      console.error("QR Verification Error:", error);
      alert(error.message || "Unable to verify QR code.");
      throw error;
    }
  };

  // IMAGE OCR EXTRACTION
  const handleImageExtracted = (details) => {
    console.log("OCR EXTRACTED DETAILS:", details);

    setResult({
      ...details,
      status: "pending",
      detailsConfirmed: false,
    });
  };

  // CONFIRM IMAGE DETAILS AND VERIFY
  const handleConfirmDetails = async (details) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/verification/image/verify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productName: details.productName.trim(),
            brand: details.brand.trim(),
            batchNumber: details.batchNumber.trim(),
            category: details.category.trim(),
            detailsConfirmed: true,
          }),
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Product verification failed.");
      }

      const verification = data.verification;

      console.log("IMAGE VERIFICATION DATA:", verification);
      console.log("MATCHED FIELDS:", verification.matchedFields);
      console.log("UNMATCHED FIELDS:", verification.unmatchedFields);

      setResult((previous) => ({
        ...previous,
        ...details,
        ...verification,
        detailsConfirmed: true,
      }));

      return verification;
    } catch (error) {
      console.error("Image Verification Error:", error);
      throw error;
    }
  };

  return (
    <div className="verify-page">
      <Navbar />
      {/* Hero Section */}
      <section className="verify-hero">
        <div className="hero-tag">
          TRUSTED AGRICULTURE PLATFORM
        </div>

        <h1>
          Verify Your <span>Product</span>
        </h1>

        <p>
          Ensure that your agricultural products are genuine.
          Scan, upload or enter product details to verify their
          authenticity before purchasing.
        </p>
      </section>

      <main className="verify-container">

        <div className="section-heading">
          <h2>Choose Your Verification Method</h2>

          <p>
            Select any one method to verify your agricultural product.
          </p>
        </div>

        <div className="verification-cards">

          {/* QR Verification */}
          <ProductSearch onVerify={handleQRVerify} />

          {/* Manual Verification */}
          <ManualForm onVerify={handleVerify} />

          {/* IMAGE OCR */}
          <ImageUpload onVerify={handleImageExtracted} />

        </div>

        {/* Review and Verification Result */}
        {result && (
          <VerificationResult
            product={result}
            onConfirm={handleConfirmDetails}
          />
        )}

        <section className="trust-section">
          <div className="trust-icon">🛡️</div>

          <div className="trust-content">
            <h3>Your Trust, Our Priority</h3>

            <p>
              We provide reliable agricultural product information
              using trusted sources.
            </p>
          </div>
        </section>

      </main>

      <footer className="verify-footer">
        <h3>🌱 FasalVistaar</h3>

        <p>
          Empowering farmers with trusted agricultural information.
        </p>

        <span>
          © 2026 FasalVistaar. All rights reserved.
        </span>
      </footer>

    </div>
  );
}

export default VerifyProduct;
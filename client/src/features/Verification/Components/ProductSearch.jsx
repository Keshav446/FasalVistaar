
import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

function ProductSearch({ onVerify }) {
  const scannerRef = useRef(null);
  const onVerifyRef = useRef(onVerify);

  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Keep the latest verification function
  useEffect(() => {
    onVerifyRef.current = onVerify;
  }, [onVerify]);

  // Start and manage QR scanner
  useEffect(() => {
    if (!scanning) return;

    let cancelled = false;
    let scanHandled = false;
    let cleanupPromise = null;

    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;

    const cleanupScanner = () => {
      if (cleanupPromise) return cleanupPromise;

      cleanupPromise = (async () => {
        try {
          if (scanner.isScanning) {
            await scanner.stop();
          }

          await scanner.clear();
        } catch (err) {
          console.error("Scanner cleanup error:", err);
        }

        if (scannerRef.current === scanner) {
          scannerRef.current = null;
        }
      })();

      return cleanupPromise;
    };

    const startScanner = async () => {
      try {
        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 230, height: 230 }
          },
          async (decodedText) => {
            if (cancelled || scanHandled) return;

            scanHandled = true;
            setLoading(true);

            // Stop camera after successful scan
            setScanning(false);
            await cleanupScanner();

            try {
              if (!onVerifyRef.current) {
                throw new Error(
                  "QR verification service is unavailable."
                );
              }

              console.log("Scanned QR Code:", decodedText);

              await onVerifyRef.current({
                qrCodeId: decodedText.trim(),
                method: "QR Scan"
              });
            } catch (err) {
              console.error("QR Verification Error:", err);
              setError(
                err.message || "QR verification failed."
              );
            } finally {
              setLoading(false);
            }
          },
          () => {
            // Ignore continuous QR decoding errors
          }
        );

        if (cancelled) {
          await cleanupScanner();
        }
      } catch (err) {
        console.error("QR Scanner Error:", err);

        if (!cancelled) {
          setError(
            "Unable to access camera. Please check camera permission and try again."
          );
          setScanning(false);
        }

        await cleanupScanner();
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      cleanupScanner();
    };
  }, [scanning]);

  const handleQRScan = () => {
    setError("");
    setScanning(true);
  };

  const stopScanner = () => {
    setScanning(false);
  };

  return (
    <div className="verify-card">
      <div className="card-top">
        <div className="card-icon">▦</div>
        <span className="card-number">01</span>
      </div>

      <h3>Scan QR Code</h3>

      <p className="card-description">
        Scan the QR code printed on your fertilizer,
        pesticide or seed packaging.
      </p>

      <div className="qr-box">
        {scanning ? (
          <div
            id="qr-reader"
            style={{ width: "100%" }}
          />
        ) : (
          <>
            <div className="qr-symbol">▦</div>

            <h4>Scan Product QR Code</h4>

            <p>
              Place your product QR code in front
              of the scanner.
            </p>
          </>
        )}
      </div>

      {error && (
        <p className="qr-error">{error}</p>
      )}

      {loading && (
        <p>Verifying QR code...</p>
      )}

      <button
        className="verify-btn"
        type="button"
        onClick={scanning ? stopScanner : handleQRScan}
        disabled={loading}
      >
        {scanning
          ? "Stop Scanner"
          : "Scan QR Code →"}
      </button>

      <span className="card-note">
        Quick and easy verification
      </span>
    </div>
  );
}

export default ProductSearch;

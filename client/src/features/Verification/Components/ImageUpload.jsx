import React, { useEffect, useRef, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL;

function ImageUpload({ onVerify }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [stream, setStream] = useState(null);
  const [loading, setLoading] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Generate image preview
  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(image);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [image]);

  // Attach camera stream to video
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  // Validate and select image
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      alert("Please select a JPG, JPEG or PNG image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
  };

  // Open camera
  const startCamera = async () => {
    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });

      setImage(null);
      setStream(cameraStream);
    } catch (error) {
      console.error("Camera Error:", error);
      alert("Unable to access camera. Please allow camera permission.");
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    setStream(null);
  };

  // Capture photo
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth) {
      alert("Camera is not ready. Please try again.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          alert("Unable to capture image.");
          return;
        }

        const capturedFile = new File([blob], `product-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });

        setImage(capturedFile);
        stopCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  // Upload image and perform OCR
  const handleImageVerify = async () => {
    if (!image) {
      alert("Please upload or capture a product image first.");
      return;
    }

    const formData = new FormData();
    formData.append("productImage", image);

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/api/verification/image`,
        {
          method: "POST",
          body: formData,
        }
      );

      // Read response safely
      const responseText = await response.text();

      let data;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.error("Invalid JSON Response:", responseText);
        throw new Error("Server returned an invalid response.");
      }

      // Check API response
      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Image verification failed."
        );
      }

      const details = data.productDetails || {};

      // Send extracted details to parent component
      onVerify({
        productName: details.productName || "",
        brand: details.brand || "",
        batchNumber: details.batchNumber || "",
        category: details.category || "",
        extractedText: data.extractedText || "",
        method: "Image Upload",
        status: "pending",
        detailsConfirmed: false,
      });

    } catch (error) {
      console.error("Image Verification Error:", error);
      alert(error.message || "Unable to process image.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-card">

      <div className="card-top">
        <div className="card-icon">▧</div>
        <span className="card-number">03</span>
      </div>

      <h3>Upload Product Image</h3>

      <p className="card-description">
        Upload a clear picture of your product packaging or capture it using
        your camera.
      </p>

      {/* Camera preview */}
      {stream && (
        <div className="camera-container">

          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="product-preview"
          />

          <button type="button" onClick={capturePhoto}>
            Capture Photo
          </button>

          <button type="button" onClick={stopCamera}>
            Close Camera
          </button>

        </div>
      )}

      <canvas ref={canvasRef} hidden />

      {/* Image upload */}
      {!stream && (
        <label htmlFor="product-image" className="upload-box">

          {preview ? (
            <img
              src={preview}
              alt="Product Preview"
              className="product-preview"
            />
          ) : (
            <>
              <div className="upload-icon">☁</div>
              <h4>Drop your image here</h4>
              <p>Or click to browse files</p>
            </>
          )}

          <span className="browse-btn">
            Choose Image
          </span>

          <span className="file-note">
            JPG, JPEG, PNG (Max 5 MB)
          </span>

          <input
            type="file"
            id="product-image"
            accept="image/png,image/jpeg"
            onChange={handleImageChange}
            hidden
          />

        </label>
      )}

      {/* Camera button */}
      {!stream && (
        <button
          type="button"
          className="verify-btn"
          onClick={startCamera}
        >
          Open Camera
        </button>
      )}

      {/* Selected image information */}
      {image && (
        <div className="selected-file">

          <span>{image.name}</span>

          <button
            type="button"
            onClick={() => setImage(null)}
          >
            Remove
          </button>

        </div>
      )}

      {/* Verify button */}
      <button
        type="button"
        className="verify-btn"
        onClick={handleImageVerify}
        disabled={!image || loading}
      >
        {loading
          ? "Processing Image..."
          : "Verify Product Image →"}
      </button>

    </div>
  );
}

export default ImageUpload;
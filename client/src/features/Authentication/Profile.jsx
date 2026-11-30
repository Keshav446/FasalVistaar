
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Profile.css";

export default function Profile() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="profile-loading">
        Please login to view your profile.
        <Link to="/login">Login</Link>
      </div>
    );
  }

  const getInitials = (name = "") =>
    name.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  const details = [
    { label: "Full Name", value: user.name },
    { label: "Email Address", value: user.email },
    { label: "Mobile Number", value: user.phone },
    { label: "Location", value: user.location },
    ...(user.role === "farmer"
      ? [{ label: "Farm Name", value: user.farmName }]
      : [{ label: "Business Name", value: user.businessName }]),
    {
      label: "Account Type",
      value: user.role?.charAt(0).toUpperCase() + user.role?.slice(1),
    },
  ];

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-heading">
          <div>
            <span className="profile-eyebrow">MY ACCOUNT</span>
            <h1>My Profile</h1>
            <p>Manage and view your FasalVistaar account details.</p>
          </div>
          <Link to="/" className="profile-back-btn">
            ← Back to Home
          </Link>
        </div>

        <section className="profile-card">
          <div className="profile-cover"></div>

          <div className="profile-main">
            <div className="profile-avatar-section">
              <div className="profile-page-avatar">
                {getInitials(user.name)}
              </div>
            </div>

            <div className="profile-user-heading">
              <h2>{user.name}</h2>
              <p>{user.email}</p>
              <span className="profile-role">
                {user.role === "farmer" ? "🌾 Farmer Account" : "🏪 Seller Account"}
              </span>
            </div>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-details-section">
            <h3>Personal Information</h3>
            <p className="profile-section-description">
              Your registered account information.
            </p>

            <div className="profile-details-grid">
              {details.map((item) => (
                <div className="profile-detail-item" key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value || "Not provided"}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="profile-footer">
            <span>🌱 Growing Together with FasalVistaar</span>
          </div>
        </section>
      </div>
    </div>
  );
}

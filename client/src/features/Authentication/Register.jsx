
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("farmer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    location: "",
    farmName: "",
    businessName: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            phone: form.phone,
            password: form.password,
            role,
            location: form.location,
            ...(role === "farmer"
              ? { farmName: form.farmName }
              : { businessName: form.businessName }),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fv-register-page">

      {/* Header */}
      <header className="fv-register-header">
        <Link to="/" className="fv-register-brand">
          🌱 Fasal<span>Vistaar</span>
        </Link>

        <Link to="/login" className="fv-back-login">
          ← Back to Login
        </Link>
      </header>

      <main className="fv-register-main">

        {/* Intro */}
        <section className="fv-register-intro">
          <span className="fv-register-tag">
            JOIN THE FASALVISTAAR COMMUNITY
          </span>

          <h1>
            Start Your Journey,
            <span> Grow With Us.</span>
          </h1>

          <p>
            Create your account and become a part of
            India's growing agricultural community.
          </p>
        </section>

        {/* Registration Card */}
        <section className="fv-register-card">

          <div className="fv-register-heading">
            <h2>Create Account</h2>
            <p>Fill in your details to get started.</p>
          </div>

          <form onSubmit={handleRegister}>

            {/* Role Selection */}
            <label className="fv-register-label">
              Register As
            </label>

            <div className="fv-register-roles">

              <button
                type="button"
                className={role === "farmer" ? "active" : ""}
                onClick={() => {
                  setRole("farmer");
                  setError("");
                }}
              >
                <span>🌾</span>
                <strong>Farmer</strong>
                <small>Grow & Sell Crops</small>
              </button>

              <button
                type="button"
                className={role === "seller" ? "active" : ""}
                onClick={() => {
                  setRole("seller");
                  setError("");
                }}
              >
                <span>🛒</span>
                <strong>Seller</strong>
                <small>Buy & Manage Products</small>
              </button>

            </div>

            {/* Personal Details */}
            <div className="fv-register-section">
              <h3>Personal Information</h3>

              <div className="fv-register-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="fv-register-grid">

                <div className="fv-register-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="fv-register-field">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="fv-register-field">
                <label>City / Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="Enter your city or village"
                  value={form.location}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Farmer Details */}
              {role === "farmer" && (
                <div className="fv-register-field">
                  <label>Farm Name (Optional)</label>
                  <input
                    type="text"
                    name="farmName"
                    placeholder="Enter your farm name"
                    value={form.farmName}
                    onChange={handleChange}
                  />
                </div>
              )}

              {/* Seller Details */}
              {role === "seller" && (
                <div className="fv-register-field">
                  <label>Business Name</label>
                  <input
                    type="text"
                    name="businessName"
                    placeholder="Enter your business name"
                    value={form.businessName}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
            </div>

            {/* Security */}
            <div className="fv-register-section">
              <h3>Account Security</h3>

              <div className="fv-register-field">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="fv-register-field">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Terms */}
            <label className="fv-terms">
              <input type="checkbox" required />
              <span>
                I agree to the Terms & Conditions and Privacy Policy.
              </span>
            </label>

            {error && (
              <div className="fv-register-error">
                {error}
              </div>
            )}

            {success && (
              <div className="fv-register-success">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="fv-register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create My Account →"}
            </button>

          </form>

          <div className="fv-existing-account">
            Already have an account?
            <Link to="/login"> Login Here</Link>
          </div>

          <div className="fv-register-secure">
            🔒 Your information is safe with us.
          </div>

        </section>

        <footer className="fv-register-footer">
          © 2026 FasalVistaar. Growing India's Agriculture Together.
        </footer>

      </main>
    </div>
  );
}

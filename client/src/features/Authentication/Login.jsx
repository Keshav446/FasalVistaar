
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./Login.css";

export default function Login() {
  const [role, setRole] = useState("farmer");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ...form, role }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid credentials");
      }

      if (data.user?.role !== role) {
        throw new Error("Account role does not match.");
      }

      // Prefer secure HttpOnly cookies in production.
      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      localStorage.setItem("role", role);

      navigate(
        role === "farmer"
          ? "/farmer/dashboard"
          : "/seller/dashboard"
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fv-login-page">

      {/* Header */}
      <header className="fv-login-header">
        <a href="/" className="fv-brand">
          <span className="fv-brand-icon">🌱</span>
          <span>Fasal<span>Vistaar</span></span>
        </a>

        <a href="/" className="fv-home-link">
          ← Back to Home
        </a>
      </header>

      {/* Main */}
      <main className="fv-login-main">

        <section className="fv-login-intro">
          <span className="fv-eyebrow">
            WELCOME TO FASALVISTAAR
          </span>

          <h1>
            Growing Together,
            <span> Growing Better.</span>
          </h1>

          <p>
            Connect with opportunities, manage your agricultural
            journey and grow with FasalVistaar.
          </p>
        </section>

        {/* Login Card */}
        <section className="fv-login-card">

          <div className="fv-card-heading">
            <h2>Welcome Back!</h2>
            <p>Choose your account type to continue.</p>
          </div>

          {/* Role Selection */}
          <div className="fv-role-options">

            <button
              type="button"
              className={`fv-role-card ${
                role === "farmer" ? "selected" : ""
              }`}
              onClick={() => {
                setRole("farmer");
                setError("");
              }}
            >
              <span className="fv-role-icon">🌾</span>
              <span className="fv-role-name">Farmer</span>
              <span className="fv-role-desc">
                Grow & Sell
              </span>
              {role === "farmer" && (
                <span className="fv-check">✓</span>
              )}
            </button>

            <button
              type="button"
              className={`fv-role-card ${
                role === "seller" ? "selected" : ""
              }`}
              onClick={() => {
                setRole("seller");
                setError("");
              }}
            >
              <span className="fv-role-icon">🛒</span>
              <span className="fv-role-name">Seller</span>
              <span className="fv-role-desc">
                Buy & Manage
              </span>
              {role === "seller" && (
                <span className="fv-check">✓</span>
              )}
            </button>

          </div>

          {/* Form */}
          <form onSubmit={handleLogin}>

            <div className="fv-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                required
              />
            </div>

            <div className="fv-field">
              <label htmlFor="password">Password</label>

              <div className="fv-password">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="fv-form-options">
              <label>
                <input type="checkbox" />
                Remember me
              </label>

              <a href="/forgot-password">
                Forgot Password?
              </a>
            </div>

            {error && (
              <div className="fv-error">{error}</div>
            )}

            <button
              type="submit"
              className="fv-submit"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Login to Account →"}
            </button>

          </form>

          <div className="fv-register">
            Don't have an account?
           <Link to="/register">Create Account</Link>
          </div>

          <div className="fv-secure">
            🔒 Your information is safe with us.
          </div>

        </section>

        <footer className="fv-footer">
          © 2026 FasalVistaar. Growing India's Agriculture Together.
        </footer>

      </main>
    </div>
  );
}

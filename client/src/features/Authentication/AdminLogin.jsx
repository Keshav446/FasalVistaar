import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });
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
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Invalid credentials");

      if (data.user?.role !== "admin") {
        throw new Error("This page is only for admin accounts.");
      }

      localStorage.setItem("role", "admin");
      window.dispatchEvent(new Event("auth-change"));
      if (data.user?.name) localStorage.setItem("adminName", data.user.name);

      navigate("/admin");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fv-login-page">
      <header className="fv-login-header">
        <a href="/" className="fv-brand">
          <span className="fv-brand-icon">🌱</span>
          <span>Fasal<span>Vistaar</span></span>
        </a>
        <a href="/" className="fv-home-link">← Back to Home</a>
      </header>

      <main className="fv-login-main">
        <section className="fv-login-intro">
          <span className="fv-eyebrow">FASALVISTAAR ADMIN</span>
          <h1>Look after the platform, <span>quietly.</span></h1>
          <p>
            Read farmer messages, verify shops, and keep the compare catalogue honest.
            Farmer and seller login is unchanged.
          </p>
        </section>

        <section className="fv-login-card">
          <div className="fv-card-heading">
            <h2>Admin sign in</h2>
            <p>Use the account created with the admin script. Public registration cannot create an admin.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="fv-field">
              <label htmlFor="admin-email">Email Address</label>
              <input
                id="admin-email"
                type="email"
                placeholder="Enter your admin email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoComplete="username"
              />
            </div>

            <div className="fv-field">
              <label htmlFor="admin-password">Password</label>
              <div className="fv-password">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && <div className="fv-error">{error}</div>}

            <button type="submit" className="fv-submit" disabled={loading}>
              {loading ? "Please wait..." : "Login to Admin →"}
            </button>
          </form>

          <div className="fv-register">
            Farmer or seller?
            <Link to="/login">Use the normal login</Link>
          </div>

          <div className="fv-secure">Your information is safe with us.</div>
        </section>

        <footer className="fv-footer">© 2026 FasalVistaar. Growing India's Agriculture Together.</footer>
      </main>
    </div>
  );
}

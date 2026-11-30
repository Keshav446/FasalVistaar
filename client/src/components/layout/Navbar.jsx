import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(
    () => typeof window !== "undefined" && localStorage.getItem("role") === "admin"
  );
  const navigate = useNavigate();

  useEffect(() => {
    const syncRole = () => {
      setIsAdmin(localStorage.getItem("role") === "admin");
    };

    window.addEventListener("auth-change", syncRole);
    window.addEventListener("storage", syncRole);

    return () => {
      window.removeEventListener("auth-change", syncRole);
      window.removeEventListener("storage", syncRole);
    };
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Verify Product", path: "/verify-product" },
    { name: "Compare", path: "/compare-products" },
    { name: "Find Sellers", path: "/sellers" },
    { name: "Knowledge", path: "/knowledge" },
    { name: "Ask Expert", path: "/ask-expert" },
    { name: "Help & Support", path: "/help-support" },
    ...(isAdmin ? [{ name: "Admin", path: "/admin" }] : []),
  ];

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleAdminLogout() {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5001";
    try {
      await fetch(`${apiUrl}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Ignore network errors during local session cleanup
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("adminName");
      window.dispatchEvent(new Event("auth-change"));
      setIsAdmin(false);
      closeMenu();
      navigate("/admin/login");
    }
  }
  };

  const getInitials = (name = "") => {
    return (
      name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "U"
    );
  };

  const profileContent = (
    <div className="profile-dropdown">
      <div className="profile-dropdown-info">
        <div className="profile-avatar-large">{getInitials(user?.name)}</div>

        <div className="profile-user-details">
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
          <small>{user?.role}</small>
        </div>
      </div>

      <div className="profile-divider" />

      <Link to="/profile" className="profile-dropdown-link" onClick={closeMenu}>
        <span>👤</span> My Profile
      </Link>

      {user?.role === "seller" && (
        <Link
          to="/seller-dashboard"
          className="profile-dropdown-link"
          onClick={closeMenu}
        >
          <span>🏪</span>
          Seller Dashboard
        </Link>
      )}

      <button
        type="button"
        className="profile-logout-btn"
        onClick={handleLogout}
      >
        <span>↪</span>
        Logout
      </button>
    </div>
  );

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <div className="logo-icon">🌱</div>

          <div className="logo-text">
            <h2>FasalVistaar</h2>
            <span>Growing Together</span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active-link" : "nav-link"
              }
              onClick={closeMenu}
            >
              {link.name}
            </NavLink>
          ))}

          {/* Mobile Authentication */}
          {!isAdmin ? (
            <div className="mobile-auth">
              <Link to="/login" onClick={closeMenu}>Login</Link>
              <Link
                to="/register"
                className="get-started-btn"
                onClick={closeMenu}
              >
                Get Started
              </Link>
            </div>
          ) : (
            <div className="mobile-auth">
              <button
                type="button"
                className="get-started-btn"
                onClick={handleAdminLogout}
              >
                Logout
              </button>
            </div>
          )}
        </nav>

        {/* Desktop Authentication */}
        <div className="nav-actions">
          {!isAdmin ? (
            <>
              <Link to="/login" className="login-btn">
                Login
              </Link>

              <Link to="/register" className="get-started-btn">
                Get Started
              </Link>
            </>
          ) : (
            <button
              type="button"
              className="login-btn"
              onClick={handleAdminLogout}
            >
              Logout
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );


export default Navbar;
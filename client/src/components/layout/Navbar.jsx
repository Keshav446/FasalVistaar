import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Verify Product", path: "/verify-product" },
    { name: "Compare", path: "/compare-products" },
    { name: "Find Sellers", path: "/sellers" },
    { name: "Knowledge", path: "/knowledge" },
    { name: "Ask Expert", path: "/ask-expert" },
    { name: "Help & Support", path: "/help-support" },
  ];

  function closeMenu() {
    setMenuOpen(false);
    setProfileOpen(false);
  }

  async function handleLogout() {
    try {
      await logout();
      closeMenu();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert(error.message || "Unable to logout. Please try again.");
    }
  }

  const dropdown = (
    <div className="profile-dropdown">
      <div className="profile-dropdown-info">
        <div className="profile-avatar-large">{initials(user?.name)}</div>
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
      {user?.role === "admin" && (
        <Link to="/admin" className="profile-dropdown-link" onClick={closeMenu}>
          <span>🌿</span> Admin dashboard
        </Link>
      )}
      {user?.role === "seller" && (
        <Link to="/seller-dashboard" className="profile-dropdown-link" onClick={closeMenu}>
          <span>🏪</span> Seller Dashboard
        </Link>
      )}
      <button type="button" className="profile-logout-btn" onClick={handleLogout}>
        <span>↪</span> Logout
      </button>
    </div>
  );

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <div className="logo-icon">🌱</div>
          <div className="logo-text">
            <h2>FasalVistaar</h2>
            <span>Growing Together</span>
          </div>
        </Link>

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

          <div className="mobile-auth">
            {!loading && (user ? (
              <div className="mobile-profile-section">
                <div className="mobile-profile-summary">
                  <Link to="/profile" onClick={closeMenu}>👤 My Profile</Link>
                  <div className="profile-avatar">{initials(user.name)}</div>
                  <div>
                    <strong>{user.name}</strong>
                    <small>{user.role}</small>
                  </div>
                </div>
                {user.role === "admin" && (
                  <Link to="/admin" onClick={closeMenu}>Admin dashboard</Link>
                )}
                {user.role === "seller" && (
                  <Link to="/seller-dashboard" onClick={closeMenu}>Seller Dashboard</Link>
                )}
                <button type="button" className="profile-logout-btn" onClick={handleLogout}>
                  ↪ Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu}>Login</Link>
                <Link to="/register" className="get-started-btn" onClick={closeMenu}>
                  Get Started
                </Link>
              </>
            ))}
          </div>
        </nav>

        <div className="nav-actions">
          {!loading && (user ? (
            <div className="profile-menu">
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
              >
                <div className="profile-avatar">{initials(user.name)}</div>
                <span className="profile-trigger-name">{user.name}</span>
                <span className="profile-chevron">{profileOpen ? "▲" : "▼"}</span>
              </button>
              {profileOpen && dropdown}
            </div>
          ) : (
            <>
              <Link to="/login" className="login-btn">Login</Link>
              <Link to="/register" className="get-started-btn">Get Started</Link>
            </>
          ))}
        </div>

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
}

export default Navbar;

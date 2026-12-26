import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiChevronDown,
  FiLogOut,
  FiMoon,
  FiSun,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
 
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const initial = user?.username?.charAt(0).toUpperCase() || "U";

  return (
    <header className="connectly-navbar">
      <div className="app-container connectly-nav-container">
        <button
          type="button"
          className="connectly-brand"
          onClick={() => navigate("/")}
          aria-label="Connectly Home"
        >
          <span className="connectly-logo">C</span>
          <span className="connectly-brand-name">Connectly</span>
        </button>

        <div className="navbar-user">
          <div className="nav-dropdown-wrapper" ref={dropdownRef}>
            <button
              type="button"
              className={`user-profile-btn ${menuOpen ? "open" : ""}`}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
            >
              <span className="user-avatar" aria-hidden="true">
                {initial}
              </span>
              <span className="user-info">
                <span className="user-name">{user?.username || "User"}</span>
              </span>
              <FiChevronDown className="user-chevron" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div className="nav-dropdown-menu" role="menu">
                <div className="nav-dropdown-header">
                  <div className="user-avatar user-avatar-lg" aria-hidden="true">
                    {initial}
                  </div>
                  <div className="nav-dropdown-meta">
                    <strong>{user?.username || "User"}</strong>
                    <small>{user?.email || "Connectly Member"}</small>
                  </div>
                </div>
                <div className="nav-dropdown-divider" />
                <button
                  type="button"
                  className="nav-dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    toggleTheme();
                    setMenuOpen(false);
                  }}
                >
                  {darkMode ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
                  <span>{darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
                </button>
                <div className="nav-dropdown-divider" />
                <button
                  type="button"
                  className="nav-dropdown-item danger"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  <FiLogOut aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

       

          <button
            type="button"
            className="nav-action-btn logout-btn"
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
          >
            <FiLogOut aria-hidden="true" />
            <span className="nav-btn-label">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

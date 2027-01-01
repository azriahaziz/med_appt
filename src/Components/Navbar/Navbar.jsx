import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(sessionStorage.getItem("auth-token"))
  );
  const [username, setUsername] = useState(() =>
    sessionStorage.getItem("name") || (sessionStorage.getItem("email") || "").split("@")[0]
  );
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const accountMenuRef = useRef(null);
  const accountButtonRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Read the session again when the route changes or authentication changes.
  useEffect(() => {
    const syncAuth = () => {
      const loggedIn = Boolean(sessionStorage.getItem("auth-token"));
      setIsLoggedIn(loggedIn);
      setUsername(loggedIn
        ? sessionStorage.getItem("name") || (sessionStorage.getItem("email") || "").split("@")[0]
        : "");
      if (!loggedIn) setShowAccountMenu(false);
    };

    syncAuth();
    setShowAccountMenu(false);
    window.addEventListener("auth-change", syncAuth);
    return () => window.removeEventListener("auth-change", syncAuth);
  }, [location.pathname]);

  // Close the disclosure when the user clicks outside it or presses Escape.
  useEffect(() => {
    if (!showAccountMenu) return;
    function handleOutsideClick(event) {
      if (!accountMenuRef.current?.contains(event.target)) setShowAccountMenu(false);
    }
    function handleEscape(event) {
      if (event.key === "Escape") {
        setShowAccountMenu(false);
        accountButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showAccountMenu]);

  function handleLogout() {
    // Clear only the keys associated with this app's authentication.
    ["auth-token", "name", "phone", "email"].forEach((key) => {
      sessionStorage.removeItem(key);
    });
    setIsLoggedIn(false);
    setUsername("");
    setShowAccountMenu(false);
    window.dispatchEvent(new Event("auth-change"));
    navigate("/", { replace: true });
  }

  return (
    <div>
      <header className="site-header">
        <nav aria-label="Main navigation">
          <div className="navbar">
            <Link className="brand" to="/">
              <span className="brand-mark" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11 3.5h6v7.5h7.5v6H17v7.5h-6V17H3.5v-6H11V3.5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                  <path d="M11 17l6-6" stroke="#087b70" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <span className="brand-name">Stay<span>Healthy</span></span>
            </Link>

            <div className="nav-links">
              <NavLink className="nav-link" to="/" end>Home</NavLink>
              <NavLink className="nav-link" to="/appointments">Appointments</NavLink>
              <NavLink className="nav-link" to="/reviews">Reviews</NavLink>
            </div>

            <div className="auth-actions">
              {isLoggedIn ? (
                <>
                  <div className="account-dropdown" ref={accountMenuRef}>
                    <button
                      ref={accountButtonRef}
                      type="button"
                      className="account-trigger"
                      aria-expanded={showAccountMenu}
                      aria-controls="account-dropdown-links"
                      onClick={() => setShowAccountMenu((previous) => !previous)}
                    >
                      <span className="account-welcome">Welcome, {username || "User"}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <div className="account-menu" id="account-dropdown-links" hidden={!showAccountMenu}>
                      <NavLink className="account-menu-link" to="/profile" onClick={() => setShowAccountMenu(false)}>
                        Your Profile
                      </NavLink>
                      <NavLink className="account-menu-link" to="/reports" onClick={() => setShowAccountMenu(false)}>
                        Your Reports
                      </NavLink>
                    </div>
                  </div>
                  <button type="button" className="button button-primary" onClick={handleLogout}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink className="button button-secondary" to="/signup">Sign Up</NavLink>
                  <NavLink className="button button-primary" to="/login">Login</NavLink>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>
    </div>
  );
}

export default Navbar;

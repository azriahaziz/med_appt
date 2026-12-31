import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(sessionStorage.getItem("auth-token"))
  );
  const [username, setUsername] = useState(
    () => (sessionStorage.getItem("email") || "").split("@")[0]
  );
  const navigate = useNavigate();
  const location = useLocation();

  // Read the session again when the route changes or authentication changes.
  useEffect(() => {
    const syncAuth = () => {
        const token = sessionStorage.getItem("auth-token");
        const email = sessionStorage.getItem("email") || "";

        setIsLoggedIn(Boolean(token));
        setUsername(token ? email.split("@")[0] : "");
    };

    syncAuth();

    window.addEventListener("auth-change", syncAuth);

    return () => {
        window.removeEventListener("auth-change", syncAuth);
    };
}, [location.pathname]);

    function handleLogout() {
        sessionStorage.removeItem("auth-token");
        sessionStorage.removeItem("name");
        sessionStorage.removeItem("phone");
        sessionStorage.removeItem("email");

        setIsLoggedIn(false);
        setUsername("");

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
                <span className="account-name">
                    Welcome, {username}
                </span>

                <button
                    type="button"
                    className="button button-primary"
                    onClick={handleLogout}
                >
                    Logout
                </button>
                </>
            ) : (
                <>
                <NavLink className="button button-secondary" to="/signup">
                    Sign Up
                </NavLink>

                <NavLink className="button button-primary" to="/login">
                    Login
                </NavLink>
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

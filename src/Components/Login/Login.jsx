
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import "./Login.css";
import doctorImage from "../../assets/doctor.png";

function Login() {
  // State variables
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showerr, setShowerr] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Redirect users who are already authenticated
  useEffect(() => {
    if (sessionStorage.getItem("auth-token")) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  // Function to handle login form submission
  async function login(event) {
    event.preventDefault();

    if (loading) return;

    setShowerr("");
    setLoading(true);

    try {
      // Send POST request to the login API
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      // Parse the response JSON
      const json = await response.json();

      if (response.ok && json.authtoken) {
        // Store authentication token and email
        sessionStorage.setItem("auth-token", json.authtoken);
        sessionStorage.setItem("email", email.trim());

        // Notify Navbar that authentication has changed
        window.dispatchEvent(new Event("auth-change"));

        // Redirect to Home page
        navigate("/", { replace: true });

      } else if (Array.isArray(json.errors) && json.errors.length) {
        // Display validation errors from backend
        setShowerr(
          json.errors
            .map((error) => error.msg || "Invalid input.")
            .join(" ")
        );

      } else {
        // Display login error
        setShowerr(
          typeof json.error === "string"
            ? json.error
            : "Login failed. Please check your credentials."
        );
      }

    } catch (error) {
      // Handle server or connection errors
      setShowerr(
        "Unable to connect to the login service. Check that your server is running and try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-layout">

      {/* Healthcare Image */}
      <figure className="login-visual">
        <img
          src={doctorImage}
          alt="A friendly physician in a consultation room"
        />

        <figcaption className="login-caption">
          Healthcare for every community.
        </figcaption>
      </figure>

      {/* Login Form */}
      <section
        className="login-panel"
        aria-labelledby="login-heading"
      >

        <h1 id="login-heading">Welcome back</h1>

        <p className="login-intro">
          Log in to your StayHealthy account to manage your care.
        </p>

        <form
          className="login-form"
          id="login-form"
          method="POST"
          onSubmit={login}
          onChange={() => setShowerr("")}
        >

          {/* Email Input */}
          <div className="field">
            <label htmlFor="email">
              Email{" "}
              <span className="required-mark" aria-hidden="true">
                *
              </span>
            </label>

            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
              required
            />
          </div>

          {/* Password Input */}
          <div className="field">
            <label htmlFor="password">
              Password{" "}
              <span className="required-mark" aria-hidden="true">
                *
              </span>
            </label>

            <div className="password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              {/* Show or Hide Password */}
              <button
                type="button"
                className="password-toggle"
                aria-controls="password"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                aria-pressed={showPassword}
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <div className="form-actions">
            <button
              type="submit"
              className="button button-primary login-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>

          {/* Display Error Messages */}
          {showerr && (
            <p
              className="error-text"
              role="alert"
              style={{
                color: "#a93432",
                fontSize: "14px",
                margin: 0,
              }}
            >
              {showerr}
            </p>
          )}

        </form>

        {/* Link to Sign-Up Page */}
        <p className="account-prompt">
          Don't have an account?{" "}
          <Link to="/signup">Sign Up</Link>
        </p>

      </section>
    </main>
  );
}

export default Login;
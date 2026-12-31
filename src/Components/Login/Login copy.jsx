import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";
import doctorImage from "../../assets/doctor.png";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    // Native browser validation runs before this handler.
    // This front-end preview does not authenticate or transmit credentials.
    setMessage(
      "Form validated successfully. This is a preview; no authentication has been performed."
    );
  }

  return (
    <main className="login-layout">
      <figure className="login-visual">
        <img
          src={doctorImage}
          alt="A friendly physician in a consultation room"
        />
        <figcaption className="login-caption">
          Healthcare for every community.
        </figcaption>
      </figure>

      <section className="login-panel" aria-labelledby="login-heading">
        <h1 id="login-heading">Welcome back</h1>
        <p className="login-intro">
          Log in to your StayHealthy account to manage your care.
        </p>

        <form
          className="login-form"
          id="login-form"
          onSubmit={handleSubmit}
          onChange={() => setMessage("")}
        >
          <div className="field">
            <label htmlFor="email">
              Email <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email address"
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">
              Password <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <div className="password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-controls="password"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((previous) => !previous)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="button button-primary login-submit">
              Login
            </button>
          </div>

          {message && <p className="form-status" role="status">{message}</p>}
        </form>

        <p className="account-prompt">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;

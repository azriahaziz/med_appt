import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Sign_Up.css";
import doctorImage from "../../assets/doctor.png";

function Sign_Up() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    // Native browser validation runs before submission.
    // No backend call is made by this front-end prototype.
    setMessage(
      "Form validated successfully. This is a preview; no account has been created."
    );
  }

  function handleReset() {
    setShowPassword(false);
    setMessage("");
  }

  return (
    <main className="signup-layout">
      <figure className="signup-visual">
        <img
          src={doctorImage}
          alt="A friendly physician in a consultation room"
        />
        <figcaption className="signup-caption">
          Healthcare for every community.
        </figcaption>
      </figure>

      <section className="signup-panel" aria-labelledby="signup-heading">
        <h1 id="signup-heading">Create your account</h1>
        <p className="signup-intro">
          Join StayHealthy to access or provide care online.
        </p>

        <form
          className="signup-form"
          id="signup-form"
          onSubmit={handleSubmit}
          onReset={handleReset}
          onChange={() => setMessage("")}
        >
          <div className="field">
            <label htmlFor="role">Role <span className="required-mark" aria-hidden="true">*</span></label>
            <select id="role" name="role" defaultValue="" required>
              <option value="" disabled>Select your role</option>
              <option value="Doctor">Doctor</option>
              <option value="Patient">Patient</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="name">Name <span className="required-mark" aria-hidden="true">*</span></label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter your full name"
              autoComplete="name"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="phone">Phone Number <span className="required-mark" aria-hidden="true">*</span></label>
            <input
              type="tel"
              id="phone"
              name="phone"
              placeholder="e.g. +60 12 345 6789"
              autoComplete="tel"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email <span className="required-mark" aria-hidden="true">*</span></label>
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
            <label htmlFor="password">Password <span className="required-mark" aria-hidden="true">*</span></label>
            <div className="password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                placeholder="Create a password"
                minLength={8}
                autoComplete="new-password"
                aria-describedby="password-help"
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
            <p className="help-text" id="password-help">
              Use at least 8 characters.
            </p>
          </div>

          <div className="form-actions">
            <button type="submit" className="button button-primary signup-submit">
              Submit
            </button>
            <button type="reset" className="button button-secondary reset-button">
              Reset
            </button>
          </div>

          {message && <p className="form-status" role="status">{message}</p>}
        </form>

        <p className="account-prompt">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
}

export default Sign_Up;

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import "./Sign_Up.css";
import doctorImage from "../../assets/doctor.png";

function Sign_Up() {
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showerr, setShowerr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Register the user using the Express server API.
  async function register(event) {
    event.preventDefault();
    setShowerr("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Role is required by the form but is not stored by the supplied API.
        body: JSON.stringify({ name: name.trim(), email: email.trim(),
          password, phone: phone.trim() }),
      });

      const json = await response.json();

      if (response.ok && json.authtoken) {
        sessionStorage.setItem("auth-token", json.authtoken);
        sessionStorage.setItem("name", name.trim());
        sessionStorage.setItem("phone", phone.trim());
        sessionStorage.setItem("email", email.trim());

        // Tell the Navbar to update its authentication state.
        window.dispatchEvent(new Event("auth-change"));
        navigate("/", { replace: true });
      } else if (Array.isArray(json.errors) && json.errors.length) {
        setShowerr(json.errors.map((error) => error.msg || "Invalid input.").join(" "));
      } else {
        setShowerr(typeof json.error === "string" ? json.error : "Registration failed. Please try again.");
      }
    } catch (error) {
      setShowerr("Unable to complete registration. Check that the server is running and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setRole("");
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setShowPassword(false);
    setShowerr("");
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
          method="POST"
          onSubmit={register}
          onReset={handleReset}
          onChange={() => setShowerr("")}
        >
          <div className="field">
            <label htmlFor="role">Role <span className="required-mark" aria-hidden="true">*</span></label>
            <select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value)} required>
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
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            <button type="submit" className="button button-primary signup-submit" disabled={loading}>
              {loading ? "Registering..." : "Submit"}
            </button>
            <button type="reset" className="button button-secondary reset-button" disabled={loading}>
              Reset
            </button>
          </div>

          {showerr && <p className="error-text" role="alert" style={{ color: "#a93432", fontSize: "14px", margin: 0 }}>{showerr}</p>}
        </form>

        <p className="account-prompt">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
}

export default Sign_Up;

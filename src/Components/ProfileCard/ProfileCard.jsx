import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import "./ProfileCard.css";

const EMPTY_PROFILE = { name: "", email: "", phone: "" };

// Keep only the fields appropriate for the profile card and update payload.
function normalizeProfile(data, email) {
  const user = data?.user ?? data;
  if (!user || typeof user !== "object" || Array.isArray(user)) {
    throw new Error("The server returned an invalid user profile.");
  }
  return {
    name: String(user.name ?? ""),
    email: String(user.email ?? email ?? ""),
    phone: String(user.phone ?? ""),
  };
}

function clearExpiredSession() {
  ["auth-token", "name", "phone", "email"].forEach((key) => sessionStorage.removeItem(key));
  window.dispatchEvent(new Event("auth-change"));
}

function ProfileCard() {
  const navigate = useNavigate();
  const [userDetails, setUserDetails] = useState(EMPTY_PROFILE);
  const [updatedDetails, setUpdatedDetails] = useState(EMPTY_PROFILE);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [retry, setRetry] = useState(0);
  const [hasProfile, setHasProfile] = useState(false);
  const saveRequest = useRef(null);

  // Load the authenticated user's profile when this route opens.
  useEffect(() => {
    const authtoken = sessionStorage.getItem("auth-token");
    const email = sessionStorage.getItem("email");
    if (!authtoken || !email) {
      navigate("/login", { replace: true });
      return;
    }

    const controller = new AbortController();
    const isCurrentSession = () => sessionStorage.getItem("auth-token") === authtoken
      && sessionStorage.getItem("email") === email;

    async function fetchUserProfile() {
      setLoading(true);
      setError("");
      setHasProfile(false);
      try {
        const response = await fetch(`${API_URL}/api/auth/user`, {
          headers: { Authorization: `Bearer ${authtoken}`, Email: email },
          signal: controller.signal,
        });
        if (controller.signal.aborted || !isCurrentSession()) return;
        if (response.status === 401) {
          clearExpiredSession();
          navigate("/login", { replace: true });
          return;
        }
        if (!response.ok) throw new Error("Failed to fetch user profile. Please try again.");

        const data = normalizeProfile(await response.json(), email);
        if (controller.signal.aborted || !isCurrentSession()) return;
        setUserDetails(data);
        setUpdatedDetails(data);
        setHasProfile(true);
        sessionStorage.setItem("name", data.name);
        sessionStorage.setItem("phone", data.phone);
        window.dispatchEvent(new Event("auth-change"));
      } catch (err) {
        if (!controller.signal.aborted && isCurrentSession()) {
          setError(err.message || "Unable to load your profile.");
        }
      } finally {
        if (!controller.signal.aborted && isCurrentSession()) setLoading(false);
      }
    }

    fetchUserProfile();
    return () => controller.abort();
  }, [navigate, retry]);

  useEffect(() => () => saveRequest.current?.abort(), []);

  function handleEdit() {
    setUpdatedDetails({ ...userDetails });
    setError("");
    setSuccess("");
    setEditMode(true);
  }

  function handleCancel() {
    setUpdatedDetails({ ...userDetails });
    setError("");
    setEditMode(false);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;
    setUpdatedDetails((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  // Save only profile fields; the account email remains unchanged.
  async function handleSubmit(event) {
    event.preventDefault();
    if (saveRequest.current || saving) return;
    const authtoken = sessionStorage.getItem("auth-token");
    const email = sessionStorage.getItem("email");
    if (!authtoken || !email) {
      navigate("/login", { replace: true });
      return;
    }

    const name = updatedDetails.name.trim();
    const phone = updatedDetails.phone.trim();
    if (!name || !phone || !/^[+\d][\d\s().-]{5,24}$/.test(phone) || phone.replace(/\D/g, "").length < 6) {
      setError("Enter your full name and a valid phone number.");
      return;
    }

    const payload = { name, phone, email: userDetails.email };
    const controller = new AbortController();
    saveRequest.current = controller;
    setSaving(true);
    setError("");
    setSuccess("");
    const isCurrentSession = () => sessionStorage.getItem("auth-token") === authtoken
      && sessionStorage.getItem("email") === email;

    try {
      const response = await fetch(`${API_URL}/api/auth/user`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${authtoken}`,
          "Content-Type": "application/json",
          Email: email,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (controller.signal.aborted || !isCurrentSession()) return;
      if (response.status === 401) {
        clearExpiredSession();
        navigate("/login", { replace: true });
        return;
      }
      if (!response.ok) throw new Error("Failed to update profile. Please try again.");

      sessionStorage.setItem("name", payload.name);
      sessionStorage.setItem("phone", payload.phone);
      setUserDetails(payload);
      setUpdatedDetails(payload);
      setEditMode(false);
      setSuccess("Profile updated successfully.");
      window.dispatchEvent(new Event("auth-change"));
    } catch (err) {
      if (!controller.signal.aborted && isCurrentSession()) {
        setError(err.message || "Unable to save your profile.");
      }
    } finally {
      saveRequest.current = null;
      if (!controller.signal.aborted && isCurrentSession()) setSaving(false);
    }
  }

  const initials = userDetails.name.trim().split(/\s+/).slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase()).join("") || "U";

  return (
    <main className="pc-page">
      <h1>Your profile</h1>
      <section className="pc-card" aria-label="Account details" aria-busy={loading || saving}>
        {loading ? (
          <p className="pc-text" role="status">Loading your profile...</p>
        ) : !hasProfile ? (
          <>
            <p className="pc-error" role="alert">{error || "Profile unavailable."}</p>
            <button className="pc-primary" type="button" onClick={() => setRetry((previous) => previous + 1)}>Try again</button>
          </>
        ) : (
          <>
            <div className="pc-identity">
              <div className="pc-avatar" aria-hidden="true">{initials}</div>
              <div>
                <h2>Welcome, {userDetails.name || "there"}</h2>
                <p>{userDetails.email}</p>
              </div>
            </div>
            {editMode ? (
              <form className="pc-form" onSubmit={handleSubmit}>
                <label htmlFor="pc-name">Full name</label>
                <input id="pc-name" name="name" value={updatedDetails.name} onChange={handleInputChange} autoComplete="name" required maxLength={100} disabled={saving} />
                <label htmlFor="pc-email">Email</label>
                <input id="pc-email" type="email" value={userDetails.email} disabled />
                <p className="pc-hint">Your account email cannot be changed here.</p>
                <label htmlFor="pc-phone">Phone number</label>
                <input id="pc-phone" type="tel" name="phone" value={updatedDetails.phone} onChange={handleInputChange} autoComplete="tel" required maxLength={25} disabled={saving} />
                {error && <p className="pc-error" role="alert">{error}</p>}
                <div className="pc-actions">
                  <button className="pc-secondary" type="button" onClick={handleCancel} disabled={saving}>Cancel</button>
                  <button className="pc-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
                </div>
              </form>
            ) : (
              <>
                <dl className="pc-details">
                  <dt>Full name</dt><dd>{userDetails.name || "Not provided"}</dd>
                  <dt>Email</dt><dd>{userDetails.email}</dd>
                  <dt>Phone number</dt><dd>{userDetails.phone || "Not provided"}</dd>
                </dl>
                {success && <p className="pc-success" role="status">{success}</p>}
                <div className="pc-actions">
                  <button type="button" className="pc-primary" onClick={handleEdit}>Edit profile</button>
                </div>
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default ProfileCard;

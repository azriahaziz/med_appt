import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAppointmentNotifications } from "../Notification/Notification";
import GiveReviews from "./GiveReviews";
import "./ReviewForm.css";

// Display consultations and receive reviews from GiveReviews.
function ReviewForm({ consultations, onSubmitReview }) {
  // Read the same appointment state used by DoctorCard and Notification.
  const notification = useAppointmentNotifications();
  const isLoggedIn = Boolean(sessionStorage.getItem("auth-token"));
  const sessionKey = JSON.stringify([sessionStorage.getItem("auth-token"), sessionStorage.getItem("email")]);
  const [localReviews, setLocalReviews] = useState({});

  function reviewKey(consultation) {
    return JSON.stringify([sessionKey, consultation.id ?? consultation.doctorId,
      consultation.appointmentDate, consultation.appointmentTime]);
  }

  function canReview(consultation) {
    // Course demo bookings allow feedback immediately. Real consultations
    // must be marked completed before patients can review them.
    return consultation.status === "completed" || consultation.isDemo === true;
  }

  // An optional consultations prop can supply the patient's history from an API.
  // Current demo appointments come from the shared React Context.
  const rows = isLoggedIn
    ? (consultations ?? Object.entries(notification?.appointments ?? {}).map(
        ([id, appointment]) => ({ ...appointment, id })
      )).filter((consultation) => consultation.status !== "cancelled")
    : [];

  async function handleReviewSubmit(consultation, reviewDetails) {
    if (!isLoggedIn || !canReview(consultation) || consultation.reviewed || localReviews[reviewKey(consultation)]) {
      throw new Error("This consultation is not available for another review.");
    }

    // Optional API integration for a completed consultation history.
    if (consultations) {
      await onSubmitReview?.(consultation, reviewDetails);
      setLocalReviews((previous) => ({
        ...previous,
        [reviewKey(consultation)]: reviewDetails,
      }));
      return;
    }

    // The existing appointment context persists between routes. Store the
    // review on the specific booked appointment, not just on the button.
    const key = consultation.id ?? consultation.doctorId;
    const current = notification?.appointments?.[key];
    if (!current || current.reviewed || current.status === "cancelled") {
      throw new Error("This appointment is unavailable or has already been reviewed.");
    }
    notification.updateAppointment(key, {
      ...current,
      reviewed: true,
      reviewDetails,
    });
  }

  return (
    <main className="rf-page">
      <header className="rf-page-heading">
        <h1 id="rf-reviews-heading">Reviews</h1>
      </header>

      <section className="rf-table-card" aria-labelledby="rf-reviews-heading">

        <div className="rf-table-scroll" tabIndex={0} role="region" aria-label="Consultations table">
          <table className="rf-table">
            <thead>
              <tr>
                <th scope="col">Serial Number</th>
                <th scope="col">Doctor Name</th>
                <th scope="col">Doctor Speciality</th>
                <th scope="col">Provide feedback</th>
                <th scope="col">Review Given</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((consultation, index) => {
                const reviewDetails = consultation.reviewDetails || localReviews[reviewKey(consultation)];
                const reviewed = Boolean(consultation.reviewed || reviewDetails);
                return (
                <tr key={consultation.id ?? consultation.doctorId}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{consultation.doctorName}</strong>
                    {consultation.isDemo && <span className="rf-secondary">Demo appointment</span>}
                  </td>
                  <td>{consultation.specialty}</td>
                  <td>
                    <GiveReviews
                      consultation={consultation}
                      reviewed={reviewed}
                      canReview={canReview(consultation)}
                      onSubmitReview={(details) => handleReviewSubmit(consultation, details)}
                    />
                  </td>
                  <td>
                    <span className={"rf-status " + (reviewed ? "rf-status-done" : "rf-status-pending")}>
                      {reviewed ? "Yes" : "No"}
                    </span>
                    {reviewDetails && (
                      <div className="rf-submitted-review">
                        <span className="rf-submitted-rating" aria-label={reviewDetails.rating + " out of 5 stars"}>
                          {"★".repeat(reviewDetails.rating)}{"☆".repeat(5 - reviewDetails.rating)}
                        </span>
                        <p>{reviewDetails.review}</p>
                      </div>
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {rows.length === 0 && (
          <div className="rf-empty">
            <h3>{isLoggedIn ? "No consultations yet" : "Log in to see your consultations"}</h3>
            <p>{isLoggedIn
              ? "Your booked appointments will appear here."
              : "Your consultation history is available when you are signed in."}</p>
            <Link className="rf-link" to={isLoggedIn ? "/appointments" : "/login"}>
              {isLoggedIn ? "Book an appointment" : "Log in"}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default ReviewForm;

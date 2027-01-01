import React, { useId, useRef, useState } from "react";
import "./ReviewForm.css";

// Exercise 2: Display and submit one review for a consultation.
function GiveReviews({
  consultation,
  reviewed = false,
  canReview = true,
  onSubmitReview,
}) {
  const id = useId();
  const dialogRef = useRef(null);
  const submittingRef = useRef(false);
  const [showForm, setShowForm] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState(null);
  const [showWarning, setShowWarning] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialName = consultation?.patientName || sessionStorage.getItem("name") || "";
  const [formData, setFormData] = useState({
    name: initialName,
    review: "",
    rating: 0,
  });

  const alreadyReviewed = reviewed || Boolean(submittedMessage);

  function handleButtonClick() {
    if (alreadyReviewed || !canReview || submittingRef.current) return;
    setShowWarning("");
    setShowForm(true);
    dialogRef.current?.showModal();
  }

  function closeForm() {
    if (submittingRef.current) return;
    dialogRef.current?.close();
    setShowForm(false);
    setShowWarning("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: name === "rating" ? Number(value) : value,
    }));
    setShowWarning("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (alreadyReviewed || !canReview || submittingRef.current) return;

    const name = formData.name.trim();
    const review = formData.review.trim();
    const rating = Number(formData.rating);
    if (!name || !review || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      setShowWarning("Please enter your name, your review and a rating from 1 to 5.");
      return;
    }
    if (name.length > 100 || review.length > 500) {
      setShowWarning("Please keep your name within 100 characters and review within 500 characters.");
      return;
    }

    const details = { name, review, rating };
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      await onSubmitReview?.(details);
      setSubmittedMessage(details);
      dialogRef.current?.close();
      setShowForm(false);
      setFormData({ name: initialName, review: "", rating: 0 });
      setShowWarning("");
    } catch (error) {
      setShowWarning(error?.message || "Unable to submit your review. Please try again.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rf-give-review">
      <button
        type="button"
        className="rf-feedback-button"
        onClick={handleButtonClick}
        disabled={alreadyReviewed || !canReview || isSubmitting}
        aria-label={alreadyReviewed ? "Review submitted" : "Provide feedback for " + (consultation?.doctorName || "your consultation")}
      >
        {alreadyReviewed ? "Submitted" : "Click Here"}
      </button>

      {!canReview && !alreadyReviewed && (
        <span className="rf-secondary">After consultation</span>
      )}
      {submittedMessage && <span className="rf-sr-only" role="status">Your review was submitted.</span>}

      <dialog
        ref={dialogRef}
        className="rf-review-dialog"
        aria-labelledby={id + "-heading"}
        onCancel={(event) => {
          event.preventDefault();
          closeForm();
        }}
      >
        <div className="rf-dialog-heading">
          <h2 id={id + "-heading"}>Give Your Review</h2>
          <button type="button" className="rf-close" onClick={closeForm} disabled={isSubmitting} aria-label="Close review form">&times;</button>
        </div>

        {consultation?.doctorName && (
          <p className="rf-review-doctor">{consultation.doctorName} · {consultation.specialty}</p>
        )}

        {showForm && (
          <form className="rf-review-form" onSubmit={handleSubmit} noValidate>
            <div className="rf-review-field">
              <label htmlFor={id + "-name"}>Name:</label>
              <input
                type="text"
                id={id + "-name"}
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                autoComplete="name"
                required
                maxLength={100}
                disabled={isSubmitting}
              />
            </div>
            <div className="rf-review-field">
              <label htmlFor={id + "-review"}>Review:</label>
              <textarea
                id={id + "-review"}
                name="review"
                value={formData.review}
                onChange={handleChange}
                placeholder="Tell us about your consultation"
                rows={4}
                required
                maxLength={500}
                disabled={isSubmitting}
              />
              <span className="rf-review-count">{formData.review.length} / 500</span>
            </div>

            <fieldset className="rf-rating-field">
              <legend>Rating:</legend>
              <div className="rf-rating-stars">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <label className="rf-star-option" key={rating}>
                    <input
                      className="rf-sr-only"
                      type="radio"
                      name={id + "-rating"}
                      value={rating}
                      checked={formData.rating === rating}
                      onChange={(event) => {
                        setFormData((previous) => ({ ...previous, rating: Number(event.target.value) }));
                        setShowWarning("");
                      }}
                      aria-label={rating + (rating === 1 ? " star" : " stars")}
                      disabled={isSubmitting}
                      required
                    />
                    <span className={rating <= formData.rating ? "rf-star selected" : "rf-star"} aria-hidden="true">★</span>
                  </label>
                ))}
                <span className="rf-rating-value">{formData.rating ? formData.rating + " / 5" : "Select a rating"}</span>
              </div>
            </fieldset>

            {showWarning && <p className="rf-warning" role="alert">{showWarning}</p>}
            <button type="submit" className="rf-submit-review" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}

export default GiveReviews;

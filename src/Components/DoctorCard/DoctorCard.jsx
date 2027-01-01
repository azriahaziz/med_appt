import React, { useId, useRef, useState } from "react";
import "./DoctorCard.css";
import AppointmentForm from "../AppointmentForm/AppointmentForm";

// Reusable Doctor Card. The default information is fictional sample data.
function DoctorCard({
  id,
  name = "Dr. Priya Raman",
  specialty,
  speciality,
  experience = "12 years",
  rating,
  ratings,
  image,
  portrait = 1,
  careerProfile,
  onBookAppointment,
  onCancelAppointment,
  appointment: controlledAppointment,
  onAppointmentChange,
}) {
  const doctorSpecialty = specialty || speciality || "General Physician";
  const doctorRating = rating ?? ratings ?? 4.9;
  const doctorExperience =
    typeof experience === "number" ? experience + " years" : experience;
  const dialogRef = useRef(null);
  const headingId = useId();
  const bookingId = useId();
  const [bookingVersion, setBookingVersion] = useState(0);
  const [localAppointment, setLocalAppointment] = useState(null);
  const [isBooking, setIsBooking] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  // Use parent state when provided, otherwise keep the booking in this card.
  const appointment = controlledAppointment === undefined
    ? localAppointment
    : controlledAppointment;

  function updateAppointment(nextAppointment) {
    if (controlledAppointment === undefined) {
      setLocalAppointment(nextAppointment);
    }
    onAppointmentChange?.(nextAppointment);
  }

  const doctor = {
    id,
    name,
    specialty: doctorSpecialty,
    experience: doctorExperience,
    rating: doctorRating,
  };

  // Open and reset the reusable AppointmentForm component.
  function handleBookAppointment() {
    if (appointment || isBooking) return;
    setStatus("");
    setError("");
    setBookingVersion((previous) => previous + 1);
    dialogRef.current?.showModal();
  }

  // Called only after the appointment form passes validation.
  async function handleConfirmAppointment(details) {
    if (appointment || isBooking) {
      throw new Error("An appointment already exists or is being booked.");
    }

    setIsBooking(true);
    try {
      // Optional callback for a future backend integration.
      await onBookAppointment?.(details);
      updateAppointment(details);
      setStatus(onBookAppointment ? "Appointment booked." : "Demo appointment booked.");
      dialogRef.current?.close();
    } finally {
      setIsBooking(false);
    }
  }

  // Cancel an existing appointment and restore the booking button.
  async function handleCancelAppointment() {
    if (!appointment || isCancelling) return;
    if (!window.confirm("Cancel your appointment with " + name + "?")) return;

    setIsCancelling(true);
    setError("");
    setStatus("");

    try {
      if (onBookAppointment && !onCancelAppointment) {
        throw new Error("Cancellation service is not configured.");
      }
      await onCancelAppointment?.(appointment);
      updateAppointment(null);
      setStatus(onCancelAppointment ? "Appointment cancelled." : "Demo appointment cancelled.");
    } catch (err) {
      setError(err?.message || "Unable to cancel the appointment. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <article className="dc-card" aria-labelledby={headingId}>
      {/* Doctor information */}
      <div className="dc-profile">
        {image ? (
          <img className="dc-photo dc-custom-photo" src={image} alt="" />
        ) : (
          <div
            className={"dc-photo dc-portrait-" + ([1, 2, 3].includes(portrait) ? portrait : 1)}
            role="img"
            aria-label="Sample doctor portrait"
          />
        )}

        <div className="dc-identity">
          <h3 id={headingId}>{name}</h3>
          <p className="dc-specialty">{doctorSpecialty}</p>
        </div>
      </div>

      {careerProfile && (
        <p className="dc-career-profile">{careerProfile}</p>
      )}

      {/* Doctor experience and rating */}
      <div className="dc-details">
        <div className="dc-detail">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="7" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="M9 7V4h6v3M3 12h18m-9-2v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span><strong>{doctorExperience}</strong><br />Experience</span>
        </div>

        <div className="dc-detail dc-rating" aria-label={"Rating " + doctorRating + " out of 5"}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="#d79a39" aria-hidden="true">
            <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z" />
          </svg>
          <span><strong>{doctorRating}</strong><br />Rating</span>
        </div>
      </div>

      {/* Switch between booking and cancellation when an appointment exists. */}
      {appointment ? (
        <>
          <div className="dc-booked-info">
            <strong>{onBookAppointment ? "Appointment booked" : "Demo appointment booked"}</strong>
            <span>Date: {appointment.appointmentDate}</span>
            <span>Time: {appointment.appointmentTime}</span>
          </div>
          <button
            type="button"
            className="dc-cancel-button"
            onClick={handleCancelAppointment}
            disabled={isCancelling}
          >
            {isCancelling ? "Cancelling..." : "Cancel appointment"}
          </button>
        </>
      ) : (
        <button type="button" className="dc-book-button" onClick={handleBookAppointment} disabled={isBooking}>
          Book appointment
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {status && <p className="dc-status" role="status">{status}</p>}
      {error && <p className="dc-error" role="alert">{error}</p>}

      {/* Reusable appointment booking form */}
      <dialog
        ref={dialogRef}
        className="dc-dialog"
        aria-labelledby={bookingId}
        onCancel={(event) => { if (isBooking) event.preventDefault(); }}
      >
        <div className="dc-dialog-header">
          <h2 id={bookingId}>Book an appointment</h2>
          <button
            type="button"
            aria-label="Close booking"
            className="dc-close-button"
            disabled={isBooking}
            onClick={() => dialogRef.current?.close()}
          >
            &times;
          </button>
        </div>

        <AppointmentForm
          key={bookingVersion}
          doctor={doctor}
          onSubmitAppointment={handleConfirmAppointment}
          onCancel={() => dialogRef.current?.close()}
        />
      </dialog>
    </article>
  );
}

export default DoctorCard;

import React, { useId, useRef, useState } from "react";
import "./DoctorCard.css";
import AppointmentForm from "../AppointmentForm/AppointmentForm";

function todayLocal() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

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
}) {
  const doctorSpecialty = specialty || speciality || "General Physician";
  const doctorRating = rating ?? ratings ?? 4.9;
  const doctorExperience =
    typeof experience === "number" ? experience + " years" : experience;
  const dialogRef = useRef(null);
  const headingId = useId();
  const bookingId = useId();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");

  // The parent can provide its own booking handler or appointment form.
  function handleBookAppointment() {
    setBookingVersion((previous) => previous + 1);
    dialogRef.current?.showModal();
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!date || date < todayLocal() || !time) {
      setMessage("Please select a valid appointment date and time.");
      return;
    }

    setMessage(
      "Demo appointment request for " + name + " on " +
      date + " at " + time + ". No actual appointment has been made."
    );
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

      {/* Book appointment button */}
      <button type="button" className="dc-book-button" onClick={handleBookAppointment}>
        Book appointment
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div>No Booking Fee</div>

      {/* Optional standalone booking preview */}
      <dialog ref={dialogRef} className="dc-dialog" aria-labelledby={bookingId}>
        <div className="dc-dialog-header">
          <h2 id={bookingId}>Book an appointment</h2>
          <button
            type="button"
            aria-label="Close booking"
            className="dc-close-button"
            onClick={() => dialogRef.current?.close()}
          >
            &times;
          </button>
        </div>

        <p className="dc-booking-doctor">{name} · {doctorSpecialty}</p>

        <form className="dc-booking-form" onSubmit={handleSubmit}>
          <label htmlFor={bookingId + "-date"}>Appointment date</label>
          <input
            id={bookingId + "-date"}
            type="date"
            value={date}
            min={todayLocal()}
            onChange={(event) => { setDate(event.target.value); setMessage(""); }}
            required
          />

          <label htmlFor={bookingId + "-time"}>Preferred time</label>
          <select
            id={bookingId + "-time"}
            value={time}
            onChange={(event) => { setTime(event.target.value); setMessage(""); }}
            required
          >
            <option value="">Select a time</option>
            <option value="9:00 AM">9:00 AM</option>
            <option value="10:30 AM">10:30 AM</option>
            <option value="2:00 PM">2:00 PM</option>
            <option value="3:30 PM">3:30 PM</option>
          </select>

          <button className="dc-book-button" type="submit">
            Confirm appointment
          </button>

          {message && <p className="dc-booking-message" role="status">{message}</p>}
        </form>
      </dialog>
    </article>
  );
}

export default DoctorCard;

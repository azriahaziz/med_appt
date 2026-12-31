import React, { useId, useState } from "react";
import "./AppointmentForm.css";

const DEFAULT_SLOTS = ["9:00 AM", "10:30 AM", "2:00 PM", "3:30 PM"];

// Minimum appointment date is tomorrow, using the patient's local date.
function tomorrowLocal() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");
}

function AppointmentForm({
  doctor,
  timeSlots = DEFAULT_SLOTS,
  onSubmitAppointment,
  onCancel,
}) {
  const fieldId = useId();
  const [patientName, setPatientName] = useState(
    () => sessionStorage.getItem("name") || ""
  );
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function clearMessages() {
    setError("");
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    clearMessages();

    if (!patientName.trim()) {
      setError("Please enter the patient's name.");
      return;
    }

    if (!appointmentDate || appointmentDate < tomorrowLocal()) {
      setError("Please select an upcoming appointment date.");
      return;
    }

    if (!timeSlots.includes(appointmentTime)) {
      setError("Please select an appointment time slot.");
      return;
    }

    const appointment = {
      doctorId: doctor?.id,
      doctorName: doctor?.name,
      specialty: doctor?.specialty,
      patientName: patientName.trim(),
      appointmentDate,
      appointmentTime,
    };

    setLoading(true);
    try {
      if (onSubmitAppointment) {
        // The parent may save the appointment to its own backend.
        await onSubmitAppointment(appointment);
        setMessage("Appointment details submitted.");
      } else {
        // Local preview only: no backend request or actual booking.
        setMessage(
          "Demo request recorded for " + appointmentDate + " at " +
          appointmentTime + ". No actual appointment has been made."
        );
      }
    } catch (err) {
      setError(typeof err?.message === "string" ? err.message : "Unable to submit the appointment. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="af-form" onSubmit={handleSubmit}>
      {/* Selected doctor */}
      {doctor?.name && (
        <div className="af-doctor">
          <strong>{doctor.name}</strong>
          {doctor.specialty && <span>{doctor.specialty}</span>}
        </div>
      )}

      {/* Patient's name */}
      <div className="af-field">
        <label htmlFor={fieldId + "-name"}>Patient name <span aria-hidden="true">*</span></label>
        <input
          type="text"
          id={fieldId + "-name"}
          name="patientName"
          value={patientName}
          onChange={(event) => { setPatientName(event.target.value); clearMessages(); }}
          placeholder="Enter patient's full name"
          autoComplete="name"
          required
        />
      </div>

      {/* Upcoming appointment date */}
      <div className="af-field">
        <label htmlFor={fieldId + "-date"}>Appointment date <span aria-hidden="true">*</span></label>
        <input
          type="date"
          id={fieldId + "-date"}
          name="appointmentDate"
          value={appointmentDate}
          min={tomorrowLocal()}
          onChange={(event) => {
            setAppointmentDate(event.target.value);
            setAppointmentTime("");
            clearMessages();
          }}
          required
        />
        <p className="af-help">Choose a date from tomorrow onwards.</p>
      </div>

      {/* Select a time slot */}
      <fieldset className="af-time-field">
        <legend>Appointment time <span aria-hidden="true">*</span></legend>
        <div className="af-time-grid">
          {timeSlots.map((slot, index) => (
            <div className="af-slot" key={slot}>
              <input
                type="radio"
                id={fieldId + "-slot-" + index}
                name={fieldId + "-appointmentTime"}
                value={slot}
                checked={appointmentTime === slot}
                onChange={(event) => { setAppointmentTime(event.target.value); clearMessages(); }}
                required
                disabled={!appointmentDate || loading}
              />
              <label htmlFor={fieldId + "-slot-" + index}>{slot}</label>
            </div>
          ))}
        </div>
        <p className="af-help">
          {appointmentDate ? "Choose a preferred time slot." : "Select a date first."}
        </p>
        {timeSlots.length === 0 && <p className="af-help">No time slots are available.</p>}
      </fieldset>

      {error && <p className="af-error" role="alert">{error}</p>}
      {message && <p className="af-message" role="status">{message}</p>}

      <div className="af-actions">
        {onCancel && (
          <button className="af-cancel" type="button" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
        )}
        <button className="af-confirm" type="submit" disabled={loading || timeSlots.length === 0}>
          {loading ? "Submitting..." : "Confirm appointment"}
        </button>
      </div>
    </form>
  );
}

export default AppointmentForm;

import React, { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import "./Notification.css";

const AppointmentContext = createContext(null);
const EMPTY_APPOINTMENTS = {};

// AppointmentBooking shares this state when rendered inside Notification.
export function useAppointmentNotifications() {
  return useContext(AppointmentContext);
}

function readSession() {
  const token = sessionStorage.getItem("auth-token");
  const email = sessionStorage.getItem("email") || "";
  return {
    key: token ? JSON.stringify([token, email]) : "guest",
    isLoggedIn: Boolean(token),
    username: sessionStorage.getItem("name") || email.split("@")[0],
  };
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value + "T00:00:00");
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric",
      });
}

function Notification({ children }) {
  const location = useLocation();
  const [session, setSession] = useState(readSession);
  const [bookingState, setBookingState] = useState(() => ({
    owner: session.key,
    appointments: {},
  }));
  const [showNotification, setShowNotification] = useState(false);

  // Only expose appointments belonging to the current session.
  const appointments = bookingState.owner === session.key
    ? bookingState.appointments
    : EMPTY_APPOINTMENTS;

  // Stay in sync with login, sign-up, logout and navigation.
  useEffect(() => {
    function syncAuth() {
      const next = readSession();
      setSession(next);
      setBookingState((previous) =>
        previous.owner === next.key
          ? previous
          : { owner: next.key, appointments: {} }
      );
    }

    syncAuth();
    window.addEventListener("auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, [location.pathname]);

  // Store new bookings; remove a booking when DoctorCard sends null.
  function updateAppointment(doctorId, appointment) {
    // Ignore a delayed submission from a session that has already ended.
    if (readSession().key !== session.key) return;

    setBookingState((previous) => {
      const next = {
        ...(previous.owner === session.key ? previous.appointments : {}),
      };
      if (appointment) {
        next[doctorId] = appointment;
      } else {
        delete next[doctorId];
      }
      return { owner: session.key, appointments: next };
    });
  }

  // Re-run whenever an appointment is booked or cancelled.
  // When the last booking is cancelled, this state becomes false,
  // causing React to remove the notification from the page.
  useEffect(() => {
    setShowNotification(
      session.isLoggedIn && Object.keys(appointments).length > 0
    );
  }, [session.isLoggedIn, appointments]);

  const activeAppointments = Object.entries(appointments);

  return (
    <AppointmentContext.Provider value={{ appointments, updateAppointment }}>
      <Navbar />
      {children}

      {/* Live region announces changes without moving keyboard focus. */}
      <div className="sh-notification-region" aria-live="polite" aria-atomic="false">
        {session.isLoggedIn && showNotification && activeAppointments.length > 0 && (
          <div className="sh-notification-stack">
            {activeAppointments.map(([doctorId, appointment]) => (
              <article className="sh-appointment-card" key={doctorId}>
                <div className="sh-notification-heading">
                  <span className="sh-notification-icon" aria-hidden="true">
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.7" />
                      <path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div>
                    <h3>Appointment Details</h3>
                    <p>{appointment.isDemo ? "Demo booking recorded" : "Appointment booked"}</p>
                  </div>
                </div>
                <dl className="sh-notification-details">
                  <dt>Patient</dt>
                  <dd>{appointment.patientName || session.username}</dd>
                  <dt>Doctor</dt>
                  <dd>{appointment.doctorName}</dd>
                  <dt>Date</dt>
                  <dd>{formatDate(appointment.appointmentDate)}</dd>
                  <dt>Time</dt>
                  <dd>{appointment.appointmentTime}</dd>
                </dl>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppointmentContext.Provider>
  );
}

export default Notification;

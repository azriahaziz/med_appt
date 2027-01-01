import React, { useState } from "react";
import FindDoctorSearch from "../FindDoctorSearch/FindDoctorSearch";
import DoctorCard from "../DoctorCard/DoctorCard";
import { useAppointmentNotifications } from "../Notification/Notification";
import "./AppointmentBooking.css";

// Fictional sample records from the original StayHealthy appointment page.
// Replace these with your real doctor records when your API is available.
const SAMPLE_DOCTORS = [
  {
    id: "d1",
    name: "Dr. Priya Raman",
    specialty: "General Physician",
    searchSpecialty: "General Physician",
    experience: 12,
    rating: 4.9,
    portrait: 1,
    keywords: "general practice general medicine",
  },
  {
    id: "d2",
    name: "Dr. Daniel Lim",
    specialty: "Cardiologist",
    searchSpecialty: "Cardiology",
    experience: 15,
    rating: 4.8,
    portrait: 2,
    keywords: "cardiology cardiologist heart",
  },
  {
    id: "d3",
    name: "Dr. Nur Amani",
    specialty: "Paediatrician",
    searchSpecialty: "Paediatrics",
    experience: 10,
    rating: 4.9,
    portrait: 3,
    keywords: "paediatrics pediatrics paediatrician pediatrician child",
  },
];

function AppointmentBooking({ doctors = SAMPLE_DOCTORS, onBookAppointment, onCancelAppointment }) {
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  // Use shared state when Notification wraps the app; otherwise use local state.
  const notification = useAppointmentNotifications();
  const [localAppointments, setLocalAppointments] = useState({});
  const appointments = notification?.appointments ?? localAppointments;

  function updateAppointment(doctorId, appointment) {
    const details = appointment
      ? { ...appointment, isDemo: !onBookAppointment }
      : null;
    if (notification) {
      notification.updateAppointment(doctorId, details);
      return;
    }

    setLocalAppointments((previous) => {
      const next = { ...previous };
      if (details) {
        next[doctorId] = details;
      } else {
        delete next[doctorId];
      }
      return next;
    });
  }

  // Show specialties which have at least one doctor in this directory.
  const availableSpecialties = [
    ...new Set(doctors.map((doctor) => doctor.searchSpecialty || doctor.specialty)),
  ].filter(Boolean);

  const query = selectedSpecialty.trim().toLowerCase();

  const filteredDoctors = doctors.filter((doctor) => {
    const searchable = [
      doctor.name,
      doctor.specialty,
      doctor.searchSpecialty,
      doctor.keywords,
    ].filter(Boolean).join(" ").toLowerCase();

    return query.split(/\s+/).every((word) => searchable.includes(word));
  });

  return (
    <main className="ab-page">
      {/* The selected specialty is passed back to this parent. */}
      <FindDoctorSearch
        specialties={availableSpecialties}
        onSearch={setSelectedSpecialty}
      />

      {/* Display the doctors which match the selected specialty. */}
      <section className="ab-results" aria-labelledby="ab-results-heading">
        <div className="ab-results-header">
          <h2 id="ab-results-heading">
            {selectedSpecialty ? "Doctors for " + selectedSpecialty : "Available doctors"}
          </h2>
          <p role="status">
            {filteredDoctors.length} {filteredDoctors.length === 1 ? "doctor" : "doctors"} found
          </p>
        </div>

        {filteredDoctors.length > 0 ? (
          <div className="ab-doctor-grid">
            {filteredDoctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                {...doctor}
                appointment={appointments[doctor.id] ?? null}
                onAppointmentChange={(appointment) => updateAppointment(doctor.id, appointment)}
                onBookAppointment={onBookAppointment}
                onCancelAppointment={onCancelAppointment}
              />
            ))}
          </div>
        ) : (
          <div className="ab-empty">
            No doctors match your search. Try another specialty.
          </div>
        )}

        {doctors === SAMPLE_DOCTORS && (
          <p className="ab-sample-note">Sample doctor profiles for this course prototype.</p>
        )}
      </section>
    </main>
  );
}

export default AppointmentBooking;

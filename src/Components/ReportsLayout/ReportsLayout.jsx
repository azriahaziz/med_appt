import React from "react";
import { Navigate } from "react-router-dom";
import "./ReportsLayout.css";

// Fictional report records for the course demonstration.
// Both rows deliberately reference the same non-clinical sample PDF.
const REPORTS = [
  { id: "sample-1", doctorName: "Dr. John Doe", specialty: "Cardiology" },
  { id: "sample-2", doctorName: "Dr. Jane Smith", specialty: "Dermatology" },
];

// Vite serves public files directly under the application's base URL.
const REPORT_URL = `${import.meta.env.BASE_URL}patient_report.pdf`;

function ReportsLayout() {
  // The reports page is available from the signed-in account dropdown.
  if (!sessionStorage.getItem("auth-token")) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="rl-page">
      <header className="rl-heading">
        <h1 id="rl-title">Reports</h1>
        <p>Sample reports for the course demonstration. No real patient data.</p>
      </header>

      <section className="rl-table-card" aria-labelledby="rl-title">
        <div className="rl-table-scroll" tabIndex={0} role="region" aria-label="Reports table">
          <table className="rl-table">
            <thead>
              <tr>
                <th scope="col">Serial Number</th>
                <th scope="col">Doctor Name</th>
                <th scope="col">Doctor Speciality</th>
                <th scope="col">View Report</th>
                <th scope="col">Download Report</th>
              </tr>
            </thead>
            <tbody>
              {REPORTS.map((report, index) => (
                <tr key={report.id}>
                  <td>{index + 1}</td>
                  <td><strong>{report.doctorName}</strong></td>
                  <td>{report.specialty}</td>
                  <td>
                    {/* Open the PDF in a separate browser tab. */}
                    <a className="rl-button rl-view" href={REPORT_URL} target="_blank" rel="noopener noreferrer" aria-label={"View sample report for " + report.doctorName + " (opens in a new tab)"}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M14 3h7v7m0-7L10 14m8-1v7H4V6h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      View Report
                    </a>
                  </td>
                  <td>
                    {/* The download attribute supplies the saved filename. */}
                    <a className="rl-button rl-download" href={REPORT_URL} download="patient_report.pdf" aria-label={"Download sample report for " + report.doctorName}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Download Report
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default ReportsLayout;

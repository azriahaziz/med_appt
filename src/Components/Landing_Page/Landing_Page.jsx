
import React from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";
import doctorImage from "../../assets/doctor.png";

function Landing_page() {
  return (
    <main className="landing-page">

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-copy">

          <p className="hero-eyebrow">
            A nonprofit healthcare initiative
          </p>

          <h1>
            Your Health,
            <br />
            <span>Our Responsibility.</span>
          </h1>

          <p className="hero-description">
            Connect with general physicians and specialists
            online, wherever you live. Get the care you need
            without the long journey.
          </p>

          <div className="hero-actions">
            <Link
              to="/appointments"
              className="hero-cta"
            >
              Book an appointment
              <span aria-hidden="true">→</span>
            </Link>

            <a href="/instant-consultation" className="hero-text-link">
              Instant Consultation
              <span aria-hidden="true">›</span>
            </a>
          </div>
        </div>

        {/* Hero Image */}
        <figure className="hero-visual">
          <img
            src={doctorImage}
            alt="A friendly physician in a medical consultation room"
          />
        </figure>
      </section>

    </main>
  );
}

export default Landing_page;
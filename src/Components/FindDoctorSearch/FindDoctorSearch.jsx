import React, { useEffect, useId, useRef, useState } from "react";
import "./FindDoctorSearch.css";

// Default specialties from the sample and the existing StayHealthy design.
const DEFAULT_SPECIALTIES = [
  "Dentist",
  "Gynecologist/obstetrician",
  "General Physician",
  "Dermatologist",
  "Ear-nose-throat (ENT) Specialist",
  "Homeopath",
  "Cardiology",
  "Paediatrics",
];

function SearchIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

// Pass onSearch to connect a chosen specialty to your doctor results component.
function FindDoctorSearch({
  specialties = DEFAULT_SPECIALTIES,
  onSearch,
}) {
  const [searchText, setSearchText] = useState("");
  const [showSpecialties, setShowSpecialties] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const inputId = useId();
  const suggestionsId = useId();

  const filteredSpecialties = specialties.filter((specialty) =>
    specialty.toLowerCase().includes(searchText.trim().toLowerCase())
  );

  function handleFocus() {
    setShowSpecialties(true);
  }

  // Close only when focus leaves the whole search component.
  // Moving focus from the input to a specialty button must not hide it.
  function handleBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setShowSpecialties(false);
    }
  }

  function handleChange(event) {
    setSearchText(event.target.value);
    setShowSpecialties(true);
  }

  function selectSpecialty(specialty) {
    setSearchText(specialty);
    inputRef.current?.focus();
    setShowSpecialties(false);
    onSearch?.(specialty);
  }

  function handleSearch(event) {
    event.preventDefault();
    setShowSpecialties(false);
    onSearch?.(searchText.trim());
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      inputRef.current?.focus();
      setShowSpecialties(false);
    }
    if (event.key === "ArrowDown" && event.target === inputRef.current) {
      event.preventDefault();
      setShowSpecialties(true);
      requestAnimationFrame(() => {
        searchRef.current?.querySelector(".fds-specialty-button")?.focus();
      });
    }
  }

  // Also close the dropdown when clicking anywhere outside the search area,
  // including elements which cannot receive keyboard focus.
  useEffect(() => {
    function handleOutsideClick(event) {
      if (!searchRef.current?.contains(event.target)) {
        setShowSpecialties(false);
      }
    }
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, []);

  return (
    <section className="fds-section" aria-labelledby={inputId + "-heading"}>
      <div className="fds-heading">
        <h1 id={inputId + "-heading"}>Find the right doctor</h1>
        <p>Search by specialty to find a healthcare professional.</p>
      </div>

      <div
        className="fds-search"
        ref={searchRef}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      >
        <form className="fds-form" onSubmit={handleSearch}>
          <label className="fds-label" htmlFor={inputId}>
            Search doctor specialty
          </label>
          <div className="fds-input-row">
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              className="fds-input"
              value={searchText}
              placeholder="Search by doctor specialty"
              autoComplete="off"
              onFocus={handleFocus}
              onClick={handleFocus}
              onChange={handleChange}
              aria-expanded={showSpecialties}
              aria-controls={suggestionsId}
              aria-describedby={inputId + "-hint"}
            />
            <button className="fds-search-button" type="submit" aria-label="Search doctors">
              <SearchIcon size={24} />
            </button>
          </div>
          <span id={inputId + "-hint"} className="fds-visually-hidden">
            Type to filter specialties or press Tab to select one from the list.
          </span>
        </form>

        <div
          id={suggestionsId}
          className="fds-dropdown"
          hidden={!showSpecialties}
        >
          {filteredSpecialties.length > 0 ? (
            <ul className="fds-specialty-list" aria-label="Doctor specialties">
              {filteredSpecialties.map((specialty) => (
                <li key={specialty}>
                  <button
                    type="button"
                    className="fds-specialty-button"
                    onClick={() => selectSpecialty(specialty)}
                  >
                    <span className="fds-specialty-icon">
                      <SearchIcon size={17} />
                    </span>
                    <span className="fds-specialty-name">{specialty}</span>
                    <span className="fds-specialty-type">Specialty</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="fds-empty" role="status">
              No specialties match your search.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default FindDoctorSearch;

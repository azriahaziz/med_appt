import React, { useState } from "react";

const AppointmentFormIC = ({ onSubmit }) => {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Handle appointment submission
  const handleFormSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
    });

    // Clear form fields
    setName("");
    setPhoneNumber("");
  };

  return (
    <form onSubmit={handleFormSubmit} className="appointment-form">

      {/* Patient Name */}
      <div className="form-group">
        <label htmlFor="name">Name</label>
        <input
          type="text"
          id="name"
          name="name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
        />
      </div>

      {/* Phone Number */}
      <div className="form-group">
        <label htmlFor="phoneNumber">Phone Number</label>
        <input
          type="tel"
          id="phoneNumber"
          name="phoneNumber"
          placeholder="Enter your phone number"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          autoComplete="tel"
          required
        />
      </div>

      {/* Submit Button */}
      <button type="submit">Book Now</button>

    </form>
  );
};

export default AppointmentFormIC;

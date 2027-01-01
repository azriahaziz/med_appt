
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar";
import Landing_Page from "./Components/Landing_Page/Landing_Page";
import Sign_Up from "./Components/Sign_Up/Sign_Up";
import Login from "./Components/Login/Login";
import InstantConsultation from "./Components/InstantConsultationBooking/InstantConsultation";
import AppointmentBooking from "./Components/AppointmentBooking/AppointmentBooking";
import Notification from "./Components/Notification/Notification";
import ReviewForm from "./Components/ReviewForm/ReviewForm";
import ProfileCard from "./Components/ProfileCard/ProfileCard";
import ReportsLayout from "./Components/ReportsLayout/ReportsLayout";

function App() {
  return (
    <>
      <BrowserRouter>
        {/*<Navbar />*/}
        <Notification>
        <Routes>
          <Route path="/" element={<Landing_Page/>}/>
          <Route path="/appointments" element={<AppointmentBooking/>} />
          <Route path="/reviews" element={<ReviewForm />} />
          <Route path="/signup" element={<Sign_Up/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/instant-consultation" element={<InstantConsultation />} />
          <Route path="/profile" element={<ProfileCard />} />
          <Route path="/reports" element={<ReportsLayout />} />
        </Routes>
        </Notification>
      </BrowserRouter>
    </>
  );
}

export default App;
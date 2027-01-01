# StayHealthy – Medical Appointment Booking System

## Project Overview

StayHealthy is a web-based healthcare platform developed as part of
the Front-End Developer Capstone Project.

The platform aims to improve healthcare accessibility by connecting
patients with doctors and medical specialists, particularly in remote
areas with limited healthcare facilities.

## Features

- Responsive landing page and navigation bar
- User registration and login
- Doctor search by specialty
- Instant consultation
- Appointment booking and cancellation
- Appointment notifications
- Patient reviews and ratings
- User profile management
- Medical report viewing and downloading

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- React.js
- React Router DOM
- Vite
- Webpack

### Backend
- Node.js
- Express.js
- REST API

### Development Tools
- Visual Studio Code
- Git and GitHub
- Figma
- npm

## Prerequisites

Before running the application, make sure the following software
is installed:

- Node.js
- npm (Node Package Manager)
- Git

Check the installed versions:

```bash
node --version
npm --version
git --version
```

## Installation

### Step 1: Clone the Repository

```bash
git clone <your-github-repository-url>
```

Navigate to the project folder:

```bash
cd <your-project-folder>
```

### Step 2: Install Frontend Dependencies

From the project root directory, run:

```bash
npm install
```

### Step 3: Install Backend Dependencies

Navigate to the server directory:

```bash
cd server
npm install
```

Return to the project root directory:

```bash
cd ..
```

## Running the Application in Development Mode

The frontend and backend must run simultaneously in two
separate terminals.

### Terminal 1: Start the Backend Server

```bash
cd server
node index.js
```

The backend server will be available at:

http://localhost:8181

### Terminal 2: Start the Frontend Application

From the project root directory, run:

```bash
npm run dev
```

Open the following URL in your browser:

http://localhost:5173

## Building the Application for Production

From the project root directory, run:

```bash
npm run build
```

This command generates an optimized production build in
the `dist` directory.

If the Express server is configured to serve the `dist` folder,
start the production application using:

```bash
cd server
node index.js
```

The frontend and backend can then be accessed through a
single application port:

http://localhost:8181

## Project Structure

```text
med_appt/
├── public/
│   └── patient_report.pdf
├── server/
│   ├── index.js
│   └── package.json
├── src/
│   ├── Components/
│   │   ├── Navbar/
│   │   ├── Landing_Page/
│   │   ├── Login/
│   │   ├── Sign_Up/
│   │   ├── AppointmentBooking/
│   │   ├── InstantConsultationBooking/
│   │   ├── Notification/
│   │   ├── ReviewForm/
│   │   ├── ProfileCard/
│   │   └── ReportsLayout/
│   ├── App.jsx
│   ├── main.jsx
│   └── config.js
├── index.html
├── package.json
├── webpack.config.js
├── vite.config.js
└── README.md
```

## Author

Developed as part of the Front-End Developer Capstone Project.

## Disclaimer

This application is developed for educational purposes.
It is a demonstration healthcare platform and is not intended
to replace professional medical services.

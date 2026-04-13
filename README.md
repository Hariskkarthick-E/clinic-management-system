# Clinic Management System - Setup & Execution Guide

This project consists of a **Spring Boot Backend** and an **Angular Frontend**.

---

## 🚀 1. Backend Setup (Java)

### Prerequisites
- Java 17 or higher
- Maven (or use the provided `mvnw` wrapper)

### Configuration
1. Navigate to `backend/src/main/resources/`.
2. Copy `application.properties.example` to `application.properties`.
3. Fill in your database (Supabase/PostgreSQL) and JWT secret details.

### How to Run
In a PowerShell terminal, navigate to the `backend/` directory and run:
```powershell
.\start-with-aws.ps1
```
*Note: This script sets necessary environment variables (DB, JWT, AWS) and starts the Spring Boot server.*

---

## 💻 2. Frontend Setup (Angular)

### Prerequisites
- Node.js (v18+)
- npm

### Installation
Navigate to the `clinic-management-system/` directory and run:
```bash
npm install
```

### How to Run
```bash
npm start
```
The application will be available at **http://localhost:4200**.

---

## 🏥 3. Accessing the Portals

The system distinguishes between **Patients** and **Doctors** based on their registered roles.

### For Patients
1.  **Register**: Go to `http://localhost:4200/register/patient` to create a new patient account.
2.  **Login**: Use your credentials at `http://localhost:4200/login`.
3.  **Portal**: After logging in, you will be redirected to the Patient Dashboard (`/patient`). Here you can search for doctors, book appointments, and view your medical history.

### For Doctors
1.  **Register**: Go to `http://localhost:4200/register/doctor` to create a new doctor account.
2.  **Login**: Use your credentials at `http://localhost:4200/login`.
3.  **Portal**: After logging in, you will be redirected to the Doctor Dashboard (`/doctor`). Here you can manage appointments, write prescriptions, and view patient records.

---

## 🛠️ Troubleshooting
- **Port Conflicts**: Backend runs on `8081` by default. Frontend runs on `4200`.
- **Database**: Ensure your PostgreSQL/Supabase instance is active and reachable.
- **Git**: Remember that your `application.properties` and `start-with-aws.ps1` are ignored by Git to protect your secrets.

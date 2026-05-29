# MedSync — Complete End-to-End Guide

**AI-Powered Hospital Management System**  
Stack: Java 17 · Spring Boot 3.2 · PostgreSQL · React 18 · Vite · Tailwind CSS

---

## Table of Contents

1. [What is MedSync?](#1-what-is-medsync)
2. [System Architecture](#2-system-architecture)
3. [Prerequisites](#3-prerequisites)
4. [Starting the System](#4-starting-the-system)
5. [First-Time Setup — Create Accounts](#5-first-time-setup--create-accounts)
6. [Role-Based Workflows](#6-role-based-workflows)
   - [Admin](#61-admin-workflow)
   - [Doctor](#62-doctor-workflow)
   - [Receptionist](#63-receptionist-workflow)
7. [Complete Patient Journey](#7-complete-patient-journey-end-to-end)
8. [API Reference](#8-api-reference)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. What is MedSync?

MedSync is a hospital management system with three user roles:

| Role | Responsibility |
|---|---|
| **Admin** | Manage doctors, view system-wide data, configure settings |
| **Receptionist** | Register patients, assign beds, book appointments, generate discharge summaries |
| **Doctor** | View today's appointments, access patient records, get AI diet suggestions, create discharge summaries |

All actions flow through a single API gateway. External services (email, AI, PDF storage) run in **mock mode** by default — no external accounts needed.

---

## 2. System Architecture

```
Browser (http://localhost:5173)
        │
        ▼
API Gateway  :8080   ← All requests pass through here (JWT validation + routing)
        │
        ├── Auth Service         :8081   Users · Login · Register
        ├── Doctor Service       :8082   Doctors CRUD
        ├── Patient Service      :8083   Patients + Beds
        ├── Appointment Service  :8084   Bookings
        ├── Notification Service :8085   Email (mock → logs to console)
        └── Storage Service      :8086   Discharge PDF + AI diet (mock)
                │
                └── PostgreSQL   :5432   Single shared DB: medsync_db
```

**How a request travels:**
1. Frontend sends HTTP request to `localhost:8080`
2. Gateway validates the JWT token
3. Gateway adds `X-User-Id` / `X-User-Role` headers and forwards to the correct service
4. Service processes the request and responds
5. Gateway returns the response to the frontend

---

## 3. Prerequisites

Ensure these are installed before starting:

| Tool | Version | Check |
|---|---|---|
| Java | 17+ | `java -version` |
| Maven | 3.9+ | `mvn -version` |
| Node.js | 18+ | `node -v` |
| PostgreSQL | 14+ | must be running on port 5432 |

**PostgreSQL credentials used:**
```
host:     localhost
port:     5432
database: medsync_db
username: postgres
password: root
```

Create the database once (if not already created):
```sql
-- In psql or pgAdmin:
CREATE DATABASE medsync_db;
```

---

## 4. Starting the System

### Step 1 — Build the backend

```bash
cd medsync-backend
mvn clean install -DskipTests
```

### Step 2 — Start backend services (7 terminals)

Start in this order — each in its own terminal:

```bash
# Terminal 1
cd medsync-backend/auth-service && mvn spring-boot:run

# Terminal 2
cd medsync-backend/doctor-service && mvn spring-boot:run

# Terminal 3
cd medsync-backend/patient-service && mvn spring-boot:run

# Terminal 4
cd medsync-backend/appointment-service && mvn spring-boot:run

# Terminal 5
cd medsync-backend/notification-service && mvn spring-boot:run

# Terminal 6
cd medsync-backend/storage-service && mvn spring-boot:run

# Terminal 7 — start LAST (after others are ready)
cd medsync-backend/api-gateway && mvn spring-boot:run
```

Wait for each service to print `Started ... in X seconds` before starting the next.

### Step 3 — Start the frontend

```bash
cd medsync-frontend
npm install        # only needed first time
npm run dev
```

### Step 4 — Open the app

```
http://localhost:5173
```

---

## 5. First-Time Setup — Create Accounts

On a fresh database, there are no users. You must register them first.

### Option A — Via the UI (recommended)

1. Go to `http://localhost:5173` → you see the **Sign In** page
2. Click **"Create one"** link below the Sign In button
3. Fill in the form and select a role, then click **Create account**
4. Repeat for each role you want to test

**Recommended accounts to create:**

| Email | Password | Role |
|---|---|---|
| `admin@medsync.hospital` | `password123` | ADMIN |
| `doctor@medsync.hospital` | `password123` | DOCTOR |
| `receptionist@medsync.hospital` | `password123` | RECEPTIONIST |

### Option B — Via API (curl)

```bash
# Register admin
curl -s -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@medsync.hospital","password":"password123","role":"ADMIN"}'

# Register doctor
curl -s -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@medsync.hospital","password":"password123","role":"DOCTOR"}'

# Register receptionist
curl -s -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"receptionist@medsync.hospital","password":"password123","role":"RECEPTIONIST"}'
```

### Option B — Via API (PowerShell)

```powershell
$roles = @(
    @{email="admin@medsync.hospital";        role="ADMIN"},
    @{email="doctor@medsync.hospital";       role="DOCTOR"},
    @{email="receptionist@medsync.hospital"; role="RECEPTIONIST"}
)
foreach ($r in $roles) {
    $body = "{`"email`":`"$($r.email)`",`"password`":`"password123`",`"role`":`"$($r.role)`"}"
    Invoke-RestMethod -Uri "http://localhost:8080/auth/register" -Method POST -ContentType "application/json" -Body $body
}
```

---

## 6. Role-Based Workflows

### 6.1 Admin Workflow

**Login:** `admin@medsync.hospital` / `password123`  
**Redirects to:** `/admin`

#### Sidebar modules:

| Module | URL | What you can do |
|---|---|---|
| Dashboard | `/admin` | Overview: doctor count, patient count, bed occupancy, appointment count |
| Doctors | `/admin/doctors` | Add, edit, delete doctors · set specialisation, department, status |
| Patients | `/admin/patients` | View all registered patients · search by name, code, phone |
| Appointments | `/admin/appointments` | View today's all appointments · mark Done / Cancel |
| Settings | `/admin/settings` | View system configuration, service statuses, how to enable real services |

#### How to add a doctor:
1. Go to **Doctors** in the sidebar
2. Click **Add doctor**
3. Fill in: First name, Last name, Specialisation, Department, Phone, Qualification
4. Click **Save** — doctor appears in the list immediately

#### Profile:
Click the avatar (initials) in the top-right → shows your name, email, role, and user ID.

---

### 6.2 Doctor Workflow

**Login:** `doctor@medsync.hospital` / `password123`  
**Redirects to:** `/doctor`

#### Sidebar modules:

| Module | URL | What you can do |
|---|---|---|
| My appointments | `/doctor` | Today's appointment list with patient details and AI diet panel |
| Patient records | `/doctor/patients` | Browse all patients, view chronic conditions |
| AI suggestions | `/doctor/ai` | Generate personalised diet plans by condition |
| Discharge | `/doctor/discharge` | Create discharge summary + auto-generate PDF |
| My statistics | `/doctor/stats` | Breakdown of today's appointments by status |

#### How to use the AI diet panel (on dashboard):
1. Click any appointment row — a side panel opens on the right
2. The AI reads the appointment's **reason** field
3. It generates a diet plan based on keywords (cardiac, diabetes, hypertension, kidney, liver)
4. The plan is displayed immediately with bullet-point recommendations

#### How to use AI suggestions page:
1. Go to **AI suggestions** in sidebar
2. Type a diagnosis in the text area (e.g. "Type 2 diabetes with hypertension")
3. Or click a **Quick preset** button
4. Click **Generate diet plan** → plan appears on the right

#### How to generate a discharge summary:
1. Go to **Discharge** in sidebar
2. Select a patient from the dropdown
3. Fill in: Admission date, Discharge date, Diagnosis, Treatment summary
4. Click **Generate summary & PDF**
5. The AI diet plan is auto-generated and a **Download PDF** link appears
6. PDF is saved locally in `medsync-backend/storage-service/uploads/`

---

### 6.3 Receptionist Workflow

**Login:** `receptionist@medsync.hospital` / `password123`  
**Redirects to:** `/receptionist`

#### Sidebar modules:

| Module | URL | What you can do |
|---|---|---|
| Dashboard | `/receptionist` | Metrics + bed summary + today's appointments preview |
| Register patient | `/receptionist/register` | Add a new patient to the system |
| Book appointment | `/receptionist/appointments` | Schedule an appointment for a patient |
| Bed management | `/receptionist/beds` | View all 16 beds, assign/release patients |
| Discharge summary | `/receptionist/discharge` | Generate AI discharge summary + PDF |

#### How to register a new patient:
1. Go to **Register patient**
2. Fill in:
   - First name, Last name
   - Date of birth, Gender, Blood group
   - Phone number, Email (optional)
   - Address
   - Allergies (comma-separated)
   - Chronic conditions (comma-separated)
   - Insurance number (optional)
3. Click **Register patient**
4. A patient code is auto-generated (format: `P-00001`)
5. A mock confirmation email is logged in the notification-service console

#### How to book an appointment:
1. Go to **Book appointment**
2. Select patient from dropdown (search by name/code)
3. Select doctor
4. Pick a date and time
5. Enter reason for visit
6. Click **Book** — notification email is sent (logged to console)

#### How to assign a bed:
1. Go to **Bed management**
2. Find a **FREE** bed in the grid
3. Click **Assign**
4. Select a patient from the dropdown
5. Click **Confirm** — bed turns OCCUPIED

#### How to release a bed:
1. Go to **Bed management**
2. Find an **OCCUPIED** bed
3. Click **Release** — bed returns to FREE

---

## 7. Complete Patient Journey (End to End)

This is the full flow from patient arrival to discharge:

```
Step 1 — Receptionist registers the patient
         POST /patients
         → Patient code assigned (P-00001)
         → Mock email logged to console

Step 2 — Receptionist assigns a bed
         PUT /beds/{id}/assign
         → Bed status: FREE → OCCUPIED

Step 3 — Receptionist books an appointment
         POST /appointments
         → Appointment created with status: SCHEDULED
         → Mock notification email logged

Step 4 — Doctor sees appointment on dashboard
         GET /appointments/today
         → Patient listed with reason, time, status

Step 5 — Doctor consults and updates appointment status
         PUT /appointments/{id}/status  { "status": "DONE" }
         → Appointment marked complete

Step 6 — Doctor (or Receptionist) generates discharge summary
         POST /discharge/generate
         → AI generates personalised diet plan (based on diagnosis keywords)
         → PDF created and saved to uploads/
         → Response includes pdfUrl for download

Step 7 — Receptionist releases the bed
         PUT /beds/{id}/release
         → Bed status: OCCUPIED → FREE
```

**Download the discharge PDF** (no login required):
```
http://localhost:8086/discharge/download/{filename}.pdf
```

---

## 8. API Reference

All requests (except `/auth/**` and `/discharge/download/**`) require:
```
Authorization: Bearer <JWT token>
```

Get a token via:
```bash
curl -s -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@medsync.hospital","password":"password123"}'
```

### Auth endpoints

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/auth/register` | `{email, password, role}` | Create account |
| POST | `/auth/login` | `{email, password}` | Login → returns JWT |
| POST | `/auth/logout` | — | Stateless (client clears token) |

### Doctor endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/doctors` | List all doctors |
| POST | `/doctors` | Create doctor |
| PUT | `/doctors/{id}` | Update doctor |
| DELETE | `/doctors/{id}` | Delete doctor |

### Patient endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/patients` | List all patients |
| POST | `/patients` | Register patient (triggers mock email) |
| PUT | `/patients/{id}` | Update patient |
| GET | `/beds` | List all beds |
| GET | `/beds/summary` | `{free, occupied, reserved, maintenance, total}` |
| PUT | `/beds/{id}/assign` | Assign patient to bed |
| PUT | `/beds/{id}/release` | Release bed |

### Appointment endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/appointments/today` | Today's appointments |
| POST | `/appointments` | Book appointment |
| PUT | `/appointments/{id}/status` | Update status (DONE / CANCELLED) |

### Discharge endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/discharge/generate` | Generate summary + AI diet + PDF |
| GET | `/discharge/{id}` | Get summary by ID |
| GET | `/discharge/download/{fileName}` | Download PDF (no auth needed) |

### Notification endpoints (internal)

| Method | Path | Description |
|---|---|---|
| POST | `/notify/email` | Send mock email (logs to console) |
| GET | `/notify/logs` | View all notification logs |

---

## 9. Troubleshooting

### "Invalid email or password" on login
→ The user was not registered. Go to `http://localhost:5173/register` and create the account first.

### CORS error in browser
→ All 7 backend services and the gateway must be running. Check that port 8080 is up.

### Services not starting
→ Make sure PostgreSQL is running on port 5432 with credentials `postgres`/`root` and database `medsync_db` exists.

### Port already in use
→ Kill the existing process:
```powershell
# Find and kill process on port 8081 (replace port as needed)
netstat -ano | Select-String ":8081 "
Stop-Process -Id <PID> -Force
```

### PDF download returns 404
→ Storage service must be running on port 8086. The `uploads/` directory is created automatically inside `medsync-backend/storage-service/uploads/`.

### Enable real external services

**Real emails (SendGrid):**  
Edit `medsync-backend/notification-service/src/main/resources/application.properties`:
```properties
sendgrid.enabled=true
sendgrid.api-key=SG.your-real-key
sendgrid.from-email=noreply@yourhospital.com
```

**Real AI diet plans (OpenAI):**  
Edit `medsync-backend/storage-service/src/main/resources/application.properties`:
```properties
ai.enabled=true
ai.openai.api-key=sk-your-real-key
```

---

## Quick Reference — Default Credentials

| Role | Email | Password | Dashboard |
|---|---|---|---|
| Admin | admin@medsync.hospital | password123 | http://localhost:5173/admin |
| Doctor | doctor@medsync.hospital | password123 | http://localhost:5173/doctor |
| Receptionist | receptionist@medsync.hospital | password123 | http://localhost:5173/receptionist |

**Frontend:** http://localhost:5173  
**API Gateway:** http://localhost:8080  
**PDF download:** http://localhost:8086/discharge/download/{filename}

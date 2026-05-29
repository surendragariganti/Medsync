# MedSync — AI-Powered Hospital Management System

Full-stack microservices: Spring Boot 3.2 · PostgreSQL · React 18 · Vite

---

## Architecture

```
medsync-backend/
├── api-gateway          → port 8080  (Spring Cloud Gateway + JWT filter)
├── auth-service         → port 8081  (login, JWT, users)
├── doctor-service       → port 8082  (doctors CRUD)
├── patient-service      → port 8083  (patients + beds)
├── appointment-service  → port 8084  (bookings)
├── notification-service → port 8085  (mock email — logs to console + DB)
└── storage-service      → port 8086  (PDF generation + local file storage + mock AI diet)

medsync-frontend/        → port 5173  (React 18 + Vite + Tailwind)
```

---

## Prerequisites

- Java 17 (installed — `java -version`)
- Maven 3.9+ (installed — `mvn -version`)
- Node.js 18+ (installed — `node -v`)
- PostgreSQL 14+ running locally on port 5432

---

## Step 1 — Create PostgreSQL Database

```bash
psql -U postgres -f setup-databases.sql
```

Or manually in psql:
```sql
CREATE DATABASE medsync_db;
```

> **Credentials**: username `postgres`, password `root`.  
> All 6 services share this single database — Hibernate auto-creates tables on first start.

---

## Step 2 — Build the Backend

```bash
cd medsync-backend
mvn clean install -DskipTests
```

---

## Step 3 — Start Backend Services

Open 7 separate terminals. Start in this order:

```bash
# Terminal 1 — Auth Service
cd medsync-backend/auth-service
mvn spring-boot:run

# Terminal 2 — Doctor Service
cd medsync-backend/doctor-service
mvn spring-boot:run

# Terminal 3 — Patient Service
cd medsync-backend/patient-service
mvn spring-boot:run

# Terminal 4 — Appointment Service
cd medsync-backend/appointment-service
mvn spring-boot:run

# Terminal 5 — Notification Service
cd medsync-backend/notification-service
mvn spring-boot:run

# Terminal 6 — Storage Service
cd medsync-backend/storage-service
mvn spring-boot:run

# Terminal 7 — API Gateway (start last)
cd medsync-backend/api-gateway
mvn spring-boot:run
```

Each service auto-creates its tables on first start (`ddl-auto=update`) and seeds data.

---

## Step 4 — Start the Frontend

```bash
cd medsync-frontend
npm install
npm run dev
```

Open **http://localhost:5173**

---

## Default Login Credentials

| Role         | Email                          | Password     |
|--------------|-------------------------------|--------------|
| Admin        | admin@medsync.hospital         | password123  |
| Doctor       | doctor@medsync.hospital        | password123  |
| Receptionist | receptionist@medsync.hospital  | password123  |

---

## Seeded Data

- **4 doctors**: Dr. Ananya Sharma (Cardiology), Dr. Rohan Mehta (Orthopaedics), Dr. Priya Nair (Neurology), Dr. Suresh Kumar (Dermatology)
- **16 beds** (Ward A: A01–A16) with mixed statuses
- **6 appointments** today for Dr. Ananya Sharma

---

## API Reference (via Gateway on port 8080)

All requests (except `/auth/**` and `/discharge/download/**`) require:
```
Authorization: Bearer <JWT token>
```

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/login | Login → returns JWT token |
| POST | /auth/register | Register user (ADMIN, DOCTOR, RECEPTIONIST) |

### Doctors
| Method | Path | Description |
|--------|------|-------------|
| GET | /doctors | List all doctors |
| POST | /doctors | Create doctor |
| PUT | /doctors/{id} | Update doctor |
| DELETE | /doctors/{id} | Delete doctor |

### Patients
| Method | Path | Description |
|--------|------|-------------|
| GET | /patients | List patients |
| POST | /patients | Register patient (triggers mock email) |
| PUT | /patients/{id} | Update patient |
| GET | /beds | List all beds |
| PUT | /beds/{id}/assign | Assign patient to bed |
| PUT | /beds/{id}/release | Release bed |

### Appointments
| Method | Path | Description |
|--------|------|-------------|
| GET | /appointments/today | Today's appointments |
| POST | /appointments | Book appointment |
| PUT | /appointments/{id}/status | Update status (DONE/CANCELLED) |

### Discharge Summaries
| Method | Path | Description |
|--------|------|-------------|
| POST | /discharge/generate | Generate AI summary + PDF |
| GET | /discharge/{id} | Get summary |
| GET | /discharge/download/{fileName} | Download PDF (no auth) |

### Notifications (internal)
| Method | Path | Description |
|--------|------|-------------|
| POST | /notify/email | Send mock email (logs to console) |
| GET | /notify/logs | View all sent notification logs |

---

## Activating Real External Services

### SendGrid (real emails)
In `notification-service/src/main/resources/application.properties`:
```properties
sendgrid.enabled=true
sendgrid.api-key=SG.your-real-key
sendgrid.from-email=noreply@yourhospital.com
```

### OpenAI (real diet recommendations)
In `storage-service/src/main/resources/application.properties`:
```properties
ai.enabled=true
ai.openai.api-key=sk-your-real-key
```

### AWS S3 (real PDF storage)
In `storage-service/src/main/resources/application.properties`:
```properties
# Add AWS S3 dependency to pom.xml and implement StorageService.savePdf()
aws.s3.bucket=medsync-pdfs
aws.s3.region=ap-south-1
aws.access-key=your-access-key
aws.secret-key=your-secret-key
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, Spring Boot 3.2.5 |
| Architecture | Microservices, Spring Cloud Gateway |
| Database | PostgreSQL (per-service schemas) |
| Auth | JWT (HS256), Spring Security |
| PDF | Thymeleaf + Flying Saucer (OpenPDF) |
| AI | Spring AI + OpenAI (mocked) |
| Email | SendGrid (mocked) |
| Storage | AWS S3 (mocked — local filesystem) |
| Frontend | React 18, Vite 5, Tailwind CSS 3 |
| HTTP Client | Axios, React Query |
| Forms | React Hook Form |
| Charts | Recharts |

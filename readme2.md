# MedSync — Register → Login → Use (UI + API Guide)

Two ways to register and sign in: **via the UI** (browser) or **via the API** (Postman / curl / PowerShell).  
No SQL seeding needed — everything starts from the Register screen.

---

## UI Flow (Browser)

### 1. Open the app
```
http://localhost:5173
```
You are redirected to the **Sign In** page.

### 2. Go to Register
Click **"Create one"** link below the Sign In button  
→ URL becomes `http://localhost:5173/register`

### 3. Fill in the Register form

| Field | Example value |
|---|---|
| Email | `admin@medsync.hospital` |
| Password | `password123` |
| Confirm password | `password123` |
| Role | Click **Admin**, **Doctor**, or **Receptionist** |

Click **"Create account"** — you see a green success message and are redirected back to Sign In.

### 4. Sign In
Enter the same email + password and click **"Sign in to MedSync"**.  
The app redirects automatically based on role:

| Role | Redirects to |
|---|---|
| ADMIN | `/admin` — Dashboard + Manage Doctors |
| DOCTOR | `/doctor` — Today's appointments + AI panel |
| RECEPTIONIST | `/receptionist` — Patients, Beds, Appointments, Discharge |

### 5. Register all three roles (recommended)
Repeat steps 2–4 for each role so you can test all dashboards:
- `admin@medsync.hospital` / `password123` / **ADMIN**
- `doctor@medsync.hospital` / `password123` / **DOCTOR**
- `receptionist@medsync.hospital` / `password123` / **RECEPTIONIST**

> **Quick-login tip**: On the Sign In page there are role shortcut buttons (Admin / Receptionist / Doctor) that auto-fill the email and password for these default accounts.

---

## API Flow (Postman / curl / PowerShell)

All requests go through the **API Gateway on port 8080**.  
No SQL seeding needed — register users via the API, then sign in.

---

## Prerequisites

All 7 backend services must be running (check the terminal windows):

| Service | Port | Status check |
|---|---|---|
| auth-service | 8081 | `curl http://localhost:8081/auth/validate` |
| doctor-service | 8082 | running |
| patient-service | 8083 | running |
| appointment-service | 8084 | running |
| notification-service | 8085 | running |
| storage-service | 8086 | running |
| api-gateway | 8080 | all traffic goes here |

---

## Step 1 — Register Users

Call `POST /auth/register` through the gateway.  
The `role` field must be one of: **ADMIN**, **DOCTOR**, **RECEPTIONIST**

### Register Admin

```http
POST http://localhost:8080/auth/register
Content-Type: application/json

{
  "email": "admin@medsync.hospital",
  "password": "password123",
  "role": "ADMIN"
}
```

Expected response:
```json
{
  "message": "User registered successfully",
  "userId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "role": "ADMIN"
}
```

---

### Register Doctor

```http
POST http://localhost:8080/auth/register
Content-Type: application/json

{
  "email": "doctor@medsync.hospital",
  "password": "password123",
  "role": "DOCTOR"
}
```

---

### Register Receptionist

```http
POST http://localhost:8080/auth/register
Content-Type: application/json

{
  "email": "receptionist@medsync.hospital",
  "password": "password123",
  "role": "RECEPTIONIST"
}
```

---

## Step 2 — Login and Get JWT Token

```http
POST http://localhost:8080/auth/login
Content-Type: application/json

{
  "email": "admin@medsync.hospital",
  "password": "password123"
}
```

Expected response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "role": "ADMIN",
  "userId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "email": "admin@medsync.hospital",
  "tokenType": "Bearer",
  "expiresIn": 86400000
}
```

**Copy the `token` value** — you need it for all subsequent requests.

---

## Step 3 — Use the Token to Call Protected APIs

Add this header to every request:
```
Authorization: Bearer <your-token-here>
```

---

### Test: Get All Doctors

```http
GET http://localhost:8080/doctors
Authorization: Bearer <token>
```

---

### Test: Register a Patient

```http
POST http://localhost:8080/patients
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "Rahul",
  "lastName": "Verma",
  "dob": "1990-06-15",
  "gender": "MALE",
  "bloodGroup": "O+",
  "phone": "9876543210",
  "email": "rahul.verma@email.com",
  "address": "123 MG Road, Bengaluru",
  "allergies": ["Penicillin"],
  "chronicConditions": ["Hypertension"],
  "insuranceNo": "INS-001"
}
```

---

### Test: View All Beds

```http
GET http://localhost:8080/beds
Authorization: Bearer <token>
```

---

### Test: Book an Appointment

Use a doctorId from the `GET /doctors` response.

```http
POST http://localhost:8080/appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "<patient-uuid-from-register>",
  "doctorId": "<doctor-uuid-from-get-doctors>",
  "appointmentDate": "2026-05-27",
  "appointmentTime": "10:00",
  "reason": "General check-up"
}
```

---

### Test: Today's Appointments

```http
GET http://localhost:8080/appointments/today
Authorization: Bearer <token>
```

---

### Test: Generate Discharge Summary (AI + PDF)

```http
POST http://localhost:8080/discharge/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "<patient-uuid>",
  "doctorId": "<doctor-uuid>",
  "admissionDate": "2026-05-20",
  "dischargeDate": "2026-05-27",
  "diagnosis": "Hypertension",
  "treatment": "Prescribed Amlodipine 5mg daily, rest, low-sodium diet"
}
```

Response includes `pdfUrl` — open it in browser to download the PDF (no auth needed):
```
http://localhost:8086/discharge/download/<filename>.pdf
```

---

## Quick Test with PowerShell

```powershell
# 1. Register
Invoke-RestMethod -Uri "http://localhost:8080/auth/register" -Method POST `
  -ContentType "application/json" `
  -Body '{"email":"admin@medsync.hospital","password":"password123","role":"ADMIN"}'

# 2. Login — save token
$login = Invoke-RestMethod -Uri "http://localhost:8080/auth/login" -Method POST `
  -ContentType "application/json" `
  -Body '{"email":"admin@medsync.hospital","password":"password123"}'
$token = $login.token
Write-Host "Token: $token"

# 3. Get doctors
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:8080/doctors" -Headers $headers
```

---

## Quick Test with curl

```bash
# 1. Register
curl -s -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@medsync.hospital","password":"password123","role":"ADMIN"}'

# 2. Login — save token
TOKEN=$(curl -s -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@medsync.hospital","password":"password123"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "Token: $TOKEN"

# 3. Get doctors
curl -s http://localhost:8080/doctors -H "Authorization: Bearer $TOKEN"
```

---

## Frontend

After registering users, open the frontend:

```
http://localhost:5173
```

Login with any registered email + password. The app redirects by role:
- **ADMIN** → `/admin` (dashboard, manage doctors)
- **DOCTOR** → `/doctor` (today's appointments, AI panel)
- **RECEPTIONIST** → `/receptionist` (register patients, beds, book appointments)

---

## Notes

- JWT tokens expire after **24 hours** (`expiresIn: 86400000` ms)
- The `email` field must be unique — re-registering the same email returns an error
- `POST /auth/logout` is stateless (clears token client-side only)
- Notification emails are **mocked** — they log to the notification-service console
- PDF files are saved locally in `medsync-backend/storage-service/uploads/`

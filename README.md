# Consent Bridge - Prototype

A microservice-based application (simulated with multiple pods) where user data sharing is controlled by patient approval. It features a SQL-based concurrency control to ensure only the latest logged-in device can update user data.

## Features
- **Role-Based Access**: Patient, Doctor, Pharmacist.
- **Consent Flow**: Doctors/Pharmacists request access; Patients approve/reject.
- **Latest Login Consistency**: Only the most recent session can perform profile updates.
- **Microservices Setup**: 2 Backend instances balanced by Nginx.
- **SQL Driven**: No Redis/Zookeeper required for session consistency.

## Tech Stack
- **Backend**: Node.js (Express)
- **Database**: PostgreSQL
- **Load Balancer**: Nginx
- **Frontend**: Vanilla HTML/JS
- **Infrastructure**: Docker & Docker Compose

## How to Run

1. **Prerequisites**: Ensure Docker and Docker Compose are installed.
2. **Start the project**:
   ```bash
   docker-compose up --build
   ```
3. **Access the application**:
   - Open your browser at `http://localhost:8080/frontend/index.html` (Note: You might need to serve the frontend folder or just open the file directly if the backend isn't serving static files. For this prototype, the frontend interacts with `http://localhost:8080`).
   - *Alternative*: Since the backend doesn't serve the frontend by default in the `server.js` code, you can use a simple dev server in the `frontend` directory or just open `index.html` in a browser.

4. **Seed Database**:
   - The `init.sql` seeds the users.
   - To seed medical records for testing, call the following endpoint (once the server is up):
     ```bash
     curl -X POST http://localhost:8080/seed-records
     ```

## Implementation Details

### Latest Login Logic
- Each login request includes a timestamp.
- The `users` table tracks `latest_session_id` and `latest_login_at`.
- Login logic: `UPDATE users SET latest_session_id = ... WHERE id = ... AND login_timestamp > latest_login_at`.
- This ensures that if two login requests arrive at different pods out of order, the one with the later timestamp technically "wins" or remains the valid one in the DB.
- Each subsequent request verifies the JWT's `sessionId` against the DB's `latest_session_id`.

### Consent Logic
- **Request**: A Doctor/Pharmacist creates a `PENDING` request for a Patient.
- **Approval**: The Patient updates the status to `APPROVED`.
- **Retrieval**: The `/records/:patientId` endpoint checks if the requester is either the patient themselves or has an `APPROVED` consent request.

## Default Users
- **Patient**: `patient_bob` / `password123`
- **Doctor**: `doctor_smith` / `password123`
- **Pharmacist**: `pharmacist_jane` / `password123`

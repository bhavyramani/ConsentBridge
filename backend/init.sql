CREATE TYPE user_role AS ENUM ('PATIENT', 'DOCTOR', 'PHARMACIST');
CREATE TYPE consent_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    latest_session_id UUID,
    latest_login_at TIMESTAMPTZ DEFAULT NOW(),
    profile_data JSONB DEFAULT '{}'
);

CREATE TABLE medical_records (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER REFERENCES users(id),
    doctor_id INTEGER REFERENCES users(id), -- The doctor who created it
    description TEXT,
    prescriptions JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE consent_requests (
    id SERIAL PRIMARY KEY,
    requester_id INTEGER REFERENCES users(id),
    patient_id INTEGER REFERENCES users(id),
    record_id INTEGER REFERENCES medical_records(id),
    status consent_status DEFAULT 'PENDING',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed some initial data
-- Password is 'password123' for all
-- Hash: $2a$10$Xm0X.oY6M.v9D.pG6.v5.O5/0H7.p/2j.z.G.r.q... (This is just a placeholder, I'll use real hashes in actual seed)
INSERT INTO users (username, password_hash, role) VALUES 
('patient_bob', '$2a$10$7v1X3v5G2D8H9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6A7B8C9', 'PATIENT'),
('doctor_smith', '$2a$10$7v1X3v5G2D8H9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6A7B8C9', 'DOCTOR'),
('pharmacist_jane', '$2a$10$7v1X3v5G2D8H9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6A7B8C9', 'PHARMACIST');

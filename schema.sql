-- 1. Doctors ki list aur unka live status
CREATE TABLE doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    department TEXT NOT NULL,
    status TEXT DEFAULT 'Available', -- Available, Late, Emergency
    delay_minutes INTEGER DEFAULT 0
);

-- 2. Patients ka basic record
CREATE TABLE patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL
);

-- 3. Live Token aur Queue system
CREATE TABLE tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token_number INTEGER NOT NULL,
    patient_id INTEGER,
    doctor_id INTEGER,
    symptoms TEXT,
    status TEXT DEFAULT 'Waiting', -- Waiting, Inside, Completed
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

-- Testing ke liye 2 dummy doctors add karein
INSERT INTO doctors (name, department, status, delay_minutes) 
VALUES ('Dr. Sharma', 'General Medicine', 'Available', 0),
       ('Dr. Verma', 'Orthopedic', 'Late', 20);
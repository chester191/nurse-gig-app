-- Simplified Clipboard Health-style Nurse Gig App Schema

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('worker', 'facility', 'admin')),
  name VARCHAR(255),
  worker_score INTEGER DEFAULT 100,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE facilities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE shifts (
  id SERIAL PRIMARY KEY,
  facility_id INTEGER REFERENCES facilities(id),
  role VARCHAR(50) NOT NULL, -- e.g. 'RN', 'LPN', 'CNA'
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  facility_bill_rate DECIMAL(10,2) NOT NULL, -- fixed rate facility pays platform
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'filled', 'cancelled')),
  is_quick_bid BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_shift_offers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  shift_id INTEGER REFERENCES shifts(id),
  offered_rate DECIMAL(10,2) NOT NULL, -- personalized rate shown to this user
  locked_until TIMESTAMP, -- rate locked after view
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, shift_id)
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  shift_id INTEGER REFERENCES shifts(id),
  user_id INTEGER REFERENCES users(id),
  agreed_rate DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'booked' CHECK (status IN ('booked', 'completed', 'cancelled')),
  booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data
INSERT INTO facilities (name, city, state) VALUES 
  ('Mercy General Hospital', 'Springfield', 'IL'),
  ('Sunrise Care Center', 'Chicago', 'IL'),
  ('Riverside Nursing Home', 'Peoria', 'IL');

INSERT INTO users (email, password_hash, role, name, worker_score) VALUES
  ('nurse1@example.com', '$2a$10$dummyhash', 'worker', 'Alice RN', 100),
  ('nurse2@example.com', '$2a$10$dummyhash', 'worker', 'Bob LPN', 95),
  ('facility1@example.com', '$2a$10$dummyhash', 'facility', 'Mercy Admin', NULL);

-- Sample shifts (add after facilities exist)
INSERT INTO shifts (facility_id, role, start_time, end_time, facility_bill_rate) VALUES
  (1, 'RN', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '8 hours', 65.00),
  (1, 'RN', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days' + INTERVAL '12 hours', 70.00),
  (2, 'LPN', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '8 hours', 45.00);

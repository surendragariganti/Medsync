-- Seed default users (password: password123)
-- BCrypt hash of "password123"
INSERT INTO users (id, email, password_hash, role, is_active, created_at)
VALUES
  (gen_random_uuid(), 'admin@medsync.hospital',        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN',         true, NOW()),
  (gen_random_uuid(), 'doctor@medsync.hospital',       '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'DOCTOR',        true, NOW()),
  (gen_random_uuid(), 'receptionist@medsync.hospital', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'RECEPTIONIST',  true, NOW()),
  (gen_random_uuid(), 'doctor2@medsync.hospital',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'DOCTOR',        true, NOW()),
  (gen_random_uuid(), 'doctor3@medsync.hospital',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'DOCTOR',        true, NOW()),
  (gen_random_uuid(), 'doctor4@medsync.hospital',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'DOCTOR',        true, NOW())
ON CONFLICT (email) DO NOTHING;

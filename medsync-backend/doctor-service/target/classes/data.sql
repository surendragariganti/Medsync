-- Seed doctors (UUIDs are stable for cross-service references)
INSERT INTO doctors (id, first_name, last_name, specialisation, department, phone, email, qualification, status, created_at)
VALUES
  ('a1b2c3d4-0001-0001-0001-000000000001', 'Ananya',  'Sharma', 'Cardiology',    'OPD Block A', '+91-9800000001', 'ananya.sharma@medsync.hospital',  'MBBS, MD Cardiology',    'ACTIVE',   NOW()),
  ('a1b2c3d4-0002-0002-0002-000000000002', 'Rohan',   'Mehta',  'Orthopaedics',  'OPD Block B', '+91-9800000002', 'rohan.mehta@medsync.hospital',    'MBBS, MS Orthopaedics',  'ACTIVE',   NOW()),
  ('a1b2c3d4-0003-0003-0003-000000000003', 'Priya',   'Nair',   'Neurology',     'OPD Block A', '+91-9800000003', 'priya.nair@medsync.hospital',     'MBBS, DM Neurology',     'ON_LEAVE', NOW()),
  ('a1b2c3d4-0004-0004-0004-000000000004', 'Suresh',  'Kumar',  'Dermatology',   'OPD Block B', '+91-9800000004', 'suresh.kumar@medsync.hospital',   'MBBS, MD Dermatology',   'ACTIVE',   NOW())
ON CONFLICT (id) DO NOTHING;

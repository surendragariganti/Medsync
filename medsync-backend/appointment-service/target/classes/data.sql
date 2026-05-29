INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, email_sent, created_by, created_at)
VALUES
  ('a0000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001', '2026-05-27', '09:00', 'Routine check-up', 'DONE',       'Completed successfully', true,  'a1b2c3d4-0001-0001-0001-000000000001', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, email_sent, created_by, created_at)
VALUES
  ('a0000001-0000-0000-0000-000000000002', 'b0000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001', '2026-05-27', '09:30', 'Follow-up consultation', 'IN_PROGRESS', 'Currently in consultation', false, 'a1b2c3d4-0001-0001-0001-000000000001', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, email_sent, created_by, created_at)
VALUES
  ('a0000001-0000-0000-0000-000000000003', 'b0000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001', '2026-05-27', '10:00', 'Blood pressure monitoring', 'SCHEDULED', NULL, true,  'a1b2c3d4-0001-0001-0001-000000000001', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, email_sent, created_by, created_at)
VALUES
  ('a0000001-0000-0000-0000-000000000004', 'b0000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001', '2026-05-27', '10:30', 'Diabetes management', 'SCHEDULED', NULL, true,  'a1b2c3d4-0001-0001-0001-000000000001', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, email_sent, created_by, created_at)
VALUES
  ('a0000001-0000-0000-0000-000000000005', 'b0000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001', '2026-05-27', '11:00', 'General consultation', 'SCHEDULED', NULL, false, 'a1b2c3d4-0001-0001-0001-000000000001', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, email_sent, created_by, created_at)
VALUES
  ('a0000001-0000-0000-0000-000000000006', 'b0000001-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001', '2026-05-27', '11:30', 'Annual physical exam', 'SCHEDULED', NULL, false, 'a1b2c3d4-0001-0001-0001-000000000001', NOW())
ON CONFLICT (id) DO NOTHING;

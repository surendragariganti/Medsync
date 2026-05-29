-- Seed 16 beds for Ward A
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0001-0001-0001-000000000001', 'A01', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0002-0002-0002-000000000002', 'A02', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0003-0003-0003-000000000003', 'A03', 'Ward A', 'FREE')         ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0004-0004-0004-000000000004', 'A04', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0005-0005-0005-000000000005', 'A05', 'Ward A', 'RESERVED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0006-0006-0006-000000000006', 'A06', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0007-0007-0007-000000000007', 'A07', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0008-0008-0008-000000000008', 'A08', 'Ward A', 'RESERVED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0009-0009-0009-000000000009', 'A09', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0010-0010-0010-000000000010', 'A10', 'Ward A', 'RESERVED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0011-0011-0011-000000000011', 'A11', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0012-0012-0012-000000000012', 'A12', 'Ward A', 'FREE')         ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0013-0013-0013-000000000013', 'A13', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0014-0014-0014-000000000014', 'A14', 'Ward A', 'RESERVED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0015-0015-0015-000000000015', 'A15', 'Ward A', 'OCCUPIED')    ON CONFLICT (bed_number) DO NOTHING;
INSERT INTO beds (id, bed_number, ward, status) VALUES ('b0000000-0016-0016-0016-000000000016', 'A16', 'Ward A', 'MAINTENANCE')  ON CONFLICT (bed_number) DO NOTHING;

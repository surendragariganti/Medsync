-- MedSync PostgreSQL Database Setup (single shared DB)
-- Run this once before starting services:
--   psql -U postgres -f setup-databases.sql

CREATE DATABASE medsync_db;

-- Verify
\l medsync_db

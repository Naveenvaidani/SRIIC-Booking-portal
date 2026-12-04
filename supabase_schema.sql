-- ==============================================================================
-- SRIIF CENTRAL RESEARCH PORTAL — SUPABASE POSTGRESQL SCHEMA
-- Core Instrumentation Ledger, Atomic Slot Booking & Archival Audit System
-- BIRAC-BioNEST @ SRIHER
-- ==============================================================================

-- 1. APPARATUS FLEET INVENTORY (30 Core Instruments)
CREATE TABLE IF NOT EXISTS public.instruments (
  s_no INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  condition TEXT NOT NULL DEFAULT 'Working' CHECK (condition IN ('Working', 'Not Working')),
  product_code TEXT NOT NULL DEFAULT 'N/A',
  maintenance_date TEXT,
  maintenance_reason TEXT,
  calibration_due_date TEXT DEFAULT '2026-12-31',
  category TEXT DEFAULT 'General Analytical',
  lab_location TEXT NOT NULL,
  safety_level TEXT DEFAULT 'BSL-1',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. USER SLOT BOOKINGS & ALLOCATION PASSES
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  booking_ref TEXT UNIQUE NOT NULL,
  instrument_id INTEGER NOT NULL REFERENCES public.instruments(s_no) ON DELETE RESTRICT,
  instrument_name TEXT NOT NULL,
  product_code TEXT DEFAULT 'N/A',
  booking_date DATE NOT NULL,
  slot_id TEXT NOT NULL,
  slot_label TEXT NOT NULL,
  researcher_name TEXT NOT NULL,
  department TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  experiment_purpose TEXT,
  safety_acknowledged BOOLEAN DEFAULT TRUE,
  scholar_id TEXT,
  supervising_pi TEXT,
  check_out_status TEXT DEFAULT 'Reserved' CHECK (check_out_status IN ('Reserved', 'Completed', 'Incident', 'No-Show', 'Cancelled')),
  check_out_outcome TEXT CHECK (check_out_outcome IN ('Clean & Ready', 'Hardware Issue Flagged', NULL)),
  run_notes TEXT,
  incident_notes TEXT,
  checked_out_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_instrument_slot_date UNIQUE (instrument_id, booking_date, slot_id)
);

-- 3. HARDWARE INCIDENT & INSPECTION TICKETS
CREATE TABLE IF NOT EXISTS public.incident_tickets (
  id TEXT PRIMARY KEY,
  booking_id TEXT,
  booking_ref TEXT NOT NULL,
  instrument_id INTEGER NOT NULL REFERENCES public.instruments(s_no) ON DELETE RESTRICT,
  instrument_name TEXT NOT NULL,
  scholar_name TEXT NOT NULL,
  scholar_email TEXT NOT NULL,
  scholar_id TEXT,
  department TEXT NOT NULL,
  date_logged TEXT NOT NULL,
  incident_notes TEXT NOT NULL,
  status TEXT DEFAULT 'Open' CHECK (status IN ('Open', 'Under Inspection', 'Resolved')),
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SCHOLAR SOP COOLDOWNS & SUSPENSIONS
CREATE TABLE IF NOT EXISTS public.cooldowns (
  email TEXT PRIMARY KEY,
  reason TEXT DEFAULT 'SOP Violation / Superintendent Flag',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- 5. INDEXES FOR HIGH-THROUGHPUT SEARCH & CONCURRENCY
CREATE INDEX IF NOT EXISTS idx_bookings_date ON public.bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON public.bookings(contact_email);
CREATE INDEX IF NOT EXISTS idx_bookings_instrument ON public.bookings(instrument_id);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON public.incident_tickets(status);

-- 6. GRANT SCHEMA & TABLE PRIVILEGES TO ANON AND AUTHENTICATED ROLES
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;

-- ROW LEVEL SECURITY (RLS) POLICIES
-- Allows frontend anon key to read, book slots, checkout, and allow admin overrides
ALTER TABLE public.instruments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cooldowns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon read instruments" ON public.instruments FOR SELECT USING (true);
CREATE POLICY "Allow anon update instruments" ON public.instruments FOR UPDATE USING (true);
CREATE POLICY "Allow anon insert instruments" ON public.instruments FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anon read bookings" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Allow anon insert bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update bookings" ON public.bookings FOR UPDATE USING (true);
CREATE POLICY "Allow anon delete bookings" ON public.bookings FOR DELETE USING (true);

CREATE POLICY "Allow anon read incident_tickets" ON public.incident_tickets FOR SELECT USING (true);
CREATE POLICY "Allow anon insert incident_tickets" ON public.incident_tickets FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update incident_tickets" ON public.incident_tickets FOR UPDATE USING (true);

CREATE POLICY "Allow anon read cooldowns" ON public.cooldowns FOR SELECT USING (true);
CREATE POLICY "Allow anon insert cooldowns" ON public.cooldowns FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon delete cooldowns" ON public.cooldowns FOR DELETE USING (true);

-- 7. ENABLE REALTIME BROADCASTING
-- Allows instantaneous multi-user screen synchronization when slots are reserved or updated
ALTER PUBLICATION supabase_realtime ADD TABLE public.instruments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.incident_tickets;
ALTER PUBLICATION supabase_realtime ADD TABLE public.cooldowns;

-- 8. DIGITAL LAB GATE QR, VISITORS & ENTRY/EXIT LEDGER
CREATE TABLE IF NOT EXISTS public.lab_gate_qr (
  id TEXT PRIMARY KEY DEFAULT 'MASTER',
  token TEXT NOT NULL,
  version_id TEXT NOT NULL,
  rotated_at TIMESTAMPTZ NOT NULL,
  rotated_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.lab_visitors (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  unique_id TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lab_visit_logs (
  id TEXT PRIMARY KEY,
  visitor_profile_id TEXT NOT NULL,
  visitor_name TEXT NOT NULL,
  unique_id TEXT NOT NULL,
  visitor_email TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL,
  phone_number TEXT,
  visit_date TEXT NOT NULL,
  check_in_time TEXT NOT NULL,
  check_in_iso TEXT NOT NULL,
  check_out_time TEXT,
  check_out_iso TEXT,
  total_duration_minutes INTEGER,
  purpose TEXT NOT NULL,
  linked_booking_id TEXT,
  exit_note TEXT,
  status TEXT NOT NULL,
  qr_version_used TEXT NOT NULL,
  flag_reason TEXT,
  flag_triggered_at TEXT,
  flag_resolved BOOLEAN DEFAULT FALSE,
  admin_remarks TEXT,
  resolved_by TEXT,
  resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_lab_visit_logs_date ON public.lab_visit_logs(visit_date);
CREATE INDEX IF NOT EXISTS idx_lab_visit_logs_email ON public.lab_visit_logs(visitor_email);

ALTER TABLE public.lab_gate_qr ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_visit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon all lab_gate_qr" ON public.lab_gate_qr FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all lab_visitors" ON public.lab_visitors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all lab_visit_logs" ON public.lab_visit_logs FOR ALL USING (true) WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.lab_gate_qr;
ALTER PUBLICATION supabase_realtime ADD TABLE public.lab_visitors;
ALTER PUBLICATION supabase_realtime ADD TABLE public.lab_visit_logs;

-- ==============================================================================
-- 8. PRE-SEED 30 CORE LABORATORY INSTRUMENTS
-- ==============================================================================
INSERT INTO public.instruments (s_no, name, company, condition, product_code, maintenance_date, maintenance_reason, calibration_due_date, lab_location, safety_level)
VALUES
(1, 'Freezer 5°C', 'Celfrost', 'Not Working', 'N/A', '2026-06-15', 'Compressor gas leak detected; scheduled for valve overhaul.', '2026-12-15', 'Cold Chain Bay A', 'Cold Chain'),
(2, 'Veriti 96-Well Thermal Cycler', 'Thermo Fisher Scientific', 'Not Working', 'DB BIB 20', '2026-08-20', 'Peltier block thermal gradient calibration drift.', '2026-11-20', 'Molecular Genomics Lab', 'BSL-1'),
(3, 'Nano Spectrophotometer', 'IMPLEN', 'Working', 'N/A', NULL, NULL, '2027-04-15', 'Analytical Instrumentation Suite', 'General Analytical'),
(4, 'Eppendorf ThermoMixer', 'VClinBio', 'Not Working', 'IN/VCBL/TS/001', '2026-06-16', 'Motor drive bearing seizure during high-RPM vortexing.', '2026-09-15', 'Proteomics Bench 02', 'General Analytical'),
(5, 'UV Transilluminator', 'ClinBio', 'Not Working', 'IN/VCBL/UV/001', '2026-08-21', 'UV lamp ballast degradation; replacement ballast on order.', '2026-10-10', 'Darkroom & Gel Doc Bay', 'BSL-1'),
(6, 'Electrophoresis Power Supply', 'Tarsons', 'Working', 'N/A', NULL, NULL, '2027-01-30', 'Molecular Genomics Lab', 'High Voltage'),
(7, 'Freezer 5°C', 'Celfrost', 'Working', 'DB CR -18', NULL, NULL, '2027-03-22', 'Cold Chain Bay A', 'Cold Chain'),
(8, 'Freezer (-20°C)', 'Techlab Instruments Co', 'Working', 'DB CR - 20', NULL, NULL, '2027-02-18', 'Cold Chain Bay B', 'Cold Chain'),
(9, 'Immucor Gamma', 'ClinBio', 'Working', 'IN/VCBL/IG/001', NULL, NULL, '2026-12-05', 'Immunohematology Wing', 'BSL-2'),
(10, 'Table Top Laminar Flow', 'BIO Clean Air Devices & Services', 'Working', 'VLAF-TT/089/2014-15', NULL, NULL, '2027-06-30', 'BSL-2 Sterile Culture Room', 'BSL-2'),
(11, 'Ultra Low Temperature Freezer (-80°C)', 'Vital Science Industry', 'Working', 'CRD - 8', NULL, NULL, '2027-05-12', 'Cryo Vault Room 104', 'Cold Chain'),
(12, 'Stabilizer', 'Exotic', 'Not Working', 'N/A', '2026-05-10', 'Relay coil open circuit; secondary voltage regulation failing.', '2026-08-01', 'Power Utility Bay 01', 'High Voltage'),
(13, 'Water Bath', 'Equitron', 'Working', 'N/A', NULL, NULL, '2027-03-10', 'General Wet Chemistry Lab', 'General Analytical'),
(14, 'Centrifuge (Non-Refrigerated)', 'Remi', 'Working', 'DB BIB 13', NULL, NULL, '2027-01-15', 'Sample Prep Station B', 'General Analytical'),
(15, 'Centrifuge (Non-Refrigerated)', 'Remi', 'Working', 'N/A', NULL, NULL, '2027-04-01', 'Sample Prep Station B', 'General Analytical'),
(16, 'Incubator', 'Thermo Fisher Scientific', 'Working', 'DB CR -16', NULL, NULL, '2027-05-20', 'Microbiology Culture Suite', 'BSL-1'),
(17, 'Ice Flaker', 'Scotsman Ice System', 'Not Working', 'CRD - 13', '2026-07-01', 'Auger assembly gearbox seized; replacement gears awaiting customs.', '2026-10-01', 'Utility Corridor 02', 'Cold Chain'),
(18, 'Digital Balance', 'Mettler Toledo', 'Working', 'DB CR - 27', NULL, NULL, '2026-12-30', 'Analytical Weighing Room', 'General Analytical'),
(19, 'Centrifuge (Refrigerated)', 'Thermo Fisher Scientific', 'Working', 'CRD - 7', NULL, NULL, '2027-02-28', 'Analytical Instrumentation Suite', 'General Analytical'),
(20, 'Digital Balance', 'Shimadzu', 'Working', 'DB BIB 04', NULL, NULL, '2027-03-15', 'Analytical Weighing Room', 'General Analytical'),
(21, 'Digital Balance', 'Contech', 'Not Working', 'N/A', '2026-04-12', 'Load cell drift exceeding ±25mg tolerance limits.', '2026-07-20', 'Analytical Weighing Room', 'General Analytical'),
(22, 'Vortex', 'Spinix', 'Working', 'DB CR - 22', NULL, NULL, '2027-07-01', 'Sample Prep Station A', 'General Analytical'),
(23, 'Microfuge', 'Tarsons', 'Working', 'N/A', NULL, NULL, '2027-06-15', 'Sample Prep Station A', 'General Analytical'),
(24, 'Microscope', 'Nikon Eclipse', 'Not Working', 'DB CR - 11', '2026-06-25', 'Objective lens turret misalignment; 100x oil immersion prism cracked.', '2026-09-01', 'Imaging & Optical Suite', 'General Analytical'),
(25, 'Gel Documentation System', 'Syngene', 'Working', 'IN/VCBL/GD/001', NULL, NULL, '2027-01-10', 'Darkroom & Gel Doc Bay', 'BSL-1'),
(26, 'Orbital Shaker Incubator', 'Scigenics', 'Working', 'CRD - 19', NULL, NULL, '2027-05-05', 'Fermentation & Culture Lab', 'BSL-1'),
(27, 'Fluorescence Microscope', 'Olympus', 'Working', 'DB CR - 09', NULL, NULL, '2026-12-18', 'Imaging & Optical Suite', 'BSL-2'),
(28, 'Biosafety Cabinet Class II Type A2', 'Esco', 'Working', 'CRD - 22', NULL, NULL, '2027-03-31', 'BSL-2 Sterile Culture Room', 'BSL-2'),
(29, 'pH Meter (Benchtop)', 'Thermo Scientific Orion', 'Working', 'DB BIB 18', NULL, NULL, '2026-12-25', 'General Wet Chemistry Lab', 'General Analytical'),
(30, 'Sonicator (Probe-Type)', 'Sonics Vibra-Cell', 'Working', 'CRD - 15', NULL, NULL, '2027-04-20', 'Proteomics Bench 02', 'High Voltage')
ON CONFLICT (s_no) DO NOTHING;

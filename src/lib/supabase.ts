import {
  Instrument,
  Booking,
  IncidentTicket,
  InstrumentCondition,
  LabGateQrToken,
  LabVisitorProfile,
  LabVisitLog,
} from '../types';
import { getCustomWorkerUrl } from '../services/emailService';

const LEGACY_STORAGE_KEY_SUPABASE_URL = 'sriif_supabase_url_v1';
const LEGACY_STORAGE_KEY_SUPABASE_KEY = 'sriif_supabase_key_v1';

// Scrub any legacy client-side Supabase keys from localStorage so secrets never linger in browser storage
function scrubLegacyClientSupabaseKeys() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY_SUPABASE_URL);
    localStorage.removeItem(LEGACY_STORAGE_KEY_SUPABASE_KEY);
  } catch {
    // ignore
  }
}

function getDbProxyEndpoint(): string {
  const base = getCustomWorkerUrl().trim().replace(/\/+$/, '');
  return `${base}/api/db`;
}

async function callDbProxy<T = any>(payload: Record<string, any>): Promise<T | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch(getDbProxyEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn('Cloud DB proxy request failed:', err);
    return null;
  }
}

/**
 * Legacy-compatible config accessor (returns redacted status only; URL/keys stay encrypted on Cloudflare Worker)
 */
export function getSupabaseConfig(): { url: string; key: string } {
  scrubLegacyClientSupabaseKeys();
  return { url: '', key: '' };
}

/**
 * Check if worker endpoint is available to host secure Cloud DB proxy
 */
export function isSupabaseConfigured(): boolean {
  scrubLegacyClientSupabaseKeys();
  return Boolean(getCustomWorkerUrl().trim());
}

/**
 * Legacy stub kept for backwards compatibility; credentials must reside strictly in Cloudflare Secrets
 */
export function saveSupabaseConfig(_url: string, _key: string): void {
  scrubLegacyClientSupabaseKeys();
}

export async function testSupabaseConnection(): Promise<{ success: boolean; configured?: boolean; message: string }> {
  const res = await callDbProxy<{ success: boolean; configured?: boolean; message: string }>({
    action: 'test_connection',
  });
  if (!res) {
    return {
      success: false,
      configured: false,
      message: 'Unable to reach Cloudflare Secure DB Gateway.',
    };
  }
  return res;
}

// -------------------------------------------------------------
// Data Mapping Helpers (TypeScript camelCase <-> PostgreSQL snake_case)
// -------------------------------------------------------------

export function mapDbToInstrument(row: any, fallback: Instrument): Instrument {
  return {
    ...fallback,
    sNo: row.s_no,
    name: row.name || fallback.name,
    company: row.company || fallback.company,
    condition: (row.condition as InstrumentCondition) || fallback.condition,
    productCode: row.product_code || fallback.productCode,
    maintenanceDate: row.maintenance_date || fallback.maintenanceDate,
    maintenanceReason: row.maintenance_reason || fallback.maintenanceReason,
    calibrationDueDate: row.calibration_due_date || fallback.calibrationDueDate,
    labLocation: row.lab_location || fallback.labLocation,
    safetyLevel: row.safety_level || fallback.safetyLevel,
  };
}

export function mapInstrumentToDb(inst: Instrument) {
  return {
    s_no: inst.sNo,
    name: inst.name,
    company: inst.company,
    condition: inst.condition,
    product_code: inst.productCode,
    maintenance_date: inst.maintenanceDate || null,
    maintenance_reason: inst.maintenanceReason || null,
    calibration_due_date: inst.calibrationDueDate || null,
    category: inst.category,
    lab_location: inst.labLocation,
    safety_level: inst.safetyLevel || 'General Analytical',
    updated_at: new Date().toISOString(),
  };
}

export function mapDbToBooking(row: any): Booking {
  return {
    id: row.id,
    bookingRef: row.booking_ref,
    instrumentId: row.instrument_id,
    instrumentName: row.instrument_name,
    productCode: row.product_code || 'N/A',
    bookingDate: row.booking_date,
    slotId: row.slot_id,
    slotLabel: row.slot_label,
    researcherName: row.researcher_name,
    department: row.department,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone || '',
    experimentPurpose: row.experiment_purpose || '',
    safetyAcknowledged: Boolean(row.safety_acknowledged),
    createdAt: row.created_at,
    scholarId: row.scholar_id || undefined,
    supervisingPi: row.supervising_pi || undefined,
    checkOutStatus: row.check_out_status || 'Reserved',
    checkOutOutcome: row.check_out_outcome || undefined,
    runNotes: row.run_notes || undefined,
    incidentNotes: row.incident_notes || undefined,
    checkedOutAt: row.checked_out_at || undefined,
  };
}

export function mapBookingToDb(b: Booking) {
  return {
    id: b.id,
    booking_ref: b.bookingRef,
    instrument_id: b.instrumentId,
    instrument_name: b.instrumentName,
    product_code: b.productCode,
    booking_date: b.bookingDate,
    slot_id: b.slotId,
    slot_label: b.slotLabel,
    researcher_name: b.researcherName,
    department: b.department,
    contact_email: b.contactEmail,
    contact_phone: b.contactPhone,
    experiment_purpose: b.experimentPurpose,
    safety_acknowledged: b.safetyAcknowledged,
    scholar_id: b.scholarId || null,
    supervising_pi: b.supervisingPi || null,
    check_out_status: b.checkOutStatus || 'Reserved',
    check_out_outcome: b.checkOutOutcome || null,
    run_notes: b.runNotes || null,
    incident_notes: b.incidentNotes || null,
    checked_out_at: b.checkedOutAt || null,
    created_at: b.createdAt || new Date().toISOString(),
  };
}

export function mapDbToIncident(row: any): IncidentTicket {
  return {
    id: row.id,
    bookingId: row.booking_id,
    bookingRef: row.booking_ref,
    instrumentId: row.instrument_id,
    instrumentName: row.instrument_name,
    scholarName: row.scholar_name,
    scholarEmail: row.scholar_email,
    scholarId: row.scholar_id || undefined,
    department: row.department,
    dateLogged: row.date_logged,
    incidentNotes: row.incident_notes,
    status: row.status || 'Open',
    resolutionNotes: row.resolution_notes || undefined,
    resolvedAt: row.resolved_at || undefined,
  };
}

export function mapIncidentToDb(inc: IncidentTicket) {
  return {
    id: inc.id,
    booking_id: inc.bookingId,
    booking_ref: inc.bookingRef,
    instrument_id: inc.instrumentId,
    instrument_name: inc.instrumentName,
    scholar_name: inc.scholarName,
    scholar_email: inc.scholarEmail,
    scholar_id: inc.scholarId || null,
    department: inc.department,
    date_logged: inc.dateLogged,
    incident_notes: inc.incidentNotes,
    status: inc.status,
    resolution_notes: inc.resolutionNotes || null,
    resolved_at: inc.resolvedAt || null,
  };
}

// -------------------------------------------------------------
// Proxied Database Async Operations (Zero Client Supabase Leaks)
// -------------------------------------------------------------

export async function fetchInstrumentsFromCloud(fallbackList: Instrument[]): Promise<Instrument[] | null> {
  const res = await callDbProxy<{ success: boolean; data?: any[] }>({ action: 'fetch_instruments' });
  if (!res || !res.success || !Array.isArray(res.data) || res.data.length === 0) {
    return null;
  }
  return fallbackList.map((fallback) => {
    const match = res.data!.find((row) => row.s_no === fallback.sNo);
    return match ? mapDbToInstrument(match, fallback) : fallback;
  });
}

export async function syncAllInstrumentsToCloud(instruments: Instrument[]): Promise<boolean> {
  const rows = instruments.map(mapInstrumentToDb);
  const res = await callDbProxy<{ success: boolean }>({ action: 'sync_instruments', rows });
  return Boolean(res?.success);
}

export async function updateInstrumentConditionInCloud(
  sNo: number,
  condition: InstrumentCondition,
  date?: string,
  reason?: string
): Promise<void> {
  await callDbProxy({
    action: 'update_condition',
    sNo,
    condition,
    maintenanceDate: date || null,
    maintenanceReason: reason || null,
  });
}

export async function updateCalibrationDateInCloud(sNo: number, dueDate: string): Promise<void> {
  await callDbProxy({ action: 'update_calibration', sNo, dueDate });
}

export async function fetchBookingsFromCloud(): Promise<Booking[] | null> {
  const res = await callDbProxy<{ success: boolean; data?: any[] }>({ action: 'fetch_bookings' });
  if (!res || !res.success || !Array.isArray(res.data)) return null;
  return res.data.map(mapDbToBooking);
}

export async function saveBookingToCloud(booking: Booking): Promise<boolean> {
  const row = mapBookingToDb(booking);
  const res = await callDbProxy<{ success: boolean }>({ action: 'save_booking', row });
  return Boolean(res?.success);
}

export async function cancelBookingInCloud(bookingId: string): Promise<void> {
  await callDbProxy({ action: 'cancel_booking', bookingId });
}

export async function fetchIncidentsFromCloud(): Promise<IncidentTicket[] | null> {
  const res = await callDbProxy<{ success: boolean; data?: any[] }>({ action: 'fetch_incidents' });
  if (!res || !res.success || !Array.isArray(res.data)) return null;
  return res.data.map(mapDbToIncident);
}

export async function saveIncidentToCloud(incident: IncidentTicket): Promise<boolean> {
  const row = mapIncidentToDb(incident);
  const res = await callDbProxy<{ success: boolean }>({ action: 'save_incident', row });
  return Boolean(res?.success);
}

export async function resolveIncidentInCloud(ticketId: string, notes: string): Promise<void> {
  await callDbProxy({ action: 'resolve_incident', ticketId, notes });
}

export async function fetchCooldownsFromCloud(): Promise<string[] | null> {
  const res = await callDbProxy<{ success: boolean; data?: { email: string }[] }>({
    action: 'fetch_cooldowns',
  });
  if (!res || !res.success || !Array.isArray(res.data)) return null;
  return res.data.map((d) => d.email);
}

export async function setCooldownInCloud(email: string, active: boolean): Promise<void> {
  await callDbProxy({ action: 'set_cooldown', email, active });
}

// -------------------------------------------------------------
// Lab Gate QR, Visitor Profiles & Visit Logs Cloud Proxy
// -------------------------------------------------------------

function mapDbToGateQr(row: any): LabGateQrToken | null {
  if (!row) return null;
  const token = row.token;
  const versionId = row.version_id || row.versionId;
  if (!token || !versionId) return null;
  return {
    token,
    versionId,
    rotatedAt: row.rotated_at || row.rotatedAt || new Date().toISOString(),
    rotatedBy: row.rotated_by || row.rotatedBy || 'Facility Superintendent',
  };
}

function mapDbToVisitor(row: any): LabVisitorProfile {
  return {
    id: row.id,
    fullName: row.full_name || row.fullName,
    email: row.email,
    uniqueId: row.unique_id || row.uniqueId,
    role: row.role,
    department: row.department,
    phoneNumber: row.phone_number || row.phoneNumber || '—',
    createdAt: row.created_at || row.createdAt || new Date().toISOString(),
    lastLoginAt: row.last_login_at || row.lastLoginAt || new Date().toISOString(),
  };
}

function mapDbToVisitLog(row: any): LabVisitLog {
  return {
    id: row.id,
    visitorProfileId: row.visitor_profile_id || row.visitorProfileId,
    visitorName: row.visitor_name || row.visitorName,
    uniqueId: row.unique_id || row.uniqueId,
    visitorEmail: row.visitor_email || row.visitorEmail,
    role: row.role,
    department: row.department,
    phoneNumber: row.phone_number || row.phoneNumber || '—',
    visitDate: row.visit_date || row.visitDate,
    checkInTime: row.check_in_time || row.checkInTime || '—',
    checkInIso: row.check_in_iso || row.checkInIso,
    checkOutTime: row.check_out_time || row.checkOutTime || undefined,
    checkOutIso: row.check_out_iso || row.checkOutIso || undefined,
    totalDurationMinutes: row.total_duration_minutes ?? row.totalDurationMinutes ?? undefined,
    purpose: row.purpose,
    linkedBookingId: row.linked_booking_id || row.linkedBookingId || undefined,
    exitNote: row.exit_note || row.exitNote || undefined,
    status: row.status,
    qrVersionUsed: row.qr_version_used || row.qrVersionUsed || 'QR-V01',
    flagReason: row.flag_reason || row.flagReason || undefined,
    flagTriggeredAt: row.flag_triggered_at || row.flagTriggeredAt || undefined,
    flagResolved: Boolean(row.flag_resolved ?? row.flagResolved),
    adminRemarks: row.admin_remarks || row.adminRemarks || undefined,
    resolvedBy: row.resolved_by || row.resolvedBy || undefined,
    resolvedAt: row.resolved_at || row.resolvedAt || undefined,
  };
}

export async function fetchLabVisitStateFromCloud(): Promise<{
  supported: boolean;
  qr: LabGateQrToken | null;
  visitors: LabVisitorProfile[];
  logs: LabVisitLog[];
}> {
  const res = await callDbProxy<{
    success: boolean;
    qr?: any;
    visitors?: any[];
    logs?: any[];
    error?: string;
  }>({ action: 'fetch_lab_visit_state' });

  if (!res || !res.success) {
    return { supported: false, qr: null, visitors: [], logs: [] };
  }

  return {
    supported: true,
    qr: mapDbToGateQr(res.qr),
    visitors: Array.isArray(res.visitors) ? res.visitors.map(mapDbToVisitor) : [],
    logs: Array.isArray(res.logs) ? res.logs.map(mapDbToVisitLog) : [],
  };
}

export async function saveLabGateQrToCloud(qr: LabGateQrToken): Promise<boolean> {
  const row = {
    id: 'MASTER',
    token: qr.token,
    version_id: qr.versionId,
    rotated_at: qr.rotatedAt,
    rotated_by: qr.rotatedBy,
  };
  const res = await callDbProxy<{ success: boolean }>({ action: 'save_lab_gate_qr', row });
  return Boolean(res?.success);
}

export async function saveLabVisitorToCloud(v: LabVisitorProfile): Promise<boolean> {
  const row = {
    id: v.id,
    full_name: v.fullName,
    email: v.email,
    unique_id: v.uniqueId,
    role: v.role,
    department: v.department,
    phone_number: v.phoneNumber,
    created_at: v.createdAt,
    last_login_at: v.lastLoginAt,
  };
  const res = await callDbProxy<{ success: boolean }>({ action: 'save_lab_visitor', row });
  return Boolean(res?.success);
}

export async function saveLabVisitLogToCloud(l: LabVisitLog): Promise<boolean> {
  const row = {
    id: l.id,
    visitor_profile_id: l.visitorProfileId,
    visitor_name: l.visitorName,
    unique_id: l.uniqueId,
    visitor_email: l.visitorEmail,
    role: l.role,
    department: l.department,
    phone_number: l.phoneNumber,
    visit_date: l.visitDate,
    check_in_time: l.checkInTime,
    check_in_iso: l.checkInIso,
    check_out_time: l.checkOutTime || null,
    check_out_iso: l.checkOutIso || null,
    total_duration_minutes: l.totalDurationMinutes ?? null,
    purpose: l.purpose,
    linked_booking_id: l.linkedBookingId || null,
    exit_note: l.exitNote || null,
    status: l.status,
    qr_version_used: l.qrVersionUsed,
    flag_reason: l.flagReason || null,
    flag_triggered_at: l.flagTriggeredAt || null,
    flag_resolved: Boolean(l.flagResolved),
    admin_remarks: l.adminRemarks || null,
    resolved_by: l.resolvedBy || null,
    resolved_at: l.resolvedAt || null,
  };
  const res = await callDbProxy<{ success: boolean }>({ action: 'save_lab_visit_log', row });
  return Boolean(res?.success);
}

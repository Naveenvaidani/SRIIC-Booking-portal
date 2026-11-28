import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Instrument, Booking, IncidentTicket, InstrumentCondition } from '../types';

const STORAGE_KEY_SUPABASE_URL = 'sriif_supabase_url_v1';
const STORAGE_KEY_SUPABASE_KEY = 'sriif_supabase_key_v1';

let cachedClient: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

/**
 * Get active Supabase configuration from environment variables or localStorage
 */
export function getSupabaseConfig(): { url: string; key: string } {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  let key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (typeof window !== 'undefined') {
    const localUrl = localStorage.getItem(STORAGE_KEY_SUPABASE_URL);
    const localKey = localStorage.getItem(STORAGE_KEY_SUPABASE_KEY);
    if (localUrl && localKey) {
      url = localUrl.trim();
      key = localKey.trim();
    }
  }

  return { url, key };
}

/**
 * Check if valid Supabase configuration is present
 */
export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key && url.startsWith('http') && key.length > 20);
}

/**
 * Save user-entered Supabase credentials to localStorage (useful for client-side GitHub Pages)
 */
export function saveSupabaseConfig(url: string, key: string): void {
  if (typeof window === 'undefined') return;
  if (!url || !key) {
    localStorage.removeItem(STORAGE_KEY_SUPABASE_URL);
    localStorage.removeItem(STORAGE_KEY_SUPABASE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY_SUPABASE_URL, url.trim());
    localStorage.setItem(STORAGE_KEY_SUPABASE_KEY, key.trim());
  }
  cachedClient = null; // force re-initialization
}

/**
 * Get or create Supabase client instance
 */
export function getSupabaseClient(): SupabaseClient | null {
  const { url, key } = getSupabaseConfig();
  if (!url || !key || !url.startsWith('http')) return null;

  if (cachedClient && lastUrl === url && lastKey === key) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    lastUrl = url;
    lastKey = key;
    return cachedClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

/**
 * Test connectivity with Supabase project
 */
export async function testSupabaseConnection(): Promise<{ success: boolean; message: string; tableCount?: number }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, message: 'Supabase URL or Anon Key is missing or invalid.' };
  }

  try {
    // Try pinging the instruments table or general service
    const { data, error, count } = await client
      .from('instruments')
      .select('s_no', { count: 'exact', head: true });

    if (error) {
      // Table might not exist yet; test auth or general connection
      if (error.code === '42P01') {
        return {
          success: true,
          message: 'Connected to Supabase! (Note: tables not yet created. Run the SQL schema to initialize tables).',
        };
      }
      return { success: false, message: `Supabase error: ${error.message} (${error.code})` };
    }

    return {
      success: true,
      message: 'Supabase PostgreSQL connection verified successfully!',
      tableCount: count ?? data?.length ?? 0,
    };
  } catch (err: any) {
    return { success: false, message: `Network/Connection error: ${err?.message || err}` };
  }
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
// Database Async Operations
// -------------------------------------------------------------

export async function fetchInstrumentsFromCloud(fallbackList: Instrument[]): Promise<Instrument[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('instruments')
      .select('*')
      .order('s_no', { ascending: true });

    if (error || !data || data.length === 0) {
      return null;
    }

    return fallbackList.map((fallback) => {
      const match = data.find((row) => row.s_no === fallback.sNo);
      return match ? mapDbToInstrument(match, fallback) : fallback;
    });
  } catch (err) {
    console.error('fetchInstrumentsFromCloud error:', err);
    return null;
  }
}

export async function syncAllInstrumentsToCloud(instruments: Instrument[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const payload = instruments.map(mapInstrumentToDb);
    const { error } = await client
      .from('instruments')
      .upsert(payload, { onConflict: 's_no' });

    if (error) {
      console.error('syncAllInstrumentsToCloud error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('syncAllInstrumentsToCloud exception:', err);
    return false;
  }
}

export async function updateInstrumentConditionInCloud(
  sNo: number,
  condition: InstrumentCondition,
  date?: string,
  reason?: string
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client
      .from('instruments')
      .update({
        condition,
        maintenance_date: condition === 'Not Working' ? date || null : null,
        maintenance_reason: condition === 'Not Working' ? reason || null : null,
        updated_at: new Date().toISOString(),
      })
      .eq('s_no', sNo);
  } catch (err) {
    console.error('updateInstrumentConditionInCloud error:', err);
  }
}

export async function updateCalibrationDateInCloud(sNo: number, dueDate: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client
      .from('instruments')
      .update({
        calibration_due_date: dueDate,
        updated_at: new Date().toISOString(),
      })
      .eq('s_no', sNo);
  } catch (err) {
    console.error('updateCalibrationDateInCloud error:', err);
  }
}

export async function fetchBookingsFromCloud(): Promise<Booking[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('bookings')
      .select('*')
      .order('booking_date', { ascending: false });

    if (error || !data) {
      return null;
    }
    return data.map(mapDbToBooking);
  } catch (err) {
    console.error('fetchBookingsFromCloud error:', err);
    return null;
  }
}

export async function saveBookingToCloud(booking: Booking): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const row = mapBookingToDb(booking);
    const { error } = await client.from('bookings').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('saveBookingToCloud error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('saveBookingToCloud exception:', err);
    return false;
  }
}

export async function cancelBookingInCloud(bookingId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client
      .from('bookings')
      .update({ check_out_status: 'Cancelled' })
      .eq('id', bookingId);
  } catch (err) {
    console.error('cancelBookingInCloud error:', err);
  }
}

export async function fetchIncidentsFromCloud(): Promise<IncidentTicket[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('incident_tickets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) return null;
    return data.map(mapDbToIncident);
  } catch (err) {
    console.error('fetchIncidentsFromCloud error:', err);
    return null;
  }
}

export async function saveIncidentToCloud(incident: IncidentTicket): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const row = mapIncidentToDb(incident);
    const { error } = await client.from('incident_tickets').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('saveIncidentToCloud error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('saveIncidentToCloud exception:', err);
    return false;
  }
}

export async function resolveIncidentInCloud(ticketId: string, notes: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client
      .from('incident_tickets')
      .update({
        status: 'Resolved',
        resolution_notes: notes,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', ticketId);
  } catch (err) {
    console.error('resolveIncidentInCloud error:', err);
  }
}

export async function fetchCooldownsFromCloud(): Promise<string[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client.from('cooldowns').select('email');
    if (error || !data) return null;
    return data.map((d: any) => d.email);
  } catch (err) {
    console.error('fetchCooldownsFromCloud error:', err);
    return null;
  }
}

export async function setCooldownInCloud(email: string, active: boolean): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    if (active) {
      await client.from('cooldowns').upsert({ email, reason: 'SOP Violation / Superintendent Flag' });
    } else {
      await client.from('cooldowns').delete().eq('email', email);
    }
  } catch (err) {
    console.error('setCooldownInCloud error:', err);
  }
}

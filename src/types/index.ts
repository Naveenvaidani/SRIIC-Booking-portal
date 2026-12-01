export type InstrumentCondition = 'Working' | 'Not Working';

export type TimeSlotId = 'slot-1' | 'slot-2' | 'slot-3' | 'slot-4' | 'custom';

export interface TimeSlot {
  id: TimeSlotId;
  label: string; // e.g., "09:00 – 11:00"
  period: 'Morning I' | 'Morning II' | 'Afternoon I' | 'Afternoon II';
}

export const STANDARD_SLOTS: TimeSlot[] = [
  { id: 'slot-1', label: '09:00 – 11:00', period: 'Morning I' },
  { id: 'slot-2', label: '11:00 – 13:00', period: 'Morning II' },
  { id: 'slot-3', label: '14:00 – 16:00', period: 'Afternoon I' },
  { id: 'slot-4', label: '16:00 – 18:00', period: 'Afternoon II' },
];

export interface Instrument {
  sNo: number;
  name: string;
  company: string;
  condition: InstrumentCondition;
  productCode: string; // "N/A" or code
  maintenanceDate?: string; // e.g. "16-06-2026"
  maintenanceReason?: string;
  calibrationDueDate?: string; // e.g. "2026-12-15"
  category: string;
  labLocation: string;
  specNotes?: string;
  imageUrl: string; // Accurate laboratory equipment photo
  safetyLevel?: 'BSL-1' | 'BSL-2' | 'General Analytical' | 'Cold Chain' | 'High Voltage' | 'Facility Space';
  sopSummary?: string;
}

export interface Booking {
  id: string;
  bookingRef: string; // e.g. "SRIIF-20261128-04"
  instrumentId: number; // sNo
  instrumentName: string;
  productCode: string;
  bookingDate: string; // YYYY-MM-DD
  slotId: TimeSlotId;
  slotLabel: string;
  researcherName: string;
  department: string;
  contactEmail: string;
  contactPhone: string;
  experimentPurpose: string;
  safetyAcknowledged: boolean;
  createdAt: string; // ISO string
  scholarId?: string;
  supervisingPi?: string;
  checkOutStatus?: 'Reserved' | 'Completed' | 'Incident' | 'No-Show' | 'Cancelled';
  checkOutOutcome?: 'Clean & Ready' | 'Hardware Issue Flagged' | 'Scholar Absent' | 'Slot Cancelled';
  runNotes?: string;
  incidentNotes?: string;
  checkedOutAt?: string;
}

export interface IncidentTicket {
  id: string;
  bookingId: string;
  bookingRef: string;
  instrumentId: number;
  instrumentName: string;
  scholarName: string;
  scholarEmail: string;
  scholarId?: string;
  department: string;
  dateLogged: string;
  incidentNotes: string;
  status: 'Open' | 'Under Inspection' | 'Resolved';
  resolutionNotes?: string;
  resolvedAt?: string;
}

export interface SystemStats {
  totalInstruments: number;
  operationalCount: number;
  outOfServiceCount: number;
  tomorrowBookedSlots: number;
  totalPossibleSlots: number;
  utilizationRate: number;
}

export interface AuditFilterParams {
  startDate: string;
  endDate: string;
  departmentFilter: string;
  instrumentFilter: number | 'ALL';
  statusFilter: 'ALL' | 'Completed' | 'Incident' | 'No-Show';
  scholarEmailFilter?: string; // Scopes report strictly to a single scholar
  scholarName?: string;
  scholarId?: string;
  supervisingPi?: string;
}

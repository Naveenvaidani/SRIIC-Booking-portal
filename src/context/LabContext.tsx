'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { Instrument, Booking, IncidentTicket, InstrumentCondition, STANDARD_SLOTS, SystemStats, TimeSlotId } from '../types';
import { INITIAL_INSTRUMENTS, getInitialBookings } from '../data/instruments';
import {
  getTomorrowDateStr,
  getTodayDateStr,
  isStrictlyTomorrow,
  formatEditorialDate,
  generateBookingReference,
  parseSlotTimeRange,
  getSlotDurationMinutes,
  doSlotLabelsOverlap,
  MAX_CUSTOM_DAILY_MINUTES,
  FACILITY_OPEN_MINUTES,
  FACILITY_CLOSE_MINUTES,
} from '../utils/dateUtils';
import {
  isSupabaseConfigured,
  getSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
  fetchInstrumentsFromCloud,
  fetchBookingsFromCloud,
  fetchIncidentsFromCloud,
  fetchCooldownsFromCloud,
  saveBookingToCloud,
  cancelBookingInCloud,
  saveIncidentToCloud,
  resolveIncidentInCloud,
  updateInstrumentConditionInCloud,
  updateCalibrationDateInCloud,
  setCooldownInCloud,
  syncAllInstrumentsToCloud,
  getSupabaseClient,
  mapDbToBooking,
  mapDbToInstrument,
  mapDbToIncident,
} from '../lib/supabase';
import {
  sendBookingConfirmationEmail,
  sendIncidentAlertEmail,
  sendBookingCancellationEmail,
} from '../services/emailService';

const STORAGE_KEY_INSTRUMENTS = 'sriif_instruments_v2';
const STORAGE_KEY_BOOKINGS = 'sriif_bookings_v2';
const STORAGE_KEY_CUSTOM_DATE = 'sriif_virtual_date_v2';
const STORAGE_KEY_COOLDOWNS = 'sriif_cooldowns_v2';
const STORAGE_KEY_INCIDENTS = 'sriif_incidents_v2';

interface SlotStatusInfo {
  slotId: TimeSlotId;
  label: string;
  isBooked: boolean;
  booking?: Booking;
}

interface LabContextType {
  instruments: Instrument[];
  bookings: Booking[];
  incidentTickets: IncidentTicket[];
  currentDate: Date;
  todayStr: string;
  tomorrowStr: string;
  tomorrowFormatted: string;
  stats: SystemStats;
  selectedInstrument: Instrument | null;
  setSelectedInstrument: (inst: Instrument | null) => void;
  isBookingModalOpen: boolean;
  setIsBookingModalOpen: (open: boolean) => void;
  activeBookingPass: Booking | null;
  setActiveBookingPass: (pass: Booking | null) => void;

  // Actions
  createBooking: (bookingData: Omit<Booking, 'id' | 'bookingRef' | 'createdAt'>) => { success: boolean; error?: string; booking?: Booking };
  cancelBooking: (bookingId: string) => void;
  toggleCondition: (sNo: number, condition: InstrumentCondition, date?: string, reason?: string) => void;
  updateInstrumentCalibration: (sNo: number, dueDate: string) => void;
  resetDemoData: () => void;
  getInstrumentSlotsTomorrow: (sNo: number) => SlotStatusInfo[];
  getInstrumentCustomBookingsTomorrow: (sNo: number) => Booking[];
  getUserCustomMinutesOnDate: (email: string, dateStr: string) => number;

  // Post-Session Check-Out & Governance
  completeCheckOut: (
    bookingId: string,
    outcome: 'Clean & Ready' | 'Hardware Issue Flagged',
    runNotes: string,
    incidentNotes?: string
  ) => { success: boolean; error?: string };
  markBookingNoShow: (bookingId: string) => void;
  resolveIncidentTicket: (ticketId: string, notes: string) => void;
  isUserInCooldown: (email: string) => boolean;
  setCooldownForEmail: (email: string, active: boolean) => void;

  // Virtual Date Simulation (for live policy evaluation)
  setVirtualDateOffset: (daysOffset: number) => void;
  resetVirtualDate: () => void;
  virtualDaysOffset: number;

  // Supabase Cloud Backend Sync
  isCloudConnected: boolean;
  supabaseConfig: { url: string; key: string };
  updateSupabaseConfig: (url: string, key: string) => Promise<{ success: boolean; message: string }>;
  syncLocalDataToCloud: () => Promise<{ success: boolean; message: string }>;
  refreshCloudData: () => Promise<void>;
}

const LabContext = createContext<LabContextType | undefined>(undefined);

const SEED_INCIDENTS: IncidentTicket[] = [
  {
    id: 'inc-01',
    bookingId: 'demo-kavita-01',
    bookingRef: 'SRIIF-2026-1201',
    instrumentId: 9,
    instrumentName: 'Immucor Gamma',
    scholarName: 'Dr. Kavita Narayanan',
    scholarEmail: 'scholar.kavita@gmail.com',
    scholarId: 'PDF-2026-12',
    department: 'Department of Human Genetics',
    dateLogged: '2026-11-27',
    incidentNotes: 'Filter turret jammed on position 3; optical read error E-41 displayed. Inspection ticket logged.',
    status: 'Open',
  },
];

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Live ticking clock
  const [liveNow, setLiveNow] = useState<Date>(new Date());
  const [virtualDaysOffset, setVirtualDaysOffset] = useState<number>(0);
  const [isClientLoaded, setIsClientLoaded] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(false);
  const [supabaseConfig, setSupabaseConfigState] = useState<{ url: string; key: string }>(getSupabaseConfig());

  // Persistent instruments & bookings state initialized safely for SSR
  const [instruments, setInstruments] = useState<Instrument[]>(INITIAL_INSTRUMENTS);
  const [bookings, setBookings] = useState<Booking[]>(() => getInitialBookings(getTomorrowDateStr(new Date())));
  const [incidentTickets, setIncidentTickets] = useState<IncidentTicket[]>(SEED_INCIDENTS);
  const [cooldownEmails, setCooldownEmails] = useState<string[]>([]);

  // UI Drawer / Modal states
  const [selectedInstrument, setSelectedInstrument] = useState<Instrument | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [activeBookingPass, setActiveBookingPass] = useState<Booking | null>(null);

  // Once mounted in browser, hydrate from localStorage first, then sync with Supabase if configured
  useEffect(() => {
    try {
      const savedOffset = localStorage.getItem(STORAGE_KEY_CUSTOM_DATE);
      if (savedOffset) {
        setVirtualDaysOffset(Number(savedOffset));
      }

      const storedInst = localStorage.getItem(STORAGE_KEY_INSTRUMENTS);
      if (storedInst) {
        const parsed: Instrument[] = JSON.parse(storedInst);
        const updated = parsed.map((item) => {
          const fresh = INITIAL_INSTRUMENTS.find((i) => i.sNo === item.sNo);
          return fresh
            ? {
                ...item,
                imageUrl: fresh.imageUrl,
                ...(fresh.sNo === 31 ? { specNotes: fresh.specNotes, sopSummary: fresh.sopSummary } : {}),
                calibrationDueDate: item.calibrationDueDate || fresh.calibrationDueDate || '2026-12-31',
              }
            : item;
        });
        // Merge any newly introduced facility items (e.g., #31 Conference Room)
        const existingSnos = new Set(updated.map((i) => i.sNo));
        const missingFromInit = INITIAL_INSTRUMENTS.filter((i) => !existingSnos.has(i.sNo));
        setInstruments([...updated, ...missingFromInit]);
      }

      const storedBookings = localStorage.getItem(STORAGE_KEY_BOOKINGS);
      const initialSeed = getInitialBookings(getTomorrowDateStr(new Date()));
      if (storedBookings) {
        const parsed: Booking[] = JSON.parse(storedBookings);
        const existingIds = new Set(parsed.map((b) => b.id));
        const merged = [...parsed];
        for (const seed of initialSeed) {
          if (!existingIds.has(seed.id)) {
            merged.push(seed);
          }
        }
        setBookings(merged);
      } else {
        setBookings(initialSeed);
      }

      const storedIncidents = localStorage.getItem(STORAGE_KEY_INCIDENTS);
      if (storedIncidents) {
        setIncidentTickets(JSON.parse(storedIncidents));
      }

      const storedCooldowns = localStorage.getItem(STORAGE_KEY_COOLDOWNS);
      if (storedCooldowns) {
        setCooldownEmails(JSON.parse(storedCooldowns));
      }
    } catch (e) {
      console.error('Failed to load from localStorage', e);
    }
    setIsClientLoaded(true);
  }, []);

  // Sync from Supabase Cloud on mount or when config changes
  const refreshCloudData = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setIsCloudConnected(false);
      return;
    }

    try {
      const test = await testSupabaseConnection();
      if (!test.success) {
        setIsCloudConnected(false);
        return;
      }
      setIsCloudConnected(true);

      // 1. Fetch Instruments from Cloud
      const cloudInstruments = await fetchInstrumentsFromCloud(INITIAL_INSTRUMENTS);
      if (cloudInstruments && cloudInstruments.length > 0) {
        setInstruments(cloudInstruments);
      }

      // 2. Fetch Bookings from Cloud
      const cloudBookings = await fetchBookingsFromCloud();
      if (cloudBookings) {
        setBookings(cloudBookings);
      }

      // 3. Fetch Incidents from Cloud
      const cloudIncidents = await fetchIncidentsFromCloud();
      if (cloudIncidents) {
        setIncidentTickets(cloudIncidents);
      }

      // 4. Fetch Cooldowns from Cloud
      const cloudCooldowns = await fetchCooldownsFromCloud();
      if (cloudCooldowns) {
        setCooldownEmails(cloudCooldowns);
      }
    } catch (err) {
      console.error('Error hydrating from Supabase:', err);
      setIsCloudConnected(false);
    }
  }, []);

  useEffect(() => {
    if (isClientLoaded) {
      refreshCloudData();
    }
  }, [isClientLoaded, refreshCloudData]);

  // Set up Supabase Realtime subscriptions so multiple users get live sync
  useEffect(() => {
    if (!isCloudConnected) return;
    const client = getSupabaseClient();
    if (!client) return;

    try {
      const channel = client
        .channel('sriif_realtime_ledger')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'bookings' },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              const newB = mapDbToBooking(payload.new);
              setBookings((prev) => (prev.some((b) => b.id === newB.id) ? prev : [newB, ...prev]));
            } else if (payload.eventType === 'UPDATE') {
              const updatedB = mapDbToBooking(payload.new);
              setBookings((prev) => prev.map((b) => (b.id === updatedB.id ? updatedB : b)));
            } else if (payload.eventType === 'DELETE') {
              const deletedId = (payload.old as any)?.id;
              if (deletedId) {
                setBookings((prev) => prev.filter((b) => b.id !== deletedId));
              }
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'instruments' },
          (payload) => {
            if (payload.new && (payload.new as any).s_no) {
              const row = payload.new as any;
              setInstruments((prev) =>
                prev.map((inst) => (inst.sNo === row.s_no ? mapDbToInstrument(row, inst) : inst))
              );
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'incident_tickets' },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              const newInc = mapDbToIncident(payload.new);
              setIncidentTickets((prev) => (prev.some((t) => t.id === newInc.id) ? prev : [newInc, ...prev]));
            } else if (payload.eventType === 'UPDATE') {
              const updatedInc = mapDbToIncident(payload.new);
              setIncidentTickets((prev) => prev.map((t) => (t.id === updatedInc.id ? updatedInc : t)));
            }
          }
        )
        .subscribe();

      return () => {
        client.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime channel subscription error:', err);
    }
  }, [isCloudConnected]);

  // Live ticking clock
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute active base date (allows virtual clock advance to test tomorrow rules)
  const currentDate = useMemo(() => {
    if (virtualDaysOffset === 0) return liveNow;
    const offsetDate = new Date(liveNow);
    offsetDate.setDate(offsetDate.getDate() + virtualDaysOffset);
    return offsetDate;
  }, [liveNow, virtualDaysOffset]);

  const todayStr = useMemo(() => getTodayDateStr(currentDate), [currentDate]);
  const tomorrowStr = useMemo(() => getTomorrowDateStr(currentDate), [currentDate]);
  const tomorrowFormatted = useMemo(() => formatEditorialDate(tomorrowStr), [tomorrowStr]);

  // Sync to localStorage when state changes after initial hydration
  useEffect(() => {
    if (!isClientLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY_INSTRUMENTS, JSON.stringify(instruments));
    } catch (e) {
      console.error('Error saving instruments', e);
    }
  }, [instruments, isClientLoaded]);

  useEffect(() => {
    if (!isClientLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
    } catch (e) {
      console.error('Error saving bookings', e);
    }
  }, [bookings, isClientLoaded]);

  useEffect(() => {
    if (!isClientLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY_INCIDENTS, JSON.stringify(incidentTickets));
    } catch (e) {
      console.error('Error saving incident tickets', e);
    }
  }, [incidentTickets, isClientLoaded]);

  useEffect(() => {
    if (!isClientLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM_DATE, String(virtualDaysOffset));
    } catch (e) {
      console.error('Error saving virtual date', e);
    }
  }, [virtualDaysOffset, isClientLoaded]);

  // Compute stats (core lab apparatus; Conference Room tracked separately in dedicated section)
  const stats: SystemStats = useMemo(() => {
    const labInstruments = instruments.filter((i) => i.category !== 'Conference & Meeting Space');
    const totalInstruments = labInstruments.length;
    const operationalCount = labInstruments.filter((i) => i.condition === 'Working').length;
    const outOfServiceCount = labInstruments.filter((i) => i.condition === 'Not Working').length;

    // Count active bookings strictly for tomorrow
    const tomorrowBookedSlots = bookings.filter((b) => b.bookingDate === tomorrowStr && b.checkOutStatus !== 'Cancelled').length;
    const totalPossibleSlots = instruments.filter((i) => i.condition === 'Working').length * STANDARD_SLOTS.length;
    const utilizationRate = totalPossibleSlots > 0 ? Math.round((tomorrowBookedSlots / totalPossibleSlots) * 100) : 0;

    return {
      totalInstruments,
      operationalCount,
      outOfServiceCount,
      tomorrowBookedSlots,
      totalPossibleSlots,
      utilizationRate,
    };
  }, [instruments, bookings, tomorrowStr]);

  // Query slot availability for an instrument tomorrow (accounts for standard + overlapping custom slots)
  const getInstrumentSlotsTomorrow = (sNo: number): SlotStatusInfo[] => {
    const instrumentBookings = bookings.filter(
      (b) => b.instrumentId === sNo && b.bookingDate === tomorrowStr && b.checkOutStatus !== 'Cancelled'
    );

    return STANDARD_SLOTS.map((slot) => {
      const found = instrumentBookings.find(
        (b) => b.slotId === slot.id || doSlotLabelsOverlap(slot.label, b.slotLabel)
      );
      return {
        slotId: slot.id,
        label: slot.label,
        isBooked: !!found,
        booking: found,
      };
    });
  };

  // Query custom reservations for an instrument tomorrow
  const getInstrumentCustomBookingsTomorrow = (sNo: number): Booking[] => {
    return bookings.filter(
      (b) =>
        b.instrumentId === sNo &&
        b.bookingDate === tomorrowStr &&
        b.slotId === 'custom' &&
        b.checkOutStatus !== 'Cancelled'
    );
  };

  // Compute total custom slot minutes already reserved by this user on a given day
  const getUserCustomMinutesOnDate = (email: string, dateStr: string): number => {
    const clean = email.trim().toLowerCase();
    if (!clean) return 0;
    return bookings
      .filter(
        (b) =>
          b.contactEmail.trim().toLowerCase() === clean &&
          b.bookingDate === dateStr &&
          b.slotId === 'custom' &&
          b.checkOutStatus !== 'Cancelled'
      )
      .reduce((sum, b) => sum + getSlotDurationMinutes(b.slotLabel), 0);
  };

  const isUserInCooldown = (email: string): boolean => {
    return cooldownEmails.includes(email.trim().toLowerCase());
  };

  const setCooldownForEmail = (email: string, active: boolean) => {
    const clean = email.trim().toLowerCase();
    setCooldownEmails((prev) => {
      const next = active
        ? Array.from(new Set([...prev, clean]))
        : prev.filter((e) => e !== clean);
      try {
        localStorage.setItem(STORAGE_KEY_COOLDOWNS, JSON.stringify(next));
      } catch (e) { }
      return next;
    });

    // Cloud sync
    if (isCloudConnected) {
      setCooldownInCloud(clean, active);
    }
  };

  // Strict Booking creation with comprehensive business rules
  const createBooking = (bookingData: Omit<Booking, 'id' | 'bookingRef' | 'createdAt'>): { success: boolean; error?: string; booking?: Booking } => {
    // 0. Cooldown check
    if (isUserInCooldown(bookingData.contactEmail)) {
      return {
        success: false,
        error: 'SOP Policy Lock: Your scholar credentials are on an administrative cooldown due to an unresolved check-out incident. Please consult the Facility Superintendent.',
      };
    }

    // 1. Strict Day-Prior Rule: Date MUST equal Tomorrow
    if (!isStrictlyTomorrow(bookingData.bookingDate, currentDate)) {
      return {
        success: false,
        error: `Strict Policy Violation: Slots can strictly only be booked 1 day prior (Tomorrow: ${tomorrowFormatted}). Bookings for today or beyond tomorrow are prohibited under facility regulations.`,
      };
    }

    // 2. Operational Condition Check
    const targetInstrument = instruments.find((i) => i.sNo === bookingData.instrumentId);
    if (!targetInstrument) {
      return { success: false, error: 'Target instrument not found in active ledger.' };
    }
    if (targetInstrument.condition === 'Not Working') {
      return {
        success: false,
        error: `Requisition Rejected: Instrument #${targetInstrument.sNo} (${targetInstrument.name}) is currently out of service for maintenance.`,
      };
    }

    // 2.5 Custom Slot Policy: Duration 30m..180m (3 hrs max/day) within 09:00–18:00
    if (bookingData.slotId === 'custom') {
      const parsedRange = parseSlotTimeRange(bookingData.slotLabel);
      if (!parsedRange || parsedRange.endMinutes <= parsedRange.startMinutes) {
        return {
          success: false,
          error: 'Invalid Custom Time Range: End time must be later than Start time.',
        };
      }
      if (parsedRange.startMinutes < FACILITY_OPEN_MINUTES || parsedRange.endMinutes > FACILITY_CLOSE_MINUTES) {
        return {
          success: false,
          error: 'Custom slot bookings must fall within facility operating hours (09:00 – 18:00).',
        };
      }
      const durationMins = parsedRange.endMinutes - parsedRange.startMinutes;
      if (durationMins < 30) {
        return {
          success: false,
          error: 'Minimum custom slot duration is 30 minutes.',
        };
      }
      if (durationMins > MAX_CUSTOM_DAILY_MINUTES) {
        return {
          success: false,
          error: 'Daily Custom Limit Exceeded: Custom slot duration cannot exceed 3 hours (180 mins) per day.',
        };
      }
      const usedCustomToday = getUserCustomMinutesOnDate(bookingData.contactEmail, bookingData.bookingDate);
      if (usedCustomToday + durationMins > MAX_CUSTOM_DAILY_MINUTES) {
        const remainingMins = Math.max(0, MAX_CUSTOM_DAILY_MINUTES - usedCustomToday);
        return {
          success: false,
          error: `Daily Custom Limit Exceeded: Custom bookings cannot exceed 3 hours per day (${(usedCustomToday / 60).toFixed(1)} hrs already reserved; ${(remainingMins / 60).toFixed(1)} hrs remaining).`,
        };
      }
    }

    // 3. Conflict / Double-booking Check (supports both exact slotId match & time interval overlap)
    const existingConflict = bookings.find(
      (b) =>
        b.instrumentId === bookingData.instrumentId &&
        b.bookingDate === bookingData.bookingDate &&
        b.checkOutStatus !== 'Cancelled' &&
        (b.slotId === bookingData.slotId && bookingData.slotId !== 'custom' ||
          doSlotLabelsOverlap(bookingData.slotLabel, b.slotLabel))
    );

    if (existingConflict) {
      return {
        success: false,
        error: `Slot Conflict: Time window ${bookingData.slotLabel} for ${targetInstrument.name} overlaps with an existing reservation (${existingConflict.slotLabel}) by ${existingConflict.researcherName}.`,
      };
    }

    // 4. Form completeness check
    if (!bookingData.researcherName.trim()) {
      return { success: false, error: 'Researcher / Student Name is mandatory.' };
    }
    if (!bookingData.department.trim()) {
      return { success: false, error: 'Department / Lab Division is mandatory.' };
    }
    if (!bookingData.contactEmail.trim() || !bookingData.contactPhone.trim()) {
      return { success: false, error: 'Contact Email and Phone number are required for lab dispatch.' };
    }
    if (!bookingData.experimentPurpose.trim()) {
      return { success: false, error: 'Requisition purpose / experiment summary is mandatory.' };
    }
    if (!bookingData.safetyAcknowledged) {
      return { success: false, error: 'You must acknowledge the laboratory safety & SOP compliance declaration.' };
    }

    // Generate verified booking
    const newBooking: Booking = {
      ...bookingData,
      id: `booking-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      bookingRef: generateBookingReference(bookingData.instrumentId, bookingData.slotId),
      createdAt: new Date().toISOString(),
      checkOutStatus: 'Reserved',
    };

    setBookings((prev) => [newBooking, ...prev]);
    setActiveBookingPass(newBooking);

    // Sync to Supabase Cloud in background
    if (isCloudConnected) {
      saveBookingToCloud(newBooking);
    }

    // Dispatch official Form 404 Confirmation Pass with apparatus specs in background
    sendBookingConfirmationEmail(newBooking, targetInstrument).catch((err) => {
      console.warn('Background confirmation email dispatch failed:', err);
    });

    return { success: true, booking: newBooking };
  };

  // Complete session check-out
  const completeCheckOut = (
    bookingId: string,
    outcome: 'Clean & Ready' | 'Hardware Issue Flagged',
    runNotes: string,
    incidentNotes?: string
  ): { success: boolean; error?: string } => {
    let affectedBooking: Booking | undefined;

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const updated: Booking = {
            ...b,
            checkOutStatus: outcome === 'Hardware Issue Flagged' ? 'Incident' : 'Completed',
            checkOutOutcome: outcome,
            runNotes,
            incidentNotes: outcome === 'Hardware Issue Flagged' ? incidentNotes : undefined,
            checkedOutAt: new Date().toISOString(),
          };
          affectedBooking = updated;
          return updated;
        }
        return b;
      })
    );

    // If hardware issue flagged, create incident ticket for Admin
    if (outcome === 'Hardware Issue Flagged' && affectedBooking) {
      const newTicket: IncidentTicket = {
        id: `inc-${Date.now()}`,
        bookingId: affectedBooking.id,
        bookingRef: affectedBooking.bookingRef,
        instrumentId: affectedBooking.instrumentId,
        instrumentName: affectedBooking.instrumentName,
        scholarName: affectedBooking.researcherName,
        scholarEmail: affectedBooking.contactEmail,
        scholarId: affectedBooking.scholarId,
        department: affectedBooking.department,
        dateLogged: new Date().toISOString().split('T')[0],
        incidentNotes: incidentNotes || 'Hardware malfunction or abnormal behavior reported.',
        status: 'Open',
      };
      setIncidentTickets((prev) => [newTicket, ...prev]);

      // Cloud sync
      if (isCloudConnected) {
        saveIncidentToCloud(newTicket);
      }

      // Dispatch urgent red alert email to Chief Superintendent Admin
      const affectedInst = instruments.find((i) => i.sNo === affectedBooking?.instrumentId);
      sendIncidentAlertEmail(newTicket, affectedInst).catch((err) => {
        console.warn('Background incident alert email dispatch failed:', err);
      });
    }

    // Sync booking status to cloud
    if (isCloudConnected && affectedBooking) {
      saveBookingToCloud(affectedBooking);
    }

    return { success: true };
  };

  // Mark reservation as No-Show (Admin)
  const markBookingNoShow = (bookingId: string) => {
    let updatedBooking: Booking | undefined;
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          updatedBooking = {
            ...b,
            checkOutStatus: 'No-Show',
            runNotes: 'Scholar failed to appear for reserved allocation window without prior notice.',
          };
          return updatedBooking;
        }
        return b;
      })
    );

    if (isCloudConnected && updatedBooking) {
      saveBookingToCloud(updatedBooking);
    }
  };

  // Resolve incident ticket (Admin)
  const resolveIncidentTicket = (ticketId: string, notes: string) => {
    setIncidentTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          return {
            ...t,
            status: 'Resolved',
            resolutionNotes: notes,
            resolvedAt: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    if (isCloudConnected) {
      resolveIncidentInCloud(ticketId, notes);
    }
  };

  // Update calibration due date
  const updateInstrumentCalibration = (sNo: number, dueDate: string) => {
    setInstruments((prev) =>
      prev.map((i) => {
        if (i.sNo === sNo) {
          return { ...i, calibrationDueDate: dueDate };
        }
        return i;
      })
    );

    if (isCloudConnected) {
      updateCalibrationDateInCloud(sNo, dueDate);
    }
  };

  // Cancel booking
  const cancelBooking = (bookingId: string) => {
    const toCancel = bookings.find((b) => b.id === bookingId);
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    if (isCloudConnected) {
      cancelBookingInCloud(bookingId);
    }
    // Dispatch cancellation email to scholar
    if (toCancel) {
      sendBookingCancellationEmail(toCancel).catch((err) => {
        console.warn('Background cancellation email dispatch failed:', err);
      });
    }
  };

  // Toggle instrument operational condition (Admin)
  const toggleCondition = (
    sNo: number,
    newCondition: InstrumentCondition,
    date?: string,
    reason?: string
  ) => {
    const maintDate = newCondition === 'Not Working' ? (date || new Date().toLocaleDateString('en-GB')) : undefined;
    const maintReason = newCondition === 'Not Working' ? (reason || 'Scheduled preventive maintenance and calibration.') : undefined;

    setInstruments((prev) =>
      prev.map((inst) => {
        if (inst.sNo === sNo) {
          return {
            ...inst,
            condition: newCondition,
            maintenanceDate: maintDate,
            maintenanceReason: maintReason,
          };
        }
        return inst;
      })
    );

    if (isCloudConnected) {
      updateInstrumentConditionInCloud(sNo, newCondition, maintDate, maintReason);
    }
  };

  // Update Supabase configuration from UI
  const updateSupabaseConfig = async (url: string, key: string): Promise<{ success: boolean; message: string }> => {
    saveSupabaseConfig(url, key);
    setSupabaseConfigState({ url, key });

    if (!url || !key) {
      setIsCloudConnected(false);
      return { success: true, message: 'Supabase configuration cleared. Reverted to Local Storage mode.' };
    }

    const test = await testSupabaseConnection();
    if (test.success) {
      setIsCloudConnected(true);
      await refreshCloudData();
      return { success: true, message: test.message };
    } else {
      setIsCloudConnected(false);
      return { success: false, message: test.message };
    }
  };

  // Seed / sync local instruments and state into Cloud database
  const syncLocalDataToCloud = async (): Promise<{ success: boolean; message: string }> => {
    if (!isSupabaseConfigured()) {
      return { success: false, message: 'Supabase is not configured yet. Please enter your Supabase URL and Anon Key first.' };
    }

    try {
      const ok = await syncAllInstrumentsToCloud(instruments);
      if (!ok) {
        return { success: false, message: 'Failed to upload instruments to Supabase. Make sure the table "instruments" exists in your database schema.' };
      }

      // Also upload all existing bookings
      for (const booking of bookings) {
        await saveBookingToCloud(booking);
      }

      // Upload incidents
      for (const incident of incidentTickets) {
        await saveIncidentToCloud(incident);
      }

      setIsCloudConnected(true);
      return { success: true, message: `Successfully synchronized ${instruments.length} apparatuses, ${bookings.length} reservations, and ${incidentTickets.length} incidents to Supabase cloud!` };
    } catch (err: any) {
      return { success: false, message: `Sync error: ${err?.message || err}` };
    }
  };

  // Reset to default data
  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_INSTRUMENTS);
      localStorage.removeItem(STORAGE_KEY_BOOKINGS);
      localStorage.removeItem(STORAGE_KEY_INCIDENTS);
      localStorage.removeItem(STORAGE_KEY_CUSTOM_DATE);
      localStorage.removeItem(STORAGE_KEY_COOLDOWNS);
    } catch (e) {
      console.error(e);
    }
    setInstruments(INITIAL_INSTRUMENTS);
    setBookings(getInitialBookings(getTomorrowDateStr(new Date())));
    setIncidentTickets(SEED_INCIDENTS);
    setCooldownEmails([]);
    setVirtualDaysOffset(0);
  };

  const setVirtualDateOffset = (days: number) => {
    setVirtualDaysOffset(days);
  };

  const resetVirtualDate = () => {
    setVirtualDaysOffset(0);
  };

  return (
    <LabContext.Provider
      value={{
        instruments,
        bookings,
        incidentTickets,
        currentDate,
        todayStr,
        tomorrowStr,
        tomorrowFormatted,
        stats,
        selectedInstrument,
        setSelectedInstrument,
        isBookingModalOpen,
        setIsBookingModalOpen,
        activeBookingPass,
        setActiveBookingPass,
        createBooking,
        cancelBooking,
        toggleCondition,
        updateInstrumentCalibration,
        resetDemoData,
        getInstrumentSlotsTomorrow,
        getInstrumentCustomBookingsTomorrow,
        getUserCustomMinutesOnDate,
        completeCheckOut,
        markBookingNoShow,
        resolveIncidentTicket,
        isUserInCooldown,
        setCooldownForEmail,
        setVirtualDateOffset,
        resetVirtualDate,
        virtualDaysOffset,
        isCloudConnected,
        supabaseConfig,
        updateSupabaseConfig,
        syncLocalDataToCloud,
        refreshCloudData,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export const useLab = () => {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error('useLab must be used within a LabProvider');
  }
  return context;
};

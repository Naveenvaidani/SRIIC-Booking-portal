'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Instrument, Booking, InstrumentCondition, STANDARD_SLOTS, SystemStats, TimeSlotId } from '../types';
import { INITIAL_INSTRUMENTS, getInitialBookings } from '../data/instruments';
import {
  getTomorrowDateStr,
  getTodayDateStr,
  isStrictlyTomorrow,
  formatEditorialDate,
  generateBookingReference,
} from '../utils/dateUtils';

const STORAGE_KEY_INSTRUMENTS = 'sriif_instruments_v1';
const STORAGE_KEY_BOOKINGS = 'sriif_bookings_v1';
const STORAGE_KEY_CUSTOM_DATE = 'sriif_virtual_date_v1';

interface SlotStatusInfo {
  slotId: TimeSlotId;
  label: string;
  isBooked: boolean;
  booking?: Booking;
}

interface LabContextType {
  instruments: Instrument[];
  bookings: Booking[];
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
  resetDemoData: () => void;
  getInstrumentSlotsTomorrow: (sNo: number) => SlotStatusInfo[];
  
  // Virtual Date Simulation (for live policy evaluation)
  setVirtualDateOffset: (daysOffset: number) => void;
  resetVirtualDate: () => void;
  virtualDaysOffset: number;
}

const LabContext = createContext<LabContextType | undefined>(undefined);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Live ticking clock
  const [liveNow, setLiveNow] = useState<Date>(new Date());
  const [virtualDaysOffset, setVirtualDaysOffset] = useState<number>(0);
  const [isClientLoaded, setIsClientLoaded] = useState(false);

  // Persistent instruments & bookings state initialized safely for SSR
  const [instruments, setInstruments] = useState<Instrument[]>(INITIAL_INSTRUMENTS);
  const [bookings, setBookings] = useState<Booking[]>(() => getInitialBookings(getTomorrowDateStr(new Date())));

  // UI Drawer / Modal states
  const [selectedInstrument, setSelectedInstrument] = useState<Instrument | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [activeBookingPass, setActiveBookingPass] = useState<Booking | null>(null);

  // Once mounted in browser, hydrate from localStorage
  useEffect(() => {
    try {
      const savedOffset = localStorage.getItem(STORAGE_KEY_CUSTOM_DATE);
      if (savedOffset) {
        setVirtualDaysOffset(Number(savedOffset));
      }

      const storedInst = localStorage.getItem(STORAGE_KEY_INSTRUMENTS);
      if (storedInst) {
        const parsed: Instrument[] = JSON.parse(storedInst);
        // Ensure imageUrl always uses the local downloaded image paths
        const updated = parsed.map((item) => {
          const fresh = INITIAL_INSTRUMENTS.find((i) => i.sNo === item.sNo);
          return fresh ? { ...item, imageUrl: fresh.imageUrl } : item;
        });
        setInstruments(updated);
      }

      const storedBookings = localStorage.getItem(STORAGE_KEY_BOOKINGS);
      if (storedBookings) {
        setBookings(JSON.parse(storedBookings));
      }
    } catch (e) {
      console.error('Failed to load from localStorage', e);
    }
    setIsClientLoaded(true);
  }, []);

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
      localStorage.setItem(STORAGE_KEY_CUSTOM_DATE, String(virtualDaysOffset));
    } catch (e) {
      console.error('Error saving virtual date', e);
    }
  }, [virtualDaysOffset, isClientLoaded]);

  // Compute stats
  const stats: SystemStats = useMemo(() => {
    const totalInstruments = instruments.length;
    const operationalCount = instruments.filter((i) => i.condition === 'Working').length;
    const outOfServiceCount = instruments.filter((i) => i.condition === 'Not Working').length;
    
    // Count active bookings strictly for tomorrow
    const tomorrowBookedSlots = bookings.filter((b) => b.bookingDate === tomorrowStr).length;
    const totalPossibleSlots = operationalCount * STANDARD_SLOTS.length;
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

  // Query slot availability for an instrument tomorrow
  const getInstrumentSlotsTomorrow = (sNo: number): SlotStatusInfo[] => {
    const instrumentBookings = bookings.filter(
      (b) => b.instrumentId === sNo && b.bookingDate === tomorrowStr
    );

    return STANDARD_SLOTS.map((slot) => {
      const found = instrumentBookings.find((b) => b.slotId === slot.id);
      return {
        slotId: slot.id,
        label: slot.label,
        isBooked: !!found,
        booking: found,
      };
    });
  };

  // Strict Booking creation with comprehensive business rules
  const createBooking = (bookingData: Omit<Booking, 'id' | 'bookingRef' | 'createdAt'>): { success: boolean; error?: string; booking?: Booking } => {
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

    // 3. Conflict / Double-booking Check
    const existingConflict = bookings.find(
      (b) =>
        b.instrumentId === bookingData.instrumentId &&
        b.bookingDate === bookingData.bookingDate &&
        b.slotId === bookingData.slotId
    );

    if (existingConflict) {
      return {
        success: false,
        error: `Slot Conflict: Time slot ${bookingData.slotLabel} for ${targetInstrument.name} is already reserved by ${existingConflict.researcherName} (${existingConflict.department}).`,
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
    };

    setBookings((prev) => [newBooking, ...prev]);
    setActiveBookingPass(newBooking);
    return { success: true, booking: newBooking };
  };

  // Cancel booking
  const cancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  // Toggle instrument operational condition (Admin)
  const toggleCondition = (
    sNo: number,
    newCondition: InstrumentCondition,
    date?: string,
    reason?: string
  ) => {
    setInstruments((prev) =>
      prev.map((inst) => {
        if (inst.sNo === sNo) {
          return {
            ...inst,
            condition: newCondition,
            maintenanceDate: newCondition === 'Not Working' ? (date || new Date().toLocaleDateString('en-GB')) : undefined,
            maintenanceReason: newCondition === 'Not Working' ? (reason || 'Scheduled preventive maintenance and calibration.') : undefined,
          };
        }
        return inst;
      })
    );
  };

  // Reset to default data
  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_INSTRUMENTS);
      localStorage.removeItem(STORAGE_KEY_BOOKINGS);
      localStorage.removeItem(STORAGE_KEY_CUSTOM_DATE);
    } catch (e) {
      console.error(e);
    }
    setInstruments(INITIAL_INSTRUMENTS);
    setBookings(getInitialBookings(getTomorrowDateStr(new Date())));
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
        resetDemoData,
        getInstrumentSlotsTomorrow,
        setVirtualDateOffset,
        resetVirtualDate,
        virtualDaysOffset,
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

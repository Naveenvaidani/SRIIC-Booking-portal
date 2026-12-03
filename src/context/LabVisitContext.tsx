'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  LabGateQrToken,
  LabVisitLog,
  LabVisitorProfile,
  LabVisitorRole,
} from '../types';
import { useLab } from './LabContext';
import { useAuth } from './AuthContext';
import { parseSlotTimeRange, FACILITY_CLOSE_MINUTES } from '../utils/dateUtils';

const STORAGE_KEY_GATE_QR = 'sriif_lab_gate_qr_v1';
const STORAGE_KEY_VISITORS = 'sriif_lab_visitors_v1';
const STORAGE_KEY_ACTIVE_VISITOR = 'sriif_active_lab_visitor_id_v1';
const STORAGE_KEY_VISIT_LOGS = 'sriif_lab_visit_logs_v1';

const DEFAULT_GATE_QR: LabGateQrToken = {
  token: 'SRIIF-GATE-2026-V01',
  versionId: 'QR-V01',
  rotatedAt: '2026-01-15T08:00:00.000Z',
  rotatedBy: 'Dr. K. Rajasekaran (Facility Superintendent)',
};

const SEED_VISITORS: LabVisitorProfile[] = [
  {
    id: 'vis-srf-01',
    fullName: 'Ananya Sengupta',
    email: 'scholar.ananya@gmail.com',
    uniqueId: 'SRF-2026-44',
    role: 'Research Scholar',
    department: 'Department of Biotechnology',
    phoneNumber: '+91 98401 22334',
    createdAt: '2026-01-10T09:00:00.000Z',
    lastLoginAt: '2026-01-15T09:00:00.000Z',
  },
];

function formatHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function buildGateQrPayload(token: string): string {
  return `SRIIF-LAB-GATE::${token}`;
}

export function extractGateTokenFromScan(rawScan: string): string {
  const trimmed = rawScan.trim();
  if (trimmed.startsWith('SRIIF-LAB-GATE::')) {
    return trimmed.replace('SRIIF-LAB-GATE::', '').trim();
  }
  return trimmed;
}

interface LabVisitContextType {
  labGateQr: LabGateQrToken;
  visitorProfiles: LabVisitorProfile[];
  activeVisitor: LabVisitorProfile | null;
  activeVisitSession: LabVisitLog | null;
  visitLogs: LabVisitLog[];
  unresolvedFlags: LabVisitLog[];
  unresolvedFlagsCount: number;

  // Visitor Auth
  registerVisitor: (data: {
    fullName: string;
    email: string;
    uniqueId: string;
    role: LabVisitorRole;
    department: string;
    phoneNumber: string;
  }) => { success: boolean; error?: string; profile?: LabVisitorProfile };
  loginReturningVisitor: (identifier: string) => {
    success: boolean;
    error?: string;
    profile?: LabVisitorProfile;
  };
  logoutVisitor: () => void;

  // Strict QR Entry/Exit
  validateGateQr: (rawPayload: string) => boolean;
  checkInWithQr: (params: {
    qrPayload: string;
    purpose: string;
    linkedBookingId?: string;
  }) => { success: boolean; error?: string; log?: LabVisitLog };
  checkOutWithQr: (params: {
    qrPayload: string;
    exitNote?: string;
  }) => { success: boolean; error?: string; log?: LabVisitLog };

  // Admin QR & Compliance Controls
  rotateLabGateQr: (rotatedBy?: string) => LabGateQrToken;
  resolveComplianceFlag: (logId: string, remarks: string, resolvedBy?: string) => void;
  resetVisitorDemoState: () => void;
}

const LabVisitContext = createContext<LabVisitContextType | undefined>(undefined);

export function LabVisitProvider({ children }: { children: React.ReactNode }) {
  const { bookings, currentDate, todayStr } = useLab();
  const { user: authUser, seedAccounts } = useAuth();

  const [labGateQr, setLabGateQr] = useState<LabGateQrToken>(DEFAULT_GATE_QR);
  const [visitorProfiles, setVisitorProfiles] = useState<LabVisitorProfile[]>(SEED_VISITORS);
  const [activeVisitorId, setActiveVisitorId] = useState<string | null>(null);
  const [visitLogs, setVisitLogs] = useState<LabVisitLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [liveTick, setLiveTick] = useState(0);
  const manualLoggedOutRef = useRef(false);

  // Hydrate persisted visitor & QR state
  useEffect(() => {
    try {
      const savedQr = localStorage.getItem(STORAGE_KEY_GATE_QR);
      if (savedQr) {
        const parsed = JSON.parse(savedQr);
        if (parsed?.token) setLabGateQr(parsed);
      }

      const savedVisitors = localStorage.getItem(STORAGE_KEY_VISITORS);
      if (savedVisitors) {
        const parsedVisitors = JSON.parse(savedVisitors);
        if (Array.isArray(parsedVisitors) && parsedVisitors.length > 0) {
          setVisitorProfiles(parsedVisitors);
        }
      }

      const savedActiveId = localStorage.getItem(STORAGE_KEY_ACTIVE_VISITOR);
      if (savedActiveId) {
        setActiveVisitorId(savedActiveId);
      }

      const savedLogs = localStorage.getItem(STORAGE_KEY_VISIT_LOGS);
      if (savedLogs) {
        const parsedLogs = JSON.parse(savedLogs);
        if (Array.isArray(parsedLogs)) {
          setVisitLogs(parsedLogs);
        }
      }
    } catch (err) {
      console.error('Failed to load LabVisitContext state:', err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Persist updates
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY_GATE_QR, JSON.stringify(labGateQr));
    } catch {}
  }, [labGateQr, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(visitorProfiles));
    } catch {}
  }, [visitorProfiles, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (activeVisitorId) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_VISITOR, activeVisitorId);
      } else {
        localStorage.removeItem(STORAGE_KEY_ACTIVE_VISITOR);
      }
    } catch {}
  }, [activeVisitorId, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY_VISIT_LOGS, JSON.stringify(visitLogs));
    } catch {}
  }, [visitLogs, isLoaded]);

  // Auto-bridge signed-in AuthContext scholar into visitor profile if no active visitor selected
  useEffect(() => {
    if (!isLoaded || !authUser || manualLoggedOutRef.current) return;
    if (activeVisitorId) return;

    const existing = visitorProfiles.find(
      (v) =>
        v.email.toLowerCase() === authUser.email.toLowerCase() ||
        (authUser.scholarId && v.uniqueId.toLowerCase() === authUser.scholarId.toLowerCase())
    );

    if (existing) {
      setActiveVisitorId(existing.id);
    } else {
      const bridged: LabVisitorProfile = {
        id: `vis-${Date.now()}`,
        fullName: authUser.name,
        email: authUser.email.toLowerCase(),
        uniqueId: authUser.scholarId || `SRIIF-${Math.floor(1000 + Math.random() * 9000)}`,
        role: authUser.role === 'admin' ? 'Faculty / PI' : 'Research Scholar',
        department: authUser.department || 'BIRAC-BioNEST @ SRIHER',
        phoneNumber: authUser.phoneNumber || '+91 98400 00000',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      setVisitorProfiles((prev) => [...prev, bridged]);
      setActiveVisitorId(bridged.id);
    }
  }, [authUser, isLoaded, activeVisitorId, visitorProfiles]);

  // Periodic 30-second tick so time-based compliance rules trigger automatically
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTick((t) => t + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Automated Compliance Flagging Engine (Missed Check-Out & Missed Check-In No-Show)
  useEffect(() => {
    if (!isLoaded) return;

    const now = new Date(currentDate.getTime());
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    setVisitLogs((prevLogs) => {
      let changed = false;
      const updatedLogs = prevLogs.map((log) => {
        if (log.status !== 'ACTIVE IN LAB') return log;

        const checkInMs = new Date(log.checkInIso).getTime();
        const elapsedMinutes = Math.round((now.getTime() - checkInMs) / 60000);

        const isPastClosingToday = log.visitDate === todayStr && nowMinutes >= FACILITY_CLOSE_MINUTES;
        const isPreviousDay = log.visitDate < todayStr;
        const isExceededMax = elapsedMinutes > 12 * 60;

        if (isPastClosingToday || isPreviousDay || isExceededMax) {
          changed = true;
          return {
            ...log,
            status: 'FLAGGED: MISSED CHECK-OUT' as const,
            flagReason: isPreviousDay
              ? `Overstay / No Exit Scan recorded before closing on ${log.visitDate}`
              : 'Overstay / Missed Check-Out QR Scan past 18:00 hrs closing',
            flagTriggeredAt: now.toISOString(),
            flagResolved: false,
          };
        }
        return log;
      });

      // Rule 2: Missed Lab Check-In (Booked Form 404 slot for today where Start Time + 30 mins elapsed)
      const todaysConfirmedBookings = bookings.filter(
        (b) =>
          b.bookingDate === todayStr &&
          b.checkOutStatus !== 'Cancelled' &&
          b.checkOutStatus !== 'Completed' &&
          b.checkOutStatus !== 'Incident'
      );

      for (const b of todaysConfirmedBookings) {
        const range = parseSlotTimeRange(b.slotLabel);
        if (!range) continue;

        if (nowMinutes >= range.startMinutes + 30) {
          const alreadyLoggedForBookingOrVisitor = updatedLogs.some(
            (l) =>
              l.linkedBookingId === b.bookingRef ||
              (l.visitDate === todayStr &&
                l.status !== 'FLAGGED: MISSED LAB CHECK-IN (NO-SHOW)' &&
                (l.visitorEmail.toLowerCase() === b.contactEmail.toLowerCase() ||
                  (b.scholarId && l.uniqueId.toLowerCase() === b.scholarId.toLowerCase())))
          );

          if (!alreadyLoggedForBookingOrVisitor) {
            changed = true;
            const startHH = String(Math.floor(range.startMinutes / 60)).padStart(2, '0');
            const startMM = String(range.startMinutes % 60).padStart(2, '0');
            const resolvedScholarId = b.scholarId || 'BOOKED-VISITOR';
            const newNoShowFlag: LabVisitLog = {
              id: `noshow-${b.bookingRef}`,
              visitorProfileId: `booked-${resolvedScholarId}`,
              visitorName: b.researcherName,
              uniqueId: resolvedScholarId,
              visitorEmail: b.contactEmail,
              role: 'Research Scholar',
              department: b.department,
              phoneNumber: b.contactPhone || '—',
              visitDate: todayStr,
              checkInTime: '—',
              checkInIso: now.toISOString(),
              purpose: `${b.instrumentName} (${b.slotLabel})`,
              linkedBookingId: b.bookingRef,
              status: 'FLAGGED: MISSED LAB CHECK-IN (NO-SHOW)',
              qrVersionUsed: 'NO-SCAN',
              flagReason: `Confirmed Form 404 slot started at ${startHH}:${startMM} (+30 mins elapsed) without entrance QR scan.`,
              flagTriggeredAt: now.toISOString(),
              flagResolved: false,
            };
            updatedLogs.unshift(newNoShowFlag);
          }
        }
      }

      return changed ? updatedLogs : prevLogs;
    });
  }, [isLoaded, currentDate, todayStr, bookings, liveTick, visitLogs.length]);

  const activeVisitor = useMemo(
    () => visitorProfiles.find((v) => v.id === activeVisitorId) || null,
    [visitorProfiles, activeVisitorId]
  );

  const activeVisitSession = useMemo(() => {
    if (!activeVisitor) return null;
    return (
      visitLogs.find(
        (l) =>
          l.status === 'ACTIVE IN LAB' &&
          (l.visitorProfileId === activeVisitor.id ||
            l.visitorEmail.toLowerCase() === activeVisitor.email.toLowerCase() ||
            l.uniqueId.toLowerCase() === activeVisitor.uniqueId.toLowerCase())
      ) || null
    );
  }, [visitLogs, activeVisitor]);

  const unresolvedFlags = useMemo(
    () =>
      visitLogs.filter(
        (l) =>
          (l.status === 'FLAGGED: MISSED CHECK-OUT' ||
            l.status === 'FLAGGED: MISSED LAB CHECK-IN (NO-SHOW)') &&
          !l.flagResolved
      ),
    [visitLogs]
  );

  const registerVisitor = useCallback(
    (data: {
      fullName: string;
      email: string;
      uniqueId: string;
      role: LabVisitorRole;
      department: string;
      phoneNumber: string;
    }) => {
      const fullName = data.fullName.trim();
      const email = data.email.trim().toLowerCase();
      const uniqueId = data.uniqueId.trim().toUpperCase();
      const department = data.department.trim();
      const phoneNumber = data.phoneNumber.trim();

      if (!fullName || !email || !uniqueId || !department || !phoneNumber) {
        return { success: false, error: 'All visitor profile fields are mandatory for lab access.' };
      }

      const duplicate = visitorProfiles.find(
        (v) => v.email.toLowerCase() === email || v.uniqueId.toUpperCase() === uniqueId
      );
      if (duplicate) {
        return {
          success: false,
          error: `Account already exists for ${duplicate.fullName} (${duplicate.uniqueId}). Switch to Returning Visitor Sign-In.`,
        };
      }

      const nowIso = new Date().toISOString();
      const newProfile: LabVisitorProfile = {
        id: `vis-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        fullName,
        email,
        uniqueId,
        role: data.role,
        department,
        phoneNumber,
        createdAt: nowIso,
        lastLoginAt: nowIso,
      };

      manualLoggedOutRef.current = false;
      setVisitorProfiles((prev) => [...prev, newProfile]);
      setActiveVisitorId(newProfile.id);
      return { success: true, profile: newProfile };
    },
    [visitorProfiles]
  );

  const loginReturningVisitor = useCallback(
    (identifier: string) => {
      const q = identifier.trim().toLowerCase();
      if (!q) {
        return { success: false, error: 'Please enter your Institutional Email or Unique ID.' };
      }

      const found = visitorProfiles.find(
        (v) => v.email.toLowerCase() === q || v.uniqueId.toLowerCase() === q
      );

      if (found) {
        manualLoggedOutRef.current = false;
        const updated = { ...found, lastLoginAt: new Date().toISOString() };
        setVisitorProfiles((prev) => prev.map((v) => (v.id === found.id ? updated : v)));
        setActiveVisitorId(found.id);
        return { success: true, profile: updated };
      }

      // Check existing AuthContext seed accounts as convenience fallback
      const seedMatch = seedAccounts.find(
        (a) => a.email.toLowerCase() === q || (a.scholarId && a.scholarId.toLowerCase() === q)
      );
      if (seedMatch) {
        const nowIso = new Date().toISOString();
        const imported: LabVisitorProfile = {
          id: `vis-${Date.now()}`,
          fullName: seedMatch.name,
          email: seedMatch.email.toLowerCase(),
          uniqueId: seedMatch.scholarId || 'SRIIF-SCHOLAR',
          role: seedMatch.role === 'admin' ? 'Faculty / PI' : 'Research Scholar',
          department: seedMatch.department || 'BIRAC-BioNEST @ SRIHER',
          phoneNumber: seedMatch.phoneNumber || '+91 98401 00000',
          createdAt: nowIso,
          lastLoginAt: nowIso,
        };
        manualLoggedOutRef.current = false;
        setVisitorProfiles((prev) => [...prev, imported]);
        setActiveVisitorId(imported.id);
        return { success: true, profile: imported };
      }

      return {
        success: false,
        error: 'No saved Lab Visitor profile found for this Email or Unique ID. Please use First-Time Registration.',
      };
    },
    [visitorProfiles, seedAccounts]
  );

  const logoutVisitor = useCallback(() => {
    manualLoggedOutRef.current = true;
    setActiveVisitorId(null);
  }, []);

  const validateGateQr = useCallback(
    (rawPayload: string) => {
      const extracted = extractGateTokenFromScan(rawPayload);
      return Boolean(extracted && extracted === labGateQr.token);
    },
    [labGateQr.token]
  );

  const checkInWithQr = useCallback(
    (params: { qrPayload: string; purpose: string; linkedBookingId?: string }) => {
      if (!activeVisitor) {
        return { success: false, error: 'Please sign in as a Lab Visitor before scanning.' };
      }

      if (!validateGateQr(params.qrPayload)) {
        return {
          success: false,
          error:
            'Invalid or Expired Lab QR Code. Please scan the official QR displayed at the SRIIF Lab entrance.',
        };
      }

      const duplicateActive = visitLogs.find(
        (l) =>
          l.status === 'ACTIVE IN LAB' &&
          (l.visitorProfileId === activeVisitor.id ||
            l.visitorEmail.toLowerCase() === activeVisitor.email.toLowerCase() ||
            l.uniqueId.toLowerCase() === activeVisitor.uniqueId.toLowerCase())
      );

      if (duplicateActive) {
        return {
          success: false,
          error:
            'Duplicate Check-In Blocked: You already have an open ACTIVE IN LAB session. Scan the Check-Out QR upon departure first.',
        };
      }

      const purposeClean = params.purpose.trim() || 'General Laboratory Research';
      const now = new Date(currentDate.getTime());
      const newLog: LabVisitLog = {
        id: `visit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        visitorProfileId: activeVisitor.id,
        visitorName: activeVisitor.fullName,
        uniqueId: activeVisitor.uniqueId,
        visitorEmail: activeVisitor.email,
        role: activeVisitor.role,
        department: activeVisitor.department,
        phoneNumber: activeVisitor.phoneNumber,
        visitDate: todayStr,
        checkInTime: formatHHMM(now),
        checkInIso: now.toISOString(),
        purpose: purposeClean,
        linkedBookingId: params.linkedBookingId,
        status: 'ACTIVE IN LAB',
        qrVersionUsed: labGateQr.versionId,
      };

      setVisitLogs((prev) => [newLog, ...prev]);
      return { success: true, log: newLog };
    },
    [activeVisitor, validateGateQr, visitLogs, currentDate, todayStr, labGateQr.versionId]
  );

  const checkOutWithQr = useCallback(
    (params: { qrPayload: string; exitNote?: string }) => {
      if (!activeVisitor) {
        return { success: false, error: 'Visitor authentication required for check-out.' };
      }

      if (!validateGateQr(params.qrPayload)) {
        return {
          success: false,
          error:
            'Invalid or Expired Lab QR Code. Please scan the official QR displayed at the SRIIF Lab entrance.',
        };
      }

      const openSession = visitLogs.find(
        (l) =>
          l.status === 'ACTIVE IN LAB' &&
          (l.visitorProfileId === activeVisitor.id ||
            l.visitorEmail.toLowerCase() === activeVisitor.email.toLowerCase() ||
            l.uniqueId.toLowerCase() === activeVisitor.uniqueId.toLowerCase())
      );

      if (!openSession) {
        return { success: false, error: 'No open ACTIVE IN LAB session found to check out.' };
      }

      const now = new Date(currentDate.getTime());
      const startMs = new Date(openSession.checkInIso).getTime();
      const totalDurationMinutes = Math.max(1, Math.round((now.getTime() - startMs) / 60000));

      const completedLog: LabVisitLog = {
        ...openSession,
        checkOutTime: formatHHMM(now),
        checkOutIso: now.toISOString(),
        totalDurationMinutes,
        exitNote: params.exitNote?.trim() || 'Completed session / Bench left clean',
        status: 'COMPLETED',
        qrVersionUsed: labGateQr.versionId,
      };

      setVisitLogs((prev) => prev.map((l) => (l.id === openSession.id ? completedLog : l)));
      return { success: true, log: completedLog };
    },
    [activeVisitor, validateGateQr, visitLogs, currentDate, labGateQr.versionId]
  );

  const rotateLabGateQr = useCallback((rotatedBy = 'Facility Superintendent') => {
    setLabGateQr((prev) => {
      const currentNumMatch = prev.versionId.match(/V(\d+)/i);
      const nextNum = currentNumMatch ? parseInt(currentNumMatch[1], 10) + 1 : 2;
      const versionStr = `QR-V${String(nextNum).padStart(2, '0')}`;
      const randHex = Math.random().toString(36).substring(2, 6).toUpperCase();
      const newToken: LabGateQrToken = {
        token: `SRIIF-GATE-${new Date().getFullYear()}-${versionStr.replace('QR-', '')}-${randHex}`,
        versionId: versionStr,
        rotatedAt: new Date().toISOString(),
        rotatedBy,
      };
      return newToken;
    });
    // Note: callers read updated state reactively; also return expected value snapshot
    return labGateQr;
  }, [labGateQr]);

  const resolveComplianceFlag = useCallback(
    (logId: string, remarks: string, resolvedBy = 'Facility Superintendent') => {
      setVisitLogs((prev) =>
        prev.map((l) =>
          l.id === logId
            ? {
                ...l,
                flagResolved: true,
                adminRemarks: remarks.trim() || 'Reviewed and acknowledged by Superintendent',
                resolvedBy,
                resolvedAt: new Date().toISOString(),
              }
            : l
        )
      );
    },
    []
  );

  const resetVisitorDemoState = useCallback(() => {
    setLabGateQr(DEFAULT_GATE_QR);
    setVisitorProfiles(SEED_VISITORS);
    setActiveVisitorId(null);
    setVisitLogs([]);
    localStorage.removeItem(STORAGE_KEY_GATE_QR);
    localStorage.removeItem(STORAGE_KEY_VISITORS);
    localStorage.removeItem(STORAGE_KEY_ACTIVE_VISITOR);
    localStorage.removeItem(STORAGE_KEY_VISIT_LOGS);
  }, []);

  return (
    <LabVisitContext.Provider
      value={{
        labGateQr,
        visitorProfiles,
        activeVisitor,
        activeVisitSession,
        visitLogs,
        unresolvedFlags,
        unresolvedFlagsCount: unresolvedFlags.length,
        registerVisitor,
        loginReturningVisitor,
        logoutVisitor,
        validateGateQr,
        checkInWithQr,
        checkOutWithQr,
        rotateLabGateQr,
        resolveComplianceFlag,
        resetVisitorDemoState,
      }}
    >
      {children}
    </LabVisitContext.Provider>
  );
}

export function useLabVisit() {
  const ctx = useContext(LabVisitContext);
  if (!ctx) {
    throw new Error('useLabVisit must be used within a LabVisitProvider');
  }
  return ctx;
}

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
import {
  fetchLabVisitStateFromCloud,
  saveLabGateQrToCloud,
  saveLabVisitorToCloud,
  saveLabVisitLogToCloud,
} from '../lib/supabase';
import { sendLabVisitAdminEmail } from '../services/emailService';

const STORAGE_KEY_GATE_QR = 'sriif_lab_gate_qr_v1';
const STORAGE_KEY_VISITORS = 'sriif_lab_visitors_v1';
const STORAGE_KEY_ACTIVE_VISITOR = 'sriif_active_lab_visitor_id_v1';
const STORAGE_KEY_VISIT_LOGS = 'sriif_lab_visit_logs_v1';
const STORAGE_KEY_NOTIFIED_FLAGS = 'sriif_notified_lab_flags_v1';
const BROADCAST_CHANNEL_NAME = 'sriif_lab_visit_sync_v1';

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

function logLifecycleRank(log: LabVisitLog): number {
  let score = 0;
  if (log.status === 'COMPLETED') score += 4;
  else if (log.status.startsWith('FLAGGED')) score += 2;
  else score += 1;
  if (log.checkOutIso) score += 2;
  if (log.flagResolved) score += 8;
  return score;
}

function mergeVisitLogs(localList: LabVisitLog[], remoteList: LabVisitLog[]): LabVisitLog[] {
  const map = new Map<string, LabVisitLog>();
  for (const item of localList) {
    if (item?.id) map.set(item.id, item);
  }
  for (const remote of remoteList) {
    if (!remote?.id) continue;
    const existing = map.get(remote.id);
    if (!existing) {
      map.set(remote.id, remote);
    } else if (logLifecycleRank(remote) >= logLifecycleRank(existing)) {
      map.set(remote.id, remote);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.checkInIso).getTime() - new Date(a.checkInIso).getTime()
  );
}

function mergeVisitors(localList: LabVisitorProfile[], remoteList: LabVisitorProfile[]): LabVisitorProfile[] {
  const map = new Map<string, LabVisitorProfile>();
  for (const v of localList) {
    if (v?.id) map.set(v.id, v);
  }
  for (const rv of remoteList) {
    if (!rv?.id) continue;
    const existing = map.get(rv.id);
    if (!existing || new Date(rv.lastLoginAt).getTime() >= new Date(existing.lastLoginAt).getTime()) {
      map.set(rv.id, rv);
    }
  }
  return Array.from(map.values());
}

interface LabVisitContextType {
  labGateQr: LabGateQrToken;
  visitorProfiles: LabVisitorProfile[];
  activeVisitor: LabVisitorProfile | null;
  activeVisitSession: LabVisitLog | null;
  visitLogs: LabVisitLog[];
  unresolvedFlags: LabVisitLog[];
  unresolvedFlagsCount: number;
  isVisitCloudSynced: boolean;
  lastVisitSyncAt: string | null;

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
  refreshVisitLogsFromCloud: () => Promise<void>;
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
  const [isVisitCloudSynced, setIsVisitCloudSynced] = useState(false);
  const [lastVisitSyncAt, setLastVisitSyncAt] = useState<string | null>(null);

  const manualLoggedOutRef = useRef(false);
  const broadcastRef = useRef<BroadcastChannel | null>(null);

  const broadcastSync = useCallback((type: 'logs' | 'visitors' | 'qr', payload: any) => {
    try {
      broadcastRef.current?.postMessage({ type, payload });
    } catch {}
  }, []);

  // Hydrate persisted visitor & QR state from localStorage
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

  // Cloud DB Hydration & Bidirectional Merge
  const refreshVisitLogsFromCloud = useCallback(async () => {
    try {
      const cloud = await fetchLabVisitStateFromCloud();
      if (!cloud.supported) {
        setIsVisitCloudSynced(false);
        return;
      }

      setIsVisitCloudSynced(true);
      setLastVisitSyncAt(new Date().toISOString());

      if (cloud.qr) {
        setLabGateQr((prev) =>
          new Date(cloud.qr!.rotatedAt).getTime() >= new Date(prev.rotatedAt).getTime()
            ? cloud.qr!
            : prev
        );
      }

      if (cloud.visitors.length > 0) {
        setVisitorProfiles((prev) => mergeVisitors(prev, cloud.visitors));
      }

      if (cloud.logs.length > 0) {
        setVisitLogs((prev) => mergeVisitLogs(prev, cloud.logs));
      }
    } catch (err) {
      console.warn('Cloud lab visit sync failed:', err);
    }
  }, []);

  // Initial Cloud Sync + 6s Cloud polling + 3s same-browser localStorage reconciliation + Window Focus refresh
  useEffect(() => {
    if (!isLoaded) return;
    refreshVisitLogsFromCloud();

    const cloudPoll = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        refreshVisitLogsFromCloud();
      }
    }, 6000);

    const localSyncPoll = setInterval(() => {
      try {
        const rawLogs = localStorage.getItem(STORAGE_KEY_VISIT_LOGS);
        if (rawLogs) {
          const parsed = JSON.parse(rawLogs);
          if (Array.isArray(parsed)) {
            setVisitLogs((prev) => {
              const merged = mergeVisitLogs(prev, parsed);
              return JSON.stringify(merged) === JSON.stringify(prev) ? prev : merged;
            });
          }
        }
      } catch {}
    }, 3000);

    const onFocus = () => {
      refreshVisitLogsFromCloud();
    };
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(cloudPoll);
      clearInterval(localSyncPoll);
      window.removeEventListener('focus', onFocus);
    };
  }, [isLoaded, refreshVisitLogsFromCloud]);

  // Same-browser Cross-Tab Real-Time Sync (storage events + BroadcastChannel)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      if ('BroadcastChannel' in window) {
        const ch = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        broadcastRef.current = ch;
        ch.onmessage = (ev) => {
          const { type, payload } = ev.data || {};
          if (type === 'logs' && Array.isArray(payload)) {
            setVisitLogs((prev) => mergeVisitLogs(prev, payload));
          } else if (type === 'visitors' && Array.isArray(payload)) {
            setVisitorProfiles((prev) => mergeVisitors(prev, payload));
          } else if (type === 'qr' && payload?.token) {
            setLabGateQr(payload);
          }
        };
      }
    } catch {}

    const handleStorageChange = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === STORAGE_KEY_VISIT_LOGS) {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setVisitLogs((prev) => mergeVisitLogs(prev, parsed));
        } else if (e.key === STORAGE_KEY_VISITORS) {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setVisitorProfiles((prev) => mergeVisitors(prev, parsed));
        } else if (e.key === STORAGE_KEY_GATE_QR) {
          const parsed = JSON.parse(e.newValue);
          if (parsed?.token) setLabGateQr(parsed);
        }
      } catch {}
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      try {
        broadcastRef.current?.close();
      } catch {}
      broadcastRef.current = null;
    };
  }, []);

  // Persist updates to localStorage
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
      void saveLabVisitorToCloud(bridged);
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

    let newlyFlaggedLogs: LabVisitLog[] = [];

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
          const flagged: LabVisitLog = {
            ...log,
            status: 'FLAGGED: MISSED CHECK-OUT',
            flagReason: isPreviousDay
              ? `Overstay / No Exit Scan recorded before closing on ${log.visitDate}`
              : 'Overstay / Missed Check-Out QR Scan past 18:00 hrs closing',
            flagTriggeredAt: now.toISOString(),
            flagResolved: false,
          };
          newlyFlaggedLogs.push(flagged);
          return flagged;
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
            newlyFlaggedLogs.push(newNoShowFlag);
            updatedLogs.unshift(newNoShowFlag);
          }
        }
      }

      if (changed) {
        broadcastSync('logs', updatedLogs);
      }
      return changed ? updatedLogs : prevLogs;
    });

    // Persist newly flagged violations to cloud + send Admin email alert once per flag id
    if (newlyFlaggedLogs.length > 0) {
      let notifiedSet = new Set<string>();
      try {
        const raw = localStorage.getItem(STORAGE_KEY_NOTIFIED_FLAGS);
        if (raw) notifiedSet = new Set(JSON.parse(raw));
      } catch {}

      let addedNotified = false;
      for (const fl of newlyFlaggedLogs) {
        void saveLabVisitLogToCloud(fl);
        if (!notifiedSet.has(fl.id)) {
          notifiedSet.add(fl.id);
          addedNotified = true;
          void sendLabVisitAdminEmail(fl, 'COMPLIANCE_FLAG');
        }
      }

      if (addedNotified) {
        try {
          localStorage.setItem(STORAGE_KEY_NOTIFIED_FLAGS, JSON.stringify(Array.from(notifiedSet)));
        } catch {}
      }
    }
  }, [isLoaded, currentDate, todayStr, bookings, liveTick, visitLogs.length, broadcastSync]);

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
      const nextProfiles = [...visitorProfiles, newProfile];
      setVisitorProfiles(nextProfiles);
      setActiveVisitorId(newProfile.id);
      broadcastSync('visitors', nextProfiles);
      void saveLabVisitorToCloud(newProfile);

      return { success: true, profile: newProfile };
    },
    [visitorProfiles, broadcastSync]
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
        const nextProfiles = visitorProfiles.map((v) => (v.id === found.id ? updated : v));
        setVisitorProfiles(nextProfiles);
        setActiveVisitorId(found.id);
        broadcastSync('visitors', nextProfiles);
        void saveLabVisitorToCloud(updated);
        return { success: true, profile: updated };
      }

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
        const nextProfiles = [...visitorProfiles, imported];
        setVisitorProfiles(nextProfiles);
        setActiveVisitorId(imported.id);
        broadcastSync('visitors', nextProfiles);
        void saveLabVisitorToCloud(imported);
        return { success: true, profile: imported };
      }

      return {
        success: false,
        error: 'No saved Lab Visitor profile found for this Email or Unique ID. Please use First-Time Registration.',
      };
    },
    [visitorProfiles, seedAccounts, broadcastSync]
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

      const nextLogs = [newLog, ...visitLogs];
      try {
        localStorage.setItem(STORAGE_KEY_VISIT_LOGS, JSON.stringify(nextLogs));
      } catch {}
      setVisitLogs(nextLogs);
      broadcastSync('logs', nextLogs);
      void saveLabVisitLogToCloud(newLog);
      void sendLabVisitAdminEmail(newLog, 'CHECK_IN');

      return { success: true, log: newLog };
    },
    [activeVisitor, validateGateQr, visitLogs, currentDate, todayStr, labGateQr.versionId, broadcastSync]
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

      const nextLogs = visitLogs.map((l) => (l.id === openSession.id ? completedLog : l));
      try {
        localStorage.setItem(STORAGE_KEY_VISIT_LOGS, JSON.stringify(nextLogs));
      } catch {}
      setVisitLogs(nextLogs);
      broadcastSync('logs', nextLogs);
      void saveLabVisitLogToCloud(completedLog);
      void sendLabVisitAdminEmail(completedLog, 'CHECK_OUT');

      return { success: true, log: completedLog };
    },
    [activeVisitor, validateGateQr, visitLogs, currentDate, labGateQr.versionId, broadcastSync]
  );

  const rotateLabGateQr = useCallback(
    (rotatedBy = 'Facility Superintendent') => {
      const currentNumMatch = labGateQr.versionId.match(/V(\d+)/i);
      const nextNum = currentNumMatch ? parseInt(currentNumMatch[1], 10) + 1 : 2;
      const versionStr = `QR-V${String(nextNum).padStart(2, '0')}`;
      const randHex = Math.random().toString(36).substring(2, 6).toUpperCase();
      const newToken: LabGateQrToken = {
        token: `SRIIF-GATE-${new Date().getFullYear()}-${versionStr.replace('QR-', '')}-${randHex}`,
        versionId: versionStr,
        rotatedAt: new Date().toISOString(),
        rotatedBy,
      };
      try {
        localStorage.setItem(STORAGE_KEY_GATE_QR, JSON.stringify(newToken));
      } catch {}
      setLabGateQr(newToken);
      broadcastSync('qr', newToken);
      void saveLabGateQrToCloud(newToken);
      return newToken;
    },
    [labGateQr, broadcastSync]
  );

  const resolveComplianceFlag = useCallback(
    (logId: string, remarks: string, resolvedBy = 'Facility Superintendent') => {
      let updatedTarget: LabVisitLog | null = null;
      const nextLogs = visitLogs.map((l) => {
        if (l.id !== logId) return l;
        updatedTarget = {
          ...l,
          flagResolved: true,
          adminRemarks: remarks.trim() || 'Reviewed and acknowledged by Superintendent',
          resolvedBy,
          resolvedAt: new Date().toISOString(),
        };
        return updatedTarget;
      });
      try {
        localStorage.setItem(STORAGE_KEY_VISIT_LOGS, JSON.stringify(nextLogs));
      } catch {}
      setVisitLogs(nextLogs);
      broadcastSync('logs', nextLogs);
      if (updatedTarget) {
        void saveLabVisitLogToCloud(updatedTarget);
      }
    },
    [visitLogs, broadcastSync]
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
    localStorage.removeItem(STORAGE_KEY_NOTIFIED_FLAGS);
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
        isVisitCloudSynced,
        lastVisitSyncAt,
        registerVisitor,
        loginReturningVisitor,
        logoutVisitor,
        validateGateQr,
        checkInWithQr,
        checkOutWithQr,
        rotateLabGateQr,
        resolveComplianceFlag,
        refreshVisitLogsFromCloud,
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

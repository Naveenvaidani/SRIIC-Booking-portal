'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  QrCode,
  LogIn,
  UserPlus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  LogOut,
  Building2,
  Phone,
  Mail,
  IdCard,
  Microscope,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useLabVisit } from '../context/LabVisitContext';
import { useLab } from '../context/LabContext';
import { LabVisitorRole } from '../types';
import { QrScannerModal } from './QrScannerModal';
import { formatDurationMinutes } from '../utils/visitorLedgerGenerator';

const VISITOR_ROLES: LabVisitorRole[] = [
  'Research Scholar',
  'Faculty / PI',
  'Incubated Startup',
  'External Visitor',
];

const EXIT_NOTE_PRESETS = [
  'Completed apparatus run / Left bench clean',
  'Sample preparation & cleanup completed',
  'Pilot assay completed — instrument in standby',
];

function formatLiveElapsed(startIso: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(startIso).getTime()) / 1000));
  const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const secs = String(diffSec % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export function LabEntryPortal() {
  const {
    activeVisitor,
    activeVisitSession,
    visitLogs,
    registerVisitor,
    loginReturningVisitor,
    logoutVisitor,
    checkInWithQr,
    checkOutWithQr,
  } = useLabVisit();
  const { bookings, todayStr } = useLab();

  // Auth view state
  const [authTab, setAuthTab] = useState<'returning' | 'register'>('returning');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    uniqueId: '',
    role: 'Research Scholar' as LabVisitorRole,
    department: '',
    phoneNumber: '',
  });
  const [authError, setAuthError] = useState<string | null>(null);

  // Check-in / Check-out form state
  const [selectedBookingRef, setSelectedBookingRef] = useState<string>('');
  const [purposeInput, setPurposeInput] = useState('Routine Research / Sample Analysis');
  const [exitNote, setExitNote] = useState('Completed apparatus run / Left bench clean');
  const [scannerMode, setScannerMode] = useState<'check-in' | 'check-out' | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  // Live 1s timer when active in lab
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!activeVisitSession) return;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [activeVisitSession]);

  // Visitor's confirmed Form 404 bookings for today
  const todaysConfirmedBookings = useMemo(() => {
    if (!activeVisitor) return [];
    return bookings.filter(
      (b) =>
        b.bookingDate === todayStr &&
        b.checkOutStatus !== 'Cancelled' &&
        (b.contactEmail.toLowerCase() === activeVisitor.email.toLowerCase() ||
          (b.scholarId && b.scholarId.toLowerCase() === activeVisitor.uniqueId.toLowerCase()))
    );
  }, [bookings, todayStr, activeVisitor]);

  // Personal logs for this visitor
  const myVisitLogs = useMemo(() => {
    if (!activeVisitor) return [];
    return visitLogs.filter(
      (l) =>
        l.visitorProfileId === activeVisitor.id ||
        l.visitorEmail.toLowerCase() === activeVisitor.email.toLowerCase() ||
        l.uniqueId.toLowerCase() === activeVisitor.uniqueId.toLowerCase()
    );
  }, [visitLogs, activeVisitor]);

  const handleReturningSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = loginReturningVisitor(loginIdentifier);
    if (!res.success) {
      setAuthError(res.error || 'Could not locate visitor account.');
    } else {
      setLoginIdentifier('');
      setStatusFeedback(`Welcome back, ${res.profile?.fullName}. Verified profile loaded.`);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = registerVisitor(regForm);
    if (!res.success) {
      setAuthError(res.error || 'Registration failed.');
    } else {
      setStatusFeedback(`Visitor account created for ${res.profile?.fullName} (${res.profile?.uniqueId}).`);
    }
  };

  const handleSelectBookingLink = (ref: string) => {
    setSelectedBookingRef(ref);
    if (!ref) return;
    const matched = todaysConfirmedBookings.find((b) => b.bookingRef === ref);
    if (matched) {
      setPurposeInput(`${matched.instrumentName} (${matched.slotLabel})`);
    }
  };

  const handleQrVerify = (payload: string) => {
    if (scannerMode === 'check-in') {
      const res = checkInWithQr({
        qrPayload: payload,
        purpose: purposeInput,
        linkedBookingId: selectedBookingRef || undefined,
      });
      if (res.success && res.log) {
        setStatusFeedback(
          `Checked IN to SRIIF Lab at ${res.log.checkInTime} (${res.log.qrVersionUsed}).`
        );
      }
      return res;
    }

    const res = checkOutWithQr({
      qrPayload: payload,
      exitNote,
    });
    if (res.success && res.log) {
      setStatusFeedback(
        `Checked OUT cleanly at ${res.log.checkOutTime}. Total duration: ${formatDurationMinutes(
          res.log.totalDurationMinutes
        )}.`
      );
    }
    return res;
  };

  // Unauthenticated View: First-Time Registration vs Returning Sign-In
  if (!activeVisitor) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="bg-white border-2 border-[#0a1630] rounded-3xl shadow-sm overflow-hidden">
          <div className="bg-[#0a1630] px-6 sm:px-8 py-6 text-white">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#1b60b1] flex items-center justify-center shrink-0">
                <QrCode className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-anton text-2xl sm:text-3xl uppercase tracking-wide">
                  SRIIF Digital Lab Entry &amp; Exit Gate
                </h1>
                <p className="text-xs sm:text-sm text-white/80 font-mono-code">
                  First-Time Visitor Registration or Returning Sign-In Required Before QR Scan
                </p>
              </div>
            </div>
          </div>

          {/* Auth Switch Tabs */}
          <div className="p-4 sm:px-8 pt-6 bg-[#f8fafc] border-b border-[#d3dde8] flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setAuthTab('returning');
              }}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-anton uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                authTab === 'returning'
                  ? 'bg-[#0a1630] text-white shadow-xs'
                  : 'bg-white border border-[#d3dde8] text-[#0a1630]/75 hover:bg-[#eef4fb]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Returning Visitor Sign-In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setAuthTab('register');
              }}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-anton uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                authTab === 'register'
                  ? 'bg-[#0a1630] text-white shadow-xs'
                  : 'bg-white border border-[#d3dde8] text-[#0a1630]/75 hover:bg-[#eef4fb]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>First-Time Lab Visitor Account</span>
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {authError && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-[#c0202a]/35 text-[#c0202a] flex items-start gap-2.5 text-xs sm:text-sm font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authTab === 'returning' ? (
              <form onSubmit={handleReturningSubmit} className="space-y-5 max-w-xl">
                <div>
                  <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1.5">
                    Institutional Email / Gmail or Unique ID / Register No.
                  </label>
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="e.g. scholar.ananya@gmail.com or SRF-2026-44"
                    className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm font-semibold text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                  />
                  <p className="text-[11px] text-[#62748e] mt-1.5">
                    Returning visitors auto-load all saved profile credentials for instant QR check-in.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#0a1630] hover:bg-[#1b60b1] text-white font-anton uppercase tracking-wider text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify &amp; Open Gate Console</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLoginIdentifier('scholar.ananya@gmail.com')}
                    className="px-3.5 py-2.5 rounded-xl bg-[#eef4fb] hover:bg-[#d3dde8]/50 border border-[#d3dde8] text-[#1b60b1] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Quick Fill: SRF-2026-44
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm((p) => ({ ...p, fullName: e.target.value }))}
                      placeholder="Dr. / Mr. / Ms. Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1">
                      Institutional Email / Gmail *
                    </label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="name@sriramachandra.edu.in"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1">
                      Unique ID / Register No. / Startup ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.uniqueId}
                      onChange={(e) => setRegForm((p) => ({ ...p, uniqueId: e.target.value }))}
                      placeholder="e.g. SRF-2026-88 or INC-BIO-12"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm font-mono-code uppercase text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1">
                      Visitor Role *
                    </label>
                    <select
                      value={regForm.role}
                      onChange={(e) =>
                        setRegForm((p) => ({ ...p, role: e.target.value as LabVisitorRole }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                    >
                      {VISITOR_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1">
                      Department / Organization *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.department}
                      onChange={(e) => setRegForm((p) => ({ ...p, department: e.target.value }))}
                      placeholder="e.g. Dept. of Biomedical Engineering / BioMed Startup"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regForm.phoneNumber}
                      onChange={(e) => setRegForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#1b60b1] hover:bg-[#0a1630] text-white font-anton uppercase tracking-wider text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create Lab Visitor Account &amp; Continue</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Authenticated Visitor Check-In / Check-Out Workspace
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Verified Visitor Badge Header */}
      <div className="bg-[#0a1630] text-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#0a1630]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono-code uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#009767]" />
              <span>Verified Lab Visitor Profile • {activeVisitor.role}</span>
            </div>
            <h1 className="font-anton text-2xl sm:text-3xl tracking-wide uppercase">
              {activeVisitor.fullName}
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-white/80 font-mono-code">
              <span className="flex items-center gap-1.5">
                <IdCard className="w-3.5 h-3.5 text-[#3d7fd6]" />
                {activeVisitor.uniqueId}
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#3d7fd6]" />
                {activeVisitor.department}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#3d7fd6]" />
                {activeVisitor.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#3d7fd6]" />
                {activeVisitor.phoneNumber}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeVisitSession ? (
              <div className="px-4 py-2 rounded-xl bg-[#009767] text-white font-anton uppercase tracking-wider text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span>ACTIVE IN LAB</span>
              </div>
            ) : (
              <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white/85 font-anton uppercase tracking-wider text-xs">
                OUTSIDE LAB • READY FOR QR SCAN
              </div>
            )}

            <button
              type="button"
              onClick={logoutVisitor}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Visitor</span>
            </button>
          </div>
        </div>
      </div>

      {statusFeedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-[#009767]/35 text-[#009767] flex items-center justify-between gap-3 text-sm font-semibold">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{statusFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusFeedback(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Action Card: Either Check-In QR Gate or Active Check-Out Gate */}
      {!activeVisitSession ? (
        <div className="bg-white border-2 border-[#0a1630] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d3dde8] pb-5">
            <div>
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#1b60b1]">
                STEP 1 — MANDATORY LAB ARRIVAL VERIFICATION
              </span>
              <h2 className="font-anton text-2xl text-[#0a1630] uppercase tracking-wide mt-0.5">
                Scan Entrance QR Code to Enter SRIIF Lab
              </h2>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#eef4fb] border border-[#d3dde8] text-[11px] font-mono-code font-bold text-[#0a1630]">
              STRICT QR GATE ENABLED
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {todaysConfirmedBookings.length > 0 && (
              <div>
                <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1.5">
                  Link Today&apos;s Confirmed Form 404 Booking (Optional)
                </label>
                <select
                  value={selectedBookingRef}
                  onChange={(e) => handleSelectBookingLink(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm font-semibold text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                >
                  <option value="">-- Select Confirmed Booking for {todayStr} --</option>
                  {todaysConfirmedBookings.map((b) => (
                    <option key={b.id} value={b.bookingRef}>
                      {b.bookingRef} • {b.instrumentName} ({b.slotLabel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={todaysConfirmedBookings.length > 0 ? '' : 'md:col-span-2'}>
              <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630] mb-1.5">
                Purpose of Visit / Experiment / Apparatus
              </label>
              <input
                type="text"
                value={purposeInput}
                onChange={(e) => setPurposeInput(e.target.value)}
                placeholder="e.g. FTIR Spectroscopy run / Cell culture incubation"
                className="w-full px-3.5 py-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#eef4fb] border border-[#d3dde8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Microscope className="w-5 h-5 text-[#1b60b1] shrink-0 mt-0.5" />
              <div className="text-xs text-[#0a1630]/85 space-y-0.5">
                <p className="font-bold">Manual check-in is disabled by institutional policy.</p>
                <p>
                  Scan the official <strong>SRIIF Lab Digital Entry QR</strong> posted at the laboratory entrance door to start your lab timer.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setScannerMode('check-in')}
              className="px-6 py-3.5 rounded-xl bg-[#009767] hover:bg-[#007a53] text-white font-anton uppercase tracking-wider text-sm flex items-center justify-center gap-2 shadow-sm transition-colors shrink-0 cursor-pointer"
            >
              <QrCode className="w-5 h-5" />
              <span>Scan Lab Entrance QR &amp; Check In</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border-2 border-[#009767] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#d3dde8] pb-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-[#009767]/30 text-[#009767] text-xs font-anton uppercase tracking-wider mb-2">
                <span className="w-2 h-2 rounded-full bg-[#009767] animate-pulse" />
                <span>STEP 2 — ACTIVE IN LAB SESSION</span>
              </div>
              <h2 className="font-anton text-2xl sm:text-3xl text-[#0a1630] uppercase tracking-wide">
                Checked In at {activeVisitSession.checkInTime} hrs
              </h2>
              <p className="text-xs text-[#62748e] mt-1 font-mono-code">
                Purpose: <strong className="text-[#0a1630]">{activeVisitSession.purpose}</strong>
                {activeVisitSession.linkedBookingId && (
                  <span> • Booking Ref: {activeVisitSession.linkedBookingId}</span>
                )}
              </p>
            </div>

            {/* Live Elapsed Timer */}
            <div className="px-6 py-4 rounded-2xl bg-[#0a1630] text-white text-center w-full md:w-auto md:min-w-[12.5rem]">
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono-code uppercase tracking-widest text-white/70 mb-1">
                <Clock className="w-3.5 h-3.5 text-[#009767]" />
                <span>LIVE LAB SESSION TIMER</span>
              </div>
              <div className="font-mono-code text-3xl font-bold tracking-wider text-white">
                {formatLiveElapsed(activeVisitSession.checkInIso, nowMs)}
              </div>
            </div>
          </div>

          {/* Exit Note & Check-Out CTA */}
          <div className="space-y-3">
            <label className="block text-xs font-anton uppercase tracking-wider text-[#0a1630]">
              Optional Exit Note (Recorded in Official Daily Visitors Register)
            </label>
            <input
              type="text"
              value={exitNote}
              onChange={(e) => setExitNote(e.target.value)}
              placeholder="e.g. Completed apparatus run / Left bench clean"
              className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] text-sm text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
            />
            <div className="flex flex-wrap gap-2">
              {EXIT_NOTE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setExitNote(preset)}
                  className="px-3 py-1.5 rounded-lg bg-[#eef4fb] hover:bg-[#d3dde8]/60 text-[11px] font-semibold text-[#1b60b1] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{preset}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#eef4fb] border border-[#d3dde8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-[#0a1630]/85 space-y-0.5">
              <p className="font-bold">Mandatory Exit Scan Before Leaving (Closing: 18:00 hrs)</p>
              <p>
                Failing to scan the Lab Exit QR before closing automatically triggers a{' '}
                <strong className="text-[#c0202a]">FLAGGED: MISSED CHECK-OUT</strong> alert.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setScannerMode('check-out')}
              className="px-6 py-3.5 rounded-xl bg-[#1b60b1] hover:bg-[#0a1630] text-white font-anton uppercase tracking-wider text-sm flex items-center justify-center gap-2 shadow-sm transition-colors shrink-0 cursor-pointer"
            >
              <QrCode className="w-5 h-5" />
              <span>Check Out &amp; Scan Lab QR</span>
            </button>
          </div>
        </div>
      )}

      {/* Personal Visit History Table */}
      <div className="bg-white border border-[#d3dde8] rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#1b60b1]" />
            <h3 className="font-anton text-lg text-[#0a1630] uppercase tracking-wide">
              Your Lab Entry / Exit Ledger ({myVisitLogs.length})
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#d3dde8] text-[10px] font-mono-code uppercase text-[#62748e]">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Purpose / Booking</th>
                <th className="py-2.5 pr-4">Check-In</th>
                <th className="py-2.5 pr-4">Check-Out</th>
                <th className="py-2.5 pr-4">Duration</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d3dde8]/60">
              {myVisitLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#62748e]">
                    No digital lab entries logged yet for {activeVisitor.fullName}. Scan the Lab Gate QR above to record your first entry.
                  </td>
                </tr>
              ) : (
                myVisitLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#f8fafc]">
                    <td className="py-3 pr-4 font-mono-code font-bold text-[#0a1630] whitespace-nowrap">
                      {log.visitDate}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#0a1630]">{log.purpose}</p>
                      {log.exitNote && (
                        <p className="text-[11px] text-[#62748e] mt-0.5">Note: {log.exitNote}</p>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-mono-code whitespace-nowrap">{log.checkInTime}</td>
                    <td className="py-3 pr-4 font-mono-code whitespace-nowrap">
                      {log.checkOutTime || '—'}
                    </td>
                    <td className="py-3 pr-4 font-mono-code whitespace-nowrap">
                      {formatDurationMinutes(log.totalDurationMinutes)}
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-anton uppercase tracking-wider ${
                          log.status.startsWith('FLAGGED')
                            ? 'bg-red-50 text-[#c0202a] border border-[#c0202a]/30'
                            : log.status === 'ACTIVE IN LAB'
                            ? 'bg-emerald-50 text-[#009767] border border-[#009767]/30'
                            : 'bg-[#eef4fb] text-[#0a1630] border border-[#d3dde8]'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Strict QR Scanner Modal */}
      <QrScannerModal
        isOpen={scannerMode !== null}
        mode={scannerMode || 'check-in'}
        onClose={() => setScannerMode(null)}
        onVerifyPayload={handleQrVerify}
      />
    </section>
  );
}

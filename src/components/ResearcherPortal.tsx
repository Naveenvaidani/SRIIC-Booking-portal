'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLab } from '../context/LabContext';
import { useLabVisit } from '../context/LabVisitContext';
import { Booking, Instrument } from '../types';
import { formatDurationMinutes } from '../utils/visitorLedgerGenerator';
import { formatEditorialDate } from '../utils/dateUtils';
import { getAssetPath } from '../utils/assetPath';
import {
  Calendar,
  Clock,
  Printer,
  Mail,
  Trash2,
  ExternalLink,
  ShieldAlert,
  CheckCircle,
  FileText,
  LogOut,
  AlertTriangle,
  ClipboardCheck,
  X,
  Send,
  Building,
  UserCheck,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Microscope,
  BookOpen,
  CheckCircle2,
  QrCode,
} from 'lucide-react';
import { EmailPreviewModal } from './EmailPreviewModal';
import ArchivalLedgerGenerator from './ArchivalLedgerGenerator';

interface ResearcherPortalProps {
  onGoToDirectory: () => void;
  onOpenBookingPass: (booking: Booking) => void;
  onOpenCheckInOut?: () => void;
}

export const ResearcherPortal: React.FC<ResearcherPortalProps> = ({
  onGoToDirectory,
  onOpenBookingPass,
  onOpenCheckInOut,
}) => {
  const { user, logout, openAuthModal, switchAccount, seedAccounts } = useAuth();
  const {
    bookings,
    cancelBooking,
    completeCheckOut,
    isUserInCooldown,
    instruments,
    setSelectedInstrument,
    setIsBookingModalOpen,
    tomorrowFormatted,
    stats,
  } = useLab();
  const { visitLogs, activeVisitSession } = useLabVisit();
  const [previewBooking, setPreviewBooking] = useState<Booking | null>(null);

  // Check-Out Modal State
  const [checkingOutBooking, setCheckingOutBooking] = useState<Booking | null>(null);
  const [checkOutOutcome, setCheckOutOutcome] = useState<'Clean & Ready' | 'Hardware Issue Flagged'>('Clean & Ready');
  const [runNotes, setRunNotes] = useState('');
  const [incidentNotes, setIncidentNotes] = useState('');
  const [checkOutSubmitting, setCheckOutSubmitting] = useState(false);
  const [checkOutSuccessMsg, setCheckOutSuccessMsg] = useState<string | null>(null);

  // Filter bookings associated with the current researcher
  const userEmail = user?.email?.toLowerCase() || '';
  const myBookings = bookings.filter((b) => {
    if (!userEmail) return true;
    return (
      b.contactEmail.toLowerCase() === userEmail ||
      (user?.name && b.researcherName.toLowerCase().includes(user.name.toLowerCase()))
    );
  });

  const isCurrentInCooldown = user ? isUserInCooldown(user.email) : false;

  const myLabEntryLogs = visitLogs.filter(
    (l) =>
      (userEmail && l.visitorEmail.toLowerCase() === userEmail) ||
      (user?.scholarId && l.uniqueId.toLowerCase() === user.scholarId.toLowerCase())
  );

  // Filter assigned apparatuses for this researcher
  const assignedApparatusList = instruments.filter((inst) => {
    if (user?.assignedInstruments && user.assignedInstruments.length > 0) {
      return user.assignedInstruments.includes(inst.sNo);
    }
    // Default to division matches
    return inst.category.toLowerCase().includes('molecular') || inst.category.toLowerCase().includes('spectro');
  });

  const handleQuickBook = (inst: Instrument) => {
    setSelectedInstrument(inst);
    setIsBookingModalOpen(true);
  };

  const handleOpenCheckOut = (booking: Booking) => {
    setCheckingOutBooking(booking);
    setCheckOutOutcome(booking.checkOutOutcome === 'Hardware Issue Flagged' ? 'Hardware Issue Flagged' : 'Clean & Ready');
    setRunNotes(booking.runNotes || '');
    setIncidentNotes(booking.incidentNotes || '');
    setCheckOutSuccessMsg(null);
  };

  const handleSubmitCheckOut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkingOutBooking) return;

    if (!runNotes.trim()) {
      alert('Sample & Run Notes are mandatory to complete institutional check-out.');
      return;
    }

    if (checkOutOutcome === 'Hardware Issue Flagged' && !incidentNotes.trim()) {
      alert('Please provide detailed incident notes describing the hardware or calibration fault.');
      return;
    }

    setCheckOutSubmitting(true);
    const res = completeCheckOut(
      checkingOutBooking.id,
      checkOutOutcome,
      runNotes.trim(),
      checkOutOutcome === 'Hardware Issue Flagged' ? incidentNotes.trim() : undefined
    );

    setCheckOutSubmitting(false);
    if (res.success) {
      setCheckOutSuccessMsg(
        checkOutOutcome === 'Hardware Issue Flagged'
          ? 'Priority incident logged with Directorate. Inspection ticket generated.'
          : 'Session verified. Instrument marked Clean & Ready.'
      );
      setTimeout(() => {
        setCheckingOutBooking(null);
        setCheckOutSuccessMsg(null);
      }, 1500);
    }
  };

  // Access Gate: If not authenticated as Scholar
  if (!user) {
    return (
      <div className="bg-white min-h-[75vh] font-satoshi max-w-4xl mx-auto px-4 py-8">
        <div className="border border-[#d3dde8] rounded-3xl p-6 sm:p-12 bg-[#f8f9fa] shadow-sm text-center">
          <div className="inline-flex items-center gap-2 border border-[#d3dde8] bg-white px-3.5 py-1 rounded-full text-xs font-mono-code font-bold uppercase tracking-wider mb-4 shadow-xs">
            <UserCheck className="w-3.5 h-3.5 text-[#009767]" />
            <span>RESEARCH SCHOLAR GATEWAY</span>
          </div>

          <h1 className="font-anton text-4xl sm:text-5xl uppercase tracking-tight text-[#0a1630] leading-tight">
            Scholar Sign-In Required<span className="text-[#3d7fd6]">.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#0a1630]/70 mt-2 mb-8 font-satoshi max-w-xl mx-auto leading-relaxed">
            Please sign in with your verified SRIIF Research Scholar Google account or institutional credentials to access your 24-hour advance booking passes, post-session declarations, and personal beamtime audit ledgers.
          </p>

          <div className="max-w-md mx-auto space-y-3">
            <button
              onClick={() => openAuthModal('researcher')}
              className="w-full py-3.5 bg-[#0a1630] text-[#3d7fd6] hover:bg-neutral-800 rounded-xl font-anton text-sm uppercase tracking-wider transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4 text-[#009767]" />
              <span>Sign In with Verified Scholar Credentials &rarr;</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[80vh] font-satoshi max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 text-[#0a1630]">
      {/* 1. Scholar Dossier & Verified Credentials Card */}
      <div className="border border-[#d3dde8] rounded-3xl p-6 sm:p-8 bg-[#f8f9fa] shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="w-16 h-16 rounded-2xl bg-[#009767] text-white flex items-center justify-center font-anton text-2xl uppercase shrink-0 shadow-xs border border-white">
              {user ? user.name[0] : 'S'}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#009767] text-white px-2.5 py-0.5 rounded-md whitespace-nowrap">
                  SCHOLAR WORKSPACE
                </span>
                <span className="font-mono-code text-xs text-[#0a1630] bg-white border border-[#d3dde8] px-2.5 py-0.5 rounded-md font-semibold whitespace-nowrap">
                  SCHOLAR ID: {user?.scholarId || 'SRF-2026-44'}
                </span>
                <span
                  className={`font-mono-code text-xs px-2.5 py-0.5 rounded-md font-semibold whitespace-nowrap ${isCurrentInCooldown
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                >
                  {isCurrentInCooldown ? 'HOLD: SOP VIOLATION' : 'GOOD STANDING: 24-HR ADVANCE ELIGIBLE'}
                </span>
              </div>

              <h1 className="font-anton text-3xl sm:text-4xl uppercase tracking-tight text-[#0a1630] leading-tight">
                {user ? user.name : 'Research Scholar Workspace'}
                <span className="text-[#3d7fd6]">.</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#0a1630]/70 font-satoshi mt-0.5">
                {user?.title || 'Senior Research Fellow (SRF)'} &nbsp;•&nbsp; {user?.department || 'Department of Biotechnology'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start lg:self-auto flex-wrap">
            <button
              onClick={onGoToDirectory}
              className="px-5 py-2.5 bg-gradient-to-r from-[#1d5ba4] via-[#7d3765] to-[#c0202a] hover:brightness-110 text-white font-satoshi font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#fee685]" />
              <span>Book New Apparatus</span>
            </button>

            {user ? (
              <button
                onClick={logout}
                className="px-4 py-2.5 bg-[#0a1630] text-white hover:bg-neutral-800 text-xs font-anton uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-[#3d7fd6]" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('researcher')}
                className="px-5 py-2.5 bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white text-xs font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer"
              >
                Sign In With Gmail
              </button>
            )}
          </div>
        </div>

        {/* Detailed Institutional Attributes Grid */}
        <div className="mt-6 pt-5 border-t border-[#d3dde8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-satoshi">
          <div className="p-3 bg-white border border-[#d3dde8] rounded-xl">
            <span className="text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/60 block mb-0.5">
              Supervising Principal Investigator
            </span>
            <span className="font-semibold text-[#0a1630]">
              {user?.supervisingPi || 'Dr. S. Meenakshi, Associate Professor'}
            </span>
          </div>

          <div className="p-3 bg-white border border-[#d3dde8] rounded-xl">
            <span className="text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/60 block mb-0.5">
              Assigned Research Project
            </span>
            <span className="font-semibold text-[#0a1630] line-clamp-1">
              {user?.researchProject || 'Engineered Microbial Enzymes for Second-Gen Biofuels'}
            </span>
          </div>

          <div className="p-3 bg-white border border-[#d3dde8] rounded-xl">
            <span className="text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/60 block mb-0.5">
              Biosafety & Radiation Clearance
            </span>
            <span className="font-semibold text-[#009767] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {user?.safetyClearance || 'BSL-2 Certified & Cleared'}
            </span>
          </div>

          <div className="p-3 bg-white border border-[#d3dde8] rounded-xl">
            <span className="text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/60 block mb-0.5">
              Assigned Lab Location & Contact
            </span>
            <span className="font-semibold text-[#0a1630] block truncate">
              {user?.officeLocation || 'Biotech Research Block, Lab 302'}
            </span>
          </div>
        </div>

        {/* Verified Institutional Status */}
        <div className="mt-4 pt-3 border-t border-[#d3dde8] flex flex-wrap items-center justify-between gap-2 text-xs font-mono-code text-[#0a1630]/60">
          <span>Official Institutional Scholar Session</span>
          <span className="text-[#009767] font-bold">✓ Identity Verified: {user?.scholarId || 'JRF-2026-44'}</span>
        </div>
      </div>

      {/* Active Cooldown Policy Notice (if applicable) */}
      {isCurrentInCooldown && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex items-start gap-3 shadow-xs">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <div>
            <h3 className="font-mono-code text-xs font-bold uppercase tracking-wider text-red-800">
              Safety Directorate Cooldown Active
            </h3>
            <p className="text-xs font-satoshi mt-1 text-red-700 leading-relaxed">
              Your credentials are on an administrative cooldown due to an unresolved check-out incident or protocol review. You can review your historical passes, but new 24-hour requisitions are locked. Contact the Facility Superintendent.
            </p>
          </div>
        </div>
      )}

      {/* Lab Entrance QR Session Status & Check-In / Check-Out Ledger */}
      <div className="p-5 sm:p-6 bg-white border border-[#d3dde8] rounded-3xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0a1630] text-white flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5 text-[#3d7fd6]" />
            </div>
            <div>
              <h2 className="font-anton text-xl uppercase text-[#0a1630]">
                Lab Entrance QR Check-In &amp; Exit Sessions ({myLabEntryLogs.length})
              </h2>
              <p className="text-xs text-[#62748e]">
                {activeVisitSession
                  ? `Currently ACTIVE IN LAB since ${activeVisitSession.checkInTime} hrs (${activeVisitSession.visitDate})`
                  : 'Scan the SRIIF entrance QR upon arriving or departing the laboratory.'}
              </p>
            </div>
          </div>

          {onOpenCheckInOut && (
            <button
              type="button"
              onClick={onOpenCheckInOut}
              className="px-4 py-2.5 rounded-xl bg-[#009767] hover:bg-[#0a1630] text-white text-xs font-anton uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <QrCode className="w-4 h-4" />
              <span>{activeVisitSession ? 'Scan Exit QR & Check Out' : 'Session Check-In / Out'}</span>
            </button>
          )}
        </div>

        {myLabEntryLogs.length > 0 && (
          <div className="overflow-x-auto border border-[#d3dde8] rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#f8fafc] border-b border-[#d3dde8] text-[10px] font-mono-code uppercase text-[#62748e]">
                <tr>
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">Purpose / Apparatus</th>
                  <th className="py-2 px-3">Check-In</th>
                  <th className="py-2 px-3">Check-Out</th>
                  <th className="py-2 px-3">Duration</th>
                  <th className="py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d3dde8]/60">
                {myLabEntryLogs.slice(0, 5).map((log) => (
                  <tr key={log.id} className="hover:bg-[#f8fafc]">
                    <td className="py-2.5 px-3 font-mono-code font-bold">{log.visitDate}</td>
                    <td className="py-2.5 px-3">{log.purpose}</td>
                    <td className="py-2.5 px-3 font-mono-code font-bold text-[#009767]">
                      {log.checkInTime}
                    </td>
                    <td className="py-2.5 px-3 font-mono-code font-bold text-[#1b60b1]">
                      {log.checkOutTime || '—'}
                    </td>
                    <td className="py-2.5 px-3 font-mono-code">
                      {formatDurationMinutes(log.totalDurationMinutes)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-anton uppercase ${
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2. My Assigned / Recommended Analytical Apparatus Fleet */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#d3dde8] pb-3">
          <div>
            <h2 className="font-anton text-2xl uppercase tracking-tight text-[#0a1630]">
              Assigned Core Apparatus Fleet ({assignedApparatusList.length})
            </h2>
            <p className="text-xs text-[#0a1630]/60 font-satoshi">
              Instrumentation cleared for your research topic. Request a standardized 2-hour atomic slot for Tomorrow ({tomorrowFormatted}).
            </p>
          </div>

          <button
            onClick={onGoToDirectory}
            className="text-xs font-anton uppercase text-[#1b60b1] hover:text-[#0a1630] flex items-center gap-1 cursor-pointer"
          >
            <span>View All {stats.totalInstruments} Instruments &rarr;</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignedApparatusList.map((inst) => {
            const isWorking = inst.condition === 'Working';
            return (
              <div
                key={inst.sNo}
                className="bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono-code text-[11px] font-bold text-[#0a1630]/60">
                      {inst.company}
                    </span>
                    <span
                      className={`font-mono-code text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${isWorking
                        ? 'bg-emerald-50 text-[#009767] border-emerald-200'
                        : 'bg-red-50 text-[#c0202a] border-red-200'
                        }`}
                    >
                      {isWorking ? 'Operational' : 'Hold'}
                    </span>
                  </div>

                  <h3 className="font-anton text-lg uppercase text-[#0a1630] leading-snug">
                    {inst.name}
                  </h3>
                  <p className="text-[11px] text-[#0a1630]/60 font-satoshi mt-0.5">
                    {inst.labLocation}
                  </p>
                  {inst.specNotes && (
                    <p className="text-xs text-[#0a1630]/70 italic font-satoshi mt-2 line-clamp-2">
                      {inst.specNotes}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#d3dde8]">
                  <button
                    onClick={() => handleQuickBook(inst)}
                    disabled={!isWorking || isCurrentInCooldown}
                    className={`w-full py-2 px-3 text-xs font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 ${!isWorking || isCurrentInCooldown
                      ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white'
                      }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isWorking ? 'Book Tomorrow' : 'Maintenance Hold'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. My Requisition Passes & Allocation Ledger */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#d3dde8] pb-3">
          <div>
            <h2 className="font-anton text-2xl uppercase tracking-tight text-[#0a1630]">
              My Requisition Passes & Allocation Ledger ({myBookings.length})
            </h2>
            <p className="text-xs text-[#0a1630]/60 font-mono-code">
              Verified Form 404 electronic passes and mandatory post-session check-out declarations.
            </p>
          </div>
        </div>

        {myBookings.length === 0 ? (
          <div className="p-10 text-center bg-[#f8f9fa] border border-[#d3dde8] rounded-3xl shadow-xs">
            <Calendar className="w-10 h-10 text-[#0a1630]/30 mx-auto mb-2" />
            <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
              No Active Requisition Passes
            </h3>
            <p className="text-xs sm:text-sm text-[#0a1630]/70 max-w-md mx-auto mt-1 font-satoshi">
              You do not currently have any active apparatus requisitions for tomorrow. Select one of your assigned instruments above to reserve a 2-hour atomic analytical slot.
            </p>
            <button
              onClick={onGoToDirectory}
              className="mt-5 px-6 py-2.5 bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white font-anton text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer inline-flex items-center gap-2"
            >
              <span>Explore Apparatus Directory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myBookings.map((b) => {
              const isCheckedOut = b.checkOutStatus === 'Completed' || b.checkOutStatus === 'Incident';
              return (
                <div
                  key={b.id}
                  className="bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-all shadow-xs"
                >
                  {/* Top Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs pb-3 border-b border-[#d3dde8] mb-3">
                      <span className="font-mono-code font-bold text-[#0a1630] bg-white px-2.5 py-1 rounded-lg border border-[#d3dde8] shadow-xs">
                        {b.bookingRef}
                      </span>
                      <span
                        className={`font-mono-code font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase border ${b.checkOutStatus === 'Incident'
                          ? 'bg-red-50 border-red-200 text-[#c0202a]'
                          : b.checkOutStatus === 'Completed'
                            ? 'bg-emerald-50 border-emerald-200 text-[#009767]'
                            : b.checkOutStatus === 'No-Show'
                              ? 'bg-amber-50 border-amber-200 text-amber-700'
                              : 'bg-emerald-50 border-emerald-200 text-[#009767]'
                          }`}
                      >
                        {b.checkOutStatus === 'Incident'
                          ? '⚠ INCIDENT'
                          : b.checkOutStatus === 'Completed'
                            ? '✓ CHECKED OUT'
                            : b.checkOutStatus === 'No-Show'
                              ? 'NO-SHOW'
                              : 'CONFIRMED'}
                      </span>
                    </div>

                    <h3 className="font-anton uppercase text-xl text-[#0a1630] tracking-tight leading-snug">
                      {b.instrumentName}
                    </h3>
                    {b.productCode && b.productCode !== 'N/A' && (
                      <span className="inline-block text-[11px] font-mono-code text-[#0a1630]/60 mt-0.5">
                        Code: {b.productCode}
                      </span>
                    )}

                    <div className="mt-3.5 space-y-1.5 text-xs text-[#0a1630]/80 font-satoshi bg-white border border-[#d3dde8] rounded-xl p-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#1b60b1]" />
                        <span className="font-medium">{formatEditorialDate(b.bookingDate)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#1b60b1]" />
                        <span className="font-mono-code font-bold text-[#0a1630]">{b.slotLabel}</span>
                      </div>
                    </div>

                    <div className="mt-3 p-3 bg-white/70 border border-[#d3dde8] rounded-xl text-xs text-[#0a1630]/70 italic font-satoshi">
                      &quot;{b.experimentPurpose}&quot;
                    </div>

                    {/* Check-Out Info Badge if completed */}
                    {isCheckedOut && (
                      <div className="mt-3 p-3 bg-white border border-[#d3dde8] rounded-xl text-xs font-satoshi space-y-1">
                        <div className="font-mono-code font-bold text-[#0a1630] text-[11px]">
                          Check-Out: {b.checkOutOutcome}
                        </div>
                        {b.runNotes && <div className="text-[#0a1630]/70 truncate text-[11px]">Notes: {b.runNotes}</div>}
                        {b.incidentNotes && (
                          <div className="text-red-700 truncate text-[11px] font-bold">
                            Incident: {b.incidentNotes}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-5 pt-3 border-t border-[#d3dde8] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => onOpenBookingPass(b)}
                        className="px-3 py-1.5 bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white text-xs font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer"
                      >
                        View Pass
                      </button>
                      <button
                        onClick={() => setPreviewBooking(b)}
                        className="p-2 bg-white border border-[#d3dde8] hover:bg-neutral-100 text-[#0a1630] rounded-xl transition-all shadow-xs cursor-pointer"
                        title="Preview HTML Email Pass"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenCheckOut(b)}
                        className={`px-3 py-1.5 text-xs font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer ${isCheckedOut
                          ? 'bg-white text-[#0a1630] border border-[#d3dde8] hover:bg-neutral-100'
                          : 'bg-[#009767] text-white hover:bg-[#16603F]'
                          }`}
                      >
                        {isCheckedOut ? 'Edit Check-Out' : 'Check-Out'}
                      </button>

                      {!isCheckedOut && (
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `Cancel reservation ${b.bookingRef} for ${b.instrumentName}?`
                              )
                            ) {
                              cancelBooking(b.id);
                            }
                          }}
                          className="p-2 text-[#0a1630]/40 hover:text-[#c0202a] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                          title="Cancel Booking"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. My Personal Archival Audit Ledger & Beamtime Hours (Form 404-S) */}
      <div className="space-y-4 pt-6 border-t border-[#d3dde8]">
        <ArchivalLedgerGenerator
          scholarEmailFilter={user?.email || 'scholar.ananya@gmail.com'}
          scholarName={user?.name || 'Ananya Sengupta'}
          scholarId={user?.scholarId || 'SRF-2026-44'}
          supervisingPi={user?.supervisingPi || 'Dr. S. Meenakshi'}
        />
      </div>

      {/* Mandatory Check-Out Modal */}
      {checkingOutBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
          <div className="bg-white border border-[#d3dde8] rounded-3xl w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#0a1630] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ClipboardCheck className="w-5 h-5 text-[#3d7fd6]" />
                <h3 className="font-anton text-xl uppercase tracking-tight text-white">
                  Post-Session Check-Out & Incident
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckingOutBooking(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitCheckOut} className="p-6 space-y-4">
              <div className="p-3 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl space-y-1 text-xs font-mono-code">
                <div>
                  <span className="text-[#0a1630]/60 uppercase">Pass Ref:</span>{' '}
                  <span className="font-bold text-[#0a1630]">{checkingOutBooking.bookingRef}</span>
                </div>
                <div>
                  <span className="text-[#0a1630]/60 uppercase">Instrument:</span>{' '}
                  <span className="font-semibold text-[#0a1630]">{checkingOutBooking.instrumentName}</span>
                </div>
                <div>
                  <span className="text-[#0a1630]/60 uppercase">Date & Slot:</span>{' '}
                  <span className="text-[#0a1630]">{checkingOutBooking.bookingDate} ({checkingOutBooking.slotLabel})</span>
                </div>
              </div>

              {/* Outcome Selection */}
              <div>
                <label className="block text-xs font-mono-code uppercase tracking-wider text-[#0a1630] font-bold mb-2">
                  1. Laboratory Session Outcome
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCheckOutOutcome('Clean & Ready')}
                    className={`p-3 text-xs font-satoshi rounded-xl border text-left transition-all cursor-pointer ${checkOutOutcome === 'Clean & Ready'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs ring-1 ring-emerald-500'
                      : 'bg-white border-[#d3dde8] text-[#0a1630] hover:bg-[#f8f9fa]'
                      }`}
                  >
                    <span className="font-anton uppercase text-xs block text-emerald-800">✓ Clean & Ready</span>
                    <span className="block text-[11px] text-emerald-700/80 mt-1">
                      No issues encountered; bench wiped and sanitized.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckOutOutcome('Hardware Issue Flagged')}
                    className={`p-3 text-xs font-satoshi rounded-xl border text-left transition-all cursor-pointer ${checkOutOutcome === 'Hardware Issue Flagged'
                      ? 'bg-red-50 border-red-500 text-red-900 shadow-xs ring-1 ring-red-500'
                      : 'bg-white border-[#d3dde8] text-[#0a1630] hover:bg-[#f8f9fa]'
                      }`}
                  >
                    <span className="font-anton uppercase text-xs block text-red-800">⚠ Flag Hardware Fault</span>
                    <span className="block text-[11px] text-red-700/80 mt-1">
                      Technical glitch, error code, or broken component.
                    </span>
                  </button>
                </div>
              </div>

              {/* Run Notes */}
              <div>
                <label className="block text-xs font-mono-code uppercase tracking-wider text-[#0a1630] font-bold mb-1.5">
                  2. Sample & Run Notes (Mandatory)
                </label>
                <textarea
                  value={runNotes}
                  onChange={(e) => setRunNotes(e.target.value)}
                  placeholder="e.g. 24-well cDNA PCR amplification completed. Block sanitized with 70% ethanol."
                  rows={2}
                  className="w-full text-xs font-satoshi p-3 border border-[#d3dde8] rounded-xl bg-white focus:outline-none focus:border-[#0a1630]"
                  required
                />
              </div>

              {/* Incident Notes if flagged */}
              {checkOutOutcome === 'Hardware Issue Flagged' && (
                <div>
                  <label className="block text-xs font-mono-code uppercase tracking-wider text-[#c0202a] font-bold mb-1.5">
                    3. Technical Fault / Incident Description
                  </label>
                  <textarea
                    value={incidentNotes}
                    onChange={(e) => setIncidentNotes(e.target.value)}
                    placeholder="Describe temperature fluctuations, sensor errors, physical damage, or leakages..."
                    rows={3}
                    className="w-full text-xs font-satoshi p-3 border border-red-300 rounded-xl bg-red-50/50 text-[#0a1630] focus:outline-none focus:border-red-500"
                    required
                  />
                  <p className="text-[11px] font-mono-code text-[#c0202a] mt-1.5">
                    * Submitting will automatically alert the Chief Superintendent and log an open ticket.
                  </p>
                </div>
              )}

              {checkOutSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#009767] rounded-xl text-xs font-mono-code font-bold">
                  {checkOutSuccessMsg}
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-[#d3dde8] flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCheckingOutBooking(null)}
                  className="px-4 py-2 text-xs font-anton uppercase tracking-wider rounded-xl border border-[#d3dde8] bg-white hover:bg-neutral-100 text-[#0a1630] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={checkOutSubmitting}
                  className="px-5 py-2 text-xs font-anton uppercase tracking-wider rounded-xl bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white transition-all shadow-xs cursor-pointer"
                >
                  {checkOutSubmitting ? 'Recording...' : 'Submit Session Check-Out'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Embedded HTML Email Modal */}
      {previewBooking && (
        <EmailPreviewModal
          booking={previewBooking}
          isOpen={!!previewBooking}
          onClose={() => setPreviewBooking(null)}
        />
      )}
    </div>
  );
};

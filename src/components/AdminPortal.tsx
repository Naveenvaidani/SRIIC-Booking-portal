'use client';

import React, { useState, useEffect } from 'react';
import { useLab } from '../context/LabContext';
import { useAuth } from '../context/AuthContext';
import { Instrument, InstrumentCondition, Booking, IncidentTicket } from '../types';
import {
  Settings,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  Sparkles,
  Shield,
  FileEdit,
  Building,
  Info,
  Search,
  X,
  Calendar,
  LogOut,
  Mail,
  Send,
  UserCheck,
  KeyRound,
  ExternalLink,
  Trash2,
  Lock,
  FileText,
  AlertOctagon,
  CalendarDays,
  Download,
  Users,
  Eye,
  CheckCircle,
  Database,
  Cloud,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import {
  getCustomWorkerUrl,
  setCustomWorkerUrl,
  getAdminNotificationEmail,
  setAdminNotificationEmail,
  getEmailProviderConfig,
  saveEmailProviderConfig,
  getEmailDeliveryLogs,
  fetchWorkerGatewayStatus,
  WorkerGatewayStatus,
  sendBookingConfirmationEmail,
  sendRegistrationOtpEmail,
  sendBookingOtpEmail,
  sendIncidentAlertEmail,
  sendBookingCancellationEmail,
  EmailDispatchResult,
} from '../services/emailService';
import { EmailPreviewModal } from './EmailPreviewModal';
import ArchivalLedgerGenerator from './ArchivalLedgerGenerator';
import { AdminLabQrVisitorsPanel } from './AdminLabQrVisitorsPanel';
import { useLabVisit } from '../context/LabVisitContext';
import { formatDurationMinutes } from '../utils/visitorLedgerGenerator';

export const AdminPortal: React.FC = () => {
  const {
    instruments,
    toggleCondition,
    updateInstrumentCalibration,
    resetDemoData,
    setVirtualDateOffset,
    resetVirtualDate,
    virtualDaysOffset,
    todayStr,
    tomorrowFormatted,
    tomorrowStr,
    bookings,
    cancelBooking,
    incidentTickets,
    resolveIncidentTicket,
    markBookingNoShow,
    isUserInCooldown,
    setCooldownForEmail,
    isCloudConnected,
    supabaseConfig,
    updateSupabaseConfig,
    syncLocalDataToCloud,
    refreshCloudData,
  } = useLab();

  const { user, isAuthenticated, logout, switchAccount, seedAccounts, openAuthModal } = useAuth();
  const {
    unresolvedFlagsCount,
    visitLogs,
    isVisitCloudSynced,
    refreshVisitLogsFromCloud,
  } = useLabVisit();

  // Active Admin Tab:
  // 'instruments' | 'incidents' | 'bookings' | 'timewarp' | 'archival' | 'database' | 'smtp' | 'registry' | 'labqr'
  const [activeTab, setActiveTab] = useState<
    'instruments' | 'incidents' | 'bookings' | 'timewarp' | 'archival' | 'database' | 'smtp' | 'registry' | 'labqr'
  >('instruments');

  // In-app Reset State Modal
  const [isResetConfirmModalOpen, setIsResetConfirmModalOpen] = useState(false);

  // Cloud DB Proxy State (Zero Browser Secrets)
  const [supabaseStatusMsg, setSupabaseStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isTestingDb, setIsTestingDb] = useState(false);
  const [isSyncingDb, setIsSyncingDb] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleConnectSupabase = async () => {
    setIsTestingDb(true);
    setSupabaseStatusMsg(null);
    try {
      const res = await updateSupabaseConfig('', '');
      setSupabaseStatusMsg({
        type: res.success ? 'success' : 'error',
        text: res.message,
      });
    } catch (e: any) {
      setSupabaseStatusMsg({ type: 'error', text: e?.message || 'Failed to verify DB proxy.' });
    } finally {
      setIsTestingDb(false);
    }
  };

  const handleSyncToSupabase = async () => {
    setIsSyncingDb(true);
    setSupabaseStatusMsg(null);
    try {
      const res = await syncLocalDataToCloud();
      setSupabaseStatusMsg({
        type: res.success ? 'success' : 'error',
        text: res.message,
      });
    } catch (e: any) {
      setSupabaseStatusMsg({ type: 'error', text: e?.message || 'Sync failed.' });
    } finally {
      setIsSyncingDb(false);
    }
  };

  const handleCopySql = () => {
    const sqlCode = `-- Run this in Supabase SQL Editor:
-- (See supabase_schema.sql in repository root for full definitions)
CREATE TABLE IF NOT EXISTS public.instruments (
  s_no INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  condition TEXT NOT NULL DEFAULT 'Working',
  product_code TEXT NOT NULL DEFAULT 'N/A',
  maintenance_date TEXT,
  maintenance_reason TEXT,
  calibration_due_date TEXT DEFAULT '2026-12-31',
  lab_location TEXT NOT NULL,
  safety_level TEXT DEFAULT 'BSL-1',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  booking_ref TEXT UNIQUE NOT NULL,
  instrument_id INTEGER NOT NULL REFERENCES public.instruments(s_no),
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
  check_out_status TEXT DEFAULT 'Reserved',
  check_out_outcome TEXT,
  run_notes TEXT,
  incident_notes TEXT,
  checked_out_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_instrument_slot_date UNIQUE (instrument_id, booking_date, slot_id)
);

CREATE TABLE IF NOT EXISTS public.incident_tickets (
  id TEXT PRIMARY KEY,
  booking_id TEXT,
  booking_ref TEXT NOT NULL,
  instrument_id INTEGER NOT NULL,
  instrument_name TEXT NOT NULL,
  scholar_name TEXT NOT NULL,
  scholar_email TEXT NOT NULL,
  scholar_id TEXT,
  department TEXT NOT NULL,
  date_logged TEXT NOT NULL,
  incident_notes TEXT NOT NULL,
  status TEXT DEFAULT 'Open',
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.cooldowns (
  email TEXT PRIMARY KEY,
  reason TEXT DEFAULT 'SOP Violation / Superintendent Flag',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

ALTER TABLE public.instruments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cooldowns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon all on instruments" ON public.instruments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on bookings" ON public.bookings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on incident_tickets" ON public.incident_tickets FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on cooldowns" ON public.cooldowns FOR ALL USING (true) WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.instruments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.incident_tickets;
ALTER PUBLICATION supabase_realtime ADD TABLE public.cooldowns;`;

    navigator.clipboard.writeText(sqlCode);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  // Condition Override Modal State
  const [editingInstrument, setEditingInstrument] = useState<Instrument | null>(null);
  const [maintenanceDateInput, setMaintenanceDateInput] = useState('');
  const [maintenanceReasonInput, setMaintenanceReasonInput] = useState('');
  const [calibrationDueDateInput, setCalibrationDueDateInput] = useState('');
  const [filterSearch, setFilterSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Working' | 'Not Working'>('ALL');

  // Incident Resolution Modal State
  const [resolvingTicket, setResolvingTicket] = useState<IncidentTicket | null>(null);
  const [resolutionNotesInput, setResolutionNotesInput] = useState('');

  // Cooldown Manage State
  const [cooldownTargetEmail, setCooldownTargetEmail] = useState('');
  const [cooldownSuccessMsg, setCooldownSuccessMsg] = useState<string | null>(null);

  // SMTP Settings & Test Mail State
  const [workerUrlInput, setWorkerUrlInput] = useState('');
  const [workerUrlSaved, setWorkerUrlSaved] = useState(false);
  const [adminAlertEmailInput, setAdminAlertEmailInput] = useState('');
  const [adminAlertEmailSaved, setAdminAlertEmailSaved] = useState(false);
  const [emailProvider, setEmailProvider] = useState<'gmail' | 'brevo' | 'resend'>('gmail');
  const [emailApiKeyInput, setEmailApiKeyInput] = useState('');
  const [gmailUserInput, setGmailUserInput] = useState('');
  const [gmailPassInput, setGmailPassInput] = useState('');
  const [providerSaved, setProviderSaved] = useState(false);
  const [testRecipientEmail, setTestRecipientEmail] = useState('');
  const [testActionType, setTestActionType] = useState<
    'booking_confirmation' | 'registration_otp' | 'booking_otp' | 'incident_alert' | 'booking_cancellation'
  >('booking_confirmation');
  const [testMailStatus, setTestMailStatus] = useState<string | null>(null);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [emailLogs, setEmailLogs] = useState<EmailDispatchResult[]>([]);
  const [previewBooking, setPreviewBooking] = useState<Booking | null>(null);
  const [workerStatus, setWorkerStatus] = useState<WorkerGatewayStatus | null>(null);
  const [isCheckingWorker, setIsCheckingWorker] = useState(false);

  const checkGatewayHealth = async (customEndpoint?: string) => {
    setIsCheckingWorker(true);
    try {
      const status = await fetchWorkerGatewayStatus(customEndpoint);
      setWorkerStatus(status);
    } finally {
      setIsCheckingWorker(false);
    }
  };

  // Restore worker url, admin email, provider & logs
  useEffect(() => {
    try {
      const wUrl = getCustomWorkerUrl();
      setWorkerUrlInput(wUrl);
      setAdminAlertEmailInput(getAdminNotificationEmail());
      setEmailLogs(getEmailDeliveryLogs());
      const pConfig = getEmailProviderConfig();
      setEmailProvider((pConfig.provider as any) || 'gmail');
      setEmailApiKeyInput(pConfig.apiKey);
      setGmailUserInput(pConfig.gmailUser);
      setGmailPassInput(pConfig.gmailPass);
      checkGatewayHealth(wUrl);
    } catch (e) {
      // ignore
    }
  }, []);

  const handleSaveEmailCredentials = () => {
    saveEmailProviderConfig({
      provider: emailProvider,
      apiKey: emailApiKeyInput,
      gmailUser: gmailUserInput,
      gmailPass: gmailPassInput,
    });
    setProviderSaved(true);
    setTimeout(() => setProviderSaved(false), 2500);
  };

  const isAdmin = isAuthenticated && user?.role === 'admin';

  // Maintenance handlers
  const openMaintenanceModal = (inst: Instrument) => {
    setEditingInstrument(inst);
    setMaintenanceDateInput(inst.maintenanceDate || new Date().toLocaleDateString('en-GB'));
    setMaintenanceReasonInput(
      inst.maintenanceReason || 'Scheduled calibration and preventative maintenance.'
    );
    setCalibrationDueDateInput(inst.calibrationDueDate || '2026-12-31');
  };

  const handleSaveCondition = () => {
    if (!editingInstrument) return;
    const newCondition: InstrumentCondition =
      editingInstrument.condition === 'Working' ? 'Not Working' : 'Working';

    toggleCondition(
      editingInstrument.sNo,
      newCondition,
      maintenanceDateInput,
      maintenanceReasonInput
    );
    if (calibrationDueDateInput) {
      updateInstrumentCalibration(editingInstrument.sNo, calibrationDueDateInput);
    }
    setEditingInstrument(null);
  };

  const handleQuickToggle = (inst: Instrument) => {
    if (inst.condition === 'Working') {
      openMaintenanceModal(inst);
    } else {
      toggleCondition(inst.sNo, 'Working');
    }
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingTicket) return;
    resolveIncidentTicket(resolvingTicket.id, resolutionNotesInput.trim() || 'Inspected and certified operational by Directorate engineer.');
    setResolvingTicket(null);
    setResolutionNotesInput('');
  };

  const handleToggleCooldown = (email: string) => {
    const currentlyInCooldown = isUserInCooldown(email);
    setCooldownForEmail(email, !currentlyInCooldown);
    setCooldownSuccessMsg(
      !currentlyInCooldown
        ? `7-Day Administrative Cooldown Applied to ${email}.`
        : `Cooldown Lifted for ${email}. Requisition privileges restored.`
    );
    setTimeout(() => setCooldownSuccessMsg(null), 3000);
  };

  // SMTP Settings
  const handleSaveWorkerUrl = () => {
    setCustomWorkerUrl(workerUrlInput.trim());
    setWorkerUrlSaved(true);
    setTimeout(() => setWorkerUrlSaved(false), 2500);
  };

  const handleSendTestEmail = async () => {
    const target = testRecipientEmail.trim() || user?.email || 'admin.superintendent@gmail.com';
    setIsSendingTest(true);
    setTestMailStatus(null);

    const sampleBooking: Booking = {
      id: 'test-admin-' + Date.now(),
      bookingRef: 'SRIIF-TEST-ADMIN',
      instrumentId: 3,
      instrumentName: 'Nano Spectrophotometer',
      productCode: 'IMPLEN-ANALYTICAL',
      bookingDate: tomorrowStr,
      slotId: 'slot-1',
      slotLabel: '09:00 – 11:00',
      researcherName: user?.name || 'Dr. K. Rajasekaran',
      department: user?.department || 'Central Directorate',
      contactEmail: target,
      contactPhone: '+91 94440 12345',
      experimentPurpose: 'SMTP Verification and Form 404 HTML Pass Dispatch Check',
      safetyAcknowledged: true,
      createdAt: new Date().toISOString(),
    };

    const sampleInstrument = instruments[2] || instruments[0];

    const sampleIncident: IncidentTicket = {
      id: 'inc-test-' + Date.now(),
      bookingId: sampleBooking.id,
      bookingRef: sampleBooking.bookingRef,
      instrumentId: sampleInstrument?.sNo || 1,
      instrumentName: sampleInstrument?.name || 'Automated Sample Apparatus',
      scholarName: sampleBooking.researcherName,
      scholarEmail: sampleBooking.contactEmail,
      scholarId: 'JRF-2026-44',
      department: sampleBooking.department,
      dateLogged: todayStr,
      incidentNotes: 'Automated test alert: Optical sensor signal fluctuation reported.',
      status: 'Open',
    };

    try {
      let res: EmailDispatchResult;
      if (testActionType === 'registration_otp') {
        res = await sendRegistrationOtpEmail(sampleBooking.researcherName, target, '849201');
      } else if (testActionType === 'booking_otp') {
        res = await sendBookingOtpEmail(sampleBooking.researcherName, target, sampleInstrument?.name || 'Apparatus', '09:00 – 11:00', tomorrowStr, '492810');
      } else if (testActionType === 'incident_alert') {
        res = await sendIncidentAlertEmail(sampleIncident, sampleInstrument);
      } else if (testActionType === 'booking_cancellation') {
        res = await sendBookingCancellationEmail(sampleBooking);
      } else {
        res = await sendBookingConfirmationEmail(sampleBooking, sampleInstrument);
      }

      setTestMailStatus(res.message);
      setEmailLogs(getEmailDeliveryLogs());
    } catch (e: any) {
      setTestMailStatus('Failed: ' + (e?.message || 'SMTP network timeout'));
    } finally {
      setIsSendingTest(false);
    }
  };

  const filtered = instruments.filter((i) => {
    if (statusFilter !== 'ALL' && i.condition !== statusFilter) return false;
    if (filterSearch.trim()) {
      const q = filterSearch.toLowerCase().trim();
      return (
        i.name.toLowerCase().includes(q) ||
        i.company.toLowerCase().includes(q) ||
        i.productCode.toLowerCase().includes(q) ||
        i.labLocation.toLowerCase().includes(q) ||
        String(i.sNo).includes(q)
      );
    }
    return true;
  });

  const operationalCount = instruments.filter((i) => i.condition === 'Working').length;
  const maintenanceCount = instruments.filter((i) => i.condition === 'Not Working').length;

  const tomorrowBookings = bookings.filter((b) => b.bookingDate === tomorrowStr);
  const openIncidents = incidentTickets.filter((t) => t.status === 'Open');

  const activeInLabCount = visitLogs.filter((l) => l.status === 'ACTIVE IN LAB').length;
  const todaysCompletedCount = visitLogs.filter(
    (l) => l.visitDate === todayStr && l.status === 'COMPLETED'
  ).length;

  // -------------------------------------------------------------
  // ACCESS GATE: IF NOT AUTHENTICATED AS FACILITY ADMIN
  // -------------------------------------------------------------
  if (!isAdmin) {
    return (
      <div className="bg-white min-h-[75vh] font-satoshi max-w-4xl mx-auto px-4 py-8">
        <div className="border border-[#d3dde8] rounded-3xl p-6 sm:p-12 bg-[#f8f9fa] shadow-sm relative overflow-hidden text-center">
          <div className="inline-flex items-center gap-2 border border-[#d3dde8] bg-white px-3.5 py-1 rounded-full text-xs font-mono-code font-bold uppercase tracking-wider mb-4 shadow-xs">
            <Lock className="w-3.5 h-3.5 text-[#c0202a]" />
            <span>RESTRICTED DIRECTORATE ACCESS GATE</span>
          </div>

          <h1 className="font-anton text-4xl sm:text-5xl uppercase tracking-tight text-[#0a1630] leading-tight">
            Superintendent Authorization Required<span className="text-[#3d7fd6]">.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#0a1630]/70 mt-2 mb-8 font-satoshi max-w-xl mx-auto leading-relaxed">
            This module contains executive administrative controls governing equipment operational states, post-session incident resolution, time-warp simulations, and institutional PDF audit reports.
          </p>

          <div className="max-w-md mx-auto space-y-3">
            <div className="p-4 bg-white border border-[#d3dde8] rounded-2xl text-left space-y-2 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#0a1630]/60">
                  DESIGNATED CHIEF SUPERINTENDENT
                </span>
                <span className="text-[9px] font-mono-code font-bold bg-[#c0202a]/10 text-[#c0202a] px-2 py-0.5 rounded-full border border-[#c0202a]/20">
                  DIR-SRIIF-01
                </span>
              </div>
              <div className="font-anton text-lg uppercase text-[#0a1630]">
                Dr. K. Rajasekaran
              </div>
              <div className="text-xs text-[#0a1630]/70 font-satoshi">
                Central Research Instrumentation Directorate • BioNEST Block Suite 201
              </div>
              <div className="text-[11px] font-mono-code text-[#0a1630]/50">
                admin.superintendent@gmail.com
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => openAuthModal('admin')}
                className="w-full py-3.5 bg-[#0a1630] text-[#3d7fd6] hover:bg-neutral-800 rounded-xl font-anton text-sm uppercase tracking-wider transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4 text-[#3d7fd6]" />
                <span>Authenticate Directorate Credentials &rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // AUTHENTICATED CHIEF SUPERINTENDENT DIRECTORATE PORTAL
  // -------------------------------------------------------------
  return (
    <div className="bg-white min-h-[80vh] font-satoshi max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* 1. Superintendent Verified Identity Card */}
      <div className="border border-[#d3dde8] rounded-3xl p-6 bg-[#f8f9fa] shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0a1630] text-[#3d7fd6] flex items-center justify-center font-anton text-2xl uppercase shrink-0 shadow-xs border border-[#3d7fd6]/40">
              {user.name[0]}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#c0202a] text-white px-2.5 py-0.5 rounded-md">
                  SUPERINTENDENT ACCESS: ACTIVE
                </span>
                <span className="font-mono-code text-xs text-[#0a1630] bg-white border border-[#d3dde8] px-2.5 py-0.5 rounded-md font-semibold">
                  EMP-ID: {user.scholarId || 'DIR-SRIIF-01'}
                </span>
                <span className="font-mono-code text-xs text-[#009767] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md font-semibold">
                  {user.accessLevel || 'Level 5 Unrestricted'}
                </span>
              </div>

              <h2 className="font-anton text-3xl sm:text-4xl uppercase tracking-tight text-[#0a1630] leading-tight">
                {user.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#0a1630]/70 font-satoshi">
                {user.title || 'Facility Director'} &nbsp;•&nbsp; {user.department} &nbsp;•&nbsp; {user.officeLocation || 'Directorate Suite 201'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start lg:self-auto flex-wrap">
            <button
              onClick={() => setIsResetConfirmModalOpen(true)}
              className="px-3.5 py-2 text-xs font-anton uppercase tracking-wider bg-red-50 text-[#c0202a] border border-[#c0202a]/30 hover:bg-[#c0202a] hover:text-white rounded-xl transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset State</span>
            </button>

            <button
              onClick={logout}
              className="px-4 py-2 text-xs font-anton uppercase tracking-wider bg-[#0a1630] text-white hover:bg-neutral-800 rounded-xl transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-white" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Cooldown feedback banner */}
        {cooldownSuccessMsg && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-[#009767] rounded-xl text-xs font-mono-code font-bold">
            {cooldownSuccessMsg}
          </div>
        )}

        {/* Live Lab Entry / Exit Responses Feed (Directly Visible on Admin Page) */}
        <div className="mt-5 rounded-2xl bg-white border-2 border-[#0a1630]/15 overflow-hidden shadow-xs">
          <div className="px-4 py-3 bg-[#eef4fb] border-b border-[#d3dde8] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-anton uppercase tracking-wider text-[#0a1630] text-sm">
                Live Lab Check-In &amp; Check-Out Responses ({visitLogs.length})
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-[#009767]/30 text-[#009767] font-mono-code font-bold">
                Active in Lab: {activeInLabCount}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#d3dde8] text-[#1b60b1] font-mono-code font-bold">
                Completed Today: {todaysCompletedCount}
              </span>
              {unresolvedFlagsCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-red-50 border border-[#c0202a]/35 text-[#c0202a] font-mono-code font-bold">
                  Compliance Alerts: {unresolvedFlagsCount}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void refreshVisitLogsFromCloud()}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#d3dde8] hover:bg-[#0a1630] hover:text-white text-[#0a1630] text-[11px] font-anton uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refresh Logs</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('labqr')}
                className="px-3.5 py-1.5 rounded-xl bg-[#1b60b1] hover:bg-[#0a1630] text-white text-[11px] font-anton uppercase tracking-wider transition-colors cursor-pointer"
              >
                QR Manager &amp; PDF Register &rarr;
              </button>
            </div>
          </div>

          {!isVisitCloudSynced && (
            <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-[11px] text-amber-900 font-satoshi flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>Local Browser Sync Mode:</strong> Logs checked in on this browser appear live below automatically. To sync check-ins/check-outs across <strong>different phones/computers</strong>, ensure <code className="font-mono-code font-bold">SUPABASE_URL</code> &amp; <code className="font-mono-code font-bold">SUPABASE_KEY</code> are set in Cloudflare Worker Variables.
              </span>
            </div>
          )}

          {visitLogs.length === 0 ? (
            <div className="px-4 py-5 text-center text-xs text-[#62748e]">
              No digital Lab Gate QR Check-In / Check-Out entries recorded yet on this browser/cloud store. Visitors appear here live as soon as they scan in.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[260px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#f8fafc] sticky top-0 border-b border-[#d3dde8] text-[10px] font-mono-code uppercase text-[#62748e]">
                  <tr>
                    <th className="py-2 px-4">Visitor / Scholar</th>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Purpose / Booking</th>
                    <th className="py-2 px-3">Check-In Time</th>
                    <th className="py-2 px-3">Check-Out Time</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-4">Live Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d3dde8]/60">
                  {visitLogs.slice(0, 10).map((log) => (
                    <tr key={log.id} className="hover:bg-[#f8fafc]">
                      <td className="py-2.5 px-4">
                        <span className="font-bold text-[#0a1630]">{log.visitorName}</span>
                        <span className="ml-1.5 font-mono-code text-[10px] text-[#1b60b1]">
                          ({log.uniqueId})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono-code text-[11px] whitespace-nowrap">
                        {log.visitDate}
                      </td>
                      <td className="py-2.5 px-3 text-[#0a1630] max-w-[220px] truncate" title={log.purpose}>
                        {log.purpose}
                      </td>
                      <td className="py-2.5 px-3 font-mono-code font-bold text-[#009767] whitespace-nowrap">
                        {log.checkInTime || '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono-code font-bold text-[#1b60b1] whitespace-nowrap">
                        {log.checkOutTime || (log.status === 'ACTIVE IN LAB' ? 'In Lab...' : '—')}
                      </td>
                      <td className="py-2.5 px-3 font-mono-code whitespace-nowrap">
                        {formatDurationMinutes(log.totalDurationMinutes)}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-anton uppercase tracking-wider ${
                            log.status.startsWith('FLAGGED')
                              ? 'bg-red-50 text-[#c0202a] border border-[#c0202a]/35'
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

        {/* Navigation Tabs - High Contrast (QA-17, QA-18 Fix) */}
        <div className="mt-6 flex border border-[#d3dde8] rounded-2xl bg-white p-1.5 overflow-x-auto gap-1">
          {[
            { id: 'instruments', label: `1. Fleet (${instruments.length})` },
            { id: 'incidents', label: `2. Incidents (${openIncidents.length})` },
            { id: 'bookings', label: `3. Bookings (${bookings.length})` },
            { id: 'timewarp', label: `4. Time-Warp (${virtualDaysOffset !== 0 ? `+${virtualDaysOffset}d` : 'Real-Time'})` },
            { id: 'archival', label: '5. Archival PDF' },
            { id: 'database', label: `6. Cloud DB (${isCloudConnected ? 'Connected' : 'Local'})` },
            { id: 'smtp', label: '7. SMTP Gateway' },
            { id: 'registry', label: '8. Roster' },
            {
              id: 'labqr',
              label:
                unresolvedFlagsCount > 0
                  ? `9. Lab QR & Visitors (${unresolvedFlagsCount} Alerts)`
                  : '9. Lab QR & Visitors',
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-3 text-xs font-anton uppercase tracking-wider rounded-xl transition-all text-center whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#0a1630] text-white shadow-xs font-bold ring-1 ring-[#0a1630]'
                  : 'text-[#0a1630]/70 hover:bg-neutral-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Styled In-App Reset State Confirmation Modal (QA-22 Fix) */}
      {isResetConfirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
          <div className="bg-white border-2 border-[#0a1630] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#c0202a] flex items-center justify-center border border-red-200">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
                Confirm Factory State Reset
              </h3>
              <p className="text-xs text-[#0a1630]/70 mt-1.5 leading-relaxed">
                This administrative action will reset all apparatus telemetry, bookings, cooldowns, and maintenance records back to factory defaults.
              </p>
            </div>
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setIsResetConfirmModalOpen(false)}
                className="flex-1 py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-[#0a1630] font-anton text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setIsResetConfirmModalOpen(false);
                }}
                className="flex-1 py-2.5 px-4 bg-[#c0202a] hover:bg-red-700 text-white font-anton text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer"
              >
                Reset State
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: FLEET OPERATIONAL OVERRIDES & CALIBRATION TRACKER */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'instruments' && (
        <div className="py-2 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-anton text-xl sm:text-2xl uppercase text-[#0a1630]">
                Fleet Operations & Health Overrides ({filtered.length}/{instruments.length})
              </h3>
              <p className="text-xs text-[#0a1630]/60 font-satoshi">
                Manage operational states, downtime records, and calibration dates in compact viewport view.
              </p>
            </div>

            {/* Quick Status Filters & Search */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center bg-[#f8f9fa] border border-[#d3dde8] rounded-xl p-1 text-[11px] font-mono-code font-bold">
                <button
                  type="button"
                  onClick={() => setStatusFilter('ALL')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    statusFilter === 'ALL'
                      ? 'bg-[#0a1630] text-[#3d7fd6] shadow-xs'
                      : 'text-[#0a1630]/60 hover:text-[#0a1630]'
                  }`}
                >
                  All ({instruments.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('Working')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    statusFilter === 'Working'
                      ? 'bg-[#009767] text-white shadow-xs'
                      : 'text-[#009767] hover:bg-emerald-50'
                  }`}
                >
                  Operational ({operationalCount})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('Not Working')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    statusFilter === 'Not Working'
                      ? 'bg-[#c0202a] text-white shadow-xs'
                      : 'text-[#c0202a] hover:bg-red-50'
                  }`}
                >
                  Hold ({maintenanceCount})
                </button>
              </div>

              <div className="w-full sm:w-64 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#0a1630]/40">
                  <Search className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  placeholder="Search apparatus..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl text-xs font-satoshi text-[#0a1630] focus:outline-none focus:border-[#0a1630]"
                />
              </div>
            </div>
          </div>

          {/* Viewport-Contained Scrollable Table with Sticky Header */}
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto border border-[#d3dde8] rounded-2xl bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-xs font-satoshi">
              <thead className="sticky top-0 z-10 bg-[#f8f9fa] border-b border-[#d3dde8] shadow-xs">
                <tr className="text-[10px] font-mono-code uppercase tracking-wider text-[#0a1630]/80">
                  <th className="py-2.5 px-3 w-12 text-center">#</th>
                  <th className="py-2.5 px-4 min-w-[200px]">Apparatus & Maker</th>
                  <th className="py-2.5 px-3 min-w-[130px]">Status & PM</th>
                  <th className="py-2.5 px-3 min-w-[180px]">Maintenance Log</th>
                  <th className="py-2.5 px-3 min-w-[120px] text-right">Directorate Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0a1630]/10">
                {filtered.map((inst) => {
                  const isWorking = inst.condition === 'Working';
                  const isCalibDue = inst.calibrationDueDate && inst.calibrationDueDate < todayStr;

                  return (
                    <tr
                      key={inst.sNo}
                      className={`hover:bg-[#f8f9fa] transition-colors ${
                        !isWorking ? 'bg-red-50/20' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3 text-center font-mono-code font-bold text-[#0a1630]/60">
                        {String(inst.sNo).padStart(2, '0')}
                      </td>

                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-anton uppercase text-sm text-[#0a1630] leading-tight">
                            {inst.name}
                          </span>
                          {inst.productCode && inst.productCode !== 'N/A' && (
                            <span className="font-mono-code text-[9px] font-bold bg-[#0a1630] text-[#3d7fd6] px-1.5 py-0.5 rounded-xs">
                              {inst.productCode}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#0a1630]/60 font-satoshi mt-0.5">
                          <span className="font-semibold text-[#0a1630]/80">{inst.company}</span>
                          &nbsp;•&nbsp;
                          <span>{inst.labLocation}</span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        {isWorking ? (
                          <span className="inline-flex items-center gap-1 text-[#009767] font-mono-code font-bold uppercase text-[9px] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3 h-3" /> Operational
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#c0202a] font-mono-code font-bold uppercase text-[9px] bg-red-50 border border-red-200 px-2 py-0.5 rounded-md">
                            <AlertTriangle className="w-3 h-3" /> Maintenance Hold
                          </span>
                        )}
                        <div className="text-[10px] font-mono-code mt-1 text-[#0a1630]/60">
                          {isCalibDue ? (
                            <span className="text-amber-700 font-bold bg-amber-50 border border-amber-200 px-1 py-0.5 rounded text-[9px]">
                              Due: {inst.calibrationDueDate}
                            </span>
                          ) : (
                            <span>Due: {inst.calibrationDueDate || '2026-12-31'}</span>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        {inst.maintenanceDate ? (
                          <div className="max-w-xs">
                            <span className="font-mono-code font-bold text-[#c0202a] text-[10px] block">
                              Down Since: {inst.maintenanceDate}
                            </span>
                            <span className="text-[11px] text-neutral-600 italic line-clamp-1" title={inst.maintenanceReason}>
                              {inst.maintenanceReason}
                            </span>
                          </div>
                        ) : (
                          <span className="text-neutral-400 font-mono-code text-[10px]">
                            Operational; zero faults logged.
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openMaintenanceModal(inst)}
                            className="p-1.5 text-[#0a1630]/60 hover:text-[#0a1630] hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit PM & Calibration"
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleQuickToggle(inst)}
                            className={`py-1 px-2.5 text-[10px] font-anton uppercase tracking-wider rounded-lg transition-all shadow-xs cursor-pointer ${
                              isWorking
                                ? 'bg-red-50 text-[#c0202a] border border-[#c0202a]/30 hover:bg-[#c0202a] hover:text-white'
                                : 'bg-emerald-50 text-[#009767] border border-[#009767]/30 hover:bg-[#009767] hover:text-white'
                            }`}
                          >
                            {isWorking ? 'Hold' : 'Restore'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: POST-SESSION INCIDENT QUEUE & SCHOLAR GOVERNANCE */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'incidents' && (
        <div className="py-2 space-y-6">
          <div>
            <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
              Post-Session Hardware Incident Queue & Scholar Governance
            </h3>
            <p className="text-xs text-[#0a1630]/60 font-satoshi">
              Review scholar-declared hardware faults, resolve maintenance tickets, and enforce 7-day administrative cooldowns for SOP non-compliance.
            </p>
          </div>

          {/* Incident Tickets */}
          <div className="space-y-3">
            <h4 className="font-anton text-lg uppercase text-[#0a1630]">
              Active Incident Tickets ({incidentTickets.length})
            </h4>

            {incidentTickets.length === 0 ? (
              <div className="p-8 text-center bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl text-xs font-mono-code text-[#0a1630]/60">
                Zero open incident tickets. All analytical instruments running smoothly.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incidentTickets.map((ticket) => {
                  const isResolved = ticket.status === 'Resolved';
                  const inCooldown = isUserInCooldown(ticket.scholarEmail);

                  return (
                    <div
                      key={ticket.id}
                      className="p-5 bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl flex flex-col justify-between shadow-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono-code font-bold text-xs bg-white border border-[#d3dde8] px-2.5 py-0.5 rounded-md">
                            Ref: {ticket.bookingRef}
                          </span>
                          <span
                            className={`font-mono-code text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                              isResolved
                                ? 'bg-emerald-50 border-emerald-200 text-[#009767]'
                                : 'bg-red-50 border-red-200 text-[#c0202a]'
                            }`}
                          >
                            {ticket.status}
                          </span>
                        </div>

                        <h5 className="font-anton text-lg uppercase text-[#0a1630]">
                          {ticket.instrumentName}
                        </h5>
                        <div className="text-xs text-[#0a1630]/70 font-satoshi mt-0.5">
                          Reported by: <strong>{ticket.scholarName}</strong> ({ticket.department})
                        </div>

                        <div className="mt-3 p-3 bg-white border border-[#d3dde8] rounded-xl text-xs font-satoshi text-red-800 bg-red-50/50">
                          <strong>Fault Details:</strong> {ticket.incidentNotes}
                        </div>

                        {ticket.resolutionNotes && (
                          <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-satoshi">
                            <strong>Superintendent Resolution:</strong> {ticket.resolutionNotes}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#d3dde8] flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleCooldown(ticket.scholarEmail)}
                            className={`px-3 py-1.5 text-xs font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer ${
                              inCooldown
                                ? 'bg-emerald-50 text-[#009767] border border-emerald-300'
                                : 'bg-red-50 text-[#c0202a] border border-red-300 hover:bg-[#c0202a] hover:text-white'
                            }`}
                          >
                            {inCooldown ? 'Lift Cooldown' : 'Apply 7-Day Hold'}
                          </button>
                        </div>

                        {!isResolved && (
                          <button
                            onClick={() => setResolvingTicket(ticket)}
                            className="px-3.5 py-1.5 bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white text-xs font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer"
                          >
                            Sign-Off & Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: MASTER BOOKINGS & SUPERINTENDENT REVOCATION ROSTER */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'bookings' && (
        <div className="py-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
                Master Requisitions & Superintendent Revocation Roster ({bookings.length})
              </h3>
              <p className="text-xs text-[#0a1630]/60 font-satoshi">
                Full authority to audit, verify check-out statuses, mark no-shows, or revoke any slot allocation.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto border border-[#d3dde8] rounded-2xl bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-xs font-satoshi">
              <thead className="sticky top-0 z-10 bg-[#f8f9fa] border-b border-[#d3dde8] shadow-xs">
                <tr className="bg-[#f8f9fa] text-[11px] font-mono-code uppercase tracking-wider text-[#0a1630]/80">
                  <th className="py-3 px-3">PASS REF</th>
                  <th className="py-3 px-3">DATE & SLOT</th>
                  <th className="py-3 px-3 min-w-[180px]">APPARATUS</th>
                  <th className="py-3 px-3 min-w-[160px]">RESEARCH SCHOLAR</th>
                  <th className="py-3 px-3 min-w-[140px]">DEPARTMENT</th>
                  <th className="py-3 px-3 text-center">CHECK-OUT</th>
                  <th className="py-3 px-3 text-center min-w-[120px]">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0a1630]/10">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#f8f9fa] transition-colors">
                    <td className="py-3 px-3 font-mono-code font-bold text-[#0a1630]">
                      {b.bookingRef}
                    </td>
                    <td className="py-3 px-3 font-mono-code">
                      {b.bookingDate} <br />
                      <span className="text-[10px] text-[#0a1630]/60">{b.slotLabel}</span>
                    </td>
                    <td className="py-3 px-3 font-bold text-[#0a1630]">
                      {b.instrumentName}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-medium text-[#0a1630]">{b.researcherName}</span>
                      <span className="block text-[10px] font-mono-code text-[#0a1630]/60">{b.contactEmail}</span>
                    </td>
                    <td className="py-3 px-3 text-[#0a1630]/80">
                      {b.department}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono-code font-bold uppercase border ${
                          b.checkOutStatus === 'Incident'
                            ? 'bg-red-50 border-red-200 text-[#c0202a]'
                            : b.checkOutStatus === 'Completed'
                            ? 'bg-emerald-50 border-emerald-200 text-[#009767]'
                            : b.checkOutStatus === 'No-Show'
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : 'bg-neutral-100 border-neutral-200 text-neutral-600'
                        }`}
                      >
                        {b.checkOutStatus || 'Reserved'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center space-x-1 whitespace-nowrap">
                      {(b.checkOutStatus === 'Reserved' || !b.checkOutStatus) && (
                        <button
                          onClick={() => markBookingNoShow(b.id)}
                          className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 rounded-lg text-[10px] font-mono-code uppercase cursor-pointer"
                          title="Mark Scholar as No-Show"
                        >
                          No-Show
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (window.confirm(`Directorate Revocation: Cancel reservation ${b.bookingRef} for ${b.instrumentName}?`)) {
                            cancelBooking(b.id);
                          }
                        }}
                        className="px-2 py-1 bg-red-50 text-[#c0202a] border border-red-200 hover:bg-red-600 hover:text-white rounded-lg text-[10px] font-mono-code uppercase cursor-pointer"
                        title="Revoke Slot"
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: VIRTUAL TIME-WARP ENGINE */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'timewarp' && (
        <div className="py-2 max-w-4xl space-y-6">
          <div className="border border-[#3d7fd6]/40 bg-[#0a1630] text-white p-6 sm:p-8 rounded-3xl shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-[#3d7fd6]" />
              <span className="font-anton text-sm uppercase tracking-wider text-[#3d7fd6]">
                SIMULATED ROLLING CLOCK (TESTING STRICT 24-HOUR ADVANCE POLICY)
              </span>
            </div>

            <p className="text-sm text-[#d3dde8] leading-relaxed font-satoshi mb-6">
              Because the SRIIF portal strictly enforces that bookings can ONLY be made for <strong>Tomorrow ({tomorrowFormatted})</strong>, this time-warp engine allows facility superintendents to advance time forward to verify that past bookings expire automatically and new slots unlock properly.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono-code mb-6">
              <div className="bg-white/10 p-4 rounded-xl border border-white/10">
                <span className="text-neutral-400 block mb-1">Simulated Current Date:</span>
                <span className="text-xl font-anton text-[#3d7fd6]">{todayStr}</span>
                <span className="text-neutral-400 block text-[11px] mt-1">
                  Virtual offset: +{virtualDaysOffset} day(s)
                </span>
              </div>
              <div className="bg-white/10 p-4 rounded-xl border border-white/10">
                <span className="text-neutral-400 block mb-1">Active Booking Horizon:</span>
                <span className="text-xl font-anton text-white">{tomorrowFormatted}</span>
                <span className="text-neutral-400 block text-[11px] mt-1">
                  Strict Day-Prior Atomic Window
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 1)}
                className="px-5 py-2.5 bg-[#1b60b1] text-white hover:bg-[#3d7fd6] hover:text-white font-anton text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer"
              >
                Advance +1 Day
              </button>
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 7)}
                className="px-5 py-2.5 bg-white text-[#0a1630] hover:bg-neutral-100 font-anton text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer"
              >
                Advance +1 Week
              </button>
              {virtualDaysOffset !== 0 && (
                <button
                  onClick={() => resetVirtualDate()}
                  className="px-5 py-2.5 bg-red-600 text-white hover:bg-red-700 font-anton text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Real Time</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 5: ARCHIVAL USAGE LEDGER PDF GENERATOR */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'archival' && (
        <div className="py-2">
          <ArchivalLedgerGenerator />
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 6: SUPABASE CLOUD DATABASE CONFIGURATION & REALTIME SYNC */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'database' && (
        <div className="py-2 max-w-4xl space-y-6">
          <div className="border border-[#d3dde8] rounded-3xl p-6 bg-[#f8f9fa] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
                    Supabase PostgreSQL Cloud Backend
                  </h3>
                  {isCloudConnected ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-code font-bold uppercase tracking-wider bg-emerald-100 text-[#009767] border border-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-[#009767] animate-pulse"></span>
                      Cloud Connected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-code font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      Local Storage Mode
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#0a1630]/70 font-satoshi">
                  Connect your Supabase project to store apparatus statuses, reservations, post-session reports, and incident tickets in a central PostgreSQL database with real-time screen synchronization.
                </p>
              </div>

              <div className="shrink-0 flex gap-2">
                <button
                  type="button"
                  onClick={refreshCloudData}
                  disabled={!isCloudConnected}
                  className="px-3.5 py-2 border border-[#d3dde8] bg-white hover:bg-[#F0EFEA] text-[#0a1630] rounded-xl text-xs font-anton uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Status message */}
            {supabaseStatusMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-mono-code font-semibold flex items-center gap-2 ${
                  supabaseStatusMsg.type === 'success'
                    ? 'bg-emerald-50 text-[#009767] border border-emerald-200'
                    : supabaseStatusMsg.type === 'error'
                    ? 'bg-red-50 text-[#c0202a] border border-red-200'
                    : 'bg-blue-50 text-blue-800 border border-blue-200'
                }`}
              >
                {supabaseStatusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-[#009767]" />}
                {supabaseStatusMsg.type === 'error' && <AlertTriangle className="w-4 h-4 shrink-0 text-[#c0202a]" />}
                {supabaseStatusMsg.type === 'info' && <Info className="w-4 h-4 shrink-0 text-blue-600" />}
                <span>{supabaseStatusMsg.text}</span>
              </div>
            )}

            {/* Secure DB Proxy Architecture Info Box (Zero Browser Exposure) */}
            <div className="space-y-4 pt-2">
              <div className="p-4 bg-white border border-[#d3dde8] rounded-2xl space-y-2 text-xs font-satoshi">
                <div className="font-mono-code font-bold uppercase text-[#0a1630] flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#009767]" />
                  <span>Encrypted Server-Side Proxy Active (Zero Network Leaks)</span>
                </div>
                <p className="text-[#0a1630]/75 leading-relaxed">
                  For institutional security, database URLs and publishable keys are never embedded in browser JavaScript or transmitted directly from the client. All database reads and writes route exclusively through your Cloudflare Worker (<code className="bg-[#f8f9fa] px-1 rounded">/api/db</code>) using encrypted Cloudflare Worker Secrets (<code className="bg-[#f8f9fa] px-1 rounded">SUPABASE_URL</code> and <code className="bg-[#f8f9fa] px-1 rounded">SUPABASE_KEY</code>).
                </p>
                <div className="p-2.5 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl font-mono-code text-[11px] text-[#0a1630] space-y-1">
                  <div><strong>Dashboard Setup:</strong> Workers &amp; Pages → <code>sriic-booking-portal</code> → Settings → Variables and Secrets → Add (Type: <strong>Secret</strong>)</div>
                  <div><strong>Secrets:</strong> <code>SUPABASE_URL</code> &amp; <code>SUPABASE_KEY</code> (or <code>npx wrangler secret put SUPABASE_URL</code> &amp; <code>npx wrangler secret put SUPABASE_KEY</code>)</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleConnectSupabase}
                  disabled={isTestingDb}
                  className="px-6 py-2.5 bg-[#0a1630] text-white hover:bg-[#1b60b1] rounded-xl font-anton text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  {isTestingDb ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Checking Secure Proxy...</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4 text-white" />
                      <span>Verify Cloud DB Proxy</span>
                    </>
                  )}
                </button>

                {isCloudConnected && (
                  <button
                    type="button"
                    onClick={handleSyncToSupabase}
                    disabled={isSyncingDb}
                    className="px-5 py-2.5 bg-[#009767] text-white hover:bg-emerald-700 rounded-xl font-anton text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    {isSyncingDb ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Pushing via Proxy...</span>
                      </>
                    ) : (
                      <>
                        <Cloud className="w-4 h-4 text-white" />
                        <span>Push Local Data to Cloud DB</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* SQL Setup Instructions Card */}
          <div className="border border-[#d3dde8] rounded-3xl p-6 bg-white space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-anton text-lg uppercase text-[#0a1630]">
                  Supabase Database Schema Setup (1-Click SQL)
                </h4>
                <p className="text-xs text-[#0a1630]/70 font-satoshi">
                  Create your PostgreSQL tables in your database SQL Editor, paste this schema, and click <strong>Run</strong>.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopySql}
                className="px-4 py-2 bg-[#0a1630] text-[#3d7fd6] hover:bg-black rounded-xl font-anton text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#3d7fd6]" />
                    <span>Copy SQL Schema</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 bg-[#0a1630] text-white rounded-2xl overflow-x-auto text-[11px] font-mono-code leading-relaxed max-h-56">
              <pre className="text-[#d3dde8]">
                {`-- Creates instruments, bookings, incident_tickets & cooldowns tables
-- Full schema file available in project root: supabase_schema.sql
CREATE TABLE IF NOT EXISTS public.instruments ( ... );
CREATE TABLE IF NOT EXISTS public.bookings ( ... );
CREATE TABLE IF NOT EXISTS public.incident_tickets ( ... );
CREATE TABLE IF NOT EXISTS public.cooldowns ( ... );

-- Enables real-time synchronization across all researcher screens
ALTER PUBLICATION supabase_realtime ADD TABLE public.instruments, public.bookings, public.incident_tickets;`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 7: SMTP & CLOUDFLARE WORKER GATEWAY */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'smtp' && (
        <div className="py-2 max-w-4xl space-y-6">
          <div className="border border-[#d3dde8] rounded-3xl p-6 bg-[#f8f9fa] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
                  Cloudflare Worker SMTP Dispatch Gateway
                </h3>
                <p className="text-xs text-[#0a1630]/70 font-satoshi mt-1">
                  Configure your Cloudflare Worker URL and inspect permanent server-side secrets vs browser fallback credentials.
                </p>
              </div>
              <button
                type="button"
                onClick={() => checkGatewayHealth(workerUrlInput)}
                disabled={isCheckingWorker}
                className="px-3.5 py-2 bg-white border border-[#d3dde8] hover:border-[#0a1630] text-[#0a1630] rounded-xl font-mono-code text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer shrink-0 self-start"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isCheckingWorker ? 'animate-spin' : ''}`} />
                <span>{isCheckingWorker ? 'Checking...' : 'Check Server Status'}</span>
              </button>
            </div>

            {/* Live Server Secret Diagnostic Banner */}
            {workerStatus?.gatewayStatus?.senderConfigured ? (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs font-satoshi text-emerald-900 space-y-1">
                <div className="font-mono-code font-bold uppercase text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#009767]" />
                  <span>PERMANENT CLOUDFLARE SERVER SECRETS ACTIVE</span>
                </div>
                <p className="text-emerald-800/90 leading-relaxed">
                  Your Cloudflare Worker stores active server-side credentials (<strong>{workerStatus.gatewayStatus.senderPreview}</strong>). Emails work across all devices, browsers, and scholars without resetting daily.
                </p>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-xs font-satoshi text-amber-950 space-y-2">
                <div className="font-mono-code font-bold uppercase text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>CLOUDFLARE SERVER SECRETS NOT SET — BROWSER-ONLY FALLBACK ACTIVE</span>
                </div>
                <p className="text-amber-900 leading-relaxed">
                  <strong>Why credentials keep resetting:</strong> Saving Gmail/API credentials in the form below stores them only inside this browser&apos;s <code className="bg-white/80 px-1 rounded">localStorage</code> (cleared if cache clears, or on other browsers/devices). Set them permanently on Cloudflare Secrets once so every user can receive OTPs automatically:
                </p>
                <div className="p-2.5 bg-white/90 border border-amber-200 rounded-xl font-mono-code text-[11px] text-[#0a1630] space-y-1">
                  <div><strong>Dashboard:</strong> Workers &amp; Pages → <code>sriic-booking-portal</code> → Settings → Variables and Secrets → Add (Type: <strong>Secret</strong>)</div>
                  <div><strong>Add Keys:</strong> <code>GMAIL_USER</code> (your Gmail) &amp; <code>GMAIL_APP_PASSWORD</code> (16-char App Password)</div>
                  <div><strong>Or CLI:</strong> <code>npx wrangler secret put GMAIL_USER</code> &amp; <code>npx wrangler secret put GMAIL_APP_PASSWORD</code></div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80">
                Custom Worker Webhook Endpoint:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={workerUrlInput}
                  onChange={(e) => setWorkerUrlInput(e.target.value)}
                  placeholder="https://sriif-booking-emailer.<your-subdomain>.workers.dev"
                  className="flex-1 min-w-0 px-4 py-2 bg-white border border-[#d3dde8] rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#0a1630]"
                />
                <button
                  onClick={handleSaveWorkerUrl}
                  className="px-5 py-2 bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white rounded-xl font-anton text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs shrink-0"
                >
                  {workerUrlSaved ? 'Saved!' : 'Save URL'}
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#d3dde8]">
              <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80">
                Superintendent Incident Alert Recipient (Your Demo Email):
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={adminAlertEmailInput}
                  onChange={(e) => setAdminAlertEmailInput(e.target.value)}
                  placeholder="Enter your personal email to receive incident alerts..."
                  className="flex-1 min-w-0 px-4 py-2 bg-white border border-[#d3dde8] rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#0a1630]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setAdminNotificationEmail(adminAlertEmailInput.trim());
                    setAdminAlertEmailSaved(true);
                    setTimeout(() => setAdminAlertEmailSaved(false), 2500);
                  }}
                  className="px-5 py-2 bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white rounded-xl font-anton text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs shrink-0"
                >
                  {adminAlertEmailSaved ? 'Saved Email!' : 'Save Email'}
                </button>
              </div>
            </div>

            {/* Live Real-Time Email Provider Configuration */}
            <div className="p-4 bg-white border border-[#d3dde8] rounded-2xl space-y-3">
              <div>
                <h4 className="font-anton text-base uppercase text-[#0a1630]">
                  Live Email Gateway Authentication (Inbox Delivery)
                </h4>
                <p className="text-[11px] font-satoshi text-[#0a1630]/60">
                  Select your provider to deliver real-time OTPs, confirmation passes, and incident alerts to recipient inboxes.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'gmail', label: '1. Gmail App Password (Any Recipient)' },
                  { id: 'brevo', label: '2. Brevo API (Free 300/Day)' },
                  { id: 'resend', label: '3. Resend API (3,000/Mo)' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setEmailProvider(p.id as any)}
                    className={`p-2.5 rounded-xl border text-[11px] font-anton uppercase text-left transition-all cursor-pointer ${
                      emailProvider === p.id
                        ? 'bg-[#0a1630] text-white border-[#0a1630] shadow-xs font-bold'
                        : 'bg-neutral-50 text-[#0a1630]/70 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {emailProvider === 'gmail' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/70 mb-1">
                      Your Gmail Address:
                    </label>
                    <input
                      type="email"
                      value={gmailUserInput}
                      onChange={(e) => setGmailUserInput(e.target.value)}
                      placeholder="e.g. yourname@gmail.com"
                      className="w-full px-3 py-2 bg-neutral-50 border border-[#d3dde8] rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#0a1630]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/70 mb-1">
                      16-Character Google App Password:
                    </label>
                    <input
                      type="password"
                      value={gmailPassInput}
                      onChange={(e) => setGmailPassInput(e.target.value)}
                      placeholder="abcd efgh ijkl mnop"
                      className="w-full px-3 py-2 bg-neutral-50 border border-[#d3dde8] rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#0a1630]"
                    />
                    <span className="text-[9px] text-[#0a1630]/50 block mt-0.5">
                      Generate from: <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="underline font-bold text-[#1b60b1]">myaccount.google.com/apppasswords</a>
                    </span>
                  </div>
                </div>
              )}

              {(emailProvider === 'brevo' || emailProvider === 'resend') && (
                <div className="pt-2">
                  <label className="block text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/70 mb-1">
                    {emailProvider === 'brevo' ? 'Brevo API Key (starts with xkeysib-...):' : 'Resend API Key (starts with re_...):'}
                  </label>
                  <input
                    type="password"
                    value={emailApiKeyInput}
                    onChange={(e) => setEmailApiKeyInput(e.target.value)}
                    placeholder={emailProvider === 'brevo' ? 'xkeysib-...' : 're_...'}
                    className="w-full px-3 py-2 bg-neutral-50 border border-[#d3dde8] rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#0a1630]"
                  />
                  <span className="text-[9px] text-[#0a1630]/50 block mt-0.5">
                    {emailProvider === 'brevo'
                      ? 'Free 300 emails/day to any recipient: brevo.com'
                      : 'Free 3,000 emails/month: resend.com'}
                  </span>
                </div>
              )}

              <div className="flex justify-end pt-3 pb-1">
                <button
                  type="button"
                  onClick={handleSaveEmailCredentials}
                  className="px-6 py-2.5 bg-[#0a1630] text-white hover:bg-[#1b60b1] rounded-xl font-anton text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs"
                >
                  {providerSaved ? '✓ Saved Credentials!' : 'Save Email Provider Credentials'}
                </button>
              </div>
            </div>

            {/* Select Action */}
            <div className="space-y-2 pt-3 border-t border-[#d3dde8]">
              <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80">
                Select Dispatch Action to Test:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {[
                  { id: 'booking_confirmation', label: '1. Form 404 Pass' },
                  { id: 'registration_otp', label: '2. Reg OTP' },
                  { id: 'booking_otp', label: '3. Slot OTP' },
                  { id: 'incident_alert', label: '4. Incident Alert' },
                  { id: 'booking_cancellation', label: '5. Cancellation' },
                ].map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setTestActionType(act.id as any)}
                    className={`py-2 px-2 text-[11px] font-anton uppercase tracking-wider rounded-xl transition-all cursor-pointer border text-center ${
                      testActionType === act.id
                        ? 'bg-[#0a1630] text-white border-[#0a1630] shadow-xs font-bold'
                        : 'bg-white text-[#0a1630]/70 border-[#d3dde8] hover:bg-neutral-100'
                    }`}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Test Mail Section */}
            <div className="pt-3 border-t border-[#d3dde8] space-y-3">
              <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80">
                Dispatch Test Notification:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={testRecipientEmail}
                  onChange={(e) => setTestRecipientEmail(e.target.value)}
                  placeholder="Enter recipient Gmail address (e.g. yourname@gmail.com)..."
                  className="flex-1 px-4 py-2 bg-white border border-[#d3dde8] rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#0a1630]"
                />
                <button
                  onClick={handleSendTestEmail}
                  disabled={isSendingTest}
                  className="px-5 py-2 bg-[#1b60b1] text-white hover:bg-[#0a1630] rounded-xl font-anton text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSendingTest ? 'Dispatching...' : `Dispatch ${testActionType.replace('_', ' ')}`}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const sampleInst = instruments[0];
                    setPreviewBooking({
                      id: 'sample-preview',
                      bookingRef: 'SRIIF-TEST-PREVIEW',
                      instrumentId: sampleInst?.sNo || 1,
                      instrumentName: sampleInst?.name || 'High Speed Centrifuge',
                      productCode: sampleInst?.productCode || 'THERMO-CENTRIFUGE',
                      bookingDate: tomorrowStr,
                      slotId: 'slot-1',
                      slotLabel: '09:00 – 11:00',
                      researcherName: user?.name || 'Ananya Sengupta',
                      department: user?.department || 'Biotechnology',
                      contactEmail: testRecipientEmail.trim() || 'scholar.ananya@gmail.com',
                      contactPhone: '+91 98401 22334',
                      experimentPurpose: 'Sample DNA plasmid purification & spectrophotometry',
                      safetyAcknowledged: true,
                      createdAt: new Date().toISOString(),
                    });
                  }}
                  className="px-4 py-2 bg-white hover:bg-neutral-100 text-[#0a1630] border border-[#d3dde8] rounded-xl font-anton text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs shrink-0"
                >
                  Preview HTML Pass
                </button>
              </div>

              {testMailStatus && (
                <div className="p-3 bg-white border border-[#d3dde8] rounded-xl text-xs font-mono-code text-[#0a1630]">
                  {testMailStatus}
                </div>
              )}
            </div>

            {/* Email Dispatch Logs Table */}
            <div className="pt-4 border-t border-[#d3dde8] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-code uppercase font-bold text-[#0a1630]/80">
                  Recent Email Dispatch Logs ({emailLogs.length})
                </span>
                <button
                  type="button"
                  onClick={() => setEmailLogs(getEmailDeliveryLogs())}
                  className="text-[10px] font-mono-code text-[#1b60b1] underline cursor-pointer hover:text-black"
                >
                  Refresh Logs
                </button>
              </div>

              {emailLogs.length === 0 ? (
                <div className="p-4 bg-white border border-[#d3dde8] rounded-2xl text-xs font-mono-code text-[#0a1630]/60 text-center">
                  No emails logged in this session yet. Trigger a test above or book a slot to see live logs.
                </div>
              ) : (
                <div className="overflow-x-auto max-h-56 overflow-y-auto border border-[#d3dde8] rounded-2xl bg-white shadow-xs">
                  <table className="w-full text-left border-collapse text-xs font-satoshi">
                    <thead className="sticky top-0 bg-[#f8f9fa] border-b border-[#d3dde8]">
                      <tr className="text-[10px] font-mono-code uppercase text-[#0a1630]/70">
                        <th className="py-2 px-3">Timestamp</th>
                        <th className="py-2 px-3">Action</th>
                        <th className="py-2 px-3">Recipient</th>
                        <th className="py-2 px-3">Provider</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0a1630]/10 font-mono-code text-[11px]">
                      {emailLogs.slice(0, 15).map((log, idx) => (
                        <tr key={idx} className="hover:bg-neutral-50">
                          <td className="py-2 px-3 text-[#0a1630]/60">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </td>
                          <td className="py-2 px-3 font-bold text-[#0a1630]">
                            {log.action || 'booking_confirmation'}
                          </td>
                          <td className="py-2 px-3 text-[#0a1630]">
                            {log.recipient}
                          </td>
                          <td className="py-2 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                              log.deliveryMethod === 'cloudflare-worker'
                                ? 'bg-emerald-50 text-[#009767] border-emerald-200'
                                : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                            }`}>
                              {log.deliveryMethod}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-[#0a1630]/70 truncate max-w-xs" title={log.message}>
                            {log.message}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 7: AUTHORIZED SCHOLAR & DIRECTORATE REGISTRY */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'registry' && (
        <div className="py-2 space-y-4">
          <div>
            <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
              Institutional Scholar & Directorate Roster ({seedAccounts.length} Verified)
            </h3>
            <p className="text-xs text-[#0a1630]/60 font-satoshi">
              Master registry of researchers, assigned apparatus suites, supervising PIs, and safety clearance levels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {seedAccounts.map((acc) => {
              const inCooldown = isUserInCooldown(acc.email);
              return (
                <div
                  key={acc.id}
                  className="p-5 bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono-code text-[10px] font-bold uppercase bg-white border border-[#d3dde8] px-2 py-0.5 rounded-md">
                        {acc.scholarId}
                      </span>
                      <span
                        className={`font-mono-code text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          acc.role === 'admin'
                            ? 'bg-[#c0202a]/10 text-[#c0202a] border-[#c0202a]/20'
                            : inCooldown
                            ? 'bg-red-50 text-red-700 border-red-300'
                            : 'bg-emerald-50 text-[#009767] border-emerald-200'
                        }`}
                      >
                        {acc.role === 'admin' ? 'Directorate' : inCooldown ? 'Hold Active' : 'Good Standing'}
                      </span>
                    </div>

                    <h4 className="font-anton text-xl uppercase text-[#0a1630]">{acc.name}</h4>
                    <p className="text-xs font-medium text-[#0a1630]/70 mt-0.5">{acc.title}</p>
                    <p className="text-xs text-[#0a1630]/60">{acc.department}</p>

                    <div className="mt-3.5 space-y-1.5 text-[11px] font-satoshi bg-white p-3 rounded-xl border border-[#d3dde8]">
                      <div>
                        <strong>PI:</strong> {acc.supervisingPi || 'Facility Chair'}
                      </div>
                      <div>
                        <strong>Clearance:</strong> {acc.safetyClearance || 'BSL-1'}
                      </div>
                      <div>
                        <strong>Office / Bay:</strong> {acc.officeLocation || 'Main Block'}
                      </div>
                      <div>
                        <strong>Email:</strong> <span className="font-mono-code">{acc.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#d3dde8] flex items-center justify-between gap-2">
                    {acc.role === 'researcher' && (
                      <button
                        onClick={() => handleToggleCooldown(acc.email)}
                        className={`px-3 py-1.5 text-xs font-anton uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                          inCooldown
                            ? 'bg-emerald-50 text-[#009767] border border-emerald-300'
                            : 'bg-red-50 text-[#c0202a] border border-red-200 hover:bg-red-600 hover:text-white'
                        }`}
                      >
                        {inCooldown ? 'Lift Hold' : 'Enforce Hold'}
                      </button>
                    )}

                    <span className="text-[10px] font-mono-code text-[#0a1630]/50 ml-auto font-bold uppercase">
                      {acc.role === 'admin' ? 'Chief Directorate' : 'Verified Scholar'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 9: LAB ENTRY QR MANAGER & DAILY VISITORS REGISTER */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'labqr' && <AdminLabQrVisitorsPanel />}
      {/* ------------------------------------------------------------- */}
      {editingInstrument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
          <div className="bg-white border border-[#d3dde8] rounded-3xl w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 bg-[#0a1630] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#3d7fd6]" />
                <h3 className="font-anton text-xl uppercase text-white">
                  Instrument Operational Status Override
                </h3>
              </div>
              <button
                onClick={() => setEditingInstrument(null)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl space-y-1 text-xs">
                <div>
                  <span className="font-mono-code font-bold uppercase text-[#0a1630]/60">Apparatus:</span>{' '}
                  <span className="font-bold text-[#0a1630]">{editingInstrument.name}</span>
                </div>
                <div>
                  <span className="font-mono-code font-bold uppercase text-[#0a1630]/60">Location:</span>{' '}
                  <span>{editingInstrument.labLocation}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80 mb-1">
                  Downtime Inception Date:
                </label>
                <input
                  type="text"
                  value={maintenanceDateInput}
                  onChange={(e) => setMaintenanceDateInput(e.target.value)}
                  placeholder="DD-MM-YYYY"
                  className="w-full px-3 py-2 border border-[#d3dde8] rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#0a1630]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80 mb-1">
                  Technical Fault Description:
                </label>
                <textarea
                  value={maintenanceReasonInput}
                  onChange={(e) => setMaintenanceReasonInput(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-[#d3dde8] rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#0a1630]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80 mb-1">
                  Next Preventive Maintenance (PM) / Calibration Due:
                </label>
                <input
                  type="date"
                  value={calibrationDueDateInput}
                  onChange={(e) => setCalibrationDueDateInput(e.target.value)}
                  className="w-full px-3 py-2 border border-[#d3dde8] rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#0a1630]"
                />
              </div>

              <div className="pt-3 border-t border-[#d3dde8] flex items-center justify-end gap-2.5">
                <button
                  onClick={() => setEditingInstrument(null)}
                  className="px-4 py-2 text-xs font-anton uppercase tracking-wider rounded-xl border border-[#d3dde8] hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCondition}
                  className="px-5 py-2 text-xs font-anton uppercase tracking-wider rounded-xl bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white transition-all shadow-xs"
                >
                  Commit Directorate Override
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL 2: INCIDENT TICKET RESOLUTION SIGN-OFF */}
      {/* ------------------------------------------------------------- */}
      {resolvingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
          <div className="bg-white border border-[#d3dde8] rounded-3xl w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 bg-[#0a1630] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#3d7fd6]" />
                <h3 className="font-anton text-xl uppercase text-white">
                  Superintendent Incident Sign-Off
                </h3>
              </div>
              <button
                onClick={() => setResolvingTicket(null)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResolveSubmit} className="p-6 space-y-4">
              <div className="p-3 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl text-xs space-y-1 font-mono-code">
                <div>
                  <span className="text-[#0a1630]/60">Ticket Ref:</span> <strong>{resolvingTicket.bookingRef}</strong>
                </div>
                <div>
                  <span className="text-[#0a1630]/60">Apparatus:</span> <strong>{resolvingTicket.instrumentName}</strong>
                </div>
                <div>
                  <span className="text-[#0a1630]/60">Flagged Issue:</span> {resolvingTicket.incidentNotes}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-code uppercase font-bold text-[#0a1630]/80 mb-1">
                  Superintendent Inspection / Resolution Summary:
                </label>
                <textarea
                  value={resolutionNotesInput}
                  onChange={(e) => setResolutionNotesInput(e.target.value)}
                  placeholder="e.g. Filter turret realigned and lubricated by service engineer. Tested operational."
                  rows={3}
                  className="w-full px-3 py-2 border border-[#d3dde8] rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#0a1630]"
                  required
                />
              </div>

              <div className="pt-3 border-t border-[#d3dde8] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setResolvingTicket(null)}
                  className="px-4 py-2 text-xs font-anton uppercase tracking-wider rounded-xl border border-[#d3dde8] hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-anton uppercase tracking-wider rounded-xl bg-[#009767] text-white hover:bg-[#16603F] transition-all shadow-xs"
                >
                  Resolve & Close Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Form 404 HTML Email Pass Preview Modal */}
      <EmailPreviewModal
        booking={previewBooking}
        isOpen={!!previewBooking}
        onClose={() => setPreviewBooking(null)}
      />
    </div>
  );
};

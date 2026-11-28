'use client';

import React, { useState, useEffect } from 'react';
import { useLab } from '../context/LabContext';
import { Instrument, InstrumentCondition, Booking } from '../types';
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
} from 'lucide-react';
import {
  getCustomWorkerUrl,
  setCustomWorkerUrl,
  getEmailDeliveryLogs,
  sendBookingConfirmationEmail,
  EmailDispatchResult,
} from '../services/emailService';
import { EmailPreviewModal } from './EmailPreviewModal';

const STORAGE_KEY_ADMIN_AUTH = 'sriif_admin_session_v1';

// Official Google G Icon
const GoogleGIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const AdminPortal: React.FC = () => {
  const {
    instruments,
    toggleCondition,
    resetDemoData,
    setVirtualDateOffset,
    resetVirtualDate,
    virtualDaysOffset,
    todayStr,
    tomorrowFormatted,
    tomorrowStr,
    bookings,
    cancelBooking,
  } = useLab();

  // Authentication State
  const [adminUser, setAdminUser] = useState<string | null>(null);
  const [authInputEmail, setAuthInputEmail] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Active Admin Tab: 'instruments' | 'timewarp' | 'bookings' | 'smtp'
  const [activeTab, setActiveTab] = useState<'instruments' | 'timewarp' | 'bookings' | 'smtp'>('instruments');

  // Condition Override State
  const [editingInstrument, setEditingInstrument] = useState<Instrument | null>(null);
  const [maintenanceDateInput, setMaintenanceDateInput] = useState('');
  const [maintenanceReasonInput, setMaintenanceReasonInput] = useState('');
  const [filterSearch, setFilterSearch] = useState('');

  // SMTP Settings & Test Mail State
  const [workerUrlInput, setWorkerUrlInput] = useState('');
  const [workerUrlSaved, setWorkerUrlSaved] = useState(false);
  const [testRecipientEmail, setTestRecipientEmail] = useState('');
  const [testMailStatus, setTestMailStatus] = useState<string | null>(null);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [emailLogs, setEmailLogs] = useState<EmailDispatchResult[]>([]);
  const [previewBooking, setPreviewBooking] = useState<Booking | null>(null);

  // Restore session
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_ADMIN_AUTH);
      if (stored) {
        setAdminUser(stored);
      }
      setWorkerUrlInput(getCustomWorkerUrl());
      setEmailLogs(getEmailDeliveryLogs());
    } catch (e) {
      // ignore
    }
  }, []);

  // Validate Gmail / Academic domain
  const validateGmailOrAcademic = (email: string): boolean => {
    const trimmed = email.trim().toLowerCase();
    const isEmailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed);
    if (!isEmailValid) return false;

    return (
      trimmed.endsWith('@gmail.com') ||
      trimmed.endsWith('@googlemail.com') ||
      trimmed.includes('.ac.in') ||
      trimmed.includes('.edu') ||
      trimmed.includes('sriif') ||
      trimmed.includes('sriher')
    );
  };

  const handleGoogleSignIn = (targetEmail?: string) => {
    setAuthError(null);
    setIsAuthenticating(true);

    const emailToUse = targetEmail || authInputEmail.trim();

    if (!emailToUse) {
      setAuthError('Please enter a valid Gmail address or click Continue with Google.');
      setIsAuthenticating(false);
      return;
    }

    if (!validateGmailOrAcademic(emailToUse)) {
      setAuthError('Access restricted: Only authorized @gmail.com or institutional academic accounts are permitted.');
      setIsAuthenticating(false);
      return;
    }

    // Simulate verified Google OAuth token verification
    setTimeout(() => {
      setAdminUser(emailToUse);
      try {
        localStorage.setItem(STORAGE_KEY_ADMIN_AUTH, emailToUse);
      } catch (e) {
        // ignore
      }
      setIsAuthenticating(false);
    }, 400);
  };

  const handleSignOut = () => {
    setAdminUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY_ADMIN_AUTH);
    } catch (e) {
      // ignore
    }
  };

  const handleSaveWorkerUrl = () => {
    setCustomWorkerUrl(workerUrlInput);
    setWorkerUrlSaved(true);
    setTimeout(() => setWorkerUrlSaved(false), 2000);
  };

  const handleSendTestMail = async () => {
    if (!testRecipientEmail || !validateGmailOrAcademic(testRecipientEmail)) {
      setTestMailStatus('Please enter a valid recipient Gmail address (@gmail.com).');
      return;
    }

    setIsSendingTest(true);
    setTestMailStatus('Dispatching sample Form 404 pass via SMTP...');

    // Generate test sample booking
    const sampleBooking: Booking = {
      id: 'test-disp-' + Date.now(),
      bookingRef: 'SRIIF-TEST-' + Math.floor(1000 + Math.random() * 9000),
      instrumentId: 1,
      instrumentName: 'Freezer 5°C (Celfrost Sample)',
      productCode: 'SRIIF-DEMO-01',
      bookingDate: tomorrowStr,
      slotId: 'slot-1',
      slotLabel: '09:00 - 11:00',
      researcherName: 'Admin Test Dispatcher',
      department: 'Central Facility Quality Division',
      contactEmail: testRecipientEmail.trim(),
      contactPhone: '+91 98765 43210',
      experimentPurpose: 'SMTP Verification and HTML Email Dispatch Check',
      safetyAcknowledged: true,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await sendBookingConfirmationEmail(sampleBooking);
      setTestMailStatus(res.message);
      setEmailLogs(getEmailDeliveryLogs());
    } catch (e: any) {
      setTestMailStatus('Failed: ' + (e?.message || 'SMTP network timeout'));
    } finally {
      setIsSendingTest(false);
    }
  };

  // Maintenance handlers
  const openMaintenanceModal = (inst: Instrument) => {
    setEditingInstrument(inst);
    setMaintenanceDateInput(inst.maintenanceDate || new Date().toLocaleDateString('en-GB'));
    setMaintenanceReasonInput(
      inst.maintenanceReason || 'Scheduled calibration and preventative maintenance.'
    );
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
    setEditingInstrument(null);
  };

  const handleQuickToggle = (inst: Instrument) => {
    if (inst.condition === 'Working') {
      openMaintenanceModal(inst);
    } else {
      toggleCondition(inst.sNo, 'Working');
    }
  };

  const filtered = instruments.filter(
    (i) =>
      i.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
      i.company.toLowerCase().includes(filterSearch.toLowerCase()) ||
      i.productCode.toLowerCase().includes(filterSearch.toLowerCase()) ||
      String(i.sNo).includes(filterSearch)
  );

  const tomorrowBookings = bookings.filter((b) => b.bookingDate === tomorrowStr);

  // -------------------------------------------------------------
  // VIEW 1: ADMIN LOGIN SCREEN (IF NOT AUTHENTICATED)
  // -------------------------------------------------------------
  if (!adminUser) {
    return (
      <div className="bg-white min-h-[75vh] font-satoshi max-w-4xl mx-auto px-4 py-8">
        <div className="border border-[#171e19]/15 rounded-3xl p-6 sm:p-12 bg-[#f8f9fa] shadow-sm relative overflow-hidden">
          {/* Subtle 40px grid background accent */}
          <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />

          <div className="relative z-10 max-w-md mx-auto text-center">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 border border-[#171e19]/15 bg-white px-3.5 py-1 rounded-full text-xs font-mono-code font-bold uppercase tracking-wider mb-4 shadow-xs">
              <Lock className="w-3.5 h-3.5 text-[#155A95]" />
              <span>SUPERINTENDENT ACCESS GATE</span>
            </div>

            <h1 className="font-anton text-4xl sm:text-5xl uppercase tracking-tight text-[#171e19] leading-tight">
              SRIIF Admin Portal<span className="text-[#ffe17c]">.</span>
            </h1>

            <p className="text-sm text-[#171e19]/70 mt-2 mb-8 font-satoshi">
              Secure authentication for Facility Directors, Chief Superintendents, and Biosafety Officers to manage instrument operational states and email notifications.
            </p>

            {/* Error Message */}
            {authError && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-satoshi text-left flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {/* Google Sign In Button */}
            <div className="space-y-4">
              <button
                onClick={() => handleGoogleSignIn('admin.superintendent@gmail.com')}
                disabled={isAuthenticating}
                className="w-full py-3.5 px-4 bg-white hover:bg-neutral-50 text-[#171e19] border-2 border-[#171e19] rounded-2xl font-anton text-sm uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-xs hover:shadow-md"
              >
                <GoogleGIcon />
                <span>{isAuthenticating ? 'Verifying with Google...' : 'Continue with Gmail'}</span>
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-[#171e19]/15"></div>
                <span className="flex-shrink mx-3 text-xs font-mono-code uppercase text-[#171e19]/50">
                  Or Sign In with Authorized Email
                </span>
                <div className="flex-grow border-t border-[#171e19]/15"></div>
              </div>

              {/* Email Form */}
              <div className="text-left space-y-2">
                <label className="block text-xs font-mono-code uppercase font-bold text-[#171e19]/70">
                  Gmail / Academic Address:
                </label>
                <input
                  type="email"
                  value={authInputEmail}
                  onChange={(e) => setAuthInputEmail(e.target.value)}
                  placeholder="superintendent@gmail.com"
                  className="w-full px-4 py-2.5 bg-white border border-[#171e19]/20 rounded-xl text-sm font-satoshi focus:outline-none focus:border-[#171e19]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGoogleSignIn();
                  }}
                />
                {authInputEmail.trim() && (
                  <div className="text-[11px] font-mono-code">
                    {validateGmailOrAcademic(authInputEmail) ? (
                      <span className="text-[#1E7E53] font-bold">✓ Valid Gmail or institutional domain</span>
                    ) : (
                      <span className="text-amber-600">ⓘ Address must end with @gmail.com or authorized university domain</span>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={() => handleGoogleSignIn()}
                disabled={isAuthenticating}
                className="w-full py-3 px-4 bg-[#171e19] hover:bg-[#ffe17c] hover:text-[#171e19] text-white rounded-xl font-anton text-xs uppercase tracking-wider transition-all shadow-xs"
              >
                Authorize Admin Access &rarr;
              </button>
            </div>

            {/* Quick Demo Credentials */}
            <div className="mt-8 pt-6 border-t border-[#171e19]/10 text-xs font-satoshi">
              <span className="text-[#171e19]/50 block mb-2 font-mono-code uppercase text-[10px]">
                One-Click Quick Authentication (Demo):
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => handleGoogleSignIn('admin.superintendent@gmail.com')}
                  className="px-3 py-1.5 bg-white border border-[#171e19]/15 rounded-lg text-xs font-mono-code hover:bg-neutral-100 flex items-center gap-1.5"
                >
                  <GoogleGIcon />
                  <span>admin.superintendent@gmail.com</span>
                </button>
                <button
                  onClick={() => handleGoogleSignIn('safety.officer@sriif-research.ac.in')}
                  className="px-3 py-1.5 bg-white border border-[#171e19]/15 rounded-lg text-xs font-mono-code hover:bg-neutral-100 flex items-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5 text-[#155A95]" />
                  <span>safety.officer@sriif-research.ac.in</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: AUTHENTICATED ADMIN DASHBOARD
  // -------------------------------------------------------------
  return (
    <div className="bg-white min-h-[75vh] font-satoshi max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Admin Session Header Bar */}
      <div className="border-b border-[#171e19]/10 bg-white pb-6 pt-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#171e19] text-[#ffe17c] px-2.5 py-0.5 rounded-md">
                SUPERINTENDENT SESSION ACTIVE
              </span>
              <div className="flex items-center gap-1.5 bg-[#f8f9fa] border border-[#171e19]/15 px-2.5 py-0.5 rounded-md text-xs font-mono-code text-[#171e19]">
                <GoogleGIcon />
                <span>{adminUser}</span>
              </div>
            </div>

            <h2 className="font-anton text-3xl sm:text-5xl text-[#171e19] uppercase mt-2 tracking-tight">
              Central Facility Administration
            </h2>
            <p className="text-sm text-[#171e19]/70 mt-1 font-satoshi">
              Full control over apparatus availability, 24-hr advance policies, booking records, and SMTP mail dispatches.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start lg:self-auto flex-wrap">
            <button
              onClick={() => {
                if (window.confirm('Reset all bookings and inventory conditions back to original factory demo state?')) {
                  resetDemoData();
                }
              }}
              className="px-3.5 py-2 text-xs font-anton uppercase tracking-wider bg-red-50 text-[#C83E3B] border border-[#C83E3B]/30 hover:bg-[#C83E3B] hover:text-white rounded-xl transition-all flex items-center gap-1.5 shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset State</span>
            </button>

            <button
              onClick={handleSignOut}
              className="px-4 py-2 text-xs font-anton uppercase tracking-wider bg-[#171e19] text-white hover:bg-neutral-800 rounded-xl transition-all flex items-center gap-1.5 shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5 text-[#ffe17c]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="mt-6 flex border border-[#171e19]/15 rounded-xl bg-[#f8f9fa] p-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('instruments')}
            className={`flex-1 py-2 px-3 text-xs font-anton uppercase tracking-wider rounded-lg transition-all text-center whitespace-nowrap ${
              activeTab === 'instruments'
                ? 'bg-[#171e19] text-[#ffe17c] shadow-xs'
                : 'text-[#171e19]/70 hover:bg-neutral-200'
            }`}
          >
            1. Equipment Overrides ({instruments.length})
          </button>
          <button
            onClick={() => setActiveTab('timewarp')}
            className={`flex-1 py-2 px-3 text-xs font-anton uppercase tracking-wider rounded-lg transition-all text-center whitespace-nowrap ${
              activeTab === 'timewarp'
                ? 'bg-[#171e19] text-[#ffe17c] shadow-xs'
                : 'text-[#171e19]/70 hover:bg-neutral-200'
            }`}
          >
            2. Time-Warp Engine {virtualDaysOffset !== 0 && `(+${virtualDaysOffset}d)`}
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex-1 py-2 px-3 text-xs font-anton uppercase tracking-wider rounded-lg transition-all text-center whitespace-nowrap ${
              activeTab === 'bookings'
                ? 'bg-[#171e19] text-[#ffe17c] shadow-xs'
                : 'text-[#171e19]/70 hover:bg-neutral-200'
            }`}
          >
            3. Tomorrow Bookings ({tomorrowBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('smtp')}
            className={`flex-1 py-2 px-3 text-xs font-anton uppercase tracking-wider rounded-lg transition-all text-center whitespace-nowrap ${
              activeTab === 'smtp'
                ? 'bg-[#171e19] text-[#ffe17c] shadow-xs'
                : 'text-[#171e19]/70 hover:bg-neutral-200'
            }`}
          >
            4. SMTP & Email Dispatch Logs
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: EQUIPMENT OVERRIDES */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'instruments' && (
        <div className="py-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-anton text-xl sm:text-2xl uppercase text-[#171e19]">
                Apparatus Operating Condition Overrides (30 Fleet)
              </h3>
              <p className="text-xs text-[#171e19]/60 font-satoshi">
                Toggle machinery between Operational Ready and Maintenance Hold to instantly update researcher booking availability.
              </p>
            </div>

            <div className="w-full sm:w-80 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#171e19]/40">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                placeholder="Filter apparatus by maker or name..."
                className="w-full pl-9 pr-4 py-2 bg-[#f8f9fa] border border-[#171e19]/15 rounded-xl text-xs font-satoshi text-[#171e19] focus:outline-none focus:border-[#171e19]"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-[#171e19]/15 rounded-2xl bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-xs font-satoshi">
              <thead>
                <tr className="bg-[#f8f9fa] border-b border-[#171e19]/15 text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/80">
                  <th className="py-3 px-3 text-center w-14">S.NO</th>
                  <th className="py-3 px-4 min-w-[200px]">INSTRUMENT NAME</th>
                  <th className="py-3 px-3 min-w-[130px]">MAKER</th>
                  <th className="py-3 px-3 min-w-[110px] text-center">CODE</th>
                  <th className="py-3 px-3 min-w-[150px]">CURRENT CONDITION</th>
                  <th className="py-3 px-4 min-w-[220px]">MAINTENANCE LOG NOTES</th>
                  <th className="py-3 px-3 min-w-[160px] text-center">OVERRIDE STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171e19]/10">
                {filtered.map((inst) => {
                  const isWorking = inst.condition === 'Working';
                  return (
                    <tr
                      key={inst.sNo}
                      className={`hover:bg-[#f8f9fa] transition-colors ${
                        !isWorking ? 'bg-[#FDF1F0]/40' : ''
                      }`}
                    >
                      <td className="py-3 px-3 text-center font-mono-code font-bold text-[#171e19]/60">
                        #{String(inst.sNo).padStart(2, '0')}
                      </td>

                      <td className="py-3 px-4 font-satoshi font-bold text-sm text-[#171e19]">
                        {inst.name}
                      </td>

                      <td className="py-3 px-3 text-[#171e19]/70">
                        {inst.company}
                      </td>

                      <td className="py-3 px-3 text-center font-mono-code">
                        {inst.productCode !== 'N/A' ? (
                          <span className="font-bold bg-[#171e19] text-[#ffe17c] px-2 py-0.5 rounded text-[10px]">
                            {inst.productCode}
                          </span>
                        ) : (
                          <span className="text-[#171e19]/40">N/A</span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        {isWorking ? (
                          <span className="inline-flex items-center gap-1.5 text-[#1E7E53] font-mono-code font-bold uppercase text-[11px] bg-[#EAF5EE] px-2.5 py-1 rounded-md">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Working
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[#C83E3B] font-mono-code font-bold uppercase text-[11px] bg-[#FDF1F0] px-2.5 py-1 rounded-md">
                            <AlertTriangle className="w-3.5 h-3.5" /> Not Working
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-[11px] text-[#171e19]/70">
                        {inst.maintenanceDate ? (
                          <div>
                            <span className="font-mono-code font-bold text-[#C83E3B]">Since: {inst.maintenanceDate}</span>
                            <span className="block italic truncate text-neutral-500">{inst.maintenanceReason}</span>
                          </div>
                        ) : (
                          <span className="text-neutral-400 font-mono-code">Normal operation; zero faults.</span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleQuickToggle(inst)}
                          className={`w-full py-1.5 px-3 text-[11px] font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs ${
                            isWorking
                              ? 'bg-[#FDF1F0] text-[#C83E3B] border border-[#C83E3B]/30 hover:bg-[#C83E3B] hover:text-white'
                              : 'bg-[#EAF5EE] text-[#1E7E53] border border-[#1E7E53]/30 hover:bg-[#1E7E53] hover:text-white'
                          }`}
                        >
                          {isWorking ? 'Mark Not Working' : 'Restore to Working'}
                        </button>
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
      {/* TAB 2: TIME-WARP ENGINE */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'timewarp' && (
        <div className="py-6 max-w-4xl space-y-6">
          <div className="border border-[#ffe17c]/40 bg-[#171e19] text-white p-6 sm:p-8 rounded-2xl shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-[#ffe17c]" />
              <span className="font-anton text-sm uppercase tracking-wider text-[#ffe17c]">
                SIMULATED ROLLING CLOCK (TESTING STRICT 24-HOUR ADVANCE POLICY)
              </span>
            </div>

            <p className="text-sm text-[#b7c6c2] leading-relaxed font-satoshi mb-6">
              Because the SRIIF portal strictly enforces that bookings can ONLY be made for <strong>Tomorrow</strong>, this time-warp engine allows facility superintendents to simulate advancing time to verify that past bookings expire automatically and new slots unlock properly.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/10 p-4 rounded-xl border border-white/15 mb-6 text-xs font-mono-code">
              <div>
                <span className="text-[#b7c6c2] block uppercase text-[10px]">Simulated Current Date:</span>
                <span className="text-lg font-bold text-white mt-1 block">{todayStr}</span>
              </div>
              <div>
                <span className="text-[#ffe17c] block uppercase text-[10px]">Active Booking Target Window:</span>
                <span className="text-lg font-bold text-[#ffe17c] mt-1 block">{tomorrowFormatted}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 1)}
                className="px-4 py-2.5 bg-white/10 hover:bg-[#ffe17c] hover:text-[#171e19] text-white border border-white/20 text-xs font-anton uppercase tracking-wider rounded-xl transition-all"
              >
                +1 Day Forward
              </button>
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 7)}
                className="px-4 py-2.5 bg-white/10 hover:bg-[#ffe17c] hover:text-[#171e19] text-white border border-white/20 text-xs font-anton uppercase tracking-wider rounded-xl transition-all"
              >
                +1 Week Forward
              </button>
              {virtualDaysOffset !== 0 && (
                <button
                  onClick={resetVirtualDate}
                  className="px-4 py-2.5 bg-[#ffe17c] text-[#171e19] font-anton text-xs uppercase tracking-wider rounded-xl hover:bg-[#fad866] transition-all"
                >
                  Reset Clock to Real Time
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: TOMORROW BOOKINGS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'bookings' && (
        <div className="py-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-anton text-xl sm:text-2xl uppercase text-[#171e19]">
                Upcoming Next-Day Reservations ({tomorrowFormatted})
              </h3>
              <p className="text-xs text-[#171e19]/60 font-satoshi">
                Superintendent oversight: Cancel invalid reservations or preview researcher allocation slips.
              </p>
            </div>
          </div>

          {tomorrowBookings.length === 0 ? (
            <div className="p-8 text-center bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl">
              <span className="font-anton text-lg uppercase text-[#171e19]/60">
                No bookings registered for tomorrow yet.
              </span>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#171e19]/15 rounded-2xl bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs font-satoshi">
                <thead>
                  <tr className="bg-[#f8f9fa] border-b border-[#171e19]/15 text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/80">
                    <th className="py-3 px-4">REF</th>
                    <th className="py-3 px-4">SLOT</th>
                    <th className="py-3 px-4">INSTRUMENT</th>
                    <th className="py-3 px-4">RESEARCHER</th>
                    <th className="py-3 px-4">EMAIL</th>
                    <th className="py-3 px-4 text-center">PASS / ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#171e19]/10">
                  {tomorrowBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#f8f9fa] transition-colors">
                      <td className="py-3 px-4 font-mono-code font-bold text-[#155A95]">
                        {b.bookingRef}
                      </td>
                      <td className="py-3 px-4 font-mono-code font-bold text-[#171e19]">
                        {b.slotLabel}
                      </td>
                      <td className="py-3 px-4 font-satoshi font-bold text-sm text-[#171e19]">
                        {b.instrumentName}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-[#171e19]">{b.researcherName}</span>
                        <span className="block text-[11px] text-[#171e19]/60">{b.department}</span>
                      </td>
                      <td className="py-3 px-4 font-mono-code text-[11px] text-[#171e19]/70">
                        {b.contactEmail}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setPreviewBooking(b)}
                            className="px-2.5 py-1 bg-white border border-[#171e19]/20 hover:bg-neutral-100 rounded-lg text-[11px] font-anton uppercase text-[#171e19] flex items-center gap-1"
                          >
                            <Mail className="w-3.5 h-3.5 text-[#155A95]" />
                            <span>HTML Mail</span>
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Revoke booking ${b.bookingRef} for ${b.researcherName}?`)) {
                                cancelBooking(b.id);
                              }
                            }}
                            className="p-1 text-neutral-400 hover:text-red-600 rounded-lg"
                            title="Cancel Reservation"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: SMTP SETTINGS & DISPATCH LOGS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'smtp' && (
        <div className="py-6 space-y-6 max-w-4xl">
          {/* Cloudflare Worker Webhook Configuration */}
          <div className="border border-[#171e19]/15 rounded-2xl p-6 bg-[#f8f9fa]">
            <div className="flex items-center gap-2 mb-2">
              <Mail className="w-4 h-4 text-[#155A95]" />
              <h3 className="font-anton text-xl uppercase text-[#171e19]">
                Cloudflare Worker & SMTP Dispatch Endpoint
              </h3>
            </div>
            <p className="text-xs text-[#171e19]/70 leading-relaxed font-satoshi mb-4">
              Enter your deployed <strong>Cloudflare Worker URL</strong> or Cloudflare Pages Function endpoint. The worker securely stores your Gmail SMTP credentials as encrypted environment variables and dispatches confirmation emails.
            </p>

            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={workerUrlInput}
                  onChange={(e) => setWorkerUrlInput(e.target.value)}
                  placeholder="https://sriif-mailer.your-subdomain.workers.dev/api/send-confirmation"
                  className="flex-1 px-4 py-2.5 bg-white border border-[#171e19]/20 rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#171e19]"
                />
                <button
                  onClick={handleSaveWorkerUrl}
                  className="px-5 py-2.5 bg-[#171e19] hover:bg-[#ffe17c] hover:text-[#171e19] text-white text-xs font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs"
                >
                  {workerUrlSaved ? 'Saved!' : 'Save Endpoint'}
                </button>
              </div>
              <div className="text-[11px] text-[#171e19]/60 font-mono-code">
                Default relative endpoint: <span className="font-bold text-[#171e19]">/api/send-confirmation</span> (Auto-active on Cloudflare Pages)
              </div>
            </div>
          </div>

          {/* Test Email Dispatch Box */}
          <div className="border border-[#171e19]/15 rounded-2xl p-6 bg-white shadow-xs">
            <h4 className="font-anton text-lg uppercase text-[#171e19] mb-1">
              Send Test Form 404 HTML Email Pass
            </h4>
            <p className="text-xs text-[#171e19]/70 mb-4">
              Send an authenticated test booking pass to any Gmail address to verify SMTP delivery and HTML styling.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                value={testRecipientEmail}
                onChange={(e) => setTestRecipientEmail(e.target.value)}
                placeholder="recipient@gmail.com"
                className="flex-1 px-4 py-2.5 bg-[#f8f9fa] border border-[#171e19]/20 rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#171e19]"
              />
              <button
                onClick={handleSendTestMail}
                disabled={isSendingTest}
                className="px-6 py-2.5 bg-[#171e19] hover:bg-[#ffe17c] hover:text-[#171e19] text-white font-anton text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingTest ? 'Dispatching...' : 'Dispatch Test Pass'}</span>
              </button>
            </div>

            {testMailStatus && (
              <div className="mt-3 p-3 rounded-xl bg-[#f8f9fa] border border-[#171e19]/15 text-xs font-mono-code text-[#171e19]">
                {testMailStatus}
              </div>
            )}
          </div>

          {/* Email Delivery Audit Logs */}
          <div className="space-y-3">
            <h4 className="font-anton text-lg uppercase text-[#171e19]">
              Recent Email Dispatch Audit Logs
            </h4>
            {emailLogs.length === 0 ? (
              <div className="p-6 bg-[#f8f9fa] border border-[#171e19]/15 rounded-xl text-center text-xs font-mono-code text-[#171e19]/60">
                Zero emails sent in current session. Bookings will generate live dispatch records here.
              </div>
            ) : (
              <div className="border border-[#171e19]/15 rounded-2xl overflow-hidden bg-white shadow-xs">
                <table className="w-full text-left border-collapse text-xs font-satoshi">
                  <thead>
                    <tr className="bg-[#f8f9fa] border-b border-[#171e19]/15 text-[10px] font-mono-code uppercase text-[#171e19]/70">
                      <th className="py-2.5 px-4">TIMESTAMP</th>
                      <th className="py-2.5 px-4">RECIPIENT</th>
                      <th className="py-2.5 px-4">METHOD</th>
                      <th className="py-2.5 px-4">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171e19]/10 font-mono-code text-[11px]">
                    {emailLogs.map((log, idx) => (
                      <tr key={idx} className="hover:bg-[#f8f9fa]">
                        <td className="py-2.5 px-4 text-[#171e19]/60">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2.5 px-4 font-bold text-[#171e19]">
                          {log.recipient}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#171e19]/5 border border-[#171e19]/10">
                            {log.deliveryMethod}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-[#1E7E53]">
                          ✓ {log.message}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal for setting maintenance date & reason */}
      {editingInstrument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-2xl border-2 border-[#171e19] shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#171e19]/10 pb-4 mb-4">
              <div>
                <span className="text-[10px] font-mono-code uppercase font-bold text-[#C83E3B] tracking-wider block">
                  SAFETY OVERRIDE ACTION
                </span>
                <h3 className="font-anton text-2xl uppercase text-[#171e19]">
                  Record Maintenance Breakdown
                </h3>
              </div>
              <button
                onClick={() => setEditingInstrument(null)}
                className="p-1.5 border border-[#171e19]/15 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5 text-[#171e19]" />
              </button>
            </div>

            <p className="text-xs text-[#171e19]/70 mb-5">
              Apparatus: <strong className="text-[#171e19] font-satoshi font-bold text-sm">#{editingInstrument.sNo} — {editingInstrument.name}</strong> ({editingInstrument.company})
            </p>

            <div className="space-y-4 text-xs font-satoshi">
              <div>
                <label className="block uppercase font-bold mb-1.5 text-[#171e19] font-mono-code">
                  Downtime Inception Date:
                </label>
                <input
                  type="text"
                  value={maintenanceDateInput}
                  onChange={(e) => setMaintenanceDateInput(e.target.value)}
                  placeholder="DD-MM-YYYY (e.g. 28-11-2026)"
                  className="w-full px-4 py-2.5 bg-[#f8f9fa] border border-[#171e19]/20 rounded-xl text-sm font-satoshi focus:outline-none focus:border-[#171e19]"
                />
              </div>

              <div>
                <label className="block uppercase font-bold mb-1.5 text-[#171e19] font-mono-code">
                  Fault Diagnosis / Maintenance Reason:
                </label>
                <textarea
                  rows={3}
                  value={maintenanceReasonInput}
                  onChange={(e) => setMaintenanceReasonInput(e.target.value)}
                  placeholder="Describe technical issue, required parts, or service ticket number..."
                  className="w-full px-4 py-2.5 bg-[#f8f9fa] border border-[#171e19]/20 rounded-xl text-sm font-satoshi focus:outline-none focus:border-[#171e19]"
                />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#171e19]/10 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setEditingInstrument(null)}
                className="px-4 py-2.5 border border-[#171e19]/20 rounded-xl bg-white text-xs font-anton uppercase tracking-wider hover:bg-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCondition}
                className="px-5 py-2.5 bg-[#C83E3B] text-white rounded-xl text-xs font-anton uppercase tracking-wider hover:bg-red-700 transition-colors shadow-xs"
              >
                Confirm Downtime Lockdown
              </button>
            </div>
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

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Instrument, TimeSlotId, Booking } from '../types';
import { useLab } from '../context/LabContext';
import { useAuth } from '../context/AuthContext';
import {
  doSlotLabelsOverlap,
  formatMinutesToHHMM,
  MAX_CUSTOM_DAILY_MINUTES,
  FACILITY_OPEN_MINUTES,
  FACILITY_CLOSE_MINUTES,
} from '../utils/dateUtils';
import confetti from 'canvas-confetti';
import { getAssetPath } from '../utils/assetPath';
import {
  X,
  Lock,
  Calendar,
  Clock,
  User,
  Building,
  Mail,
  Phone,
  FileText,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Info,
  Sparkles,
  KeyRound,
  ArrowLeft,
  Send,
} from 'lucide-react';
import { sendBookingOtpEmail } from '../services/emailService';

interface BookingDrawerProps {
  instrument: Instrument | null;
  isOpen: boolean;
  onClose: () => void;
  onBookingSuccess: (booking: Booking) => void;
}

export const BookingDrawer: React.FC<BookingDrawerProps> = ({
  instrument,
  isOpen,
  onClose,
  onBookingSuccess,
}) => {
  const {
    tomorrowStr,
    tomorrowFormatted,
    bookings,
    getInstrumentSlotsTomorrow,
    getInstrumentCustomBookingsTomorrow,
    getUserCustomMinutesOnDate,
    createBooking,
    todayStr,
  } = useLab();
  const { user, openAuthModal } = useAuth();

  // Form Fields
  const [selectedSlotId, setSelectedSlotId] = useState<TimeSlotId | ''>('');
  const [customStartMins, setCustomStartMins] = useState<number>(9 * 60);
  const [customEndMins, setCustomEndMins] = useState<number>(11 * 60);
  const [researcherName, setResearcherName] = useState('');
  const [department, setDepartment] = useState('Department of Biotechnology');
  const [customDepartment, setCustomDepartment] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [experimentPurpose, setExperimentPurpose] = useState('');
  const [safetyAcknowledged, setSafetyAcknowledged] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  // Validation Error State
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // OTP Verification State
  const [bookingStep, setBookingStep] = useState<'details' | 'otp_verify'>('details');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);

  // Query slot statuses
  const slots = instrument ? getInstrumentSlotsTomorrow(instrument.sNo) : [];
  const customBookingsTomorrow = instrument ? getInstrumentCustomBookingsTomorrow(instrument.sNo) : [];

  // Operating time options in 30-min increments (09:00 .. 18:00)
  const timeOptions = useMemo(() => {
    const opts: { mins: number; label: string }[] = [];
    for (let m = FACILITY_OPEN_MINUTES; m <= FACILITY_CLOSE_MINUTES; m += 30) {
      opts.push({ mins: m, label: formatMinutesToHHMM(m) });
    }
    return opts;
  }, []);

  // Reset form whenever instrument changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedSlotId('');
      setCustomStartMins(9 * 60);
      setCustomEndMins(11 * 60);
      setFormError(null);
      setSafetyAcknowledged(false);
      setHasAttemptedSubmit(false);
      setBookingStep('details');
      setOtpInput('');
      setGeneratedOtp('');
      setOtpError(null);
      setOtpNotice(null);
      if (user) {
        setResearcherName(user.name);
        setContactEmail(user.email);
        setDepartment(user.department || 'Department of Biotechnology');
        setContactPhone(user.phoneNumber || '+91 98401 22334');
      }
    }
  }, [isOpen, instrument, user]);

  if (!isOpen || !instrument) return null;

  const isWorking = instrument.condition === 'Working';
  const isConferenceRoom = instrument.category === 'Conference & Meeting Space' || instrument.sNo === 31;
  const chosenSlot = slots.find((s) => s.slotId === selectedSlotId);
  const customLabel = `${formatMinutesToHHMM(customStartMins)} – ${formatMinutesToHHMM(customEndMins)}`;
  const customDurationMins = customEndMins - customStartMins;
  const usedCustomTodayMins = getUserCustomMinutesOnDate(contactEmail || user?.email || '', tomorrowStr);
  const remainingCustomMins = Math.max(0, MAX_CUSTOM_DAILY_MINUTES - usedCustomTodayMins);

  const instrumentBookingsTomorrow = bookings.filter(
    (b) => b.instrumentId === instrument.sNo && b.bookingDate === tomorrowStr && b.checkOutStatus !== 'Cancelled'
  );
  const customOverlapBooking =
    selectedSlotId === 'custom'
      ? instrumentBookingsTomorrow.find((b) => doSlotLabelsOverlap(customLabel, b.slotLabel))
      : undefined;

  let customSlotError: string | null = null;
  if (selectedSlotId === 'custom') {
    if (customDurationMins <= 0) {
      customSlotError = 'End time must be strictly after Start time.';
    } else if (customDurationMins < 30) {
      customSlotError = 'Minimum custom slot duration is 30 minutes.';
    } else if (customDurationMins > MAX_CUSTOM_DAILY_MINUTES) {
      customSlotError = 'Duration Limit: A custom slot cannot exceed 3 hours (180 mins) per day.';
    } else if (usedCustomTodayMins + customDurationMins > MAX_CUSTOM_DAILY_MINUTES) {
      customSlotError = `Daily Custom Cap Exceeded: Max 3.0 hrs allowed per day (${(usedCustomTodayMins / 60).toFixed(1)} hrs used, ${(remainingCustomMins / 60).toFixed(1)} hrs left).`;
    } else if (customOverlapBooking) {
      customSlotError = `Time Conflict: Overlaps existing booking (${customOverlapBooking.slotLabel} by ${customOverlapBooking.researcherName}).`;
    }
  }

  const activeSlotLabel = selectedSlotId === 'custom' ? customLabel : (chosenSlot?.label || '');
  const finalDepartment = department === 'OTHER' ? customDepartment.trim() : department;

  const getInstrumentSopDeclaration = (inst: Instrument): string => {
    if (inst.category === 'Conference & Meeting Space' || inst.sNo === 31) {
      return `Mandatory Facility Space & Conduct Sign-off: I certify that I will adhere to the SRIIF Conference Room guidelines ("${inst.sopSummary || 'Power down displays, maintain clean seating arrangement, and vacate 5 minutes before next slot.'}") and promptly report any AV or seating issues.`;
    }
    if (inst.sopSummary) {
      return `Mandatory Safety & SOP Compliance Sign-off: I certify that I have read and will strictly abide by the apparatus protocol: "${inst.sopSummary}". I will wear mandatory PPE, clean work surfaces post-run, and immediately log any calibration or mechanical anomalies.`;
    }
    const cat = inst.category.toLowerCase();
    const name = inst.name.toLowerCase();
    if (cat.includes('centrifug') || name.includes('centrifug')) {
      return 'Mandatory Safety & SOP Compliance Sign-off: I certify that all centrifuge tubes and buckets are precisely counterbalanced by weight before spin initiation, aerosol containment lids are secured, and maximum rated rotor RCF is strictly observed.';
    }
    if (cat.includes('spectro') || cat.includes('imaging') || name.includes('nanodrop') || name.includes('implen')) {
      return 'Mandatory Safety & SOP Compliance Sign-off: I certify that quartz sample pedestals and cuvettes will be wiped with lint-free optical lens paper and deionized water post-run, with zero abrasive contact or residual corrosive reagents.';
    }
    if (cat.includes('cell') || cat.includes('tissue') || cat.includes('laminar') || cat.includes('biosafety')) {
      return 'Mandatory Safety & SOP Compliance Sign-off: I certify that proper aseptic containment PPE will be maintained, 70% isopropanol surface decontamination performed post-run, and biohazard consumables routed to designated autoclave disposal.';
    }
    return 'Mandatory Safety & SOP Compliance Sign-off: I certify that I have read the standard operating procedure for this apparatus, will wear required institutional PPE, sanitize the benchtop post-run, and immediately report any operational irregularities.';
  };

  const handleProceedToOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);
    setFormError(null);

    if (!user) {
      setFormError('Authentication Required: You must be signed in with verified Research Scholar credentials to reserve apparatus slots.');
      openAuthModal('researcher');
      return;
    }

    if (!selectedSlotId) {
      setFormError('Please select an available time slot.');
      return;
    }

    if (!finalDepartment) {
      setFormError('Please specify your Department or Laboratory Division.');
      return;
    }

    const trimmedEmail = contactEmail.trim().toLowerCase();
    const isEmailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail);
    const isGmailOrResearch =
      trimmedEmail.endsWith('@gmail.com') ||
      trimmedEmail.endsWith('@googlemail.com') ||
      trimmedEmail.includes('.ac.in') ||
      trimmedEmail.includes('.edu') ||
      trimmedEmail.includes('.res.in') ||
      trimmedEmail.includes('sriif') ||
      trimmedEmail.includes('sriher');

    if (!isEmailValid) {
      setFormError('Please provide a valid email address to receive your allocation pass.');
      return;
    }

    if (!isGmailOrResearch) {
      setFormError('Please enter a valid Gmail address (@gmail.com) or registered academic email (.ac.in / .edu / sriher).');
      return;
    }

    if (selectedSlotId === 'custom') {
      if (customSlotError) {
        setFormError(customSlotError);
        return;
      }
    } else if (!chosenSlot || chosenSlot.isBooked) {
      setFormError('The selected time slot is already reserved or unavailable.');
      return;
    }

    if (!safetyAcknowledged) {
      setFormError('Mandatory SOP declaration must be acknowledged.');
      return;
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setIsSendingOtp(true);
    setOtpError(null);

    try {
      const emailRes = await sendBookingOtpEmail(
        researcherName.trim() || user.name,
        contactEmail.trim(),
        instrument.name,
        activeSlotLabel,
        tomorrowStr,
        code
      );
      if (!emailRes.success) {
        console.error('[Booking OTP Dispatch Error]', emailRes.message);
        setFormError(
          `Unable to transmit authorization passcode (${emailRes.message || 'Gateway error'}). Please verify your email or check Admin Tab 7 mail settings.`
        );
        return;
      }
      setOtpNotice(`6-digit authorization passcode dispatched to ${contactEmail.trim()}. Please check your email inbox.`);
      setBookingStep('otp_verify');
    } catch (err: any) {
      setFormError('Failed to dispatch authorization OTP. Please try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    setIsSendingOtp(true);
    setOtpError(null);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    try {
      await sendBookingOtpEmail(
        researcherName.trim() || user?.name || 'Researcher',
        contactEmail.trim(),
        instrument.name,
        activeSlotLabel || 'Selected Slot',
        tomorrowStr,
        code
      );
      setOtpNotice(`Fresh authorization passcode sent to ${contactEmail.trim()}`);
    } catch (err: any) {
      setOtpError('Error resending passcode. Please try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleFinalizeBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);

    if (otpInput.trim() !== generatedOtp.trim()) {
      setOtpError('Invalid authorization passcode. Enter the 6 digits sent to your email.');
      return;
    }

    setIsSubmitting(true);

    const result = createBooking({
      instrumentId: instrument.sNo,
      instrumentName: instrument.name,
      productCode: instrument.productCode,
      bookingDate: tomorrowStr, // Locked strictly to Tomorrow
      slotId: selectedSlotId as TimeSlotId,
      slotLabel: activeSlotLabel,
      researcherName: researcherName.trim(),
      scholarId: user?.scholarId || 'SRF-2026-44',
      supervisingPi: user?.supervisingPi || 'Dr. S. Meenakshi',
      department: finalDepartment,
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      experimentPurpose: experimentPurpose.trim(),
      safetyAcknowledged,
    });

    setIsSubmitting(false);

    if (!result.success) {
      setOtpError(result.error || 'Failed to complete requisition.');
    } else if (result.booking) {
      try {
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#ffe17c', '#0a1630', '#1b60b1', '#c0202a'],
        });
      } catch (err) {
        // Fallback gracefully
      }
      onBookingSuccess(result.booking);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      {/* Flux Brutalist Drawer Panel */}
      <div className="w-full max-w-2xl bg-white border-l-2 border-[#0a1630] h-full overflow-y-auto flex flex-col justify-between shadow-2xl relative">
        {/* Drawer Header */}
        <div className="p-5 sm:p-6 border-b border-[#d3dde8] bg-[#f8f9fa] sticky top-0 z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#0a1630] text-[#3d7fd6] px-2.5 py-0.5 rounded-md">
                {isConferenceRoom ? 'ROOM REQUISITION' : 'SLOT REQUISITION'}
              </span>
              <span className="font-mono-code text-xs text-[#0a1630]/60 font-semibold">
                {isConferenceRoom ? 'FACILITY SUITE • SUITE 104' : 'CORE APPARATUS'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-[#d3dde8] hover:bg-neutral-200 transition-colors"
            >
              <X className="w-5 h-5 text-[#0a1630]" />
            </button>
          </div>

          <div className="mt-3 flex items-start gap-3">
            {/* Zoomed out equipment thumbnail */}
            <div className="w-16 h-16 rounded-xl bg-white border border-[#d3dde8] p-1 flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath(instrument.imageUrl)}
                alt={instrument.name}
                onError={(e) => {
                  e.currentTarget.src = getAssetPath('/sriif-logo-c.png');
                }}
                className="max-h-full max-w-full object-contain object-center"
              />
            </div>
            <div>
              <h2 className="font-satoshi font-bold text-xl sm:text-2xl text-[#0a1630] leading-tight tracking-tight">
                {instrument.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs font-satoshi text-[#0a1630]/70 mt-1">
                <span className="font-bold text-[#0a1630]">{instrument.company}</span>
                <span>•</span>
                <span className="font-mono-code bg-white border border-[#d3dde8] px-1.5 py-0.5 rounded-xs">
                  CODE: {instrument.productCode}
                </span>
                <span>•</span>
                <span>{instrument.labLocation}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Form Body */}
        <div className="p-5 sm:p-6 space-y-6">
          {/* Reservation Window Session Banner */}
          <div className="bg-[#0a1630] text-white p-4 rounded-xl border border-[#3d7fd6]/40 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="font-anton text-sm uppercase tracking-wide text-[#3d7fd6] flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#3d7fd6]" />
                {isConferenceRoom ? 'CONFERENCE ROOM REQUISITION SESSION' : 'APPARATUS REQUISITION SESSION'}
              </span>
              <span className="font-mono-code text-[11px] bg-white/10 px-2 py-0.5 rounded-md text-[#d3dde8]">
                AUTOMATED LOCK
              </span>
            </div>
            <div className="font-anton text-xl sm:text-2xl text-white tracking-wide">
              RESERVATION WINDOW: {tomorrowFormatted.toUpperCase()}
            </div>
            <p className="font-satoshi text-xs text-[#d3dde8] mt-1.5 leading-relaxed">
              {isConferenceRoom
                ? 'In accordance with SRIIF Facility Policy, executive conference room slots follow the verified 24-hour cycle to guarantee equitable access for reviews, pitches, and research discussions.'
                : 'In accordance with Central Facility Policy, reservations are processed within the verified 24-hour cycle. Multi-day advance bookings are locked to guarantee equitable daily apparatus allocation.'}
            </p>
          </div>

          {/* Condition Warning if broken */}
          {!isWorking && (
            <div className="bg-red-50 border-2 border-red-400 p-4 rounded-xl text-red-900">
              <div className="flex items-center gap-2 font-bold font-satoshi text-sm uppercase">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <span>BOOKING DISABLED — INSTRUMENT UNDER ACTIVE MAINTENANCE</span>
              </div>
              <p className="text-xs mt-1.5 leading-relaxed text-red-800">
                This apparatus was reported down on {instrument.maintenanceDate || 'recent date'}. Reason:{' '}
                <em>{instrument.maintenanceReason || 'Hardware inspection scheduled'}</em>.
              </p>
            </div>
          )}

          {/* Booking Flow: Step 1 Details Form vs Step 2 OTP Verification */}
          {bookingStep === 'otp_verify' ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Back to details button */}
              <button
                type="button"
                onClick={() => setBookingStep('details')}
                className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold uppercase text-[#0a1630]/70 hover:text-[#0a1630] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Modify Requisition Details</span>
              </button>

              {/* OTP Header Card */}
              <div className="p-5 bg-[#f8f9fa] border-2 border-[#0a1630] rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#0a1630] text-[#3d7fd6] px-2.5 py-0.5 rounded-md flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" />
                    SLOT AUTHORIZATION OTP
                  </span>
                  <span className="text-[10px] font-mono-code text-[#0a1630]/60 font-bold uppercase">
                    SECURITY CHECK
                  </span>
                </div>

                <div>
                  <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
                    Verify 6-Digit Passcode
                  </h3>
                  <p className="text-xs font-satoshi text-[#0a1630]/70 mt-1 leading-relaxed">
                    A secure one-time passcode was dispatched to <strong>{contactEmail}</strong> to authorize your reservation for <strong>{instrument.name}</strong> on <strong>{tomorrowFormatted}</strong> ({chosenSlot?.label}). Check your inbox and enter the 6-digit code below.
                  </p>
                </div>
              </div>

              {otpNotice && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{otpNotice}</span>
                </div>
              )}

              {/* OTP Form */}
              <form onSubmit={handleFinalizeBooking} className="space-y-4">
                <div>
                  <label className="block font-mono-code text-xs uppercase font-bold text-[#0a1630]/80 mb-2">
                    Enter 6-Digit Authorization Passcode
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, ''));
                      setOtpError(null);
                    }}
                    placeholder="••••••"
                    className="w-full text-center text-2xl sm:text-3xl font-mono-code font-bold tracking-[0.35em] sm:tracking-[0.5em] py-3 px-4 bg-white border-2 border-[#0a1630] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1b60b1] text-[#0a1630]"
                    autoFocus
                  />
                </div>

                {otpError && (
                  <div className="p-3 bg-red-50 border border-red-300 text-red-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{otpError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={otpInput.length < 6 || isSubmitting}
                  className="w-full py-4 bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white font-anton text-xl rounded-xl border-2 border-[#0a1630] shadow-[3px_3px_0px_#0a1630] transition-all transform hover:scale-[1.01] active:translate-y-0.5 uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-5 h-5 text-[#fee685]" />
                  <span>{isSubmitting ? 'Verifying & Reserving...' : 'Authorize & Issue Pass'}</span>
                </button>

                <div className="flex items-center justify-between text-xs font-mono-code text-[#0a1630]/60 pt-2">
                  <span>Didn&apos;t receive the email?</span>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isSendingOtp}
                    className="text-[#1b60b1] font-bold underline hover:text-[#0a1630] cursor-pointer"
                  >
                    {isSendingOtp ? 'Sending...' : 'Resend Passcode'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <form onSubmit={handleProceedToOtp} className="space-y-6">
            {/* Step 1: Slot Selection (Standard 2-Hr + Custom <= 3-Hr/Day) */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <label className="block font-anton text-base uppercase text-[#0a1630] tracking-wider">
                  {isConferenceRoom ? '1. SELECT ROOM TIME SLOT' : '1. SELECT APPARATUS TIME SLOT'} <span className="text-red-500">*</span>
                </label>
                <span className="font-mono-code text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#eef4fb] text-[#1b60b1] border border-[#1b60b1]/25">
                  Custom Cap: 3.0 Hrs/Day Max
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {slots.map((slot) => {
                  const isSelected = selectedSlotId === slot.slotId;
                  const isBooked = slot.isBooked;

                  return (
                    <button
                      key={slot.slotId}
                      type="button"
                      disabled={!isWorking || isBooked}
                      onClick={() => {
                        setSelectedSlotId(slot.slotId);
                        setFormError(null);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all duration-150 relative ${!isWorking || isBooked
                          ? 'bg-neutral-100 border-neutral-300 text-neutral-400 cursor-not-allowed opacity-75'
                          : isSelected
                            ? 'bg-[#0a1630] border-[#0a1630] text-white shadow-md ring-2 ring-[#1b60b1]'
                            : 'bg-white border-[#d3dde8] hover:border-[#0a1630] hover:bg-[#f8f9fa] text-[#0a1630] cursor-pointer'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-code text-xs font-bold uppercase tracking-wider">
                          {slot.slotId.replace('slot-', 'SLOT ')}
                        </span>
                        {isBooked ? (
                          <span className="font-satoshi text-[10px] uppercase font-bold text-red-500 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-xs">
                            RESERVED
                          </span>
                        ) : isSelected ? (
                          <span className="font-satoshi text-[10px] uppercase font-bold text-white bg-[#1b60b1] px-2 py-0.5 rounded-xs">
                            SELECTED
                          </span>
                        ) : (
                          <span className="font-satoshi text-[10px] uppercase font-bold text-[#009767] bg-[#ecfdf5] px-1.5 py-0.5 rounded-xs">
                            AVAILABLE
                          </span>
                        )}
                      </div>

                      <div className="font-anton text-lg mt-1 tracking-wide">
                        {slot.label}
                      </div>

                      {isBooked && slot.booking && (
                        <div className="mt-1 text-[11px] font-satoshi text-neutral-500 truncate">
                          Claimed: {slot.booking.researcherName} ({slot.booking.slotLabel})
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Custom Slot Booking Option (Strictly <= 3 Hrs per Day) */}
              <div className="mt-3">
                <button
                  type="button"
                  disabled={!isWorking}
                  onClick={() => {
                    setSelectedSlotId('custom');
                    setFormError(null);
                  }}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all duration-150 ${!isWorking
                      ? 'bg-neutral-100 border-neutral-300 text-neutral-400 cursor-not-allowed opacity-75'
                      : selectedSlotId === 'custom'
                        ? 'bg-[#0a1630] border-[#0a1630] text-white shadow-md ring-2 ring-[#1b60b1]'
                        : 'bg-[#f8fafc] border-dashed border-[#1b60b1]/50 hover:border-[#0a1630] hover:bg-[#eef4fb]/60 text-[#0a1630] cursor-pointer'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#3d7fd6]" />
                      CUSTOM TIME SLOT
                    </span>
                    <span
                      className={`font-satoshi text-[10px] uppercase font-bold px-2 py-0.5 rounded-xs ${
                        selectedSlotId === 'custom'
                          ? 'bg-[#1b60b1] text-white'
                          : 'bg-[#eef4fb] text-[#1b60b1] border border-[#1b60b1]/25'
                      }`}
                    >
                      MAX 3 HRS / DAY
                    </span>
                  </div>
                  <div className="text-xs mt-1 opacity-85 font-satoshi">
                    {selectedSlotId === 'custom'
                      ? `Custom Window: ${customLabel} (${(Math.max(0, customDurationMins) / 60).toFixed(1)} hrs)`
                      : 'Choose any custom start & end time between 09:00 and 18:00 (max 3.0 hours/day)'}
                  </div>
                </button>

                {selectedSlotId === 'custom' && (
                  <div className="mt-3 p-4 rounded-xl bg-[#f8fafc] border border-[#d3dde8] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono-code text-[10px] font-bold uppercase text-[#0a1630]/70 mb-1">
                          Start Time
                        </label>
                        <select
                          value={customStartMins}
                          onChange={(e) => {
                            const nextStart = Number(e.target.value);
                            setCustomStartMins(nextStart);
                            if (customEndMins <= nextStart) {
                              setCustomEndMins(Math.min(FACILITY_CLOSE_MINUTES, nextStart + 60));
                            }
                            setFormError(null);
                          }}
                          className="w-full py-2 px-2.5 bg-white border border-[#d3dde8] rounded-lg text-xs font-mono-code font-bold text-[#0a1630] focus:outline-none focus:border-[#0a1630] cursor-pointer"
                        >
                          {timeOptions
                            .filter((o) => o.mins < FACILITY_CLOSE_MINUTES)
                            .map((o) => (
                              <option key={o.mins} value={o.mins}>
                                {o.label}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-mono-code text-[10px] font-bold uppercase text-[#0a1630]/70 mb-1">
                          End Time (Max +3 Hrs)
                        </label>
                        <select
                          value={customEndMins}
                          onChange={(e) => {
                            setCustomEndMins(Number(e.target.value));
                            setFormError(null);
                          }}
                          className="w-full py-2 px-2.5 bg-white border border-[#d3dde8] rounded-lg text-xs font-mono-code font-bold text-[#0a1630] focus:outline-none focus:border-[#0a1630] cursor-pointer"
                        >
                          {timeOptions
                            .filter((o) => o.mins > FACILITY_OPEN_MINUTES)
                            .map((o) => (
                              <option key={o.mins} value={o.mins}>
                                {o.label}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code pt-1">
                      <span className="text-[#0a1630] font-bold">
                        Duration:{' '}
                        <span
                          className={
                            customDurationMins > MAX_CUSTOM_DAILY_MINUTES || customDurationMins <= 0
                              ? 'text-[#c0202a]'
                              : 'text-[#009767]'
                          }
                        >
                          {customDurationMins > 0 ? `${(customDurationMins / 60).toFixed(1)} hrs` : 'Invalid'}
                        </span>
                      </span>
                      <span className="text-[#0a1630]/70">
                        Daily Allowance Remaining:{' '}
                        <strong className="text-[#1b60b1]">
                          {(remainingCustomMins / 60).toFixed(1)} / 3.0 hrs
                        </strong>
                      </span>
                    </div>

                    {customSlotError && (
                      <div className="p-2.5 bg-red-50 border border-red-300 text-red-700 text-xs rounded-lg flex items-start gap-2 font-satoshi">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                        <span>{customSlotError}</span>
                      </div>
                    )}
                  </div>
                )}

                {customBookingsTomorrow.length > 0 && (
                  <div className="mt-2.5 p-2.5 bg-[#f8fafc] border border-[#d3dde8] rounded-lg text-[11px] font-mono-code text-[#0a1630]/75 space-y-1">
                    <span className="font-bold uppercase text-[10px] text-[#0a1630] block">
                      Active Custom Reservations Tomorrow:
                    </span>
                    {customBookingsTomorrow.map((cb) => (
                      <div key={cb.id} className="flex flex-wrap items-center justify-between gap-1.5">
                        <span>• {cb.slotLabel}</span>
                        <span className="text-[#0a1630]/60 truncate max-w-full sm:max-w-[10rem]">{cb.researcherName}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {hasAttemptedSubmit && !selectedSlotId && (
                <div className="mt-2.5 p-2.5 bg-red-50 border border-red-300 text-red-700 text-xs rounded-xl flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>Please select a standard slot or configure a custom slot above.</span>
                </div>
              )}
            </div>

            {/* Step 2: Researcher Identity */}
            <div className="space-y-4 pt-4 border-t border-[#d3dde8]">
              <label className="block font-anton text-base uppercase text-[#0a1630] tracking-wider">
                2. RESEARCHER IDENTITY & DETAILS <span className="text-red-500">*</span>
              </label>

              {/* Name */}
              <div>
                <label className="block font-satoshi text-xs font-bold uppercase text-[#0a1630]/70 mb-1">
                  Full Researcher Name / Scholar ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#0a1630]/40">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={researcherName}
                    onChange={(e) => setResearcherName(e.target.value)}
                    placeholder="e.g., Dr. Ananya Sengupta / JRF-2026-44"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#d3dde8] rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#0a1630] focus:ring-1 focus:ring-[#1b60b1]"
                  />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block font-satoshi text-xs font-bold uppercase text-[#0a1630]/70 mb-1">
                  Department / Academic Division
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full py-2.5 px-3 bg-white border border-[#d3dde8] rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#0a1630] cursor-pointer"
                >
                  <option value="Department of Biotechnology">Department of Biotechnology</option>
                  <option value="Molecular Diagnostics & Genomics Lab">Molecular Diagnostics & Genomics Lab</option>
                  <option value="Biochemistry & Proteomics Core">Biochemistry & Proteomics Core</option>
                  <option value="Stem Cell & Tissue Culture Facility">Stem Cell & Tissue Culture Facility</option>
                  <option value="Pharmacognosy & Drug Discovery">Pharmacognosy & Drug Discovery</option>
                  <option value="Immunology & Microbiology">Immunology & Microbiology</option>
                  <option value="OTHER">Other Research Division (Specify)</option>
                </select>

                {department === 'OTHER' && (
                  <input
                    type="text"
                    required
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    placeholder="Enter division name..."
                    className="mt-2 w-full py-2 px-3 bg-white border border-[#d3dde8] rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#0a1630]"
                  />
                )}
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-satoshi text-xs font-bold uppercase text-[#0a1630]/70 mb-1">
                    Gmail / Institutional Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#0a1630]/40">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="scholar@gmail.com or @sriif-research.ac.in"
                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#d3dde8] rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#0a1630]"
                    />
                  </div>
                  {contactEmail.trim().length > 3 && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono-code">
                      {contactEmail.toLowerCase().endsWith('@gmail.com') || contactEmail.toLowerCase().endsWith('@googlemail.com') ? (
                        <span className="text-[#009767] font-bold">
                          ✓ Gmail verified for instant HTML pass delivery
                        </span>
                      ) : contactEmail.includes('@') && (contactEmail.includes('.edu') || contactEmail.includes('.ac.in') || contactEmail.includes('sriher')) ? (
                        <span className="text-[#1b60b1] font-bold">
                          ✓ Academic institution email verified
                        </span>
                      ) : (
                        <span className="text-amber-600">
                          ⓘ Please use @gmail.com or registered academic email
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-satoshi text-xs font-bold uppercase text-[#0a1630]/70 mb-1">
                    Contact Mobile Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#0a1630]/40">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#d3dde8] rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#0a1630]"
                    />
                  </div>
                </div>
              </div>

              {/* Purpose */}
              <div>
                <label className="block font-satoshi text-xs font-bold uppercase text-[#0a1630]/70 mb-1">
                  {isConferenceRoom
                    ? 'Meeting Agenda / Event Title & Expected Attendees'
                    : 'Brief Experiment Purpose / Sample Details'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={experimentPurpose}
                  onChange={(e) => setExperimentPurpose(e.target.value)}
                  placeholder={
                    isConferenceRoom
                      ? 'e.g., BIRAC-BioNEST Startup Cohort Progress Review (12 attendees, 4K display casting)...'
                      : 'e.g., Spectrophotometric DNA quantification of purified plasmid samples...'
                  }
                  className="w-full p-2.5 bg-white border border-[#d3dde8] rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#0a1630]"
                />
              </div>
            </div>

            {/* Step 3: SOP Safety Declaration */}
            <div className={`p-4 rounded-xl space-y-2 border transition-all ${
              hasAttemptedSubmit && !safetyAcknowledged
                ? 'bg-red-50/60 border-red-400 ring-1 ring-red-400'
                : 'bg-[#f8f9fa] border-[#d3dde8]'
            }`}>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={safetyAcknowledged}
                  onChange={(e) => setSafetyAcknowledged(e.target.checked)}
                  className="mt-1 w-4 h-4 text-[#0a1630] focus:ring-[#1b60b1] border-neutral-300 rounded-sm cursor-pointer"
                />
                <span className="font-satoshi text-xs text-[#0a1630] leading-relaxed">
                  {getInstrumentSopDeclaration(instrument)}
                </span>
              </label>
            </div>

            {/* Error Message */}
            {formError && (
              <div className="p-3 bg-red-50 border border-red-300 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={!isWorking || isSendingOtp}
                className="w-full py-4 bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white font-anton text-xl rounded-xl border-2 border-[#0a1630] shadow-[3px_3px_0px_#0a1630] transition-all transform hover:scale-[1.01] active:translate-y-0.5 uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <KeyRound className="w-5 h-5 text-[#0a1630]" />
                <span>{isSendingOtp ? 'Dispatching Passcode...' : 'Proceed to Authorize Slot (OTP) →'}</span>
              </button>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
};

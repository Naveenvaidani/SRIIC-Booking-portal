'use client';

import React, { useState, useEffect } from 'react';
import { Instrument, TimeSlotId, Booking } from '../types';
import { useLab } from '../context/LabContext';
import { useAuth } from '../context/AuthContext';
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
    getInstrumentSlotsTomorrow,
    createBooking,
    todayStr,
  } = useLab();
  const { user, openAuthModal } = useAuth();

  // Form Fields
  const [selectedSlotId, setSelectedSlotId] = useState<TimeSlotId | ''>('');
  const [researcherName, setResearcherName] = useState('');
  const [department, setDepartment] = useState('Department of Biotechnology');
  const [customDepartment, setCustomDepartment] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [experimentPurpose, setExperimentPurpose] = useState('');
  const [safetyAcknowledged, setSafetyAcknowledged] = useState(false);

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

  // Reset form whenever instrument changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedSlotId('');
      setFormError(null);
      setSafetyAcknowledged(false);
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
  const chosenSlot = slots.find((s) => s.slotId === selectedSlotId);
  const finalDepartment = department === 'OTHER' ? customDepartment.trim() : department;

  const handleProceedToOtp = async (e: React.FormEvent) => {
    e.preventDefault();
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

    if (!chosenSlot || chosenSlot.isBooked) {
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
      await sendBookingOtpEmail(
        researcherName.trim() || user.name,
        contactEmail.trim(),
        instrument.name,
        chosenSlot.label,
        tomorrowStr,
        code
      );
      setOtpNotice(`6-digit authorization passcode dispatched to ${contactEmail.trim()}`);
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
        chosenSlot?.label || 'Selected Slot',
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
      slotLabel: chosenSlot?.label || '',
      researcherName: researcherName.trim(),
      scholarId: user?.scholarId || 'JRF-2026-44',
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
          colors: ['#ffe17c', '#171e19', '#155A95', '#BA2026'],
        });
      } catch (err) {
        // Fallback gracefully
      }
      onBookingSuccess(result.booking);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      {/* Flux Brutalist Drawer Panel */}
      <div className="w-full max-w-2xl bg-white border-l-2 border-[#171e19] h-full overflow-y-auto flex flex-col justify-between shadow-2xl relative">
        {/* Drawer Header */}
        <div className="p-5 sm:p-6 border-b border-[#171e19]/10 bg-[#f8f9fa] sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#171e19] text-[#ffe17c] px-2.5 py-0.5 rounded-md">
                SLOT REQUISITION
              </span>
              <span className="font-mono-code text-xs text-[#171e19]/60 font-semibold">
                APPARATUS #{String(instrument.sNo).padStart(2, '0')}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-[#171e19]/15 hover:bg-neutral-200 transition-colors"
            >
              <X className="w-5 h-5 text-[#171e19]" />
            </button>
          </div>

          <div className="mt-3 flex items-start gap-3">
            {/* Zoomed out equipment thumbnail */}
            <div className="w-16 h-16 rounded-xl bg-white border border-[#171e19]/20 p-1 flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath(instrument.imageUrl)}
                alt={instrument.name}
                onError={(e) => {
                  e.currentTarget.src = getAssetPath('/sriif-logo.jpg');
                }}
                className="max-h-full max-w-full object-contain object-center"
              />
            </div>
            <div>
              <h2 className="font-satoshi font-bold text-xl sm:text-2xl text-[#171e19] leading-tight tracking-tight">
                {instrument.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs font-satoshi text-[#171e19]/70 mt-1">
                <span className="font-bold text-[#171e19]">{instrument.company}</span>
                <span>•</span>
                <span className="font-mono-code bg-white border border-[#171e19]/15 px-1.5 py-0.2 rounded-xs">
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
          <div className="bg-[#171e19] text-white p-4 rounded-xl border border-[#ffe17c]/40 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-anton text-sm uppercase tracking-wide text-[#ffe17c] flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#ffe17c]" />
                APPARATUS REQUISITION SESSION
              </span>
              <span className="font-mono-code text-[11px] bg-white/10 px-2 py-0.5 rounded-md text-[#b7c6c2]">
                AUTOMATED LOCK
              </span>
            </div>
            <div className="font-anton text-xl sm:text-2xl text-white tracking-wide">
              RESERVATION WINDOW: {tomorrowFormatted.toUpperCase()}
            </div>
            <p className="font-satoshi text-xs text-[#b7c6c2] mt-1.5 leading-relaxed">
              In accordance with Central Facility Policy, reservations are processed within the verified 24-hour cycle. Multi-day advance bookings are locked to guarantee equitable daily apparatus allocation.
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
                className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold uppercase text-[#171e19]/70 hover:text-[#171e19] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Modify Requisition Details</span>
              </button>

              {/* OTP Header Card */}
              <div className="p-5 bg-[#f8f9fa] border-2 border-[#171e19] rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#171e19] text-[#ffe17c] px-2.5 py-0.5 rounded-md flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" />
                    SLOT AUTHORIZATION OTP
                  </span>
                  <span className="text-[10px] font-mono-code text-[#171e19]/60 font-bold uppercase">
                    SECURITY CHECK
                  </span>
                </div>

                <div>
                  <h3 className="font-anton text-2xl uppercase text-[#171e19]">
                    Verify 6-Digit Passcode
                  </h3>
                  <p className="text-xs font-satoshi text-[#171e19]/70 mt-1 leading-relaxed">
                    A secure one-time passcode was dispatched to <strong>{contactEmail}</strong> to authorize your reservation for <strong>{instrument.name}</strong> on <strong>{tomorrowFormatted}</strong> ({chosenSlot?.label}).
                  </p>
                </div>

                {/* Dev Quick-Fill Helper for instant testing */}
                <div className="pt-2 border-t border-[#171e19]/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-code text-[#171e19]/60">
                    Direct Code Test Helper:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpInput(generatedOtp);
                      setOtpError(null);
                    }}
                    className="px-3 py-1 bg-[#171e19] text-[#ffe17c] hover:bg-black font-mono-code text-xs font-bold rounded-lg transition-all border border-[#ffe17c]/40 cursor-pointer shadow-xs"
                    title="Click to automatically fill generated OTP for testing"
                  >
                    Quick-Fill Code: {generatedOtp}
                  </button>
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
                  <label className="block font-mono-code text-xs uppercase font-bold text-[#171e19]/80 mb-2">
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
                    className="w-full text-center text-3xl font-mono-code font-bold tracking-[0.5em] py-3 px-4 bg-white border-2 border-[#171e19] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ffe17c] text-[#171e19]"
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
                  className="w-full py-4 bg-[#ffe17c] hover:bg-[#fad866] text-[#171e19] font-anton text-xl rounded-xl border-2 border-[#171e19] shadow-[3px_3px_0px_#171e19] transition-all transform hover:scale-[1.01] active:translate-y-0.5 uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-5 h-5 text-[#171e19]" />
                  <span>{isSubmitting ? 'Verifying & Reserving...' : 'Authorize & Issue Pass'}</span>
                </button>

                <div className="flex items-center justify-between text-xs font-mono-code text-[#171e19]/60 pt-2">
                  <span>Didn&apos;t receive the email?</span>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isSendingOtp}
                    className="text-[#155A95] font-bold underline hover:text-[#171e19] cursor-pointer"
                  >
                    {isSendingOtp ? 'Sending...' : 'Resend Passcode'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <form onSubmit={handleProceedToOtp} className="space-y-6">
            {/* Step 1: Slot Selection */}
            <div>
              <label className="block font-anton text-base uppercase text-[#171e19] tracking-wider mb-2">
                1. SELECT APPARATUS TIME SLOT <span className="text-red-500">*</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {slots.map((slot) => {
                  const isSelected = selectedSlotId === slot.slotId;
                  const isBooked = slot.isBooked;

                  return (
                    <button
                      key={slot.slotId}
                      type="button"
                      disabled={!isWorking || isBooked}
                      onClick={() => setSelectedSlotId(slot.slotId)}
                      className={`p-3.5 rounded-xl border text-left transition-all duration-150 relative ${!isWorking || isBooked
                          ? 'bg-neutral-100 border-neutral-300 text-neutral-400 cursor-not-allowed opacity-75'
                          : isSelected
                            ? 'bg-[#171e19] border-[#171e19] text-white shadow-md ring-2 ring-[#ffe17c]'
                            : 'bg-white border-[#171e19]/20 hover:border-[#171e19] hover:bg-[#f8f9fa] text-[#171e19]'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-code text-xs font-bold uppercase tracking-wider">
                          {slot.slotId.replace('slot-', 'SLOT ')}
                        </span>
                        {isBooked ? (
                          <span className="font-satoshi text-[10px] uppercase font-bold text-red-500 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded-xs">
                            RESERVED
                          </span>
                        ) : isSelected ? (
                          <span className="font-satoshi text-[10px] uppercase font-bold text-[#171e19] bg-[#ffe17c] px-2 py-0.2 rounded-xs">
                            SELECTED
                          </span>
                        ) : (
                          <span className="font-satoshi text-[10px] uppercase font-bold text-[#1E7E53] bg-[#EAF5EE] px-1.5 py-0.2 rounded-xs">
                            AVAILABLE
                          </span>
                        )}
                      </div>

                      <div className="font-anton text-lg mt-1 tracking-wide">
                        {slot.label}
                      </div>

                      {isBooked && slot.booking && (
                        <div className="mt-1 text-[11px] font-satoshi text-neutral-500 truncate">
                          Claimed: {slot.booking.researcherName}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Researcher Identity */}
            <div className="space-y-4 pt-4 border-t border-[#171e19]/10">
              <label className="block font-anton text-base uppercase text-[#171e19] tracking-wider">
                2. RESEARCHER IDENTITY & DETAILS <span className="text-red-500">*</span>
              </label>

              {/* Name */}
              <div>
                <label className="block font-satoshi text-xs font-bold uppercase text-[#171e19]/70 mb-1">
                  Full Researcher Name / Scholar ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#171e19]/40">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={researcherName}
                    onChange={(e) => setResearcherName(e.target.value)}
                    placeholder="e.g., Dr. Ananya Sengupta / JRF-2026-44"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#171e19]/20 rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#171e19] focus:ring-1 focus:ring-[#ffe17c]"
                  />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block font-satoshi text-xs font-bold uppercase text-[#171e19]/70 mb-1">
                  Department / Academic Division
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full py-2.5 px-3 bg-white border border-[#171e19]/20 rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#171e19] cursor-pointer"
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
                    className="mt-2 w-full py-2 px-3 bg-white border border-[#171e19]/20 rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#171e19]"
                  />
                )}
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-satoshi text-xs font-bold uppercase text-[#171e19]/70 mb-1">
                    Gmail / Institutional Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#171e19]/40">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="scholar@gmail.com or @sriif-research.ac.in"
                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#171e19]/20 rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#171e19]"
                    />
                  </div>
                  {contactEmail.trim().length > 3 && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono-code">
                      {contactEmail.toLowerCase().endsWith('@gmail.com') || contactEmail.toLowerCase().endsWith('@googlemail.com') ? (
                        <span className="text-[#1E7E53] font-bold">
                          ✓ Gmail verified for instant HTML pass delivery
                        </span>
                      ) : contactEmail.includes('@') && (contactEmail.includes('.edu') || contactEmail.includes('.ac.in') || contactEmail.includes('sriher')) ? (
                        <span className="text-[#155A95] font-bold">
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
                  <label className="block font-satoshi text-xs font-bold uppercase text-[#171e19]/70 mb-1">
                    Contact Mobile Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#171e19]/40">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#171e19]/20 rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#171e19]"
                    />
                  </div>
                </div>
              </div>

              {/* Purpose */}
              <div>
                <label className="block font-satoshi text-xs font-bold uppercase text-[#171e19]/70 mb-1">
                  Brief Experiment Purpose / Sample Details
                </label>
                <textarea
                  rows={2}
                  required
                  value={experimentPurpose}
                  onChange={(e) => setExperimentPurpose(e.target.value)}
                  placeholder="e.g., Spectrophotometric DNA quantification of purified plasmid samples..."
                  className="w-full p-2.5 bg-white border border-[#171e19]/20 rounded-lg text-sm font-satoshi focus:outline-none focus:border-[#171e19]"
                />
              </div>
            </div>

            {/* Step 3: SOP Safety Declaration */}
            <div className="p-4 bg-[#f8f9fa] border border-[#171e19]/15 rounded-xl space-y-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={safetyAcknowledged}
                  onChange={(e) => setSafetyAcknowledged(e.target.checked)}
                  className="mt-1 w-4 h-4 text-[#171e19] focus:ring-[#ffe17c] border-neutral-300 rounded-sm cursor-pointer"
                />
                <span className="font-satoshi text-xs text-[#171e19] leading-relaxed">
                  <strong>Mandatory Safety & SOP Compliance Sign-off:</strong> I certify that I have read the standard operating procedure for this apparatus. I agree to counterbalance centrifuge buckets, wear required containment PPE, clean pedestals with deionized water post-run, and immediately report any thermal/mechanical irregularities.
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
                className="w-full py-4 bg-[#ffe17c] hover:bg-[#fad866] text-[#171e19] font-anton text-xl rounded-xl border-2 border-[#171e19] shadow-[3px_3px_0px_#171e19] transition-all transform hover:scale-[1.01] active:translate-y-0.5 uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <KeyRound className="w-5 h-5 text-[#171e19]" />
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

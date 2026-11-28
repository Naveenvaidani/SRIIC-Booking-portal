'use client';

import React, { useEffect } from 'react';
import { X, Calendar, ArrowRight, Sparkles, CheckCircle2, UserCheck, ShieldCheck } from 'lucide-react';
import { getAssetPath } from '../utils/assetPath';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookSlot: () => void;
  onCheckInOut: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  isOpen,
  onClose,
  onBookSlot,
  onCheckInOut,
}) => {
  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-xs font-satoshi animate-in fade-in duration-200">
      {/* Click outside backdrop */}
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      {/* Modal Card with 2-Column Layout matching SRIIF design */}
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-slate-200 relative animate-in zoom-in-95 duration-200">
        
        {/* Left Column: Dark Institutional Navy with glowing dots mesh */}
        <div className="bg-[#0a1630] text-white p-7 sm:p-9 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle laboratory ambient bokeh overlay */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[#1b60b1]/30 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-[#c0202a]/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10">
            {/* Soft pink / coral eyebrow badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#f87171] text-xs font-bold uppercase tracking-wider mb-5">
              <span>📢</span>
              <span>WHAT IS THIS PORTAL FOR?</span>
            </div>

            {/* Display Headline */}
            <h2 className="font-anton text-2xl sm:text-3xl lg:text-4xl text-white uppercase leading-tight tracking-tight">
              SRIIF Central Research Apparatus & Slot Booking Portal
            </h2>

            {/* Explanatory Body */}
            <p className="mt-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              The official centralized reservation ledger for all <strong>30 core analytical research instruments</strong> at Sri Ramachandra Innovation Incubation Foundation (BIRAC-BioNEST @ SRIHER).
            </p>

            <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Designed for accredited scholars, principal investigators, and incubated startups to eliminate paper logbook conflicts, enforce rolling 24-hour booking fairness, certify mandatory safety SOP compliance, and issue cryptographically verified Form 404 entry passes.
            </p>
          </div>

          {/* Left Footer Meta */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-code text-slate-400 relative z-10">
            <span>BIRAC-BioNEST @ SRIHER</span>
            <span className="text-[#3d7fd6]">v2.4 ACTIVE</span>
          </div>
        </div>

        {/* Right Column: Clean White with Highlights and Action Buttons */}
        <div className="bg-white p-7 sm:p-9 lg:p-10 flex flex-col justify-between relative">
          
          {/* Top Row: Eyebrow + Close Button */}
          <div className="flex items-center justify-between mb-6">
            <span className="font-satoshi text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              PORTAL CAPABILITIES
            </span>

            {/* Close Button matching reference */}
            <button
              onClick={onClose}
              aria-label="Close dialog"
              className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Highlights List with Dark Rounded Date/Feature Badges */}
          <div className="space-y-4 my-auto">
            {/* Item 1 */}
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#0a1630] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                <span className="font-anton text-lg leading-none">30</span>
                <span className="text-[9px] font-mono-code uppercase font-bold text-slate-300 mt-0.5">FLEET</span>
              </div>
              <div className="pt-0.5">
                <h4 className="font-bold text-sm text-[#0a1630] leading-snug">
                  Audited Research Instruments
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Real-time telemetry across HPLC, Veriti PCR, NanoDrop, Lyophilizers, and Cold Chain bays.
                </p>
              </div>
            </div>

            {/* Item 2 */}
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#0a1630] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                <span className="font-anton text-lg leading-none">24</span>
                <span className="text-[9px] font-mono-code uppercase font-bold text-slate-300 mt-0.5">HRS</span>
              </div>
              <div className="pt-0.5">
                <h4 className="font-bold text-sm text-[#0a1630] leading-snug">
                  Rolling 24-Hr Advance Window
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Daily 2-hour atomic intervals (09:00 - 18:00) with automatic conflict and double-booking lockout.
                </p>
              </div>
            </div>

            {/* Item 3 */}
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#0a1630] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                <span className="font-anton text-sm leading-none">F-404</span>
                <span className="text-[9px] font-mono-code uppercase font-bold text-[#f87171] mt-0.5">PASS</span>
              </div>
              <div className="pt-0.5">
                <h4 className="font-bold text-sm text-[#0a1630] leading-snug">
                  Certified Requisition & Entry Pass
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Authenticated Form 404 allocation slip with barcode clearance dispatched straight to your email.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Action Buttons: Slot Book & Check-In Check-Out */}
          <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
            {/* Slot Book Button (Crimson Button matching reference) */}
            <button
              onClick={() => {
                onClose();
                onBookSlot();
              }}
              className="flex-1 px-5 py-3 rounded-xl bg-[#c0202a] hover:bg-[#a01821] text-white font-satoshi font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
            >
              <Sparkles className="w-4 h-4 text-[#fee685]" />
              <span>Book Apparatus Slot</span>
            </button>

            {/* Session Check-In / Out Button (White Bordered Button) */}
            <button
              onClick={() => {
                onClose();
                onCheckInOut();
              }}
              className="flex-1 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-[#0a1630] font-satoshi font-bold text-xs sm:text-sm border border-slate-300 transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              title="Access your active passes to Check-In or Check-Out of your apparatus run"
            >
              <UserCheck className="w-4 h-4 text-[#1b60b1]" />
              <span>Session Check-In / Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

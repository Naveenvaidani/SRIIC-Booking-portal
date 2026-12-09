'use client';

import React, { useEffect } from 'react';
import { X, Sparkles, UserCheck, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';
import { useLab } from '../context/LabContext';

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
  const { stats } = useLab();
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
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs font-satoshi animate-in fade-in duration-200">
      {/* Click outside backdrop */}
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      {/* Modal Card matching official SRIIF Popup Layout */}
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90dvh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 border border-slate-200 relative animate-in zoom-in-95 duration-200">
        
        {/* Left Column (7 cols): Dark Institutional Navy with glowing ambient mesh */}
        <div className="md:col-span-7 bg-[#071021] text-white p-6 sm:p-9 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle laboratory ambient bokeh overlay */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[#1b60b1]/25 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-[#c0202a]/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10">
            {/* Soft pink / coral eyebrow */}
            <div className="inline-flex items-center gap-1.5 text-[#f87171] text-xs font-bold uppercase tracking-wider mb-4">
              <span className="text-sm">📢</span>
              <span>WHAT IS THIS PORTAL FOR?</span>
            </div>

            {/* Display Headline */}
            <h2 className="font-anton text-xl sm:text-2xl lg:text-[27px] text-white uppercase leading-snug tracking-tight">
              Instruments &amp; Conference Room. Reserve Your Slot.
            </h2>

            {/* Explanatory Body (Scoped to SRIIF & SRIHER, no "across India") */}
            <p className="mt-4 text-xs sm:text-sm text-slate-300 leading-relaxed font-satoshi">
              Accredited SRIHER scholars, faculty researchers, and incubated startups can reserve all <strong>{stats.totalInstruments} core analytical research instruments</strong> and the <strong>Executive Conference Room</strong> at Sri Ramachandra Innovation Incubation Foundation (BIRAC-BioNEST @ SRIHER).
            </p>

            <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed font-satoshi">
              Enforcing rolling 24-hour day-prior locking, safety SOP compliance certification, and issuing cryptographically verified Form 404 allocation passes.
            </p>
          </div>

          {/* Action Buttons at bottom of left column (matching Image 2 position) */}
          <div className="mt-6 pt-5 border-t border-white/10 relative z-10 flex flex-col sm:flex-row gap-3">
            {/* Primary Action Button (Gradient matching Image 1) */}
            <button
              onClick={() => {
                onClose();
                onBookSlot();
              }}
              className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-[#1d5ba4] via-[#7d3765] to-[#c0202a] hover:brightness-110 text-white font-satoshi font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer tracking-wide"
            >
              <Sparkles className="w-4 h-4 text-[#fee685]" />
              <span>Book Apparatus Slot</span>
            </button>

            {/* Secondary Action Button (Clean White / Light Border matching Image 2) */}
            <button
              onClick={() => {
                onClose();
                onCheckInOut();
              }}
              className="flex-1 px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-[#0a1630] font-satoshi font-bold text-xs sm:text-sm transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer tracking-wide"
              title="Access your active passes to Check-In or Check-Out of your apparatus run"
            >
              <UserCheck className="w-4 h-4 text-[#1b60b1]" />
              <span>Session Check-In / Out</span>
            </button>
          </div>
        </div>

        {/* Right Column (5 cols): Clean White with Coming Up Events matching Image 2 */}
        <div className="md:col-span-5 bg-white p-6 sm:p-8 lg:p-9 flex flex-col justify-between relative">
          
          {/* Top Row: Eyebrow + Close Button */}
          <div className="flex items-center justify-between mb-5">
            <span className="font-satoshi text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              COMING UP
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

          {/* Highlights List with Dark Rounded Date Badges matching reference Image 2 */}
          <div className="space-y-4 my-auto">
            {/* Event 1 (Matching Image 2: 10 DEC Incubation applications close) */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0a1630] text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
                <span className="font-anton text-lg leading-none">10</span>
                <span className="text-[9px] font-mono-code uppercase font-bold text-slate-300 mt-0.5">DEC</span>
              </div>
              <div className="pt-0.5">
                <h4 className="font-bold text-sm text-[#0a1630] leading-snug">
                  Incubation applications close
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Online • BIRAC-BioNEST @ SRIHER
                </p>
              </div>
            </div>

            {/* Event 2 (Matching Image 2: 11 DEC Hands-on HPLC workshop) */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0a1630] text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
                <span className="font-anton text-lg leading-none">11</span>
                <span className="text-[9px] font-mono-code uppercase font-bold text-slate-300 mt-0.5">DEC</span>
              </div>
              <div className="pt-0.5">
                <h4 className="font-bold text-sm text-[#0a1630] leading-snug">
                  Hands-on HPLC workshop
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  SRIIF Lab, SRIHER (in person)
                </p>
              </div>
            </div>

            {/* Feature 3: Live Telemetry across Core Apparatus & Conference Room */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0a1630] text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
                <span className="font-anton text-base leading-none">{stats.totalInstruments}+1</span>
                <span className="text-[9px] font-mono-code uppercase font-bold text-[#f87171] mt-0.5">ASSETS</span>
              </div>
              <div className="pt-0.5">
                <h4 className="font-bold text-sm text-[#0a1630] leading-snug">
                  Apparatus &amp; Conference Room
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Rolling 24-hr day-prior lock &amp; Form 404 pass
                </p>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono-code text-slate-400">
            <span>SRIIF · BioNEST @ SRIHER</span>
            <span className="text-[#1b60b1] font-bold">PORTAL v2.4</span>
          </div>
        </div>
      </div>
    </div>
  );
};

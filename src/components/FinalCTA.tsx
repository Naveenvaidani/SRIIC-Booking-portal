'use client';

import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useLab } from '../context/LabContext';

interface FinalCTAProps {
  onQuickBookClick: () => void;
  onOpenGuidelines: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({
  onQuickBookClick,
  onOpenGuidelines,
}) => {
  const { stats } = useLab();

  return (
    <section className="relative py-14 sm:py-20 px-4 sm:px-6 bg-[#eef4fb] text-[#0a1630] border-y border-[#d3dde8] overflow-hidden">
      {/* Subtle radial ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(90vw,37.5rem)] h-[clamp(10rem,28vw,16.25rem)] bg-white/70 rounded-full blur-3xl pointer-events-none -z-0"></div>

      <div className="max-w-3xl mx-auto text-center relative z-10">
        {/* Main Headline */}
        <h2 className="font-anton text-2xl sm:text-3xl md:text-4xl text-[#0a1630] uppercase leading-snug tracking-tight">
          READY TO SECURE YOUR NEXT EXPERIMENT<span className="text-[#c0202a]">?</span>
        </h2>

        {/* Subtitle */}
        <p className="mt-2.5 font-satoshi text-xs sm:text-sm md:text-base text-[#45556c] max-w-lg mx-auto leading-relaxed">
          {stats.operationalCount} core analytical instruments are verified and ready. Reserve your 2-hour atomic slot before intervals fill up.
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onQuickBookClick}
            className="px-7 py-3 bg-gradient-to-r from-[#1d5ba4] via-[#7d3765] to-[#c0202a] hover:brightness-110 text-white font-satoshi font-bold text-xs sm:text-sm rounded-full shadow-sm transition-all duration-200 transform hover:scale-[1.02] active:translate-y-0.5 tracking-wide flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#fee685]" />
            <span>Book Instrument Slot</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenGuidelines}
            className="px-5 py-3 bg-white hover:bg-slate-50 text-[#0a1630] font-anton text-xs rounded-xl border border-[#d3dde8] shadow-2xs transition-all duration-200 uppercase tracking-wide cursor-pointer"
          >
            Review SOP & Rules
          </button>
        </div>

        {/* Micro Policy Footer */}
        <div className="mt-5 text-[11px] font-mono-code text-[#62748e] flex flex-wrap items-center justify-center gap-3">
          <span>24-HR ADVANCE ALLOCATION</span>
          <span>•</span>
          <span>INSTANT FORM 404 PASS</span>
          <span>•</span>
          <span>SRIIF · SRIHER CHENNAI</span>
        </div>
      </div>
    </section>
  );
};

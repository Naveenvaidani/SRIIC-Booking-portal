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
  const { tomorrowFormatted, stats } = useLab();

  return (
    <section className="relative py-12 sm:py-16 px-4 sm:px-6 bg-gradient-to-r from-[#0a1630] via-[#120c3a] to-[#0a1630] text-white border-y border-[#d3dde8]/20 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#1b60b1]/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-3xl mx-auto text-center relative z-10">
        {/* Compact Micro-Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#3d7fd6] text-[10px] font-mono-code font-bold uppercase tracking-tight mb-3 shadow-xs backdrop-blur">
          <span className="w-1.5 h-1.5 rounded-full bg-[#3d7fd6] animate-pulse shrink-0"></span>
          <span>ACTIVE APPARATUS REQUISITION • {tomorrowFormatted.split(',')[0].toUpperCase()}</span>
        </div>

        {/* Headline */}
        <h2 className="font-anton text-2xl sm:text-3xl md:text-4xl text-white uppercase leading-tight tracking-tight">
          READY TO SECURE YOUR NEXT EXPERIMENT<span className="text-[#c0202a]">?</span>
        </h2>

        {/* Subtitle */}
        <p className="mt-2 font-satoshi text-xs sm:text-sm text-[#d3dde8]/80 max-w-lg mx-auto leading-relaxed">
          {stats.operationalCount} core analytical instruments are verified and ready. Reserve your 2-hour atomic slot before intervals fill up.
        </p>

        {/* Buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onQuickBookClick}
            className="px-6 py-3 bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white font-anton text-xs sm:text-sm rounded-xl shadow-md transition-all duration-200 transform hover:scale-[1.02] active:translate-y-0.5 uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#fee685]" />
            <span>Book Instrument Slot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenGuidelines}
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-anton text-xs rounded-xl border border-white/25 transition-all duration-200 uppercase tracking-wide cursor-pointer"
          >
            Review SOP & Rules
          </button>
        </div>

        {/* Micro Footer */}
        <div className="mt-4 text-[10px] font-mono-code text-[#d3dde8]/60 flex flex-wrap items-center justify-center gap-3">
          <span>24-HR ADVANCE POLICY</span>
          <span>•</span>
          <span>INSTANT ALLOCATION PASS</span>
          <span>•</span>
          <span>SRIIF · SRIHER CHENNAI</span>
        </div>
      </div>
    </section>
  );
};

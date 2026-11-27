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
    <section className="relative py-8 sm:py-10 px-4 sm:px-6 bg-[#ffe17c] border-b border-[#171e19]/15">
      <div className="max-w-3xl mx-auto text-center relative z-10">
        {/* Compact Micro-Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#171e19] text-white text-[9.5px] font-mono-code font-bold uppercase tracking-tight mb-2.5 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#ffe17c] animate-pulse shrink-0"></span>
          <span>ACTIVE APPARATUS REQUISITION • {tomorrowFormatted.split(',')[0].toUpperCase()}</span>
        </div>

        {/* Compact Headline */}
        <h2 className="font-anton text-2xl sm:text-3xl md:text-4xl text-[#171e19] uppercase leading-tight tracking-tight">
          READY TO SECURE YOUR NEXT EXPERIMENT<span className="text-[#155A95]">?</span>
        </h2>

        {/* Compact Subtitle */}
        <p className="mt-1.5 font-satoshi text-xs sm:text-sm text-[#171e19]/80 max-w-lg mx-auto leading-relaxed">
          {stats.operationalCount} core analytical instruments are verified and ready. Reserve your 2-hour atomic slot before intervals fill up.
        </p>

        {/* Compact Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={onQuickBookClick}
            className="px-5 py-2.5 bg-[#171e19] hover:bg-[#272727] text-white font-anton text-xs sm:text-sm rounded-lg shadow-sm transition-all duration-200 transform hover:scale-[1.02] active:translate-y-0.5 uppercase tracking-wide flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#ffe17c]" />
            <span>Book Instrument Slot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenGuidelines}
            className="px-4 py-2.5 bg-white/90 hover:bg-white text-[#171e19] font-anton text-xs rounded-lg border border-[#171e19]/20 transition-all duration-200 uppercase tracking-wide"
          >
            Review SOP & Rules
          </button>
        </div>

        {/* Compact Micro Footer */}
        <div className="mt-3 text-[10px] font-mono-code text-[#171e19]/60 flex flex-wrap items-center justify-center gap-2.5">
          <span>24-HR ADVANCE POLICY</span>
          <span>•</span>
          <span>INSTANT ALLOCATION PASS</span>
          <span>•</span>
          <span>ZERO GHOST SLOTS</span>
        </div>
      </div>
    </section>
  );
};

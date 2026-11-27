'use client';

import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { ArrowRight, Search, CheckCircle2, ShieldAlert, Sparkles, Wrench, Database } from 'lucide-react';

interface HeroSectionProps {
  onSearchSubmit: (query: string) => void;
  onQuickBookClick: () => void;
  onOpenGuidelines: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearchSubmit,
  onQuickBookClick,
  onOpenGuidelines,
}) => {
  const { tomorrowFormatted, stats, virtualDaysOffset } = useLab();
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchInput);
  };

  return (
    <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 bg-grid-pattern overflow-hidden border-b border-[#171e19]/10">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-[#ffe17c]/20 rounded-full blur-3xl pointer-events-none -z-10"></div>

      <div className="max-w-6xl mx-auto text-center relative z-10">
        {/* Badge with yellow dot indicator */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-[#171e19]/15 shadow-xs mb-6 sm:mb-8 transition-transform hover:scale-105 duration-200 cursor-default">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ffe17c] ring-4 ring-[#ffe17c]/30 animate-pulse"></span>
          <span className="font-satoshi text-xs font-bold uppercase tracking-widest text-[#171e19]">
            CENTRAL RESEARCH FACILITY • OFFICIAL INSTRUMENTATION PORTAL
          </span>
        </div>

        {/* Display Headline in Anton with rotated yellow highlight - decreased size */}
        <h1 className="font-anton text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-[#171e19] uppercase leading-[0.95] tracking-tight max-w-4xl mx-auto">
          CORE LAB INSTRUMENTS.{' '}
          <span className="block sm:inline">
            RESERVE YOUR{' '}
            <span className="relative inline-block px-2.5 sm:px-3.5 mt-2 sm:mt-0">
              {/* Rotated yellow highlight bar */}
              <span
                className="absolute inset-0 bg-[#ffe17c] -rotate-[2deg] z-0 rounded-xs shadow-xs transform -skew-x-2"
                style={{
                  top: '-3px',
                  bottom: '-3px',
                  left: '-6px',
                  right: '-6px',
                }}
              ></span>
              <span className="relative z-10 text-[#171e19]">SLOT.</span>
            </span>
          </span>
        </h1>

        {/* Subheadline in Satoshi */}
        <p className="mt-6 sm:mt-8 font-satoshi text-base sm:text-xl text-[#171e19]/70 max-w-2xl mx-auto leading-relaxed">
          The centralized digital ledger for all <strong>30 Core Research Instruments</strong> at SRIIF / BIRAC-BioNEST. Instant slot conflict lockout, real-time availability, and verified apparatus requisition.
        </p>

        {/* Quick Search / Requisition Form: Side-by-side input & massive Anton button */}
        <form onSubmit={handleSearch} className="mt-8 sm:mt-10 max-w-md sm:max-w-xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#171e19]/50">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search 30 apparatus (e.g. 'Veriti PCR', 'Centrifuge', 'IMPLEN')..."
                className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-[#171e19]/20 rounded-lg font-satoshi text-sm sm:text-base text-[#171e19] placeholder-[#171e19]/40 focus:outline-none focus:border-[#171e19] focus:ring-2 focus:ring-[#ffe17c] transition-all shadow-xs"
              />
            </div>
            <button
              type="submit"
              className="bg-[#ffe17c] hover:bg-[#fad866] text-[#171e19] font-anton text-lg sm:text-xl px-7 py-3.5 rounded-lg border-2 border-[#171e19] transition-all duration-200 transform hover:scale-[1.02] shadow-[2px_2px_0px_#171e19] active:translate-y-0.5 uppercase tracking-wide flex items-center justify-center gap-2 shrink-0"
            >
              <span>Explore Fleet</span>
              <ArrowRight className="w-5 h-5 text-[#171e19]" />
            </button>
          </div>
        </form>

        {/* Real-time Metric Counter Strip (Flux High-Contrast Style) */}
        <div className="mt-12 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
          {/* Card 1: Total Fleet */}
          <div className="bg-white border border-[#171e19]/10 rounded-xl p-4 sm:p-5 shadow-xs transition-card hover:-translate-y-1">
            <div className="flex items-center justify-between text-xs font-satoshi uppercase tracking-wider text-[#171e19]/60 font-bold">
              <span>TOTAL INVENTORY</span>
              <Database className="w-4 h-4 text-[#155A95]" />
            </div>
            <div className="mt-2 font-anton text-4xl sm:text-5xl text-[#171e19]">
              {stats.totalInstruments}
            </div>
            <div className="mt-1 text-xs text-[#171e19]/60 font-medium">
              Audited Core Apparatus
            </div>
          </div>

          {/* Card 2: Operational Ready */}
          <div className="bg-white border border-[#171e19]/10 rounded-xl p-4 sm:p-5 shadow-xs transition-card hover:-translate-y-1">
            <div className="flex items-center justify-between text-xs font-satoshi uppercase tracking-wider text-[#1E7E53] font-bold">
              <span>READY TO BOOK</span>
              <CheckCircle2 className="w-4 h-4 text-[#1E7E53]" />
            </div>
            <div className="mt-2 font-anton text-4xl sm:text-5xl text-[#1E7E53]">
              {stats.operationalCount}
            </div>
            <div className="mt-1 text-xs text-[#1E7E53] font-medium">
              100% Operational Telemetry
            </div>
          </div>

          {/* Card 3: In Maintenance */}
          <div className="bg-white border border-[#171e19]/10 rounded-xl p-4 sm:p-5 shadow-xs transition-card hover:-translate-y-1">
            <div className="flex items-center justify-between text-xs font-satoshi uppercase tracking-wider text-[#C83E3B] font-bold">
              <span>MAINTENANCE HOLD</span>
              <Wrench className="w-4 h-4 text-[#C83E3B]" />
            </div>
            <div className="mt-2 font-anton text-4xl sm:text-5xl text-[#C83E3B]">
              {stats.outOfServiceCount}
            </div>
            <div className="mt-1 text-xs text-[#C83E3B] font-medium">
              Safety Lockout Active
            </div>
          </div>

          {/* Card 4: Daily Schedule */}
          <div className="bg-[#171e19] text-white border border-[#171e19] rounded-xl p-4 sm:p-5 shadow-xs transition-card hover:-translate-y-1">
            <div className="flex items-center justify-between text-xs font-satoshi uppercase tracking-wider text-[#ffe17c] font-bold">
              <span>DAILY SCHEDULE</span>
              <span className="w-2 h-2 rounded-full bg-[#ffe17c] animate-pulse"></span>
            </div>
            <div className="mt-2 font-anton text-2xl sm:text-3xl text-white truncate">
              OPEN
            </div>
            <div className="mt-1 text-xs text-[#ffe17c] font-medium">
              {stats.tomorrowBookedSlots} Slots Reserved
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

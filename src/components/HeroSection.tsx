'use client';

import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { ArrowRight, Search, CheckCircle2, ShieldAlert, Sparkles, Wrench, Database } from 'lucide-react';

interface HeroSectionProps {
  onSearchSubmit: (query: string) => void;
  onQuickBookClick: () => void;
  onOpenGuidelines: () => void;
  onOpenWelcomeModal?: () => void;
  onFilterByCondition?: (cond: 'ALL' | 'Working' | 'Not Working') => void;
  onGoToSchedule?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearchSubmit,
  onQuickBookClick,
  onOpenGuidelines,
  onOpenWelcomeModal,
  onFilterByCondition,
  onGoToSchedule,
}) => {
  const { instruments, stats } = useLab();
  const hasConferenceRoom = instruments.some((i) => i.category === 'Conference & Meeting Space');
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchInput);
  };

  return (
    <section className="relative pt-24 sm:pt-36 pb-14 sm:pb-24 px-4 sm:px-6 lg:px-8 bg-grid-pattern overflow-hidden border-b border-[#d3dde8]">
      {/* Background radial glow matching sriif-web brand atmosphere */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,44rem)] h-[clamp(12rem,30vw,22rem)] bg-[#1b60b1]/10 rounded-full blur-3xl pointer-events-none -z-10"></div>

      <div className="max-w-6xl mx-auto text-center relative z-10">
        {/* Display Headline in Bricolage / Anton with modern brand highlight */}
        <h1 className="font-anton text-[clamp(1.65rem,4.5vw,2.5rem)] text-[#0a1630] uppercase leading-[1.15] tracking-tight max-w-3xl mx-auto">
          <span className="block">
            {hasConferenceRoom ? 'INSTRUMENTS & CONFERENCE ROOM.' : 'CORE LABORATORY INSTRUMENTS.'}
          </span>
          <span className="block mt-1.5">
            RESERVE YOUR{' '}
            <span className="relative inline-block px-2.5 sm:px-3.5 mx-1 text-white">
              {/* Brand Blue highlight bar */}
              <span
                className="absolute inset-0 bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] -rotate-[1.5deg] z-0 rounded-lg shadow-sm"
                style={{
                  top: '-2px',
                  bottom: '-2px',
                  left: '-4px',
                  right: '-4px',
                }}
              ></span>
              <span className="relative z-10">SLOT.</span>
            </span>
          </span>
        </h1>

        {/* Subheadline in Plus Jakarta Sans */}
        <p className="mt-5 sm:mt-6 font-satoshi text-sm sm:text-base text-[#45556c] max-w-2xl mx-auto leading-relaxed">
          {hasConferenceRoom ? (
            <>
              Seamless 24-hour slot reservations for <strong>{stats.totalInstruments} Core Research Instruments</strong> and our <strong>Executive Conference Facility</strong> at SRIIF · BioNEST @ SRIHER.
            </>
          ) : (
            <>
              Seamless 24-hour slot reservations for <strong>{stats.totalInstruments} Core Research Instruments</strong> at SRIIF · BioNEST @ SRIHER.
            </>
          )}
        </p>

        {/* Quick Search / Requisition Form: Brand styled */}
        <form onSubmit={handleSearch} className="mt-8 sm:mt-10 max-w-md sm:max-w-xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#62748e]">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={hasConferenceRoom ? 'Search apparatus or Conference Room...' : 'Search apparatus by name, maker, or code...'}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-[#d3dde8] rounded-xl font-satoshi text-sm sm:text-base text-[#0a1630] placeholder-[#90a1b9] focus:outline-none focus:border-[#1b60b1] focus:ring-3 focus:ring-[#1b60b1]/20 transition-all shadow-xs"
              />
            </div>
            <button
              type="submit"
              className="bg-gradient-to-r from-[#1d5ba4] via-[#7d3765] to-[#c0202a] hover:brightness-110 text-white font-satoshi font-bold text-sm sm:text-base px-8 py-3.5 rounded-full transition-all duration-200 transform hover:scale-[1.02] shadow-sm tracking-wide flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <span>Explore Fleet</span>
              <ArrowRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </form>

        {/* Real-time Metric Counter Strip matching sriif-web card styling - Interactive to filter directory (QA-05 fix) */}
        <div className="mt-10 sm:mt-16 grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto text-left">
          {/* Card 1: Total Fleet */}
          <button
            type="button"
            onClick={() => onFilterByCondition?.('ALL')}
            className="bg-white border border-[#d3dde8] rounded-2xl p-4 sm:p-5 shadow-xs transition-all hover:-translate-y-1 hover:border-[#1b60b1] hover:shadow-md flex flex-col justify-between min-h-[7.75rem] min-w-0 text-left cursor-pointer group"
            title={`Click to view all ${stats.totalInstruments} core apparatus`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-satoshi uppercase tracking-wider text-[#62748e] font-bold group-hover:text-[#1b60b1] transition-colors">
              <span className="min-w-0">TOTAL INVENTORY</span>
              <Database className="w-4 h-4 text-[#1b60b1] shrink-0" />
            </div>
            <div className="mt-2 font-anton text-3xl sm:text-5xl text-[#0a1630]">
              {stats.totalInstruments}
            </div>
            <div className="mt-1 text-xs text-[#62748e] font-medium flex flex-wrap items-center justify-between gap-1">
              <span>Audited Core Apparatus</span>
              <span className="text-[#1b60b1] opacity-0 group-hover:opacity-100 transition-opacity font-bold text-[11px]">View All →</span>
            </div>
          </button>

          {/* Card 2: Operational Ready */}
          <button
            type="button"
            onClick={() => onFilterByCondition?.('Working')}
            className="bg-white border border-[#d3dde8] rounded-2xl p-4 sm:p-5 shadow-xs transition-all hover:-translate-y-1 hover:border-[#009767] hover:shadow-md flex flex-col justify-between min-h-[7.75rem] min-w-0 text-left cursor-pointer group"
            title="Click to filter operational instruments ready to book"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-satoshi uppercase tracking-wider text-[#009767] font-bold">
              <span className="min-w-0">READY TO BOOK</span>
              <CheckCircle2 className="w-4 h-4 text-[#009767] shrink-0" />
            </div>
            <div className="mt-2 font-anton text-3xl sm:text-5xl text-[#009767]">
              {stats.operationalCount}
            </div>
            <div className="mt-1 text-xs text-[#009767] font-medium flex flex-wrap items-center justify-between gap-1">
              <span>100% Operational Telemetry</span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity font-bold text-[11px]">Filter Ready →</span>
            </div>
          </button>

          {/* Card 3: In Maintenance */}
          <button
            type="button"
            onClick={() => onFilterByCondition?.('Not Working')}
            className="bg-white border border-[#d3dde8] rounded-2xl p-4 sm:p-5 shadow-xs transition-all hover:-translate-y-1 hover:border-[#c0202a] hover:shadow-md flex flex-col justify-between min-h-[7.75rem] min-w-0 text-left cursor-pointer group"
            title="Click to view apparatus under maintenance lock"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-satoshi uppercase tracking-wider text-[#c0202a] font-bold">
              <span className="min-w-0">MAINTENANCE HOLD</span>
              <Wrench className="w-4 h-4 text-[#c0202a] shrink-0" />
            </div>
            <div className="mt-2 font-anton text-3xl sm:text-5xl text-[#c0202a]">
              {stats.outOfServiceCount}
            </div>
            <div className="mt-1 text-xs text-[#c0202a] font-medium flex flex-wrap items-center justify-between gap-1">
              <span>Safety Lockout Active</span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity font-bold text-[11px]">View Logs →</span>
            </div>
          </button>

          {/* Card 4: Daily Schedule */}
          <button
            type="button"
            onClick={() => onGoToSchedule?.()}
            className="bg-[#0a1630] text-white border border-[#0a1630] rounded-2xl p-4 sm:p-5 shadow-xs transition-all hover:-translate-y-1 hover:border-[#3d7fd6] hover:shadow-md flex flex-col justify-between min-h-[7.75rem] min-w-0 text-left cursor-pointer group"
            title="Click to view tomorrow's slot schedule"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-satoshi uppercase tracking-wider text-[#eef4fb] font-bold">
              <span className="min-w-0">DAILY SCHEDULE</span>
              <span className="w-2 h-2 rounded-full bg-[#3d7fd6] animate-pulse shrink-0"></span>
            </div>
            <div className="mt-2 font-anton text-2xl sm:text-4xl text-white truncate">
              OPEN
            </div>
            <div className="mt-1 text-xs text-[#3d7fd6] font-medium flex flex-wrap items-center justify-between gap-1">
              <span>{stats.tomorrowBookedSlots} Slots Reserved</span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity font-bold text-[11px]">View Roster →</span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};

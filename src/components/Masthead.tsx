'use client';

import React, { useState, useEffect } from 'react';
import { useLab } from '../context/LabContext';
import { formatLiveClock } from '../utils/dateUtils';
import {
  Clock,
  ShieldAlert,
  Building2,
  Calendar,
  FileText,
  CalendarCheck,
  Settings,
  Printer,
  BookOpen,
  LayoutGrid,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export type ActiveTabType = 'ledger' | 'dossier' | 'schedule' | 'manual' | 'admin' | 'print';

interface MastheadProps {
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  onOpenGuideModal: () => void;
}

export const Masthead: React.FC<MastheadProps> = ({
  activeTab,
  setActiveTab,
  onOpenGuideModal,
}) => {
  const { currentDate, tomorrowFormatted, todayStr, virtualDaysOffset } = useLab();
  const [clock, setClock] = useState(() => formatLiveClock(currentDate));

  useEffect(() => {
    setClock(formatLiveClock(currentDate));
    const timer = setInterval(() => {
      setClock(formatLiveClock(currentDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [currentDate]);

  return (
    <header className="border-b-2 border-[#0D0D0D] bg-[#FAF9F6]">
      {/* Prominent System Instructions & Policy Guide Banner */}
      <div className="bg-[#0D0D0D] text-[#FAF9F6] px-4 md:px-8 py-2.5 text-xs font-mono-code flex flex-wrap items-center justify-between gap-3 border-b border-[#0D0D0D]">
        <div className="flex items-center gap-2">
          <span className="bg-[#D97706] text-[#0D0D0D] font-bold px-2 py-0.5 text-[10px] uppercase tracking-wider">
            SYSTEM NOTICE
          </span>
          <span className="text-[#FAF9F6]/90 text-[11px] sm:text-xs">
            SRIIF Automated Ledger & Strict 24-Hour Day-Prior Booking Mandate Active
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenGuideModal}
            className="px-2.5 py-1 bg-white text-[#0D0D0D] text-[11px] font-bold uppercase tracking-wider hover:bg-neutral-200 transition-colors flex items-center gap-1.5 shadow-[1px_1px_0px_#888888]"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Open User Manual & Rules</span>
          </button>
        </div>
      </div>

      {/* Top Editorial Folio Line with SRIIF Brand Identity */}
      <div className="border-b border-[#0D0D0D] px-4 md:px-8 py-2 text-[11px] font-mono-code uppercase tracking-widest flex flex-wrap items-center justify-between gap-3 text-[#333333] bg-[#F0EFEA]/70">
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sriif-logo.jpg"
            alt="SRIIF Logo"
            className="w-6 h-6 rounded-full object-cover border border-[#155A95] shrink-0"
          />
          <span className="font-black text-sm text-[#155A95] tracking-wider font-serif-display">
            SRIIF
          </span>
          <span className="text-neutral-400">•</span>
          <span className="font-bold text-[#0D0D0D] hidden sm:inline">
            CENTRAL RESEARCH FACILITY
          </span>
          <span className="hidden md:inline text-neutral-400">•</span>
          <span className="hidden md:inline text-[#555555]">BIRAC-BioNEST @ SRIHER</span>
          <span className="hidden lg:inline text-neutral-400">•</span>
          <span className="hidden lg:inline text-[#555555]">VOL. XLIV — REGISTRY NO. 2026-Q4</span>
        </div>

        <div className="flex items-center gap-4 font-semibold text-[#0D0D0D]">
          {virtualDaysOffset !== 0 && (
            <span className="bg-[#C83E3B] text-white px-2 py-0.5 text-[10px] tracking-wider uppercase font-bold animate-pulse">
              SIMULATED CLOCK (+{virtualDaysOffset}D)
            </span>
          )}
          <div className="flex items-center gap-1.5 bg-[#FAF9F6] border border-[#0D0D0D] px-2.5 py-0.5">
            <Clock className="w-3 h-3 text-[#0D0D0D]" />
            <span>
              {clock.dayStr}, {clock.dateStr}
            </span>
            <span className="text-neutral-400 font-normal">|</span>
            <span className="tabular-nums font-bold text-[#0D0D0D]">{clock.timeStr}</span>
          </div>
        </div>
      </div>

      {/* Main Newspaper Masthead featuring Logo and Brand Name SRIIF */}
      <div className="px-4 md:px-8 pt-7 pb-6 text-center relative">
        {/* Brand Crest with Logo & Matching Blue Name SRIIF */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sriif-logo.jpg"
            alt="SRIIF Official Logo"
            className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-[#155A95] shadow-[3px_3px_0px_#155A95] bg-white p-0.5"
          />
          <div className="text-left">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <span className="font-serif-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-[#155A95] uppercase leading-none">
                SRIIF
              </span>
              <span className="font-mono-code text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-[#BA2026] text-white px-2 py-0.5 border border-[#BA2026]">
                BIRAC-BioNEST
              </span>
            </div>
            <div className="text-[11px] sm:text-xs md:text-sm font-mono-code uppercase tracking-wider text-[#155A95] font-semibold mt-1">
              Sri Ramachandra Innovation & Incubation Foundation
            </div>
            <div className="text-[10px] sm:text-[11px] font-editorial-italic italic text-[#555555]">
              Sri Ramachandra Institute of Higher Education & Research (SRIHER)
            </div>
          </div>
        </div>

        <div className="inline-block border-y border-[#0D0D0D] py-1 px-4 my-2">
          <span className="text-[10px] md:text-xs font-mono-code uppercase tracking-[0.25em] text-[#333333] font-semibold">
            Official Equipment Registry & Next-Day Allocation Dispatch
          </span>
        </div>

        <h1 className="font-serif-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-[#0D0D0D] uppercase leading-none mt-1 mb-2">
          Core Instrumentation Ledger
        </h1>

        <p className="font-editorial-italic text-lg sm:text-xl md:text-2xl text-[#333333] max-w-4xl mx-auto italic">
          Scientific Apparatus Tracking, Real-Time Condition Log, and Day-Prior Requisition System
        </p>

        {/* 24-Hour Policy Callout Banner */}
        <div className="mt-5 mx-auto max-w-5xl bg-[#FAF9F6] border-2 border-[#0D0D0D] p-3 md:p-3.5 text-left relative shadow-[3px_3px_0px_#0D0D0D]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="bg-[#0D0D0D] text-[#FAF9F6] p-1.5 shrink-0 mt-0.5">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider font-mono-code bg-[#0D0D0D] text-[#FAF9F6] px-2 py-0.5">
                    CENTRAL FACILITY POLICY
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wide text-[#0D0D0D]">
                    STRICT 24-HOUR PRIOR BOOKING PROTOCOL
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#222222] mt-1 leading-relaxed">
                  Instrument slot reservations are strictly restricted to{' '}
                  <span className="font-bold underline decoration-2 underline-offset-2">
                    Tomorrow only: {tomorrowFormatted}
                  </span>
                  . Same-day slots (&quot;Today&quot;) are walk-in only if unreserved; reservations
                  beyond 24 hours in advance are disabled by system logic to prevent slot hoarding.
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center md:flex-col justify-between border-t md:border-t-0 md:border-l border-[#0D0D0D] pt-2 md:pt-0 md:pl-4 text-right">
              <div className="text-[10px] font-mono-code uppercase text-[#555555]">
                Active Booking Target
              </div>
              <div className="text-sm font-bold font-mono-code text-[#0D0D0D] bg-[#F0EFEA] px-2 py-0.5 border border-[#0D0D0D] mt-0.5">
                TOMORROW ({tomorrowFormatted.split(',')[0].slice(0, 3)})
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Navigation Tabs */}
      <div className="border-t-2 border-[#0D0D0D] bg-[#F0EFEA] px-4 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-2 py-1.5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Tab 1: Ledger Directory */}
            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 border ${
                activeTab === 'ledger'
                  ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D]'
                  : 'bg-[#FAF9F6] text-[#0D0D0D] border-[#0D0D0D] hover:bg-[#FAF9F6]/80'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Table Register (30)</span>
            </button>

            {/* Tab 2: Visual Dossier Cards */}
            <button
              onClick={() => setActiveTab('dossier')}
              className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 border ${
                activeTab === 'dossier'
                  ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D]'
                  : 'bg-[#FAF9F6] text-[#0D0D0D] border-[#0D0D0D] hover:bg-[#FAF9F6]/80'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Visual Dossier (30)</span>
            </button>

            {/* Tab 3: Tomorrow's Timetable */}
            <button
              onClick={() => setActiveTab('schedule')}
              className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 border ${
                activeTab === 'schedule'
                  ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D]'
                  : 'bg-[#FAF9F6] text-[#0D0D0D] border-[#0D0D0D] hover:bg-[#FAF9F6]/80'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Tomorrow&apos;s Timetable</span>
            </button>

            {/* Tab 4: System Manual & Guidelines */}
            <button
              onClick={() => setActiveTab('manual')}
              className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 border ${
                activeTab === 'manual'
                  ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D]'
                  : 'bg-[#FAF9F6] text-[#0D0D0D] border-[#0D0D0D] hover:bg-[#FAF9F6]/80'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>System Manual & SOP</span>
            </button>

            {/* Tab 5: Admin & Supervision */}
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 border ${
                activeTab === 'admin'
                  ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D]'
                  : 'bg-[#FAF9F6] text-[#0D0D0D] border-[#0D0D0D] hover:bg-[#FAF9F6]/80'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Admin & Maintenance</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('print')}
              className={`px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border border-[#0D0D0D] ${
                activeTab === 'print'
                  ? 'bg-[#0D0D0D] text-[#FAF9F6]'
                  : 'bg-[#FAF9F6] text-[#0D0D0D] hover:bg-neutral-200'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Archival</span> Print Register (Form 404-B)
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};

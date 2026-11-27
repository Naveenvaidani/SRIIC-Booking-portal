'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Clock,
  FileText,
  Lock,
  ArrowRight,
  ShieldCheck,
  Building,
  Wrench,
  HelpCircle,
  ExternalLink,
  Printer,
  FileCheck2,
  AlertOctagon,
  Users,
  Compass,
} from 'lucide-react';
import { useLab } from '../context/LabContext';

interface InstructionPageProps {
  onGoToDirectory: () => void;
  onGoToSchedule: () => void;
  onGoToDossier: () => void;
}

export const InstructionPage: React.FC<InstructionPageProps> = ({
  onGoToDirectory,
  onGoToSchedule,
  onGoToDossier,
}) => {
  const { tomorrowFormatted, todayStr, stats } = useLab();
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Why does the portal strictly limit bookings to Tomorrow (24 hours prior)?',
      a: 'Under Central Facility 24-Hour Advance Booking Policy, long-term speculative advance bookings caused a 38% "ghost slot" rate where apparatus was reserved weeks ahead but left idle. Locking reservations strictly to the rolling next-day window guarantees 100% active utilization and ensures that emergency samples or immediate experiment iterations receive equitable access across all doctoral candidates and visiting fellows.',
    },
    {
      q: 'Can I book an instrument for Today (same-day use)?',
      a: 'Same-day slots are intentionally locked in the digital ledger. Unreserved slots on the current day operate strictly under physical benchtop walk-in protocol. If an apparatus is unreserved and operational, you may log your entry physically on the bench ledger clipboard with duty staff authorization.',
    },
    {
      q: 'What occurs if an instrument breaks down while I have a confirmed slot?',
      a: 'When an administrator flags an instrument as "Not Working", all upcoming reservations for that apparatus are held in status. Affected researchers receive immediate duty notice and priority re-allocation as soon as the equipment is certified operational by the authorized service engineer.',
    },
    {
      q: 'Do I need to carry a printed copy of the Booking Pass?',
      a: 'You can present either the physical printed Form 404 slip or display the digital pass on your smartphone. The lab floor supervisor will verify your unique Booking Reference Code (e.g., SRIIF-2026-XXXX) against the master ledger before granting bench power.',
    },
    {
      q: 'How are conflicting slot requests resolved?',
      a: 'Slot allocation operates on an atomic first-come, first-committed basis with zero manual favoritism. Once a slot is confirmed by a researcher, the database locks that interval immediately across all client sessions.',
    },
  ];

  return (
    <div className="bg-white text-[#171e19] font-satoshi">
      {/* Flux Style Header Banner */}
      <section className="border-b border-[#171e19]/10 bg-[#f8f9fa] px-4 sm:px-8 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 border border-[#171e19]/15 bg-white px-3 py-1 rounded-full text-xs font-satoshi font-bold uppercase tracking-wider mb-4">
            <BookOpen className="w-3.5 h-3.5 text-[#155A95]" />
            SRIIF COMPREHENSIVE PROTOCOL & STANDARD OPERATING PROCEDURE
          </div>

          <h1 className="font-anton text-4xl sm:text-6xl text-[#171e19] uppercase tracking-normal leading-tight">
            How It Works & Facility Guidelines<span className="text-[#ffe17c]">.</span>
          </h1>

          <p className="font-satoshi text-base sm:text-xl text-[#171e19]/70 mt-3 max-w-3xl leading-relaxed">
            Essential documentation, operational safeguards, strict reservation rules, and laboratory safety mandates for researchers utilizing the 30 Core Analytical Apparatus.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={onGoToDirectory}
              className="px-5 py-2.5 bg-[#0D0D0D] text-white text-xs font-mono-code uppercase font-bold flex items-center gap-2 hover:bg-neutral-800 shadow-[2px_2px_0px_#555555]"
            >
              <span>Explore Apparatus Ledger</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onGoToDossier}
              className="px-5 py-2.5 bg-white border-2 border-[#0D0D0D] text-xs font-mono-code uppercase font-bold flex items-center gap-2 hover:bg-[#F0EFEA] shadow-[2px_2px_0px_#0D0D0D]"
            >
              <span>Visual Equipment Dossier (30)</span>
            </button>
            <button
              onClick={onGoToSchedule}
              className="px-5 py-2.5 bg-white border border-[#0D0D0D] text-xs font-mono-code uppercase font-bold flex items-center gap-2 hover:bg-[#F0EFEA]"
            >
              <span>View Booked Slots Schedule</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-12">
        {/* Section 1: Purpose & Mission */}
        <section className="editorial-card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#0D0D0D] mb-3">
            <Compass className="w-4 h-4 text-[#0D0D0D]" />
            PART I • SYSTEM PURPOSE & SCOPE
          </div>

          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-4">
            What This Website Is For
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[14px] leading-relaxed text-[#222222]">
            <p>
              The <strong>SRIIF Core Instrumentation Ledger</strong> is the official centralized digital record and allocation terminal for the Central Research Facility. It continuously tracks the real-time operational status, maintenance records, manufacturer metadata, and unique asset product codes for all <strong>30 Core Laboratory Instruments</strong>.
            </p>
            <p>
              By transitioning away from decentralized paper logbooks and informal messaging queues, this system eliminates double-booking conflicts, protects researchers from scheduling downtime on non-functioning machinery, and enforces fair, audited access to high-demand molecular, analytical, and cryo instruments.
            </p>
          </div>

          <div className="mt-6 border-t-2 border-[#0D0D0D] pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono-code text-xs">
            <div className="bg-[#FAF9F6] p-3 border border-[#0D0D0D]">
              <span className="text-[#555555] block text-[10px] uppercase">Total Core Fleet</span>
              <span className="text-xl font-bold text-[#0D0D0D]">{stats.totalInstruments} Instruments</span>
            </div>
            <div className="bg-[#FAF9F6] p-3 border border-[#0D0D0D]">
              <span className="text-[#1E7E53] block text-[10px] uppercase font-bold">Operational Ready</span>
              <span className="text-xl font-bold text-[#1E7E53]">{stats.operationalCount} Instruments</span>
            </div>
            <div className="bg-[#FAF9F6] p-3 border border-[#0D0D0D]">
              <span className="text-[#C83E3B] block text-[10px] uppercase font-bold">In Maintenance Hold</span>
              <span className="text-xl font-bold text-[#C83E3B]">{stats.outOfServiceCount} Instruments</span>
            </div>
          </div>
        </section>

        {/* Section 2: Six Core Automated Safeguards */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-mono-code uppercase font-bold tracking-widest text-[#555555]">
                PART II • SYSTEM SAFEGUARDS
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                What The System Does
              </h2>
            </div>
            <span className="text-xs font-mono-code bg-[#0D0D0D] text-white px-2.5 py-1 uppercase font-bold">
              6 CORE AUTOMATIONS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Safeguard 1 */}
            <div className="editorial-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 bg-[#0D0D0D] text-white flex items-center justify-center font-mono-code font-bold text-sm mb-3">
                  01
                </div>
                <h3 className="font-serif-display text-lg font-bold uppercase tracking-tight mb-2">
                  Live Equipment Health Log
                </h3>
                <p className="text-xs text-[#444444] leading-relaxed">
                  Real-time synchronization of equipment health flags (<span className="text-[#1E7E53] font-bold">Working</span> vs. <span className="text-[#C83E3B] font-bold">Not Working</span>). Displays maintenance downtime inception dates, diagnosed failure causes, and manufacturer codes.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#0D0D0D]/20 text-[11px] font-mono-code text-[#1E7E53] font-bold">
                ✓ ZERO GHOST BOOKINGS
              </div>
            </div>

            {/* Safeguard 2 */}
            <div className="editorial-card p-5 flex flex-col justify-between border-[#D97706]">
              <div>
                <div className="w-8 h-8 bg-[#D97706] text-white flex items-center justify-center font-mono-code font-bold text-sm mb-3">
                  02
                </div>
                <h3 className="font-serif-display text-lg font-bold uppercase tracking-tight mb-2">
                  Strict 24-Hour Day-Prior Lock
                </h3>
                <p className="text-xs text-[#444444] leading-relaxed">
                  Enforces 24-hour advance booking: slots are restricted strictly to <strong>Tomorrow ({tomorrowFormatted.split(',')[0]})</strong>. Prevents both same-day walk-in disputes and weeks-ahead hoarding, keeping all slots fluid and accessible.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#0D0D0D]/20 text-[11px] font-mono-code text-[#D97706] font-bold">
                ✓ HARD-LOCKED ROLLING WINDOW
              </div>
            </div>

            {/* Safeguard 3 */}
            <div className="editorial-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 bg-[#0D0D0D] text-white flex items-center justify-center font-mono-code font-bold text-sm mb-3">
                  03
                </div>
                <h3 className="font-serif-display text-lg font-bold uppercase tracking-tight mb-2">
                  4 Structured Daily Slots
                </h3>
                <p className="text-xs text-[#444444] leading-relaxed">
                  Standardized 2-hour analytical sessions (<span className="font-mono-code font-semibold">09-11, 11-13, 14-16, 16-18</span>). Prevents double-booking through immediate slot lockout and displays researcher affiliation on confirmed periods.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#0D0D0D]/20 text-[11px] font-mono-code text-[#0D0D0D] font-bold">
                ✓ CONFLICT-FREE TIME BLOCKS
              </div>
            </div>

            {/* Safeguard 4 */}
            <div className="editorial-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 bg-[#C83E3B] text-white flex items-center justify-center font-mono-code font-bold text-sm mb-3">
                  04
                </div>
                <h3 className="font-serif-display text-lg font-bold uppercase tracking-tight mb-2">
                  Condition Hold & Lockout
                </h3>
                <p className="text-xs text-[#444444] leading-relaxed">
                  Instruments marked &quot;Not Working&quot; have their reservation CTA automatically disabled, striking through slots and presenting the logged service ticket reason to avoid fruitless bench trips.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#0D0D0D]/20 text-[11px] font-mono-code text-[#C83E3B] font-bold">
                ✓ SAFETY OVERRIDE ACTIVE
              </div>
            </div>

            {/* Safeguard 5 */}
            <div className="editorial-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 bg-[#0D0D0D] text-white flex items-center justify-center font-mono-code font-bold text-sm mb-3">
                  05
                </div>
                <h3 className="font-serif-display text-lg font-bold uppercase tracking-tight mb-2">
                  Official Allocation Pass
                </h3>
                <p className="text-xs text-[#444444] leading-relaxed">
                  Generates an authenticated Form 404 Allocation Slip complete with barcode representation, unique alphanumeric reference code, safety sign-off timestamp, and direct printable PDF dispatch.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#0D0D0D]/20 text-[11px] font-mono-code text-[#0D0D0D] font-bold">
                ✓ DISPATCH VERIFICATION SLIP
              </div>
            </div>

            {/* Safeguard 6 */}
            <div className="editorial-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 bg-[#0D0D0D] text-white flex items-center justify-center font-mono-code font-bold text-sm mb-3">
                  06
                </div>
                <h3 className="font-serif-display text-lg font-bold uppercase tracking-tight mb-2">
                  Form 404-B Archival Register
                </h3>
                <p className="text-xs text-[#444444] leading-relaxed">
                  Provides laboratory superintendents with a clean, high-contrast black-and-white archival printable register for institutional audits, funding compliance, and maintenance work logs.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#0D0D0D]/20 text-[11px] font-mono-code text-[#0D0D0D] font-bold">
                ✓ INSTITUTIONAL AUDIT READY
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Step-by-Step User Protocol */}
        <section className="editorial-card p-6 sm:p-8 bg-[#FFFFFF]">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#0D0D0D] mb-3">
            <FileCheck2 className="w-4 h-4 text-[#0D0D0D]" />
            PART III • STEP-BY-STEP RESERVATION PROTOCOL
          </div>

          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-6">
            Standard Procedure for Researchers
          </h2>

          <div className="space-y-6">
            {/* Step 1 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start border-l-4 border-[#0D0D0D] pl-4 py-1">
              <span className="font-mono-code text-sm font-bold bg-[#0D0D0D] text-white px-2 py-0.5 self-start">
                STEP 1
              </span>
              <div>
                <h4 className="font-bold text-sm sm:text-base uppercase text-[#0D0D0D]">
                  Audit the Catalog & Verify Equipment Health
                </h4>
                <p className="text-xs sm:text-sm text-[#444444] mt-1 leading-relaxed">
                  Browse the 30-instrument Directory or Visual Dossier. Check whether your target equipment is flagged as <span className="text-[#1E7E53] font-bold">WORKING</span>. If it displays <span className="text-[#C83E3B] font-bold">NOT WORKING</span>, examine the logged maintenance ticket and select an alternative station.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start border-l-4 border-[#0D0D0D] pl-4 py-1">
              <span className="font-mono-code text-sm font-bold bg-[#0D0D0D] text-white px-2 py-0.5 self-start">
                STEP 2
              </span>
              <div>
                <h4 className="font-bold text-sm sm:text-base uppercase text-[#0D0D0D]">
                  Open Next-Day Booking Drawer
                </h4>
                <p className="text-xs sm:text-sm text-[#444444] mt-1 leading-relaxed">
                  Click the <strong>&quot;Book Slot&quot;</strong> button. The drawer automatically validates the booking target date: <span className="font-mono-code font-bold">{tomorrowFormatted}</span>. Notice that same-day or multi-day advance dates are locked in compliance with Facility Policy.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start border-l-4 border-[#0D0D0D] pl-4 py-1">
              <span className="font-mono-code text-sm font-bold bg-[#0D0D0D] text-white px-2 py-0.5 self-start">
                STEP 3
              </span>
              <div>
                <h4 className="font-bold text-sm sm:text-base uppercase text-[#0D0D0D]">
                  Select an Available 2-Hour Window
                </h4>
                <p className="text-xs sm:text-sm text-[#444444] mt-1 leading-relaxed">
                  Choose from the 4 standard slots: <strong>09:00–11:00</strong>, <strong>11:00–13:00</strong>, <strong>14:00–16:00</strong>, or <strong>16:00–18:00</strong>. Slots already reserved by fellow researchers are displayed with their identity and cannot be overwritten.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start border-l-4 border-[#0D0D0D] pl-4 py-1">
              <span className="font-mono-code text-sm font-bold bg-[#0D0D0D] text-white px-2 py-0.5 self-start">
                STEP 4
              </span>
              <div>
                <h4 className="font-bold text-sm sm:text-base uppercase text-[#0D0D0D]">
                  Input Academic Details & Affirm SOP / Safety
                </h4>
                <p className="text-xs sm:text-sm text-[#444444] mt-1 leading-relaxed">
                  Enter your full name, institutional email (<span className="font-mono-code">@sriif-research.ac.in</span>), research department, and brief experiment title. Read and check the mandatory laboratory safety protocol acknowledgment.
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start border-l-4 border-[#1E7E53] pl-4 py-1">
              <span className="font-mono-code text-sm font-bold bg-[#1E7E53] text-white px-2 py-0.5 self-start">
                STEP 5
              </span>
              <div>
                <h4 className="font-bold text-sm sm:text-base uppercase text-[#0D0D0D]">
                  Dispatch Allocation Slip & Check-In at Lab Bay
                </h4>
                <p className="text-xs sm:text-sm text-[#444444] mt-1 leading-relaxed">
                  Upon submission, the portal issues your verified Allocation Pass slip. Present this barcode reference to the duty technician on floor arrival tomorrow at your designated slot start.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Facility Safety & Biosafety Matrix */}
        <section className="editorial-card p-6 sm:p-8 bg-[#FAF9F6]">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#C83E3B] mb-3">
            <AlertOctagon className="w-4 h-4 text-[#C83E3B]" />
            PART IV • BIOSAFETY & HAZARD LEVEL PROTOCOL
          </div>

          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-4">
            Laboratory Containment Classification
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono-code">
            <div className="bg-white border-2 border-[#0D0D0D] p-4">
              <div className="bg-[#1E7E53] text-white px-2 py-0.5 font-bold inline-block mb-2">
                BSL-1 LEVEL
              </div>
              <h5 className="font-serif-display text-sm font-bold uppercase text-[#0D0D0D] mb-1">
                Standard Benchtops
              </h5>
              <p className="text-[#555555] font-sans leading-relaxed text-[11px]">
                Autoclaves, standard incubators, and gel rockers. Standard lab coat, nitrile gloves, and closed-toe footwear required.
              </p>
            </div>

            <div className="bg-white border-2 border-[#0D0D0D] p-4">
              <div className="bg-[#D97706] text-white px-2 py-0.5 font-bold inline-block mb-2">
                BSL-2 LEVEL
              </div>
              <h5 className="font-serif-display text-sm font-bold uppercase text-[#0D0D0D] mb-1">
                Cell Culture & PCR
              </h5>
              <p className="text-[#555555] font-sans leading-relaxed text-[11px]">
                Laminar flow hood (VLAF-TT) & QuantStudio 5. UV-sterilize hood 20 min before start; wipe down with 70% isopropanol.
              </p>
            </div>

            <div className="bg-white border-2 border-[#0D0D0D] p-4">
              <div className="bg-[#0D0D0D] text-white px-2 py-0.5 font-bold inline-block mb-2">
                COLD CHAIN
              </div>
              <h5 className="font-serif-display text-sm font-bold uppercase text-[#0D0D0D] mb-1">
                Cryo & -80°C Vault
              </h5>
              <p className="text-[#555555] font-sans leading-relaxed text-[11px]">
                Thermal cryogenic gloves mandatory. Minimize door open time under 30 seconds to prevent frost bridge across gasket.
              </p>
            </div>

            <div className="bg-white border-2 border-[#0D0D0D] p-4">
              <div className="bg-[#C83E3B] text-white px-2 py-0.5 font-bold inline-block mb-2">
                HIGH VOLTAGE
              </div>
              <h5 className="font-serif-display text-sm font-bold uppercase text-[#0D0D0D] mb-1">
                Electrophoresis Core
              </h5>
              <p className="text-[#555555] font-sans leading-relaxed text-[11px]">
                Check tank cover interlock safety switches before switching on high-voltage power packs (5–300 V). Dry hands thoroughly.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: Frequently Asked Questions */}
        <section className="editorial-card p-6 sm:p-8 bg-white">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#0D0D0D] mb-3">
            <HelpCircle className="w-4 h-4 text-[#0D0D0D]" />
            PART V • POLICY INQUIRIES & FAQS
          </div>

          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-6">
            Frequently Asked Questions
          </h2>

          <div className="divide-y-2 divide-[#0D0D0D]">
            {faqs.map((faq, idx) => (
              <div key={idx} className="py-4">
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left gap-4 font-bold font-serif-display text-base sm:text-lg hover:text-[#1E7E53] transition-colors"
                >
                  <span>{faq.q}</span>
                  <span className="font-mono-code text-sm font-black shrink-0">
                    {activeFaq === idx ? '[-]' : '[+]'}
                  </span>
                </button>
                {activeFaq === idx && (
                  <div className="mt-3 text-xs sm:text-sm text-[#444444] font-sans leading-relaxed pl-2 border-l-2 border-[#0D0D0D]">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: Emergency & Maintenance Helpdesk */}
        <section className="border-2 border-[#0D0D0D] bg-[#F0EFEA] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-[10px] font-mono-code uppercase font-bold tracking-widest text-[#555555] block mb-1">
                CENTRAL RESEARCH FACILITY SUPPORT
              </span>
              <h3 className="font-serif-display text-xl sm:text-2xl font-bold uppercase text-[#0D0D0D]">
                Equipment Breakdown or Safety Escalation?
              </h3>
              <p className="text-xs sm:text-sm text-[#444444] mt-1 max-w-2xl leading-relaxed">
                If an instrument experiences thermal drift, rotor imbalance, error codes, or electrical trips during your reservation, power down immediately and alert the duty manager.
              </p>
            </div>

            <div className="shrink-0 flex flex-col gap-2 font-mono-code text-xs">
              <div className="bg-white border border-[#0D0D0D] p-2.5">
                <span className="text-[#555555] block text-[10px]">FACILITY MANAGER BENCH</span>
                <span className="font-bold text-[#0D0D0D]">+91 44 2257 8890 / Room 101</span>
              </div>
              <div className="bg-white border border-[#0D0D0D] p-2.5">
                <span className="text-[#555555] block text-[10px]">BIOSAFETY OFFICER</span>
                <span className="font-bold text-[#0D0D0D]">safety@sriif-research.ac.in</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

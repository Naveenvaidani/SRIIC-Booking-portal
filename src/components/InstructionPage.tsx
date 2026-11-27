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
  ChevronDown,
  Sparkles,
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
    <div className="bg-white text-[#171e19] font-satoshi max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Flux Style Header Banner */}
      <section className="border-b border-[#171e19]/10 bg-white pb-8 pt-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 border border-[#171e19]/15 bg-[#f8f9fa] px-3 py-1 rounded-full text-xs font-mono-code font-bold uppercase tracking-wider mb-3">
              <BookOpen className="w-3.5 h-3.5 text-[#155A95]" />
              <span>SRIIF OPERATIONAL SOP & PROTOCOL</span>
            </div>

            <h1 className="font-anton text-4xl sm:text-6xl text-[#171e19] uppercase tracking-normal leading-tight">
              Facility Guidelines & Protocols<span className="text-[#ffe17c]">.</span>
            </h1>

            <p className="font-satoshi text-base sm:text-lg text-[#171e19]/70 mt-2 max-w-3xl leading-relaxed">
              Standard operating procedures, strict reservation rules, automated safeguards, and laboratory safety mandates for researchers utilizing the 30 Core Analytical Apparatus fleet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
            <button
              onClick={onGoToDirectory}
              className="px-5 py-2.5 bg-[#171e19] text-white text-xs font-anton uppercase tracking-wider rounded-xl flex items-center gap-2 hover:bg-[#ffe17c] hover:text-[#171e19] transition-all shadow-xs"
            >
              <span>Explore 30 Instruments</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onGoToSchedule}
              className="px-5 py-2.5 bg-white border border-[#171e19]/20 text-xs font-anton uppercase tracking-wider rounded-xl text-[#171e19] flex items-center gap-2 hover:bg-neutral-100 transition-all shadow-xs"
            >
              <span>View Booked Slots</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Space */}
      <div className="py-8 space-y-10">
        {/* Section 1: Purpose & Mission */}
        <section className="bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#155A95] mb-2">
            <Compass className="w-4 h-4" />
            PART I • SYSTEM PURPOSE & SCOPE
          </div>

          <h2 className="font-anton text-2xl sm:text-4xl uppercase tracking-normal text-[#171e19] mb-4">
            What This Platform Is For
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed text-[#171e19]/80 font-satoshi">
            <p>
              The <strong>SRIIF Core Instrumentation Tracker</strong> is the official centralized digital record and allocation terminal for the Central Research Facility. It continuously tracks the real-time operational status, maintenance records, manufacturer metadata, and unique asset product codes for all <strong>30 Core Laboratory Instruments</strong>.
            </p>
            <p>
              By transitioning away from decentralized paper logbooks and informal messaging queues, this system eliminates double-booking conflicts, protects researchers from scheduling downtime on non-functioning machinery, and enforces fair, audited access to high-demand molecular, analytical, and cryo instruments.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#171e19]/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#171e19]/10 shadow-xs">
              <span className="text-[#171e19]/60 block text-[10px] font-mono-code uppercase font-bold">Total Core Fleet</span>
              <span className="text-2xl font-anton text-[#171e19]">{stats.totalInstruments} Instruments</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#171e19]/10 shadow-xs">
              <span className="text-[#1E7E53] block text-[10px] font-mono-code uppercase font-bold">Operational Ready</span>
              <span className="text-2xl font-anton text-[#1E7E53]">{stats.operationalCount} Instruments</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#171e19]/10 shadow-xs">
              <span className="text-[#C83E3B] block text-[10px] font-mono-code uppercase font-bold">In Maintenance Hold</span>
              <span className="text-2xl font-anton text-[#C83E3B]">{stats.outOfServiceCount} Instruments</span>
            </div>
          </div>
        </section>

        {/* Section 2: Six Core Automated Safeguards */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <div className="text-xs font-mono-code uppercase font-bold tracking-wider text-[#155A95]">
                PART II • SYSTEM SAFEGUARDS
              </div>
              <h2 className="font-anton text-2xl sm:text-4xl uppercase tracking-normal text-[#171e19]">
                Automated Facility Protections
              </h2>
            </div>
            <span className="text-xs font-mono-code bg-[#171e19] text-[#ffe17c] px-3 py-1 rounded-full uppercase font-bold self-start sm:self-auto">
              6 CORE SAFEGUARDS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Safeguard 1 */}
            <div className="bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#171e19]/30 transition-all shadow-xs">
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#171e19] text-[#ffe17c] flex items-center justify-center font-anton text-sm mb-4">
                  01
                </div>
                <h3 className="font-anton text-xl uppercase tracking-normal text-[#171e19] mb-2">
                  Live Equipment Health Log
                </h3>
                <p className="text-xs text-[#171e19]/70 leading-relaxed font-satoshi">
                  Real-time synchronization of equipment health flags (<span className="text-[#1E7E53] font-bold">Working</span> vs. <span className="text-[#C83E3B] font-bold">Not Working</span>). Displays maintenance downtime inception dates, diagnosed failure causes, and manufacturer codes.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#171e19]/10 text-[11px] font-mono-code text-[#1E7E53] font-bold">
                ✓ ZERO GHOST BOOKINGS
              </div>
            </div>

            {/* Safeguard 2 */}
            <div className="bg-[#171e19] text-white border border-[#ffe17c]/40 rounded-2xl p-6 flex flex-col justify-between shadow-md">
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#ffe17c] text-[#171e19] flex items-center justify-center font-anton text-sm mb-4">
                  02
                </div>
                <h3 className="font-anton text-xl uppercase tracking-normal text-[#ffe17c] mb-2">
                  Strict 24-Hour Day-Prior Lock
                </h3>
                <p className="text-xs text-[#b7c6c2] leading-relaxed font-satoshi">
                  Enforces 24-hour advance booking: slots are restricted strictly to <strong>Tomorrow ({tomorrowFormatted.split(',')[0]})</strong>. Prevents both same-day walk-in disputes and weeks-ahead hoarding, keeping all slots fluid and accessible.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-white/10 text-[11px] font-mono-code text-[#ffe17c] font-bold">
                ✓ HARD-LOCKED ROLLING WINDOW
              </div>
            </div>

            {/* Safeguard 3 */}
            <div className="bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#171e19]/30 transition-all shadow-xs">
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#171e19] text-[#ffe17c] flex items-center justify-center font-anton text-sm mb-4">
                  03
                </div>
                <h3 className="font-anton text-xl uppercase tracking-normal text-[#171e19] mb-2">
                  4 Structured Daily Slots
                </h3>
                <p className="text-xs text-[#171e19]/70 leading-relaxed font-satoshi">
                  Standardized 2-hour analytical sessions (<span className="font-mono-code font-bold text-[#171e19]">09-11, 11-13, 14-16, 16-18</span>). Prevents double-booking through immediate slot lockout and displays researcher affiliation on confirmed periods.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#171e19]/10 text-[11px] font-mono-code text-[#171e19] font-bold">
                ✓ CONFLICT-FREE TIME BLOCKS
              </div>
            </div>

            {/* Safeguard 4 */}
            <div className="bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#171e19]/30 transition-all shadow-xs">
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#C83E3B] text-white flex items-center justify-center font-anton text-sm mb-4">
                  04
                </div>
                <h3 className="font-anton text-xl uppercase tracking-normal text-[#171e19] mb-2">
                  Condition Hold & Lockout
                </h3>
                <p className="text-xs text-[#171e19]/70 leading-relaxed font-satoshi">
                  Instruments marked &quot;Not Working&quot; have their reservation CTA automatically disabled, striking through slots and presenting the logged service ticket reason to avoid fruitless bench trips.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#171e19]/10 text-[11px] font-mono-code text-[#C83E3B] font-bold">
                ✓ SAFETY OVERRIDE ACTIVE
              </div>
            </div>

            {/* Safeguard 5 */}
            <div className="bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#171e19]/30 transition-all shadow-xs">
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#171e19] text-[#ffe17c] flex items-center justify-center font-anton text-sm mb-4">
                  05
                </div>
                <h3 className="font-anton text-xl uppercase tracking-normal text-[#171e19] mb-2">
                  Official Allocation Pass
                </h3>
                <p className="text-xs text-[#171e19]/70 leading-relaxed font-satoshi">
                  Generates an authenticated Form 404 Allocation Slip complete with barcode representation, unique alphanumeric reference code, safety sign-off timestamp, and direct printable PDF dispatch.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#171e19]/10 text-[11px] font-mono-code text-[#155A95] font-bold">
                ✓ DISPATCH VERIFICATION SLIP
              </div>
            </div>

            {/* Safeguard 6 */}
            <div className="bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#171e19]/30 transition-all shadow-xs">
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#171e19] text-[#ffe17c] flex items-center justify-center font-anton text-sm mb-4">
                  06
                </div>
                <h3 className="font-anton text-xl uppercase tracking-normal text-[#171e19] mb-2">
                  Form 404-B Archival Register
                </h3>
                <p className="text-xs text-[#171e19]/70 leading-relaxed font-satoshi">
                  Provides laboratory superintendents with a clean, high-contrast archival printable register for institutional audits, funding compliance, and maintenance work logs.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#171e19]/10 text-[11px] font-mono-code text-[#171e19] font-bold">
                ✓ INSTITUTIONAL AUDIT READY
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Step-by-Step User Protocol */}
        <section className="bg-white border border-[#171e19]/15 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#155A95] mb-2">
            <FileCheck2 className="w-4 h-4" />
            PART III • STEP-BY-STEP RESERVATION PROTOCOL
          </div>

          <h2 className="font-anton text-2xl sm:text-4xl uppercase tracking-normal text-[#171e19] mb-6">
            Standard Operating Procedure for Researchers
          </h2>

          <div className="space-y-4">
            {/* Step 1 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start p-4 rounded-xl bg-[#f8f9fa] border border-[#171e19]/10">
              <span className="font-anton text-xs text-[#171e19] bg-[#ffe17c] px-3 py-1 rounded-md shrink-0 self-start">
                STEP 01
              </span>
              <div>
                <h4 className="font-anton text-base uppercase text-[#171e19]">
                  Audit the Catalog & Verify Equipment Health
                </h4>
                <p className="text-xs sm:text-sm text-[#171e19]/70 mt-1 leading-relaxed">
                  Browse the 30-instrument Directory or Visual Dossier. Check whether your target equipment is flagged as <span className="text-[#1E7E53] font-bold">WORKING</span>. If it displays <span className="text-[#C83E3B] font-bold">NOT WORKING</span>, examine the logged maintenance ticket and select an alternative station.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start p-4 rounded-xl bg-[#f8f9fa] border border-[#171e19]/10">
              <span className="font-anton text-xs text-[#171e19] bg-[#ffe17c] px-3 py-1 rounded-md shrink-0 self-start">
                STEP 02
              </span>
              <div>
                <h4 className="font-anton text-base uppercase text-[#171e19]">
                  Open Next-Day Booking Drawer
                </h4>
                <p className="text-xs sm:text-sm text-[#171e19]/70 mt-1 leading-relaxed">
                  Click the <strong>&quot;Book Slot&quot;</strong> button. The drawer automatically validates the booking target date: <span className="font-mono-code font-bold text-[#171e19]">{tomorrowFormatted}</span>. Notice that same-day or multi-day advance dates are locked in compliance with Facility Policy.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start p-4 rounded-xl bg-[#f8f9fa] border border-[#171e19]/10">
              <span className="font-anton text-xs text-[#171e19] bg-[#ffe17c] px-3 py-1 rounded-md shrink-0 self-start">
                STEP 03
              </span>
              <div>
                <h4 className="font-anton text-base uppercase text-[#171e19]">
                  Select an Available 2-Hour Window
                </h4>
                <p className="text-xs sm:text-sm text-[#171e19]/70 mt-1 leading-relaxed">
                  Choose from the 4 standard slots: <strong>09:00–11:00</strong>, <strong>11:00–13:00</strong>, <strong>14:00–16:00</strong>, or <strong>16:00–18:00</strong>. Slots already reserved by fellow researchers are displayed with their identity and cannot be overwritten.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start p-4 rounded-xl bg-[#f8f9fa] border border-[#171e19]/10">
              <span className="font-anton text-xs text-[#171e19] bg-[#ffe17c] px-3 py-1 rounded-md shrink-0 self-start">
                STEP 04
              </span>
              <div>
                <h4 className="font-anton text-base uppercase text-[#171e19]">
                  Input Academic Details & Affirm SOP / Safety
                </h4>
                <p className="text-xs sm:text-sm text-[#171e19]/70 mt-1 leading-relaxed">
                  Enter your full name, institutional email (<span className="font-mono-code text-[#171e19]">@sriif-research.ac.in</span>), research department, and brief experiment title. Read and check the mandatory laboratory safety protocol acknowledgment.
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-start p-4 rounded-xl bg-[#171e19] text-white border border-[#ffe17c]/30">
              <span className="font-anton text-xs text-[#171e19] bg-[#ffe17c] px-3 py-1 rounded-md shrink-0 self-start">
                STEP 05
              </span>
              <div>
                <h4 className="font-anton text-base uppercase text-[#ffe17c]">
                  Dispatch Allocation Slip & Check-In at Lab Bay
                </h4>
                <p className="text-xs sm:text-sm text-[#b7c6c2] mt-1 leading-relaxed">
                  Upon submission, the portal issues your verified Allocation Pass slip. Present this barcode reference to the duty technician on floor arrival tomorrow at your designated slot start.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Facility Safety & Biosafety Matrix */}
        <section className="bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#C83E3B] mb-2">
            <AlertOctagon className="w-4 h-4" />
            PART IV • BIOSAFETY & HAZARD LEVEL PROTOCOL
          </div>

          <h2 className="font-anton text-2xl sm:text-4xl uppercase tracking-normal text-[#171e19] mb-4">
            Laboratory Containment Classification
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-white border border-[#171e19]/15 rounded-xl p-4 shadow-xs">
              <div className="bg-[#1E7E53] text-white px-2 py-0.5 font-anton text-xs uppercase tracking-wider rounded-md inline-block mb-2">
                BSL-1 LEVEL
              </div>
              <h5 className="font-anton text-sm uppercase text-[#171e19] mb-1">
                Standard Benchtops
              </h5>
              <p className="text-[#171e19]/70 leading-relaxed text-[11px] font-satoshi">
                Autoclaves, standard incubators, and gel rockers. Standard lab coat, nitrile gloves, and closed-toe footwear required.
              </p>
            </div>

            <div className="bg-white border border-[#171e19]/15 rounded-xl p-4 shadow-xs">
              <div className="bg-[#D97706] text-white px-2 py-0.5 font-anton text-xs uppercase tracking-wider rounded-md inline-block mb-2">
                BSL-2 LEVEL
              </div>
              <h5 className="font-anton text-sm uppercase text-[#171e19] mb-1">
                Cell Culture & PCR
              </h5>
              <p className="text-[#171e19]/70 leading-relaxed text-[11px] font-satoshi">
                Laminar flow hood (VLAF-TT) & QuantStudio 5. UV-sterilize hood 20 min before start; wipe down with 70% isopropanol.
              </p>
            </div>

            <div className="bg-white border border-[#171e19]/15 rounded-xl p-4 shadow-xs">
              <div className="bg-[#171e19] text-white px-2 py-0.5 font-anton text-xs uppercase tracking-wider rounded-md inline-block mb-2">
                COLD CHAIN
              </div>
              <h5 className="font-anton text-sm uppercase text-[#171e19] mb-1">
                Cryo & -80°C Vault
              </h5>
              <p className="text-[#171e19]/70 leading-relaxed text-[11px] font-satoshi">
                Thermal cryogenic gloves mandatory. Minimize door open time under 30 seconds to prevent frost bridge across gasket.
              </p>
            </div>

            <div className="bg-white border border-[#171e19]/15 rounded-xl p-4 shadow-xs">
              <div className="bg-[#C83E3B] text-white px-2 py-0.5 font-anton text-xs uppercase tracking-wider rounded-md inline-block mb-2">
                HIGH VOLTAGE
              </div>
              <h5 className="font-anton text-sm uppercase text-[#171e19] mb-1">
                Electrophoresis Core
              </h5>
              <p className="text-[#171e19]/70 leading-relaxed text-[11px] font-satoshi">
                Check tank cover interlock safety switches before switching on high-voltage power packs (5–300 V). Dry hands thoroughly.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: Frequently Asked Questions */}
        <section className="bg-white border border-[#171e19]/15 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider text-[#155A95] mb-2">
            <HelpCircle className="w-4 h-4" />
            PART V • POLICY INQUIRIES & FAQS
          </div>

          <h2 className="font-anton text-2xl sm:text-4xl uppercase tracking-normal text-[#171e19] mb-6">
            Frequently Asked Questions
          </h2>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#171e19]/10 rounded-xl overflow-hidden transition-all bg-[#f8f9fa]"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left p-4 sm:p-5 font-anton text-base sm:text-lg uppercase text-[#171e19] hover:text-[#155A95] transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="font-mono-code text-xs px-2.5 py-1 rounded-md bg-white border border-[#171e19]/15 shrink-0 ml-3">
                      {isOpen ? 'CLOSE [-]' : 'VIEW [+]'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="p-4 sm:p-5 pt-0 text-xs sm:text-sm text-[#171e19]/80 font-satoshi leading-relaxed border-t border-[#171e19]/5">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 6: Emergency & Maintenance Helpdesk */}
        <section className="bg-[#171e19] text-white rounded-2xl p-6 sm:p-8 border border-[#ffe17c]/30 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-[10px] font-mono-code uppercase font-bold tracking-wider text-[#ffe17c] block mb-1">
                CENTRAL RESEARCH FACILITY SUPPORT
              </span>
              <h3 className="font-anton text-2xl sm:text-3xl uppercase text-white">
                Equipment Breakdown or Safety Escalation?
              </h3>
              <p className="text-xs sm:text-sm text-[#b7c6c2] mt-1 max-w-2xl leading-relaxed font-satoshi">
                If an instrument experiences thermal drift, rotor imbalance, error codes, or electrical trips during your reservation, power down immediately and alert the duty manager.
              </p>
            </div>

            <div className="shrink-0 flex flex-col gap-2 font-mono-code text-xs">
              <div className="bg-white/10 border border-white/15 p-3 rounded-xl">
                <span className="text-[#ffe17c] block text-[10px] uppercase font-bold">FACILITY MANAGER BENCH</span>
                <span className="font-bold text-white">+91 44 2257 8890 / Room 101</span>
              </div>
              <div className="bg-white/10 border border-white/15 p-3 rounded-xl">
                <span className="text-[#ffe17c] block text-[10px] uppercase font-bold">BIOSAFETY OFFICER</span>
                <span className="font-bold text-white">safety@sriif-research.ac.in</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

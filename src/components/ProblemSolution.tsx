'use client';

import React from 'react';
import { XCircle, CheckCircle2 } from 'lucide-react';

export const ProblemSolution: React.FC = () => {
  return (
    <section id="problem-solution" className="w-full border-b border-[#171e19]/10">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Left Half: The Old Way (Problem) */}
        <div className="bg-[#171e19] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-satoshi font-semibold text-[#b7c6c2] uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
              CHAOTIC LAB SCHEDULING
            </div>

            <h2 className="font-anton text-2xl sm:text-3xl lg:text-4xl text-white uppercase leading-tight tracking-normal">
              THE OLD LOGBOOK WAY<span className="text-red-400">.</span>
            </h2>

            <p className="mt-2 font-satoshi text-xs sm:text-sm text-[#b7c6c2] leading-relaxed max-w-md">
              Manual paper registers and ad-hoc chat messages waste expensive reagents, cause bitter benchtop disputes, and leave researchers stranded.
            </p>

            {/* Negative Bullet Points */}
            <div className="mt-5 space-y-2.5 font-satoshi">
              <div className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">38% Ghost Slot Abandonment</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    Scholars hoard slots weeks in advance &quot;just in case&quot;, then fail to show up while others are blocked.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">Broken Machine Surprises</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    No real-time maintenance sync. You thaw live cell samples only to find the centrifuge has a burned bearing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">Double-Booking Clashes</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    Illegible pencil scribbles in physical ledger binders lead to two researchers clashing for the same window.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">Zero Safety SOP Certification</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    Untracked equipment misuse leads to recurring calibration drifts, shattered cuvettes, and safety escalations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-3.5 border-t border-white/10 text-[10px] font-mono-code text-[#b7c6c2]/70">
            STATUS: DEPRECATED • PAPER LOGBOOKS RETIRED AT SRIIF
          </div>
        </div>

        {/* Right Half: The Flux Way (Solution) */}
        <div className="bg-[#272727] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-t lg:border-t-0 lg:border-l-4 border-[#ffe17c]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ffe17c]/15 text-[10px] font-satoshi font-semibold text-[#ffe17c] uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffe17c] animate-pulse"></span>
              AUTOMATED ALLOCATION ENGINE
            </div>

            <h2 className="font-anton text-2xl sm:text-3xl lg:text-4xl text-white uppercase leading-tight tracking-normal">
              THE FLUX TRACK WAY<span className="text-[#ffe17c]">.</span>
            </h2>

            <p className="mt-2 font-satoshi text-xs sm:text-sm text-[#b7c6c2] leading-relaxed max-w-md">
              A high-velocity, automated protocol governed by strict 24-hour day-prior locking, real-time machine telemetry, and conflict lockouts.
            </p>

            {/* Positive Bullet Points */}
            <div className="mt-5 space-y-2.5 font-satoshi">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#ffe17c] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">Mandatory 24-Hour Day-Prior Lock (Rule §4.2)</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    Reservations strictly follow the rolling 24-hour cycle to eliminate slot hoarding and ensure active utilization.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#ffe17c] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">Automated Condition Lockout</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    Apparatus flagged as &quot;Not Working&quot; are instantly locked out with logged engineer failure dates and diagnostic reasons.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#ffe17c] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">Atomic 2-Hour Slot Allocation</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    4 standardized daily blocks (09-11, 11-13, 14-16, 16-18) prevent overlap with zero double-booking possibility.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#ffe17c] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">Verified Digital & Print Allocation Slips</h4>
                  <p className="text-[11px] text-[#b7c6c2] mt-0.5 leading-snug">
                    Instant Form 404 allocation pass with barcode verification and mandatory safety SOP sign-off.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-3.5 border-t border-white/10 text-[10px] font-mono-code text-[#ffe17c] flex items-center justify-between">
            <span>RULE §4.2 ACTIVE PROTOCOL</span>
            <span className="font-bold">100% CONFLICT-FREE</span>
          </div>
        </div>
      </div>
    </section>
  );
};

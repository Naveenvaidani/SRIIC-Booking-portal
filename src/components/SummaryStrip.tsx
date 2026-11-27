'use client';

import React from 'react';
import { useLab } from '../context/LabContext';
import { CheckCircle2, Wrench, Calendar, Database, Activity, ArrowUpRight } from 'lucide-react';

interface SummaryStripProps {
  onQuickBookClick?: () => void;
  onViewScheduleClick?: () => void;
}

export const SummaryStrip: React.FC<SummaryStripProps> = ({
  onQuickBookClick,
  onViewScheduleClick,
}) => {
  const { stats, tomorrowFormatted } = useLab();

  return (
    <section className="border-b-2 border-[#0D0D0D] bg-[#FAF9F6]">
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x-2 divide-[#0D0D0D]">
        {/* Metric 1: Total Inventory */}
        <div className="p-4 sm:p-5 bg-[#FAF9F6] flex flex-col justify-between hover:bg-[#F0EFEA]/40 transition-colors">
          <div className="flex items-center justify-between text-xs font-mono-code uppercase tracking-wider text-[#555555]">
            <span className="flex items-center gap-1.5 font-bold text-[#0D0D0D]">
              <Database className="w-3.5 h-3.5 text-[#0D0D0D]" />
              TOTAL INSTRUMENTS
            </span>
            <span className="text-[10px] bg-[#0D0D0D] text-[#FAF9F6] px-1.5 py-0.2">
              CATALOG
            </span>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-serif-display text-4xl sm:text-5xl font-black text-[#0D0D0D] tracking-tight">
              {stats.totalInstruments}
            </span>
            <span className="font-mono-code text-xs text-[#555555] uppercase font-semibold">
              Indexed Apparatus
            </span>
          </div>

          <div className="mt-2 text-[11px] text-[#555555] font-editorial-sans border-t border-[#0D0D0D]/20 pt-1.5 flex justify-between">
            <span>SRIIF Core Registry</span>
            <span className="font-mono-code font-bold">100% AUDITED</span>
          </div>
        </div>

        {/* Metric 2: Operational & Bookable */}
        <div className="p-4 sm:p-5 bg-[#FAF9F6] flex flex-col justify-between hover:bg-[#EAF5EE]/40 transition-colors">
          <div className="flex items-center justify-between text-xs font-mono-code uppercase tracking-wider text-[#1E7E53]">
            <span className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              OPERATIONAL & BOOKABLE
            </span>
            <span className="text-[10px] bg-[#1E7E53] text-[#FAF9F6] px-1.5 py-0.2 font-bold">
              READY
            </span>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-serif-display text-4xl sm:text-5xl font-black text-[#1E7E53] tracking-tight">
              {stats.operationalCount}
            </span>
            <span className="font-mono-code text-xs text-[#1E7E53] uppercase font-bold">
              {Math.round((stats.operationalCount / stats.totalInstruments) * 100)}% Online
            </span>
          </div>

          <div className="mt-2 text-[11px] text-[#1E7E53] font-editorial-sans border-t border-[#1E7E53]/30 pt-1.5 flex justify-between font-semibold">
            <span>Available for Next-Day Slot</span>
            <span className="font-mono-code">SOP VALIDATED</span>
          </div>
        </div>

        {/* Metric 3: Out of Service / Maintenance */}
        <div className="p-4 sm:p-5 bg-[#FAF9F6] flex flex-col justify-between hover:bg-[#FDF1F0]/40 transition-colors">
          <div className="flex items-center justify-between text-xs font-mono-code uppercase tracking-wider text-[#C83E3B]">
            <span className="flex items-center gap-1.5 font-bold">
              <Wrench className="w-3.5 h-3.5" />
              OUT OF SERVICE / MAINT.
            </span>
            <span className="text-[10px] bg-[#C83E3B] text-[#FAF9F6] px-1.5 py-0.2 font-bold">
              LOCKED
            </span>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-serif-display text-4xl sm:text-5xl font-black text-[#C83E3B] tracking-tight">
              {stats.outOfServiceCount}
            </span>
            <span className="font-mono-code text-xs text-[#C83E3B] uppercase font-bold">
              Booking Disabled
            </span>
          </div>

          <div className="mt-2 text-[11px] text-[#C83E3B] font-editorial-sans border-t border-[#C83E3B]/30 pt-1.5 flex justify-between font-semibold">
            <span>Preventive & Repair Hold</span>
            <span className="font-mono-code">CALIBRATION HOLD</span>
          </div>
        </div>

        {/* Metric 4: Tomorrow's Booked Slots */}
        <div className="p-4 sm:p-5 bg-[#FAF9F6] flex flex-col justify-between hover:bg-[#F0EFEA]/40 transition-colors">
          <div className="flex items-center justify-between text-xs font-mono-code uppercase tracking-wider text-[#0D0D0D]">
            <span className="flex items-center gap-1.5 font-bold">
              <Calendar className="w-3.5 h-3.5 text-[#0D0D0D]" />
              TOMORROW&apos;S BOOKED SLOTS
            </span>
            <span className="text-[10px] bg-[#0D0D0D] text-[#FAF9F6] px-1.5 py-0.2 font-mono-code">
              CONFIRMED
            </span>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="font-serif-display text-4xl sm:text-5xl font-black text-[#0D0D0D] tracking-tight">
                {stats.tomorrowBookedSlots}
              </span>
              <span className="font-mono-code text-xs text-[#555555]">
                / {stats.totalPossibleSlots} Max Slots
              </span>
            </div>
            <span className="font-mono-code text-xs font-bold text-[#0D0D0D] bg-[#F0EFEA] border border-[#0D0D0D] px-2 py-0.5">
              {stats.utilizationRate}% LOAD
            </span>
          </div>

          <div className="mt-2 text-[11px] text-[#555555] font-editorial-sans border-t border-[#0D0D0D]/20 pt-1.5 flex justify-between items-center">
            <span className="truncate">Window: {tomorrowFormatted.split(',')[0]}</span>
            {onViewScheduleClick && (
              <button
                onClick={onViewScheduleClick}
                className="text-[10px] font-bold uppercase tracking-wider underline hover:text-[#0D0D0D] flex items-center"
              >
                View Matrix <ArrowUpRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

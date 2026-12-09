'use client';

import React from 'react';
import { getAssetPath } from '../utils/assetPath';
import {
  X,
  BookOpen,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building,
  Wrench,
  HelpCircle,
  FileCheck2,
} from 'lucide-react';
import { useLab } from '../context/LabContext';

interface InstructionGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToFullManual: () => void;
}

export const InstructionGuideModal: React.FC<InstructionGuideModalProps> = ({
  isOpen,
  onClose,
  onNavigateToFullManual,
}) => {
  const { tomorrowFormatted, stats } = useLab();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
      <div className="bg-white border-2 border-[#0a1630] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Modal Header */}
        <div className="border-b border-[#d3dde8] bg-[#f8f9fa] p-5 sm:p-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath('/sriif-logo-c.png')}
              alt="SRIIF Logo"
              className="w-10 h-10 rounded-full object-cover border-2 border-[#1b60b1] bg-white p-0.5"
            />
            <div>
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#0a1630]/60 block">
                SYSTEM INSTRUCTIONS & POLICY GUIDE
              </span>
              <h2 className="font-anton text-2xl uppercase text-[#0a1630]">
                SRIIF Core Equipment Manual
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 border border-[#d3dde8] rounded-lg hover:bg-neutral-100 transition-colors"
            title="Close Instructions"
          >
            <X className="w-5 h-5 text-[#0a1630]" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-[#0a1630] text-xs sm:text-sm">
          {/* Quick Purpose */}
          <div className="bg-[#f8f9fa] border border-[#d3dde8] p-5 rounded-xl">
            <h3 className="font-anton text-lg uppercase mb-1.5 text-[#0a1630]">
              What This Website Is For
            </h3>
            <p className="text-[#0a1630]/70 leading-relaxed">
              This portal serves as the authoritative digital ledger for all <strong>{stats.totalInstruments} Core Laboratory Instruments</strong> at the Central Research Facility (SRIIF / BIRAC-BioNEST). It tracks real-time equipment status, manufacturer specs, and daily slots, eliminating paper logbook errors and preventing reservations on down machinery.
            </p>
          </div>

          {/* Facility Policy Callout */}
          <div className="bg-[#0a1630] text-white p-5 rounded-xl border border-[#3d7fd6]/40">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="w-4 h-4 text-[#3d7fd6]" />
              <span className="font-anton uppercase text-xs text-[#3d7fd6] tracking-wider">
                CENTRAL FACILITY POLICY: 24-HOUR ADVANCE BOOKING
              </span>
            </div>
            <p className="text-[#d3dde8] leading-relaxed text-xs">
              Researchers can <strong>ONLY</strong> reserve slots for <strong>Tomorrow ({tomorrowFormatted})</strong>. Same-day bookings are walk-in only; reservations beyond 24 hours in advance are disabled by system logic to prevent slot hoarding and ensure 100% active apparatus utilization.
            </p>
          </div>

          {/* How to Book in 4 Steps */}
          <div>
            <h3 className="font-anton text-lg uppercase mb-3 text-[#0a1630]">
              Standard 4-Step Requisition Protocol
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="border border-[#d3dde8] p-4 rounded-xl bg-white shadow-xs">
                <span className="font-anton text-sm uppercase text-[#0a1630] block mb-1">1. AUDIT CATALOG</span>
                <span className="text-[#0a1630]/70">
                  Verify apparatus is marked <strong className="text-[#009767]">OPERATIONAL</strong>. Broken items are locked out.
                </span>
              </div>
              <div className="border border-[#d3dde8] p-4 rounded-xl bg-white shadow-xs">
                <span className="font-anton text-sm uppercase text-[#0a1630] block mb-1">2. SELECT 2-HR SLOT</span>
                <span className="text-[#0a1630]/70">
                  Pick from 4 daily slots (09-11, 11-13, 14-16, 16-18) in the active reservation window.
                </span>
              </div>
              <div className="border border-[#d3dde8] p-4 rounded-xl bg-white shadow-xs">
                <span className="font-anton text-sm uppercase text-[#0a1630] block mb-1">3. SIGN SAFETY SOP</span>
                <span className="text-[#0a1630]/70">
                  Certify containment level rules, counter-balancing, and post-run deionized cleaning.
                </span>
              </div>
              <div className="border border-[#d3dde8] p-4 rounded-xl bg-white shadow-xs">
                <span className="font-anton text-sm uppercase text-[#0a1630] block mb-1">4. DISPATCH PASS</span>
                <span className="text-[#0a1630]/70">
                  Present digital/printed pass with verified reference code upon lab floor entry.
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#d3dde8] pt-4 text-center">
            <div className="bg-[#f8f9fa] p-3 rounded-xl border border-[#d3dde8]">
              <span className="text-[10px] text-[#0a1630]/50 block font-bold uppercase">TOTAL FLEET</span>
              <span className="font-anton text-2xl text-[#0a1630]">{stats.totalInstruments}</span>
            </div>
            <div className="bg-[#ecfdf5] p-3 rounded-xl border border-[#009767]/20">
              <span className="text-[10px] text-[#009767] block font-bold uppercase">READY</span>
              <span className="font-anton text-2xl text-[#009767]">{stats.operationalCount}</span>
            </div>
            <div className="bg-red-50 p-3 rounded-xl border border-red-200">
              <span className="text-[10px] text-red-600 block font-bold uppercase">MAINTENANCE</span>
              <span className="font-anton text-2xl text-red-600">{stats.outOfServiceCount}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-[#d3dde8] bg-[#f8f9fa] p-5 flex flex-wrap items-center justify-between gap-3 sticky bottom-0">
          <button
            onClick={() => {
              onClose();
              onNavigateToFullManual();
            }}
            className="text-xs font-anton uppercase underline underline-offset-4 hover:text-[#1b60b1] transition-colors"
          >
            Read Complete SOP Manual & Biosafety Rules →
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white font-anton text-xs rounded-xl uppercase tracking-wider transition-colors border border-[#0a1630]"
          >
            Understood & Close
          </button>
        </div>
      </div>
    </div>
  );
};

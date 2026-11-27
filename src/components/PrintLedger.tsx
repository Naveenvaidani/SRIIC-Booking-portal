'use client';

import React from 'react';
import { useLab } from '../context/LabContext';
import { getAssetPath } from '../utils/assetPath';
import { Printer, ArrowLeft, Building2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface PrintLedgerProps {
  onBack: () => void;
}

export const PrintLedger: React.FC<PrintLedgerProps> = ({ onBack }) => {
  const { instruments, stats, tomorrowFormatted, todayStr } = useLab();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white min-h-screen text-[#171e19] p-4 sm:p-8 max-w-6xl mx-auto font-satoshi">
      {/* Non-print toolbar in Flux Theme */}
      <div className="no-print mb-8 p-4 bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-white border border-[#171e19]/20 text-[#171e19] text-xs font-anton uppercase tracking-wider rounded-xl flex items-center gap-2 hover:bg-neutral-100 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Live Portal</span>
        </button>

        <div className="text-xs font-mono-code text-[#171e19]/70 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#155A95]" />
          <span>Form 404-B Archival Format • Authorized for Institutional Audit & Dispatch</span>
        </div>

        <button
          onClick={handlePrint}
          className="px-6 py-2.5 bg-[#171e19] text-white hover:bg-[#ffe17c] hover:text-[#171e19] text-xs font-anton uppercase tracking-wider rounded-xl flex items-center gap-2 transition-all shadow-xs"
        >
          <Printer className="w-4 h-4" />
          <span>Print Official Register</span>
        </button>
      </div>

      {/* Official Printable Register Document */}
      <div className="border-2 border-[#171e19] rounded-2xl p-6 sm:p-8 bg-white print:border-black print:rounded-none print:p-0">
        {/* Document Header */}
        <div className="border-b-2 border-[#171e19] pb-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath('/sriif-logo.jpg')}
              alt="SRIIF Seal"
              className="w-14 h-14 rounded-full object-cover border-2 border-[#155A95]"
            />
            <div className="text-left">
              <span className="font-anton text-3xl tracking-tight text-[#155A95] block leading-none">
                SRIIF
              </span>
              <span className="text-xs font-mono-code font-bold uppercase text-[#BA2026] tracking-wider">
                BIRAC-BioNEST @ SRIHER
              </span>
            </div>
          </div>

          <div className="text-xs font-mono-code uppercase tracking-[0.25em] font-bold text-[#171e19]/80">
            CENTRAL RESEARCH FACILITY • SCIENTIFIC INSTRUMENTATION DIVISION
          </div>
          <h1 className="font-anton text-3xl sm:text-4xl uppercase tracking-tight mt-1 text-[#171e19]">
            Official Apparatus Inventory & Allocation Register
          </h1>
          <div className="text-xs font-satoshi italic mt-1 text-[#171e19]/70">
            Form 404-B • Complete Instrument Fleet Audit & Next-Day Allocation Manifest
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between border-t border-[#171e19]/20 pt-2 text-xs font-mono-code font-bold text-[#171e19]">
            <span>REGISTER DATE: {todayStr}</span>
            <span>AUDIT CYCLE: 2026-Q4</span>
            <span>NEXT-DAY WINDOW: {tomorrowFormatted}</span>
          </div>
        </div>

        {/* Executive Audit Strip */}
        <div className="grid grid-cols-4 border-b-2 border-[#171e19] text-center divide-x-2 divide-[#171e19] bg-[#f8f9fa]">
          <div className="p-3">
            <div className="text-[10px] font-mono-code uppercase text-[#171e19]/60 font-bold">Total Indexed</div>
            <div className="font-anton text-2xl text-[#171e19]">{stats.totalInstruments}</div>
          </div>
          <div className="p-3">
            <div className="text-[10px] font-mono-code uppercase text-[#1E7E53] font-bold">Operational</div>
            <div className="font-anton text-2xl text-[#1E7E53]">{stats.operationalCount}</div>
          </div>
          <div className="p-3">
            <div className="text-[10px] font-mono-code uppercase text-[#C83E3B] font-bold">Out of Service</div>
            <div className="font-anton text-2xl text-[#C83E3B]">{stats.outOfServiceCount}</div>
          </div>
          <div className="p-3">
            <div className="text-[10px] font-mono-code uppercase text-[#171e19] font-bold">Tomorrow Bookings</div>
            <div className="font-anton text-2xl text-[#171e19]">{stats.tomorrowBookedSlots}</div>
          </div>
        </div>

        {/* 30-Item Manifest Table */}
        <table className="w-full text-left border-collapse border-b-2 border-[#171e19] text-xs font-satoshi mt-0">
          <thead>
            <tr className="border-b-2 border-[#171e19] bg-[#f8f9fa] font-mono-code uppercase text-[10px] font-bold text-[#171e19]">
              <th className="py-2.5 px-2 border-r border-[#171e19] w-10 text-center">S.No</th>
              <th className="py-2.5 px-3 border-r border-[#171e19]">Instrument Description</th>
              <th className="py-2.5 px-3 border-r border-[#171e19]">Manufacturer</th>
              <th className="py-2.5 px-2 border-r border-[#171e19] text-center">Asset Code</th>
              <th className="py-2.5 px-3 border-r border-[#171e19]">Status / Downtime</th>
              <th className="py-2.5 px-3">Location & Spec</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171e19]/20">
            {instruments.map((inst) => {
              const isWorking = inst.condition === 'Working';
              return (
                <tr key={inst.sNo} className={!isWorking ? 'bg-neutral-100/60' : ''}>
                  <td className="py-2.5 px-2 border-r border-[#171e19] text-center font-mono-code font-bold">
                    #{String(inst.sNo).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#171e19] font-satoshi font-bold text-xs text-[#171e19]">
                    {inst.name}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#171e19] text-[#171e19]/80">
                    {inst.company}
                  </td>
                  <td className="py-2.5 px-2 border-r border-[#171e19] text-center font-mono-code font-bold">
                    {inst.productCode}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#171e19] font-mono-code">
                    {isWorking ? (
                      <span className="font-bold text-[#1E7E53]">OPERATIONAL</span>
                    ) : (
                      <span className="font-bold text-[#C83E3B]">
                        DOWN {inst.maintenanceDate ? `(${inst.maintenanceDate})` : ''}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-[#171e19]/70">
                    {inst.labLocation}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Verification Signatures */}
        <div className="mt-8 pt-6 border-t-2 border-[#171e19] grid grid-cols-3 gap-6 text-xs font-mono-code text-center">
          <div>
            <div className="h-10 border-b border-dashed border-[#171e19] mb-1"></div>
            <div className="font-bold uppercase text-[#171e19]">Laboratory Superintendent</div>
            <div className="text-[10px] text-[#171e19]/60">Central Research Facility</div>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-[#171e19] mb-1"></div>
            <div className="font-bold uppercase text-[#171e19]">Biosafety Officer</div>
            <div className="text-[10px] text-[#171e19]/60">Compliance & Inspection Bureau</div>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-[#171e19] mb-1"></div>
            <div className="font-bold uppercase text-[#171e19]">Head of Department</div>
            <div className="text-[10px] text-[#171e19]/60">Division of Biotechnology</div>
          </div>
        </div>

        <div className="mt-6 text-[10px] font-mono-code text-center text-[#171e19]/60 uppercase">
          * CONFIDENTIAL FACILITY LEDGER RECORD • RETAIN IN ANNUAL AUDIT ARCHIVE FOR A MINIMUM OF 7 YEARS *
        </div>
      </div>
    </div>
  );
};

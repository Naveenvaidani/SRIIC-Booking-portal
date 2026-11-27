'use client';

import React from 'react';
import { useLab } from '../context/LabContext';
import { Printer, ArrowLeft, Building2, CheckCircle2, AlertTriangle } from 'lucide-react';

interface PrintLedgerProps {
  onBack: () => void;
}

export const PrintLedger: React.FC<PrintLedgerProps> = ({ onBack }) => {
  const { instruments, stats, tomorrowFormatted, todayStr, bookings } = useLab();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white min-h-screen text-[#000000] p-4 sm:p-8 max-w-6xl mx-auto">
      {/* Non-print toolbar */}
      <div className="no-print mb-6 p-4 bg-[#F0EFEA] border-2 border-[#0D0D0D] flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-white border border-[#0D0D0D] text-xs font-mono-code uppercase font-bold flex items-center gap-1.5 hover:bg-neutral-100"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Live Ledger</span>
        </button>

        <div className="text-xs font-mono-code text-[#444444]">
          Archival Official Format • Ready for Legal / Audit Dispatch
        </div>

        <button
          onClick={handlePrint}
          className="px-6 py-2 bg-[#0D0D0D] text-white text-xs font-mono-code uppercase font-bold flex items-center gap-2 hover:bg-neutral-800 shadow-[2px_2px_0px_#555555]"
        >
          <Printer className="w-4 h-4" />
          <span>Print Official Register</span>
        </button>
      </div>

      {/* Official Printable Document */}
      <div className="border-4 border-[#000000] p-6 sm:p-8">
        {/* Document Header */}
        <div className="border-b-4 border-[#000000] pb-5 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sriif-logo.jpg"
              alt="SRIIF Seal"
              className="w-14 h-14 rounded-full object-cover border-2 border-[#155A95]"
            />
            <div className="text-left">
              <span className="font-serif-display font-black text-3xl tracking-tight text-[#155A95] block leading-none">
                SRIIF
              </span>
              <span className="text-xs font-mono-code font-bold uppercase text-[#BA2026] tracking-wider">
                BIRAC-BioNEST @ SRIHER
              </span>
            </div>
          </div>

          <div className="text-xs font-mono-code uppercase tracking-[0.25em] font-bold">
            CENTRAL RESEARCH FACILITY • SCIENTIFIC INSTRUMENTATION DIVISION
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-black uppercase tracking-tight mt-1">
            Official Apparatus Inventory & Allocation Register
          </h1>
          <div className="font-editorial-italic text-sm italic mt-1 text-[#333333]">
            Form 404-B • Complete Instrument Audit & Next-Day Allocation Manifest
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between border-t border-[#000000] pt-2 text-xs font-mono-code font-bold">
            <span>REGISTER DATE: {todayStr}</span>
            <span>AUDIT CYCLE: 2026-Q4</span>
            <span>NEXT-DAY WINDOW: {tomorrowFormatted}</span>
          </div>
        </div>

        {/* Executive Audit Strip */}
        <div className="grid grid-cols-4 border-b-2 border-[#000000] text-center divide-x-2 divide-[#000000] bg-[#FAF9F6]">
          <div className="p-2.5">
            <div className="text-[10px] font-mono-code uppercase text-[#555555]">Total Indexed</div>
            <div className="font-serif-display text-2xl font-black">{stats.totalInstruments}</div>
          </div>
          <div className="p-2.5">
            <div className="text-[10px] font-mono-code uppercase text-[#1E7E53]">Operational</div>
            <div className="font-serif-display text-2xl font-black text-[#1E7E53]">{stats.operationalCount}</div>
          </div>
          <div className="p-2.5">
            <div className="text-[10px] font-mono-code uppercase text-[#C83E3B]">Out of Service</div>
            <div className="font-serif-display text-2xl font-black text-[#C83E3B]">{stats.outOfServiceCount}</div>
          </div>
          <div className="p-2.5">
            <div className="text-[10px] font-mono-code uppercase text-[#000000]">Tomorrow Bookings</div>
            <div className="font-serif-display text-2xl font-black">{stats.tomorrowBookedSlots}</div>
          </div>
        </div>

        {/* 30-Item Manifest Table */}
        <table className="w-full text-left border-collapse border-b-2 border-[#000000] text-xs font-editorial-sans mt-0">
          <thead>
            <tr className="border-b-2 border-[#000000] bg-[#F0EFEA] font-mono-code uppercase text-[10px] font-bold">
              <th className="py-2 px-2 border-r border-[#000000] w-10 text-center">S.No</th>
              <th className="py-2 px-3 border-r border-[#000000]">Instrument Description</th>
              <th className="py-2 px-3 border-r border-[#000000]">Manufacturer</th>
              <th className="py-2 px-2 border-r border-[#000000] text-center">Asset Code</th>
              <th className="py-2 px-3 border-r border-[#000000]">Status / Downtime</th>
              <th className="py-2 px-3">Location & Spec</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#000000]">
            {instruments.map((inst) => {
              const isWorking = inst.condition === 'Working';
              return (
                <tr key={inst.sNo} className={!isWorking ? 'bg-neutral-100/60' : ''}>
                  <td className="py-2 px-2 border-r border-[#000000] text-center font-mono-code font-bold">
                    #{String(inst.sNo).padStart(2, '0')}
                  </td>
                  <td className="py-2 px-3 border-r border-[#000000] font-bold font-serif-display text-sm">
                    {inst.name}
                  </td>
                  <td className="py-2 px-3 border-r border-[#000000]">
                    {inst.company}
                  </td>
                  <td className="py-2 px-2 border-r border-[#000000] text-center font-mono-code font-bold">
                    {inst.productCode}
                  </td>
                  <td className="py-2 px-3 border-r border-[#000000] font-mono-code">
                    {isWorking ? (
                      <span className="font-bold text-[#1E7E53]">OPERATIONAL</span>
                    ) : (
                      <span className="font-bold text-[#C83E3B]">
                        DOWN {inst.maintenanceDate ? `(${inst.maintenanceDate})` : ''}
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-3 text-[11px] text-[#444444]">
                    {inst.labLocation}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Verification Signatures */}
        <div className="mt-8 pt-6 border-t-2 border-[#000000] grid grid-cols-3 gap-6 text-xs font-mono-code text-center">
          <div>
            <div className="h-10 border-b border-dashed border-[#000000] mb-1"></div>
            <div className="font-bold uppercase">Laboratory Superintendent</div>
            <div className="text-[10px] text-[#666666]">Central Research Facility</div>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-[#000000] mb-1"></div>
            <div className="font-bold uppercase">Biosafety Officer</div>
            <div className="text-[10px] text-[#666666]">Compliance & Inspection Bureau</div>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-[#000000] mb-1"></div>
            <div className="font-bold uppercase">Head of Department</div>
            <div className="text-[10px] text-[#666666]">Division of Biotechnology</div>
          </div>
        </div>

        <div className="mt-6 text-[10px] font-mono-code text-center text-[#666666] uppercase">
          * CONFIDENTIAL FACILITY LEDGER RECORD • RETAIN IN ANNUAL AUDIT ARCHIVE FOR A MINIMUM OF 7 YEARS *
        </div>
      </div>
    </div>
  );
};

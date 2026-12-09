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
    <div className="bg-white min-h-screen text-[#0a1630] p-4 sm:p-8 max-w-6xl mx-auto font-satoshi">
      {/* Non-print toolbar in Flux Theme */}
      <div className="no-print mb-8 p-4 bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-white border border-[#d3dde8] text-[#0a1630] text-xs font-anton uppercase tracking-wider rounded-xl flex items-center gap-2 hover:bg-neutral-100 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Live Portal</span>
        </button>

        <div className="text-xs font-mono-code text-[#0a1630]/70 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1b60b1]" />
          <span>Form 404-B Archival Format • Authorized for Institutional Audit & Dispatch</span>
        </div>

        <button
          onClick={handlePrint}
          className="px-6 py-2.5 bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white text-xs font-anton uppercase tracking-wider rounded-xl flex items-center gap-2 transition-all shadow-xs"
        >
          <Printer className="w-4 h-4" />
          <span>Print Official Register</span>
        </button>
      </div>

      {/* Official Printable Register Document */}
      <div className="border-2 border-[#0a1630] rounded-2xl p-6 sm:p-8 bg-white print:border-black print:rounded-none print:p-0">
        {/* Document Header */}
        <div className="border-b-2 border-[#0a1630] pb-6 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath('/sriif-logo-c.png')}
              alt="SRIIF Seal"
              className="w-11 h-11 object-contain"
            />
            <div className="text-left ml-1">
              <span className="font-anton text-2xl tracking-tight text-[#0a1630] block leading-none">
                SRIIF<span className="text-[#c0202a]">.</span>
              </span>
              <span className="text-[10px] font-mono-code font-bold uppercase text-[#1b60b1] tracking-wider">
                BIRAC-BioNEST @ SRIHER
              </span>
            </div>
          </div>

          <div className="text-xs font-mono-code uppercase tracking-[0.25em] font-bold text-[#0a1630]/80">
            CENTRAL RESEARCH FACILITY • SCIENTIFIC INSTRUMENTATION DIVISION
          </div>
          <h1 className="font-anton text-3xl sm:text-4xl uppercase tracking-tight mt-1 text-[#0a1630]">
            Official Apparatus Inventory & Allocation Register
          </h1>
          <div className="text-xs font-satoshi italic mt-1 text-[#0a1630]/70">
            Form 404-B • Complete Instrument Fleet Audit & Next-Day Allocation Manifest
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between border-t border-[#d3dde8] pt-2 text-xs font-mono-code font-bold text-[#0a1630]">
            <span>REGISTER DATE: {todayStr}</span>
            <span>AUDIT CYCLE: 2026-Q4</span>
            <span>NEXT-DAY WINDOW: {tomorrowFormatted}</span>
          </div>
        </div>

        {/* Executive Audit Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 border-b-2 border-[#0a1630] text-center sm:divide-x-2 print:divide-x-2 divide-[#0a1630] bg-[#f8f9fa]">
          <div className="p-3 border-b sm:border-b-0 print:border-b-0 border-r sm:border-r-0 border-[#0a1630]">
            <div className="text-[10px] font-mono-code uppercase text-[#0a1630]/60 font-bold">Total Indexed</div>
            <div className="font-anton text-2xl text-[#0a1630]">{stats.totalInstruments}</div>
          </div>
          <div className="p-3 border-b sm:border-b-0 print:border-b-0 border-[#0a1630]">
            <div className="text-[10px] font-mono-code uppercase text-[#009767] font-bold">Operational</div>
            <div className="font-anton text-2xl text-[#009767]">{stats.operationalCount}</div>
          </div>
          <div className="p-3 border-r sm:border-r-0 border-[#0a1630]">
            <div className="text-[10px] font-mono-code uppercase text-[#c0202a] font-bold">Out of Service</div>
            <div className="font-anton text-2xl text-[#c0202a]">{stats.outOfServiceCount}</div>
          </div>
          <div className="p-3">
            <div className="text-[10px] font-mono-code uppercase text-[#0a1630] font-bold">Tomorrow Bookings</div>
            <div className="font-anton text-2xl text-[#0a1630]">{stats.tomorrowBookedSlots}</div>
          </div>
        </div>

        {/* 30-Item Manifest Table */}
        <div className="overflow-x-auto print:overflow-visible">
        <table className="w-full text-left border-collapse border-b-2 border-[#0a1630] text-xs font-satoshi mt-0">
          <thead>
            <tr className="border-b-2 border-[#0a1630] bg-[#f8f9fa] font-mono-code uppercase text-[10px] font-bold text-[#0a1630]">
              <th className="py-2.5 px-2 border-r border-[#0a1630] w-10 text-center">S.No</th>
              <th className="py-2.5 px-3 border-r border-[#0a1630]">Instrument Description</th>
              <th className="py-2.5 px-3 border-r border-[#0a1630]">Manufacturer</th>
              <th className="py-2.5 px-2 border-r border-[#0a1630] text-center">Asset Code</th>
              <th className="py-2.5 px-3 border-r border-[#0a1630]">Status / Downtime</th>
              <th className="py-2.5 px-3">Location & Spec</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0a1630]/20">
            {instruments.map((inst) => {
              const isWorking = inst.condition === 'Working';
              return (
                <tr key={inst.sNo} className={!isWorking ? 'bg-neutral-100/60' : ''}>
                  <td className="py-2.5 px-2 border-r border-[#0a1630] text-center font-mono-code font-bold">
                    {String(inst.sNo).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#0a1630] font-satoshi font-bold text-xs text-[#0a1630]">
                    {inst.name}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#0a1630] text-[#0a1630]/80">
                    {inst.company}
                  </td>
                  <td className="py-2.5 px-2 border-r border-[#0a1630] text-center font-mono-code font-bold">
                    {inst.productCode}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#0a1630] font-mono-code">
                    {isWorking ? (
                      <span className="font-bold text-[#009767]">OPERATIONAL</span>
                    ) : (
                      <span className="font-bold text-[#c0202a]">
                        DOWN {inst.maintenanceDate ? `(${inst.maintenanceDate})` : ''}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-[#0a1630]/70">
                    {inst.labLocation}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>

        {/* Verification Signatures */}
        <div className="mt-8 pt-6 border-t-2 border-[#0a1630] grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-6 text-xs font-mono-code text-center">
          <div>
            <div className="h-10 border-b border-dashed border-[#0a1630] mb-1"></div>
            <div className="font-bold uppercase text-[#0a1630]">Laboratory Superintendent</div>
            <div className="text-[10px] text-[#0a1630]/60">Central Research Facility</div>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-[#0a1630] mb-1"></div>
            <div className="font-bold uppercase text-[#0a1630]">Biosafety Officer</div>
            <div className="text-[10px] text-[#0a1630]/60">Compliance & Inspection Bureau</div>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-[#0a1630] mb-1"></div>
            <div className="font-bold uppercase text-[#0a1630]">Head of Department</div>
            <div className="text-[10px] text-[#0a1630]/60">Division of Biotechnology</div>
          </div>
        </div>

        <div className="mt-6 text-[10px] font-mono-code text-center text-[#0a1630]/60 uppercase">
          * CONFIDENTIAL FACILITY LEDGER RECORD • RETAIN IN ANNUAL AUDIT ARCHIVE FOR A MINIMUM OF 7 YEARS *
        </div>
      </div>
    </div>
  );
};

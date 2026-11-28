'use client';

import React from 'react';
import Link from 'next/link';
import { AlertOctagon, ArrowLeft, Home, CalendarCheck, Cpu, ShieldAlert, Phone, Mail } from 'lucide-react';
import { getAssetPath } from '../utils/assetPath';

export default function NotFound() {
  const homeUrl = getAssetPath('/');

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0D0D0D] flex flex-col justify-between selection:bg-[#ffe17c] selection:text-[#171e19]">
      {/* Top Header */}
      <header className="h-20 border-b border-[#0D0D0D]/10 bg-white/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getAssetPath('/sriif-logo.jpg')}
            alt="SRIIF Emblem"
            className="w-10 h-10 rounded-full object-cover border-2 border-[#155A95] p-0.5 bg-white shadow-xs shrink-0"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-anton text-2xl tracking-tight text-[#155A95] uppercase leading-none">
                SRIIF<span className="text-[#BA2026]">.</span>
              </span>
              <span className="font-satoshi text-[9px] tracking-wider uppercase font-bold bg-[#BA2026] text-white px-2 py-0.5 rounded-xs ml-1">
                BIRAC-BioNEST
              </span>
            </div>
            <span className="font-satoshi text-[10px] text-[#0D0D0D]/60 font-semibold uppercase tracking-wider">
              Central Research Instrumentation Directorate
            </span>
          </div>
        </div>

        <Link
          href={homeUrl}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-code font-bold uppercase tracking-wider bg-[#171e19] text-[#ffe17c] hover:bg-black rounded-lg transition-all"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Return to Dashboard</span>
        </Link>
      </header>

      {/* Main 404 Hero Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex flex-col justify-center items-center text-center">
        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#BA2026]/10 border border-[#BA2026]/30 text-[#BA2026] text-xs font-mono-code font-bold uppercase tracking-wider mb-6">
          <AlertOctagon className="w-4 h-4 text-[#BA2026]" />
          <span>Form 404-B Requisition Fault • Index Code: 404</span>
        </div>

        {/* 404 Typography */}
        <div className="relative mb-4">
          <h1 className="font-anton text-8xl sm:text-9xl tracking-tight text-[#171e19] uppercase leading-none select-none">
            404<span className="text-[#ffe17c]">.</span>
          </h1>
          <div className="text-xs font-mono-code font-bold uppercase tracking-widest text-[#BA2026] mt-2">
            APPARATUS RECORD / LEDGER PAGE NOT FOUND
          </div>
        </div>

        {/* Description */}
        <p className="font-satoshi text-base sm:text-lg text-[#0D0D0D]/75 max-w-xl mx-auto mb-8 leading-relaxed">
          The requested beamtime ledger, apparatus routing path, or reservation pass code could not be verified in the SRIIF central database. It may have been relocated, unlisted, or expired under the rolling 24-hour retention protocol.
        </p>

        {/* Diagnostic Metadata Box */}
        <div className="w-full max-w-lg bg-white border-2 border-[#0D0D0D] rounded-xl p-5 mb-8 text-left shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#0D0D0D]/10">
            <span className="font-anton uppercase tracking-wider text-sm text-[#171e19]">
              DIAGNOSTIC STATUS LEDGER
            </span>
            <span className="font-mono-code text-[11px] font-bold text-[#BA2026] bg-[#BA2026]/10 px-2 py-0.5 rounded">
              NON-ROUTABLE
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono-code text-[#0D0D0D]/80">
            <div className="flex justify-between">
              <span className="text-[#0D0D0D]/50">Facility Node:</span>
              <span className="font-semibold">SRIIF-BioNEST-SRIHER-CHN</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0D0D0D]/50">Protocol:</span>
              <span className="font-semibold">HTTP 404 / Route Exception</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0D0D0D]/50">Apparatus Directory:</span>
              <span className="font-semibold text-[#155A95]">30 Core Units Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0D0D0D]/50">Enforcement:</span>
              <span className="font-semibold text-[#1E7E53]">24-Hour Atomic Booking Window</span>
            </div>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={homeUrl}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#ffe17c] hover:bg-[#fad866] text-[#171e19] font-anton text-sm uppercase tracking-wider rounded-lg shadow-sm transition-all transform hover:scale-[1.02]"
          >
            <Home className="w-4 h-4 text-[#171e19]" />
            <span>Return to Core Portal</span>
          </Link>

          <Link
            href={homeUrl}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#171e19] hover:bg-black text-white font-satoshi font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm transition-all"
          >
            <Cpu className="w-4 h-4 text-[#ffe17c]" />
            <span>Apparatus Inventory (30)</span>
          </Link>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#0D0D0D]/20 bg-white hover:bg-[#F0EFEA] text-[#0D0D0D] font-satoshi font-semibold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#0D0D0D]/60" />
            <span>Previous Screen</span>
          </button>
        </div>
      </main>

      {/* Footer Support Notice */}
      <footer className="border-t border-[#0D0D0D]/10 bg-[#171e19] text-white py-6 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs font-mono-code text-[#b7c6c2]/80 gap-3 text-center sm:text-left">
          <div>
            SRIIF CENTRAL RESEARCH INSTRUMENTATION LEDGER • FORM 404-B REGULATION
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Duty Desk: +91 44 2257 8890</span>
            <span>•</span>
            <span className="text-[#ffe17c]">support@sriif-research.ac.in</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { AlertOctagon, ArrowLeft, Home, CalendarCheck, Cpu, ShieldAlert, Phone, Mail } from 'lucide-react';
import { getAssetPath } from '../utils/assetPath';

export default function NotFound() {
  const homeUrl = getAssetPath('/');

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0a1630] flex flex-col justify-between selection:bg-[#1b60b1] selection:text-white">
      {/* Top Header */}
      <header className="h-20 border-b border-[#d3dde8] bg-white/95 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Dual Logos */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getAssetPath('/sriher-logo.png')}
            alt="SRIHER Emblem"
            className="h-10 w-auto object-contain shrink-0"
          />
          <div className="h-7 w-[1px] bg-[#d3dde8]"></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getAssetPath('/sriif-logo-c.png')}
            alt="SRIIF Emblem"
            className="h-9 w-auto object-contain shrink-0"
          />
          <div className="hidden sm:flex flex-col ml-1">
            <div className="flex items-center gap-1.5">
              <span className="font-anton text-2xl tracking-tight text-[#0a1630] uppercase leading-none">
                SRIIF<span className="text-[#c0202a]">.</span>
              </span>
              <span className="font-satoshi text-[9px] tracking-wider uppercase font-bold bg-[#fdeeee] text-[#c0202a] px-2 py-0.5 rounded-full ml-1">
                SRIHER · BioNEST
              </span>
            </div>
            <span className="font-satoshi text-[10px] text-[#62748e] font-semibold uppercase tracking-wider">
              Central Research Instrumentation Directorate
            </span>
          </div>
        </div>

        <Link
          href={homeUrl}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-code font-bold uppercase tracking-wider bg-[#0a1630] text-white hover:bg-[#1b60b1] rounded-xl transition-all"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Return to Dashboard</span>
        </Link>
      </header>

      {/* Main 404 Hero Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex flex-col justify-center items-center text-center">
        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#fdeeee] border border-[#c0202a]/30 text-[#c0202a] text-xs font-mono-code font-bold uppercase tracking-wider mb-6">
          <AlertOctagon className="w-4 h-4 text-[#c0202a]" />
          <span>Form 404-B Requisition Fault • Index Code: 404</span>
        </div>

        {/* 404 Typography */}
        <div className="relative mb-4">
          <h1 className="font-anton text-8xl sm:text-9xl tracking-tight text-[#0a1630] uppercase leading-none select-none">
            404<span className="text-[#c0202a]">.</span>
          </h1>
          <div className="text-xs font-mono-code font-bold uppercase tracking-widest text-[#c0202a] mt-2">
            APPARATUS RECORD / LEDGER PAGE NOT FOUND
          </div>
        </div>

        {/* Description */}
        <p className="font-satoshi text-base sm:text-lg text-[#45556c] max-w-xl mx-auto mb-8 leading-relaxed">
          The requested beamtime ledger, apparatus routing path, or reservation pass code could not be verified in the SRIIF central database. It may have been relocated, unlisted, or expired under the rolling 24-hour retention protocol.
        </p>

        {/* Diagnostic Metadata Box */}
        <div className="w-full max-w-lg bg-white border border-[#d3dde8] rounded-2xl p-5 mb-8 text-left shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#d3dde8] mb-3">
            <span className="font-anton uppercase tracking-wider text-sm text-[#0a1630]">
              DIAGNOSTIC STATUS LEDGER
            </span>
            <span className="text-xs font-mono-code bg-[#f8fafc] border border-[#d3dde8] px-2 py-0.5 rounded text-[#0a1630]/70">
              ERR_NULL_REQUISITION
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono-code text-[#45556c]">
            <div className="flex justify-between">
              <span>Facility Zone:</span>
              <span className="font-semibold text-[#0a1630]">SRIIF-BioNEST-SRIHER-CHN</span>
            </div>
            <div className="flex justify-between">
              <span>Protocol Version:</span>
              <span className="font-semibold text-[#0a1630]">v2.4-STABLE</span>
            </div>
            <div className="flex justify-between">
              <span>Resolution:</span>
              <span className="text-[#009767] font-semibold">Verify active instruments in inventory</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Link
            href={homeUrl}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white font-anton text-sm uppercase tracking-wider rounded-xl shadow-sm transition-all transform hover:scale-[1.02]"
          >
            <Home className="w-4 h-4 text-white" />
            <span>Return to Core Portal</span>
          </Link>
          <Link
            href={homeUrl}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0a1630] hover:bg-[#1b60b1] text-white font-satoshi font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all"
          >
            <Cpu className="w-4 h-4 text-[#3d7fd6]" />
            <span>Apparatus Inventory (30)</span>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#d3dde8] bg-[#0a1630] text-white py-6 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs font-mono-code text-[#d3dde8]/80 gap-3 text-center sm:text-left">
          <div>
            <span>SRIIF Central Research Portal • SRIHER Chennai</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[#3d7fd6]">events.sriic@gmail.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

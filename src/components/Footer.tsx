'use client';

import React from 'react';
import { ArrowUpRight, Building2, ShieldAlert, Phone, Mail } from 'lucide-react';
import { getAssetPath } from '../utils/assetPath';

interface FooterProps {
  onNavigateTab?: (tab: 'inventory' | 'schedule' | 'manual' | 'admin' | 'print') => void;
  onOpenManual?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab, onOpenManual }) => {
  return (
    <footer className="bg-[#171e19] text-white pt-16 pb-12 px-4 sm:px-6 lg:px-8 border-t border-white/10 no-print">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-white/10">
          {/* Col 1: Brand & Logo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath('/sriif-logo.jpg')}
                alt="SRIIF Logo"
                className="w-11 h-11 rounded-full object-cover border-2 border-[#155A95] bg-white p-0.5 shadow-sm"
              />
              <div>
                <span className="font-anton text-3xl tracking-tight text-[#155A95] uppercase leading-none block">
                  SRIIF<span className="text-[#ffe17c]">.</span>
                </span>
                <span className="font-satoshi text-[10px] font-bold uppercase tracking-wider text-[#BA2026]">
                  BIRAC-BioNEST @ SRIHER
                </span>
              </div>
            </div>

            <p className="font-satoshi text-xs text-[#b7c6c2] leading-relaxed">
              Sri Ramachandra Innovation & Incubation Foundation. Centralized scientific apparatus tracking and strict 24-hour day-prior booking engine governing 30 core laboratory instruments.
            </p>

            <div className="text-[11px] font-mono-code text-[#b7c6c2]/70">
              FORM 404-B REGULATION • VOL. XLIV
            </div>
          </div>

          {/* Col 2: Ledger Navigation */}
          <div>
            <h4 className="font-anton text-base uppercase text-white tracking-wider mb-4">
              PORTAL SECTIONS<span className="text-[#ffe17c]">.</span>
            </h4>
            <ul className="space-y-2.5 font-satoshi text-xs text-[#b7c6c2]">
              <li>
                <button
                  onClick={() => onNavigateTab?.('inventory')}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <span>Apparatus Inventory (30)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab?.('schedule')}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <span>Active Slot Schedule</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => (onOpenManual ? onOpenManual() : onNavigateTab?.('manual'))}
                  className="hover:text-white transition-colors flex items-center gap-1.5 text-[#ffe17c]"
                >
                  <span>System Instructions & SOP Rules</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab?.('admin')}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <span>Admin Maintenance Overrides</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab?.('print')}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <span>Form 404-B Archival Print Register</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Facility Booking Policy */}
          <div>
            <h4 className="font-anton text-base uppercase text-[#ffe17c] tracking-wider mb-4">
              24-HOUR BOOKING POLICY<span className="text-white">.</span>
            </h4>
            <p className="font-satoshi text-xs text-[#b7c6c2] leading-relaxed">
              Reservations strictly follow the rolling 24-hour apparatus booking policy. Multi-day advance bookings are locked to eliminate ghost slots and guarantee equal daily access across all research divisions.
            </p>
            <div className="mt-4 pt-3 border-t border-white/10 text-xs font-mono-code text-[#ffe17c]">
              ROLLING NEXT-DAY WINDOW ENFORCED
            </div>
          </div>

          {/* Col 4: Safety & Duty Support */}
          <div>
            <h4 className="font-anton text-base uppercase text-white tracking-wider mb-4">
              FACILITY SUPPORT<span className="text-[#ffe17c]">.</span>
            </h4>
            <div className="space-y-3 font-satoshi text-xs text-[#b7c6c2]">
              <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                <span className="block text-[10px] text-white/50 uppercase font-bold">Duty Manager Desk</span>
                <span className="font-mono-code font-bold text-white text-sm">+91 44 2257 8890</span>
              </div>
              <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                <span className="block text-[10px] text-white/50 uppercase font-bold">Biosafety & Requisitions</span>
                <span className="font-mono-code font-bold text-white text-sm">support@sriif-research.ac.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono-code text-[#b7c6c2]/60 gap-4">
          <div>
            SRIIF CORE INSTRUMENTATION LEDGER © 2026. FLUX BRUTALIST-LITE DESIGN SYSTEM.
          </div>
          <div className="flex items-center gap-4">
            <span>SRIHER CAMPUS</span>
            <span>•</span>
            <span>ALL RIGHTS RESERVED</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

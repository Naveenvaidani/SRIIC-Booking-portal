'use client';

import React from 'react';
import { ArrowUpRight, Lock, User, FileText, Settings, Shield } from 'lucide-react';
import { getAssetPath } from '../utils/assetPath';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onNavigateTab?: (tab: 'inventory' | 'schedule' | 'manual' | 'admin' | 'researcher' | 'print') => void;
  onOpenManual?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab, onOpenManual }) => {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'admin';
  const isScholar = isAuthenticated && user?.role === 'researcher';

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

          {/* Col 2: Institutional Directory (Role-Scoped Navigation) */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h4 className="font-anton text-base uppercase text-white tracking-wider">
                PORTAL DIRECTORY<span className="text-[#ffe17c]">.</span>
              </h4>
              {isAdmin && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono-code uppercase font-bold bg-[#155A95]/40 text-[#93c5fd] border border-[#155A95]/60">
                  Admin
                </span>
              )}
              {isScholar && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono-code uppercase font-bold bg-[#1E7E53]/40 text-[#86efac] border border-[#1E7E53]/60">
                  Scholar
                </span>
              )}
            </div>

            <ul className="space-y-2.5 font-satoshi text-xs text-[#b7c6c2]">
              {/* Common Public / Core Links */}
              <li>
                <button
                  onClick={() => onNavigateTab?.('inventory')}
                  className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                >
                  <span>Apparatus Inventory (30)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab?.('schedule')}
                  className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                >
                  <span>Active Slot Schedule</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => (onOpenManual ? onOpenManual() : onNavigateTab?.('manual'))}
                  className="hover:text-white transition-colors flex items-center gap-1.5 text-[#ffe17c] cursor-pointer text-left"
                >
                  <span>System Instructions & SOP Rules</span>
                </button>
              </li>

              {/* Scholar-Specific Links (Only rendered for authenticated Research Scholars) */}
              {isScholar && (
                <>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('researcher')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#86efac] cursor-pointer text-left font-medium"
                    >
                      <User className="w-3.5 h-3.5 text-[#86efac] shrink-0" />
                      <span>My Passes & Scholar Workspace</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('researcher')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#b7c6c2] cursor-pointer text-left"
                    >
                      <FileText className="w-3.5 h-3.5 text-white/50 shrink-0" />
                      <span>My Form 404-S Beamtime Ledger</span>
                    </button>
                  </li>
                </>
              )}

              {/* Admin-Specific Links (Only rendered for authenticated Facility Administrators) */}
              {isAdmin && (
                <>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('admin')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#93c5fd] cursor-pointer text-left font-medium"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
                      <span>Admin Directorate & Overrides</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('print')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#ffe17c] cursor-pointer text-left font-medium"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#ffe17c] shrink-0" />
                      <span>Form 404-B Master Facility Register</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('researcher')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#b7c6c2] cursor-pointer text-left"
                    >
                      <User className="w-3.5 h-3.5 text-white/50 shrink-0" />
                      <span>Scholar Requisition Audit</span>
                    </button>
                  </li>
                </>
              )}

              {/* Unauthenticated Quick Access */}
              {!isAuthenticated && (
                <>
                  <li className="pt-2 mt-2 border-t border-white/10">
                    <button
                      onClick={() => openAuthModal('researcher')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-white/80 cursor-pointer text-left"
                    >
                      <User className="w-3.5 h-3.5 text-[#ffe17c] shrink-0" />
                      <span>Scholar Workspace Sign-In</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => openAuthModal('admin')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-white/60 cursor-pointer text-left"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#60a5fa] shrink-0" />
                      <span>Directorate Admin Sign-In</span>
                    </button>
                  </li>
                </>
              )}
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
            SRIIF CORE INSTRUMENTATION LEDGER & RESERVATION SYSTEM © 2026.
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

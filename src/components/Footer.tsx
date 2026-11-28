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
    <footer className="bg-[#0a1630] text-white pt-16 pb-12 px-4 sm:px-6 lg:px-8 border-t border-[#d3dde8]/15 no-print">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-white/10">
          {/* Col 1: Brand & Dual Logos */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/10 w-fit">
              {/* SRIHER Emblem */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath('/sriher-logo.png')}
                alt="SRIHER Emblem"
                className="h-10 w-auto object-contain bg-white rounded-md p-1"
              />
              <div className="h-7 w-[1px] bg-white/20"></div>
              {/* SRIIF Emblem */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath('/sriif-logo-c.png')}
                alt="SRIIF Logo"
                className="h-9 w-auto object-contain bg-white rounded-md p-1"
              />
            </div>

            <div>
              <span className="font-anton text-2xl sm:text-3xl tracking-tight text-white uppercase leading-none block">
                SRIIF<span className="text-[#c0202a]">.</span>
              </span>
              <span className="font-satoshi text-[11px] font-bold uppercase tracking-wider text-[#3d7fd6]">
                Sri Ramachandra Innovation Incubation Foundation
              </span>
            </div>

            <p className="font-satoshi text-xs text-[#d3dde8]/80 leading-relaxed">
              Startup incubation & core research instrumentation at Sri Ramachandra Institute of Higher Education and Research, Chennai: workspace, mentors, labs, and certified apparatus allocation.
            </p>

            <div className="text-[11px] font-mono-code text-[#3d7fd6]">
              SRIIF · SRIHER CHENNAI • FORM 404-B REGULATION
            </div>
          </div>

          {/* Col 2: Institutional Directory (Role-Scoped Navigation) */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h4 className="font-anton text-base uppercase text-white tracking-wider">
                PORTAL DIRECTORY<span className="text-[#c0202a]">.</span>
              </h4>
              {isAdmin && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono-code uppercase font-bold bg-[#1b60b1]/40 text-[#93c5fd] border border-[#1b60b1]/60">
                  Admin
                </span>
              )}
              {isScholar && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono-code uppercase font-bold bg-[#009767]/40 text-[#a4f4cf] border border-[#009767]/60">
                  Scholar
                </span>
              )}
            </div>

            <ul className="space-y-2.5 font-satoshi text-xs text-[#d3dde8]/80">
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
                  className="hover:text-white transition-colors flex items-center gap-1.5 text-[#3d7fd6] cursor-pointer text-left"
                >
                  <span>System Instructions & SOP Rules</span>
                </button>
              </li>

              {/* Scholar-Specific Links */}
              {isScholar && (
                <>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('researcher')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#a4f4cf] cursor-pointer text-left font-medium"
                    >
                      <User className="w-3.5 h-3.5 text-[#009767] shrink-0" />
                      <span>My Passes & Scholar Workspace</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('researcher')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#d3dde8] cursor-pointer text-left"
                    >
                      <FileText className="w-3.5 h-3.5 text-white/50 shrink-0" />
                      <span>My Form 404-S Beamtime Ledger</span>
                    </button>
                  </li>
                </>
              )}

              {/* Admin-Specific Links */}
              {isAdmin && (
                <>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('admin')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#93c5fd] cursor-pointer text-left font-medium"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#1b60b1] shrink-0" />
                      <span>Admin Directorate & Overrides</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('print')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#3d7fd6] cursor-pointer text-left font-medium"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#3d7fd6] shrink-0" />
                      <span>Form 404-B Master Facility Register</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onNavigateTab?.('researcher')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-[#d3dde8] cursor-pointer text-left"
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
                      <User className="w-3.5 h-3.5 text-[#3d7fd6] shrink-0" />
                      <span>Scholar Workspace Sign-In</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => openAuthModal('admin')}
                      className="hover:text-white transition-colors flex items-center gap-1.5 text-white/60 cursor-pointer text-left"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#3d7fd6] shrink-0" />
                      <span>Directorate Admin Sign-In</span>
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Col 3: Facility Booking Policy */}
          <div>
            <h4 className="font-anton text-base uppercase text-white tracking-wider mb-4">
              24-HOUR BOOKING POLICY<span className="text-[#c0202a]">.</span>
            </h4>
            <p className="font-satoshi text-xs text-[#d3dde8]/80 leading-relaxed">
              Reservations strictly follow the rolling 24-hour apparatus booking policy. Multi-day advance bookings are locked to eliminate ghost slots and guarantee equal daily access across all research divisions.
            </p>
            <div className="mt-4 pt-3 border-t border-white/10 text-xs font-mono-code text-[#3d7fd6]">
              ROLLING NEXT-DAY WINDOW ENFORCED
            </div>
          </div>

          {/* Col 4: Safety & Duty Support */}
          <div>
            <h4 className="font-anton text-base uppercase text-white tracking-wider mb-4">
              FACILITY SUPPORT<span className="text-[#c0202a]">.</span>
            </h4>
            <div className="space-y-3 font-satoshi text-xs text-[#d3dde8]">
              <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
                <span className="block text-[10px] text-white/50 uppercase font-bold">Duty Manager Desk</span>
                <span className="font-mono-code font-bold text-white text-sm">+91 44 2257 8890</span>
              </div>
              <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
                <span className="block text-[10px] text-white/50 uppercase font-bold">Biosafety & Requisitions</span>
                <span className="font-mono-code font-bold text-white text-sm">sriif@sriher.edu.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono-code text-[#d3dde8]/60 gap-4">
          <div>
            SRIIF CORE INSTRUMENTATION LEDGER & RESERVATION SYSTEM © 2026.
          </div>
          <div className="flex items-center gap-4">
            <span>SRIHER CAMPUS, PORUR, CHENNAI</span>
            <span>•</span>
            <span>ALL RIGHTS RESERVED</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

'use client';

import React, { useState, useEffect } from 'react';
import { Menu, X, Clock, CalendarCheck, ShieldAlert, Sparkles, BookOpen, Settings, Shield, UserCheck } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { useAuth } from '../context/AuthContext';
import { formatLiveClock } from '../utils/dateUtils';
import { getAssetPath } from '../utils/assetPath';
import { ProfileMenu } from './ProfileMenu';

interface NavbarProps {
  onNavigateTab?: (tab: 'inventory' | 'schedule' | 'shift' | 'manual' | 'admin' | 'researcher' | 'print') => void;
  onOpenQuickReserve?: () => void;
  onOpenManual?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigateTab,
  onOpenQuickReserve,
  onOpenManual,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentDate, tomorrowFormatted, virtualDaysOffset, isCloudConnected } = useLab();
  const { user, isAuthenticated } = useAuth();
  const [clock, setClock] = useState(() => formatLiveClock(currentDate));

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setClock(formatLiveClock(currentDate));
    const timer = setInterval(() => {
      setClock(formatLiveClock(currentDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [currentDate]);

  const isAdmin = isAuthenticated && user?.role === 'admin';
  const isScholar = isAuthenticated && user?.role === 'researcher';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-20 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#171e19]/10 shadow-xs'
          : 'bg-white/80 backdrop-blur-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo and Name SRIIF beside with matching logo blue */}
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getAssetPath('/sriif-logo.jpg')}
            alt="SRIIF Official Emblem"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-[#155A95] p-0.5 bg-white shadow-xs shrink-0"
          />
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onNavigateTab?.('inventory');
            }}
            className="flex flex-col group text-left"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-anton text-2xl sm:text-3xl tracking-tight text-[#155A95] uppercase leading-none">
                SRIIF<span className="text-[#ffe17c] inline-block transition-transform duration-300 group-hover:scale-125">.</span>
              </span>
              <span className="font-satoshi text-[9px] sm:text-[10px] tracking-wider uppercase font-bold bg-[#BA2026] text-white px-2 py-0.5 rounded-xs ml-1">
                BIRAC-BioNEST
              </span>
            </div>
            <span className="hidden sm:inline-block font-satoshi text-[10px] text-[#171e19]/60 font-semibold uppercase tracking-wider">
              Core Equipment Ledger & Booking
            </span>
          </a>
        </div>

        {/* Center Nav Links in Satoshi */}
        <nav className="hidden lg:flex items-center gap-6 font-satoshi text-sm font-medium text-[#171e19]/80">
          <button
            onClick={() => onNavigateTab?.('inventory')}
            className="hover:text-[#171e19] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#ffe17c]"
          >
            Inventory (30)
          </button>
          <button
            onClick={() => onNavigateTab?.('schedule')}
            className="hover:text-[#171e19] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#ffe17c] flex items-center gap-1.5"
          >
            <span>Slot Schedule</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#1E7E53]"></span>
          </button>
          <a
            href="#problem-solution"
            className="hover:text-[#171e19] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#ffe17c]"
          >
            The Shift
          </a>
          <button
            onClick={() => (onOpenManual ? onOpenManual() : onNavigateTab?.('manual'))}
            className="hover:text-[#171e19] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#ffe17c]"
          >
            SOP & Protocol
          </button>

          {/* Admin Supervision: ONLY visible to authenticated Administrators */}
          {isAdmin && (
            <button
              onClick={() => onNavigateTab?.('admin')}
              className="text-[#155A95] hover:text-[#171e19] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#ffe17c] flex items-center gap-1.5 font-bold"
              title="Superintendent Directorate Control"
            >
              <Shield className="w-3.5 h-3.5 text-[#155A95]" />
              <span>Admin Supervision</span>
              <span className="text-[9px] font-mono-code font-bold uppercase bg-[#171e19] text-[#ffe17c] px-1.5 py-0.5 rounded-xs">
                DIRECTORATE
              </span>
            </button>
          )}

          {/* Scholar Workspace: Visible when authenticated as Research Scholar */}
          {isScholar && (
            <button
              onClick={() => onNavigateTab?.('researcher')}
              className="text-[#1E7E53] hover:text-[#171e19] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#ffe17c] flex items-center gap-1.5 font-bold"
              title="Scholar Passes & Session Check-Out"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#1E7E53]" />
              <span>My Passes & Workspace</span>
              <span className="text-[9px] font-mono-code font-bold uppercase bg-[#1E7E53]/15 text-[#1E7E53] px-1.5 py-0.5 rounded-xs">
                SCHOLAR
              </span>
            </button>
          )}
        </nav>

        {/* Right Side: Live Clock + Pill Button + Profile Menu */}
        <div className="hidden sm:flex items-center gap-4">
          {/* Live System Clock */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 bg-[#171e19]/5 border border-[#171e19]/10 rounded-full text-xs font-mono-code text-[#171e19]">
            <Clock className="w-3.5 h-3.5 text-[#155A95]" />
            <span className="font-semibold">{clock.timeStr}</span>
            <span className="text-neutral-400">•</span>
            <span className="text-[11px] text-[#171e19]/70">{clock.dateStr}</span>
          </div>

          {/* Cloud Database Connection Indicator */}
          <div
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono-code border border-[#171e19]/10 bg-white shadow-xs"
            title={isCloudConnected ? 'Supabase PostgreSQL: Connected & Synchronized' : 'Local Storage Mode: Click Admin Supervision to connect Supabase'}
          >
            <span className={`w-2 h-2 rounded-full ${isCloudConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
            <span className="font-semibold text-[#171e19]/75 uppercase">
              {isCloudConnected ? 'Supabase Live' : 'Local DB'}
            </span>
          </div>

          {/* Quick Reserve Pill Button (Flux Style) */}
          <button
            onClick={onOpenQuickReserve}
            className="bg-[#ffe17c] hover:bg-[#fad866] text-[#171e19] font-anton text-sm sm:text-base px-6 py-2.5 rounded-full transition-all duration-200 transform hover:scale-[1.02] shadow-sm uppercase tracking-wide flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#171e19]" />
            <span>Book Slot</span>
          </button>

          {/* Rightmost Profile Menu beside Book Slot */}
          <ProfileMenu onNavigateTab={onNavigateTab || (() => {})} />
        </div>

        {/* Mobile Menu Button */}
        <div className="lg:hidden flex items-center gap-2">
          <ProfileMenu onNavigateTab={onNavigateTab || (() => {})} />
          <button
            onClick={onOpenQuickReserve}
            className="bg-[#ffe17c] text-[#171e19] font-anton text-xs px-3.5 py-1.5 rounded-full uppercase"
          >
            Book
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#171e19] hover:bg-neutral-100 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#171e19]/10 p-4 space-y-3 font-satoshi shadow-lg">
          <button
            onClick={() => {
              onNavigateTab?.('inventory');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left font-medium py-2 text-[#171e19]"
          >
            Apparatus Inventory (30)
          </button>
          <button
            onClick={() => {
              onNavigateTab?.('schedule');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left font-medium py-2 text-[#171e19]"
          >
            Slot Schedule
          </button>
          <button
            onClick={() => {
              if (onOpenManual) onOpenManual();
              else onNavigateTab?.('manual');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left font-medium py-2 text-[#171e19]"
          >
            Facility Guidelines & SOP
          </button>

          {/* Admin only in mobile drawer */}
          {isAdmin && (
            <button
              onClick={() => {
                onNavigateTab?.('admin');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left font-bold py-2 text-[#155A95] border-t border-[#171e19]/10"
            >
              🛡️ Admin Directorate Supervision
            </button>
          )}

          {/* Scholar only in mobile drawer */}
          {isScholar && (
            <button
              onClick={() => {
                onNavigateTab?.('researcher');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left font-bold py-2 text-[#1E7E53] border-t border-[#171e19]/10"
            >
              🔬 My Passes & Scholar Workspace
            </button>
          )}
        </div>
      )}
    </header>
  );
};

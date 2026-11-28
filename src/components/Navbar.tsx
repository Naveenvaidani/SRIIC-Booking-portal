'use client';

import React, { useState, useEffect } from 'react';
import { Menu, X, CalendarCheck, ShieldAlert, Sparkles, BookOpen, Settings, Shield, UserCheck } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { useAuth } from '../context/AuthContext';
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

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isAdmin = isAuthenticated && user?.role === 'admin';
  const isScholar = isAuthenticated && user?.role === 'researcher';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-20 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#d3dde8] shadow-xs'
          : 'bg-white/90 backdrop-blur-xs border-b border-[#d3dde8]/60'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Dual Institutional Logos: SRIHER & SRIIF */}
        <div className="flex items-center gap-3">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onNavigateTab?.('inventory');
            }}
            className="flex items-center gap-2.5 sm:gap-3.5 group cursor-pointer"
          >
            {/* SRIHER University Emblem */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath('/sriher-logo.png')}
              alt="SRIHER Official University Emblem"
              className="h-10 sm:h-12 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
            />

            {/* Subtle Divider */}
            <div className="h-7 w-[1px] bg-[#d3dde8]"></div>

            {/* SRIIF Foundation Emblem */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath('/sriif-logo-c.png')}
              alt="SRIIF Official Foundation Emblem"
              className="h-9 sm:h-11 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
            />

            <div className="hidden md:flex flex-col text-left ml-1">
              <div className="flex items-center gap-1.5">
                <span className="font-anton text-xl sm:text-2xl tracking-tight text-[#0a1630] uppercase leading-none">
                  SRIIF<span className="text-[#c0202a] inline-block transition-transform duration-300 group-hover:scale-125">.</span>
                </span>
                <span className="font-satoshi text-[9px] tracking-wider uppercase font-bold bg-[#fdeeee] text-[#c0202a] border border-[#c0202a]/20 px-2 py-0.5 rounded-full ml-1">
                  SRIHER · BioNEST
                </span>
              </div>
              <span className="font-satoshi text-[10px] text-[#62748e] font-semibold uppercase tracking-wider">
                Central Apparatus Booking Portal
              </span>
            </div>
          </a>
        </div>

        {/* Center Nav Links in Plus Jakarta Sans */}
        <nav className="hidden lg:flex items-center gap-6 font-satoshi text-sm font-semibold text-[#0a1630]/80">
          <button
            onClick={() => onNavigateTab?.('inventory')}
            className="hover:text-[#1b60b1] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#1b60b1] cursor-pointer"
          >
            Inventory (30)
          </button>
          <button
            onClick={() => onNavigateTab?.('schedule')}
            className="hover:text-[#1b60b1] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#1b60b1] flex items-center gap-1.5 cursor-pointer"
          >
            <span>Slot Schedule</span>
            <span className="w-2 h-2 rounded-full bg-[#009767] animate-pulse"></span>
          </button>
          <a
            href="#problem-solution"
            className="hover:text-[#1b60b1] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#1b60b1]"
          >
            The Shift
          </a>
          <button
            onClick={() => (onOpenManual ? onOpenManual() : onNavigateTab?.('manual'))}
            className="hover:text-[#1b60b1] transition-colors relative py-1 hover:underline underline-offset-4 decoration-2 decoration-[#1b60b1] cursor-pointer"
          >
            SOP & Protocol
          </button>

          {/* Admin Supervision: ONLY visible to authenticated Administrators */}
          {isAdmin && (
            <button
              onClick={() => onNavigateTab?.('admin')}
              className="text-[#1b60b1] hover:text-[#0a1630] transition-colors relative py-1 flex items-center gap-1.5 font-bold cursor-pointer"
              title="Superintendent Directorate Control"
            >
              <Shield className="w-3.5 h-3.5 text-[#1b60b1]" />
              <span>Admin Supervision</span>
              <span className="text-[9px] font-mono-code font-bold uppercase bg-[#0a1630] text-[#eef4fb] px-1.5 py-0.5 rounded-sm">
                DIRECTORATE
              </span>
            </button>
          )}

          {/* Scholar Workspace: Visible when authenticated as Research Scholar */}
          {isScholar && (
            <button
              onClick={() => onNavigateTab?.('researcher')}
              className="text-[#009767] hover:text-[#0a1630] transition-colors relative py-1 flex items-center gap-1.5 font-bold cursor-pointer"
              title="Scholar Passes & Session Check-Out"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#009767]" />
              <span>My Passes & Workspace</span>
              <span className="text-[9px] font-mono-code font-bold uppercase bg-[#ecfdf5] text-[#009767] border border-[#009767]/30 px-1.5 py-0.5 rounded-full">
                SCHOLAR
              </span>
            </button>
          )}
        </nav>

        {/* Right Side: Status Badge + Pill Button + Profile Menu */}
        <div className="hidden sm:flex items-center gap-3.5">
          {/* Cloud Database Connection Indicator */}
          <div
            className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono-code border border-[#d3dde8] bg-[#f8fafc] shadow-2xs"
            title={isCloudConnected ? 'Supabase PostgreSQL: Connected & Synchronized' : 'Local Storage Mode: Click Admin Supervision to connect Supabase'}
          >
            <span className={`w-2 h-2 rounded-full ${isCloudConnected ? 'bg-[#009767] animate-pulse' : 'bg-amber-500'}`} />
            <span className="font-semibold text-[#0a1630]/75 uppercase">
              {isCloudConnected ? 'Cloud Active' : 'Local DB'}
            </span>
          </div>

          {/* Quick Reserve Pill Button (SRIIF Brand Gradient) */}
          <button
            onClick={onOpenQuickReserve}
            className="bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] hover:brightness-110 text-white font-anton text-sm sm:text-base px-5 py-2.5 rounded-full transition-all duration-200 transform hover:scale-[1.02] shadow-sm uppercase tracking-wide flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#fee685]" />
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
            className="bg-gradient-to-r from-[#1b60b1] to-[#3d7fd6] text-white font-anton text-xs px-3.5 py-1.5 rounded-full uppercase"
          >
            Book
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#0a1630] hover:bg-slate-100 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#d3dde8] p-4 space-y-3 font-satoshi shadow-lg">
          <button
            onClick={() => {
              onNavigateTab?.('inventory');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left font-medium py-2 text-[#0a1630]"
          >
            Apparatus Inventory (30)
          </button>
          <button
            onClick={() => {
              onNavigateTab?.('schedule');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left font-medium py-2 text-[#0a1630]"
          >
            Slot Schedule
          </button>
          <button
            onClick={() => {
              if (onOpenManual) onOpenManual();
              else onNavigateTab?.('manual');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left font-medium py-2 text-[#0a1630]"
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
              className="block w-full text-left font-bold py-2 text-[#1b60b1] border-t border-[#d3dde8]"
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
              className="block w-full text-left font-bold py-2 text-[#009767] border-t border-[#d3dde8]"
            >
              🎓 Scholar Passes & Session Check-Out
            </button>
          )}
        </div>
      )}
    </header>
  );
};

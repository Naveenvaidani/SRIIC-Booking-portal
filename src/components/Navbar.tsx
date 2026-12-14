'use client';

import React, { useState, useEffect } from 'react';
import { Menu, X, CalendarCheck, Sparkles, BookOpen, Settings, Shield, UserCheck, Cpu, ArrowRight, Phone, Mail, FileText, CheckCircle2, Users, QrCode } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { useAuth } from '../context/AuthContext';
import { useLabVisit } from '../context/LabVisitContext';
import { getAssetPath } from '../utils/assetPath';
import { ProfileMenu } from './ProfileMenu';

interface NavbarProps {
  onNavigateTab?: (tab: 'inventory' | 'conference' | 'schedule' | 'manual' | 'admin' | 'researcher' | 'print' | 'checkin') => void;
  onOpenQuickReserve?: () => void;
  onOpenManual?: () => void;
  onOpenWelcome?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigateTab,
  onOpenQuickReserve,
  onOpenManual,
  onOpenWelcome,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { activeVisitSession } = useLabVisit();
  const { instruments, stats } = useLab();
  const hasConferenceRoom = instruments.some((i) => i.category === 'Conference & Meeting Space');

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
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 min-h-[4.25rem] sm:min-h-[5rem] transition-all duration-300 ${isScrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-[#d3dde8] shadow-xs'
            : 'bg-white/90 backdrop-blur-xs border-b border-[#d3dde8]/70'
          }`}
      >
        <div className="max-w-7xl mx-auto min-h-[4.25rem] sm:min-h-[5rem] px-3 sm:px-5 lg:px-6 xl:px-8 flex items-center justify-between gap-2 sm:gap-3">
          {/* SRIIF Institutional Logo */}
          <div className="flex items-center shrink-0">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onNavigateTab?.('inventory');
              }}
              className="flex items-center gap-2 sm:gap-2.5 group cursor-pointer shrink-0"
            >
              {/* SRIIF Foundation Emblem */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath('/sriif-logo-c.png')}
                alt="SRIIF Logo"
                className="h-8 sm:h-9 xl:h-10 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
              />

              <div className="hidden sm:flex flex-col text-left ml-0.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-anton text-lg xl:text-xl tracking-tight text-[#0a1630] uppercase leading-none whitespace-nowrap">
                    SRIIF<span className="text-[#c0202a]">.</span>
                  </span>
                  <span className="font-satoshi text-[9px] tracking-wider uppercase font-bold bg-[#fdeeee] text-[#c0202a] border border-[#c0202a]/20 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                    BioNEST
                  </span>
                </div>
                <span className="font-satoshi text-[9.5px] text-[#62748e] font-semibold uppercase tracking-wider whitespace-nowrap">
                  Central Instrumentation Portal
                </span>
              </div>
            </a>
          </div>

          {/* Clean Primary Navigation (Compact at lg, full labels at xl) */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-6 font-satoshi text-xs xl:text-sm font-semibold text-[#0a1630]/80 shrink-0">
            <button
              onClick={() => onNavigateTab?.('inventory')}
              className="hover:text-[#1b60b1] transition-colors py-1 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Cpu className="w-4 h-4 text-[#1b60b1] shrink-0" />
              <span>
                <span className="hidden xl:inline">Fleet </span>Inventory<span className="hidden xl:inline"> ({stats.totalInstruments})</span>
              </span>
            </button>
            {hasConferenceRoom && (
              <button
                onClick={() => onNavigateTab?.('conference')}
                className="hover:text-[#1b60b1] transition-colors py-1 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-[#c0202a] shrink-0" />
                <span>
                  Conference<span className="hidden xl:inline"> Room</span>
                </span>
              </button>
            )}
            <button
              onClick={() => onNavigateTab?.('schedule')}
              className="hover:text-[#1b60b1] transition-colors py-1 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-[#009767] animate-pulse shrink-0"></span>
              <span>
                <span className="hidden xl:inline">Slot </span>Schedule
              </span>
            </button>
          </nav>

          {/* Right Controls: Book Button + Profile Menu + 3-Bar Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Quick Reserve Pill Button */}
            <button
              onClick={onOpenQuickReserve}
              className="bg-gradient-to-r from-[#1d5ba4] via-[#7d3765] to-[#c0202a] hover:brightness-110 text-white font-satoshi font-bold text-[11px] sm:text-xs xl:text-sm px-2.5 sm:px-4 xl:px-5 py-2 sm:py-2.5 rounded-full transition-all duration-200 transform hover:scale-[1.02] shadow-xs tracking-wide flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#fee685] shrink-0" />
              <span>Book<span className="hidden min-[380px]:inline"> Slot</span></span>
            </button>

            {/* Profile Menu Dropdown */}
            <ProfileMenu onNavigateTab={onNavigateTab || (() => { })} />

            {/* 3-Bar Menu Button (Corner Position beside Profile) */}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Facility Navigation Menu"
              className="p-2 sm:p-2.5 rounded-xl border border-[#d3dde8] bg-[#f8fafc] hover:bg-slate-100 text-[#0a1630] transition-colors shadow-2xs cursor-pointer flex items-center justify-center shrink-0"
              title="Facility Navigation & Directorate Directory"
            >
              <Menu className="w-5 h-5 text-[#0a1630]" />
            </button>
          </div>
        </div>
      </header>

      {/* 3-Bar Slide-over Facility Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop Blur */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Slide-out Menu Panel */}
          <div className="relative w-full max-w-md bg-white h-full max-h-dvh shadow-2xl flex flex-col justify-between border-l border-[#d3dde8] z-10 animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-5 sm:p-6 border-b border-[#d3dde8] bg-[#f8fafc] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getAssetPath('/sriif-logo-c.png')}
                  alt="SRIIF Logo"
                  className="h-8 w-auto object-contain"
                />
                <div>
                  <h3 className="font-anton text-base uppercase text-[#0a1630] tracking-wide">
                    FACILITY DIRECTORY
                  </h3>
                  <span className="font-satoshi text-[10px] text-[#62748e] font-semibold">
                    SRIIF · SRIHER CHENNAI
                  </span>
                </div>
              </div>

              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg border border-[#d3dde8] hover:bg-slate-200 text-[#0a1630] transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Navigation Links */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
              {/* Primary Navigation */}
              <div>
                <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#62748e] block mb-2.5">
                  CORE APPARATUS NAVIGATION
                </span>
                <div className="space-y-1.5 font-satoshi">
                  <button
                    onClick={() => {
                      if (onOpenWelcome) onOpenWelcome();
                      setDrawerOpen(false);
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[#fdeeee] border border-[#c0202a]/20 text-[#c0202a] transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-4 h-4 text-[#c0202a]" />
                      <div>
                        <div className="font-bold text-sm">What is this Portal for?</div>
                        <div className="text-[11px] text-[#c0202a]/80">Overview, live capabilities & SOP</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#c0202a] group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => {
                      onNavigateTab?.('inventory');
                      setDrawerOpen(false);
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#eef4fb] text-[#0a1630] transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Cpu className="w-4 h-4 text-[#1b60b1]" />
                      <span className="font-semibold text-sm">Apparatus Inventory ({stats.totalInstruments})</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#62748e] group-hover:text-[#1b60b1] transition-transform group-hover:translate-x-1" />
                  </button>

                  {hasConferenceRoom && (
                    <button
                      onClick={() => {
                        onNavigateTab?.('conference');
                        setDrawerOpen(false);
                      }}
                      className="w-full text-left p-3 rounded-xl hover:bg-[#eef4fb] text-[#0a1630] transition-colors flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <Users className="w-4 h-4 text-[#c0202a]" />
                        <span className="font-semibold text-sm">Conference Room Booking</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#62748e] group-hover:text-[#1b60b1] transition-transform group-hover:translate-x-1" />
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onNavigateTab?.('schedule');
                      setDrawerOpen(false);
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#eef4fb] text-[#0a1630] transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <CalendarCheck className="w-4 h-4 text-[#009767]" />
                      <span className="font-semibold text-sm">Daily Slot Schedule</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#62748e] group-hover:text-[#1b60b1] transition-transform group-hover:translate-x-1" />
                  </button>


                  <button
                    onClick={() => {
                      if (onOpenManual) onOpenManual();
                      else onNavigateTab?.('manual');
                      setDrawerOpen(false);
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#eef4fb] text-[#0a1630] transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-[#1b60b1]" />
                      <span className="font-semibold text-sm">Facility SOP & Rules</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#62748e] group-hover:text-[#1b60b1] transition-transform group-hover:translate-x-1" />
                  </button>

                  <button
                    onClick={() => {
                      onNavigateTab?.('checkin');
                      setDrawerOpen(false);
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#eef4fb] text-[#0a1630] transition-colors flex items-center justify-between group cursor-pointer border border-[#d3dde8]/70 bg-[#f8fafc]"
                  >
                    <div className="flex items-center gap-3">
                      <QrCode className="w-4 h-4 text-[#009767]" />
                      <span className="font-semibold text-sm">Session Check-In / Out</span>
                      {activeVisitSession && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-[#009767]/30 text-[#009767] text-[9px] font-anton uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#009767] animate-pulse" />
                          ACTIVE IN LAB
                        </span>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#62748e] group-hover:text-[#1b60b1] transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Role-Scoped Workspaces */}
              {(isScholar || isAdmin) && (
                <div className="pt-4 border-t border-[#d3dde8]">
                  <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#62748e] block mb-2.5">
                    AUTHENTICATED WORKSPACES
                  </span>

                  <div className="space-y-1.5 font-satoshi">
                    {(isScholar || isAdmin) && (
                      <button
                        onClick={() => {
                          onNavigateTab?.('researcher');
                          setDrawerOpen(false);
                        }}
                        className="w-full text-left p-3 rounded-xl bg-[#ecfdf5] border border-[#009767]/30 text-[#009767] transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <UserCheck className="w-4 h-4 text-[#009767]" />
                          <div>
                            <div className="font-bold text-sm">My Passes & Workspace</div>
                            <div className="text-[11px] text-[#009767]/80">Check out active equipment slots</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#009767]" />
                      </button>
                    )}

                    {isAdmin && (
                      <>
                        <button
                          onClick={() => {
                            onNavigateTab?.('admin');
                            setDrawerOpen(false);
                          }}
                          className="w-full text-left p-3 rounded-xl bg-[#eef4fb] border border-[#1b60b1]/30 text-[#1b60b1] transition-colors flex items-center justify-between group cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <Shield className="w-4 h-4 text-[#1b60b1]" />
                            <div>
                              <div className="font-bold text-sm">Superintendent Directorate</div>
                              <div className="text-[11px] text-[#1b60b1]/80">Maintenance, user cooldowns & mailer</div>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#1b60b1]" />
                        </button>

                        <button
                          onClick={() => {
                            onNavigateTab?.('print');
                            setDrawerOpen(false);
                          }}
                          className="w-full text-left p-3 rounded-xl hover:bg-slate-100 text-[#0a1630] transition-colors flex items-center justify-between group cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-[#62748e]" />
                            <span className="font-semibold text-sm">Form 404-B Master Register</span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#62748e]" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Facility Contacts Card */}
              <div className="pt-4 border-t border-[#d3dde8]">
                <div className="p-4 bg-[#f8fafc] border border-[#d3dde8] rounded-2xl space-y-2.5">
                  <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#62748e] block">
                    CENTRAL RESEARCH FACILITY
                  </span>
                  <div className="flex items-center gap-2 text-xs text-[#0a1630] font-semibold">
                    <Phone className="w-3.5 h-3.5 text-[#1b60b1]" />
                    <span>+91 9344841820</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#0a1630] font-semibold">
                    <Mail className="w-3.5 h-3.5 text-[#c0202a]" />
                    <span>events.sriic@gmail.com</span>
                  </div>
                  <div className="text-[10px] font-mono-code text-[#62748e] pt-1">
                    SRIHER Campus, Porur, Chennai - 600116
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#d3dde8] bg-[#f8fafc] text-center text-[10px] font-mono-code text-[#62748e]">
              SRIIF · SRIHER CHENNAI • FORM 404 PROTOCOL v2.4
            </div>
          </div>
        </div>
      )}
    </>
  );
};

'use client';

import React from 'react';
import { ArrowUpRight, Mail, Phone, MapPin, Shield, User, FileText, ExternalLink } from 'lucide-react';
import { getAssetPath } from '../utils/assetPath';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onNavigateTab?: (tab: 'inventory' | 'conference' | 'schedule' | 'manual' | 'admin' | 'researcher' | 'print') => void;
  onOpenManual?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab, onOpenManual }) => {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'admin';
  const isScholar = isAuthenticated && user?.role === 'researcher';

  const handleNav = (tab: 'inventory' | 'conference' | 'schedule' | 'manual' | 'admin' | 'researcher' | 'print') => {
    if (onNavigateTab) {
      onNavigateTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#0a1630] text-slate-300 border-t border-[#1b60b1]/20 no-print font-satoshi">
      {/* Main Footer Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.1fr] gap-10 lg:gap-12 pb-12 border-b border-white/10">
          
          {/* Column 1: Institutional Identity */}
          <div className="space-y-4">
            {/* Dual Logos presentation */}
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath('/sriher-logo.png')}
                alt="SRIHER Crest"
                className="h-11 w-auto object-contain bg-white rounded-lg p-1 shadow-sm"
              />
              <div className="h-8 w-[1px] bg-white/20"></div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath('/sriif-logo-c.png')}
                alt="SRIIF Logo"
                className="h-10 w-auto object-contain bg-white rounded-lg p-1 shadow-sm"
              />
            </div>

            <div>
              <h3 className="font-anton text-xl sm:text-2xl tracking-tight text-white uppercase leading-none">
                SRIIF<span className="text-[#c0202a]">.</span>
              </h3>
              <p className="font-satoshi text-xs font-bold uppercase tracking-wider text-[#93c5fd] mt-1">
                Sri Ramachandra Innovation Incubation Foundation
              </p>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              SRIIF, Dental Basement, Sri Ramachandra Institute of Higher Education and Research, Porur, Chennai – 600116.
            </p>

            {/* Direct Official Contacts */}
            <div className="space-y-2 pt-1 text-xs">
              <a
                href="mailto:events.sriic@gmail.com"
                className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors group w-fit"
              >
                <Mail className="w-3.5 h-3.5 text-[#c0202a] shrink-0" />
                <span className="font-medium group-hover:underline">events.sriic@gmail.com</span>
              </a>

              <a
                href="tel:+919344841820"
                className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors group w-fit"
              >
                <Phone className="w-3.5 h-3.5 text-[#1b60b1] shrink-0" />
                <span className="font-medium font-mono-code group-hover:underline">+91 9344841820</span>
              </a>
            </div>

            <div className="pt-2">
              <span className="inline-block text-[11px] font-mono-code text-slate-400 bg-white/5 border border-white/10 px-2.5 py-1 rounded-md">
                Supported under BIRAC BioNEST & Startup TN
              </span>
            </div>
          </div>

          {/* Column 2: Core Portal Navigation */}
          <div>
            <h4 className="font-anton text-xs font-semibold uppercase tracking-[0.2em] text-[#c0202a] mb-4">
              Core Portal
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  onClick={() => handleNav('inventory')}
                  className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                >
                  <span className="text-slate-500 group-hover:text-[#3d7fd6] transition-colors">›</span>
                  <span>Apparatus Inventory (30)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('conference')}
                  className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                >
                  <span className="text-slate-500 group-hover:text-[#c0202a] transition-colors">›</span>
                  <span>Conference Room Booking</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('schedule')}
                  className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                >
                  <span className="text-slate-500 group-hover:text-[#3d7fd6] transition-colors">›</span>
                  <span>Next-Day Slot Schedule</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => (onOpenManual ? onOpenManual() : handleNav('manual'))}
                  className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                >
                  <span className="text-slate-500 group-hover:text-[#3d7fd6] transition-colors">›</span>
                  <span>Facility SOP & Regulations</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('inventory')}
                  className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                >
                  <span className="text-slate-500 group-hover:text-[#3d7fd6] transition-colors">›</span>
                  <span>Rolling 24-Hour Policy</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Workspaces & Authentication */}
          <div>
            <h4 className="font-anton text-xs font-semibold uppercase tracking-[0.2em] text-[#c0202a] mb-4">
              Workspaces
            </h4>
            <ul className="space-y-2.5 text-xs">
              {isScholar && (
                <li>
                  <button
                    onClick={() => handleNav('researcher')}
                    className="hover:text-white transition-colors text-[#a4f4cf] cursor-pointer text-left flex items-center gap-1.5 font-medium group"
                  >
                    <User className="w-3.5 h-3.5 text-[#009767]" />
                    <span>Scholar Workspace</span>
                  </button>
                </li>
              )}

              {isAdmin && (
                <>
                  <li>
                    <button
                      onClick={() => handleNav('admin')}
                      className="hover:text-white transition-colors text-[#93c5fd] cursor-pointer text-left flex items-center gap-1.5 font-medium group"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#1b60b1]" />
                      <span>Superintendent Directorate</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleNav('print')}
                      className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                    >
                      <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" />
                      <span>Form 404-B Master Register</span>
                    </button>
                  </li>
                </>
              )}

              {!isAuthenticated && (
                <li>
                  <button
                    onClick={() => openAuthModal('researcher')}
                    className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                  >
                    <span className="text-slate-500 group-hover:text-[#3d7fd6] transition-colors">›</span>
                    <span>Scholar Access Sign-In</span>
                  </button>
                </li>
              )}

              {!isAuthenticated && (
                <li>
                  <button
                    onClick={() => openAuthModal('admin')}
                    className="hover:text-white transition-colors text-slate-300 cursor-pointer text-left flex items-center gap-1.5 group"
                  >
                    <span className="text-slate-500 group-hover:text-[#3d7fd6] transition-colors">›</span>
                    <span>Admin Directorate Portal</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Column 4: Institutional Links (SRIIF Web) */}
          <div>
            <h4 className="font-anton text-xs font-semibold uppercase tracking-[0.2em] text-[#c0202a] mb-4">
              Institutional Links
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href="https://jeyadev-jd.github.io/sriif-web/about/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors text-slate-300 flex items-center justify-between group"
                >
                  <span>About SRIIF</span>
                  <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white transition-colors" />
                </a>
              </li>
              <li>
                <a
                  href="https://jeyadev-jd.github.io/sriif-web/incubation/#apply"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors text-slate-300 flex items-center justify-between group"
                >
                  <span>Apply for Incubation</span>
                  <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white transition-colors" />
                </a>
              </li>
              <li>
                <a
                  href="https://jeyadev-jd.github.io/sriif-web/facilities/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors text-slate-300 flex items-center justify-between group"
                >
                  <span>Ecosystem Facilities</span>
                  <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white transition-colors" />
                </a>
              </li>
              <li>
                <a
                  href="https://sriramachandra.edu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors text-slate-300 flex items-center justify-between group"
                >
                  <span>SRIHER University</span>
                  <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white transition-colors" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            © 2026 Sri Ramachandra Innovation Incubation Foundation • All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono-code text-[11px]">FORM 404-B REGULATION v2.4</span>
            <span>•</span>
            <span className="font-mono-code text-[11px]">SRIHER PORUR, CHENNAI</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

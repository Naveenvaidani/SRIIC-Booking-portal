'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth, UserRole } from '../context/AuthContext';
import {
  User,
  Shield,
  LogOut,
  ChevronDown,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Lock,
  ArrowRight,
  UserCheck,
  Building,
  GraduationCap,
  Key,
} from 'lucide-react';

interface ProfileMenuProps {
  onNavigateTab: (tab: 'inventory' | 'schedule' | 'manual' | 'admin' | 'researcher' | 'print') => void;
}

const GoogleGIcon = () => (
  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const ProfileMenu: React.FC<ProfileMenuProps> = ({ onNavigateTab }) => {
  const { user, isAuthenticated, logout, openAuthModal, seedAccounts, switchAccount } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectAccount = (email: string, role: UserRole) => {
    switchAccount(email);
    setIsOpen(false);
    onNavigateTab(role === 'admin' ? 'admin' : 'researcher');
  };

  const handleOpenMyPortal = () => {
    setIsOpen(false);
    if (!isAuthenticated) {
      openAuthModal('researcher');
    } else {
      onNavigateTab(user?.role === 'admin' ? 'admin' : 'researcher');
    }
  };

  return (
    <div className="relative font-satoshi" ref={menuRef}>
      {/* Profile Trigger Button (Rightmost Header Pill beside Book Slot) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`min-h-[2.35rem] sm:min-h-[2.75rem] px-2 sm:px-3.5 py-1 rounded-full border transition-all duration-200 flex items-center gap-1.5 sm:gap-2 shadow-xs cursor-pointer ${isAuthenticated
          ? user?.role === 'admin'
            ? 'bg-[#0a1630] text-white border-[#ffe17c]/60 hover:bg-neutral-800'
            : 'bg-[#0a1630] text-white border-[#009767]/60 hover:bg-neutral-800'
          : 'bg-white hover:bg-neutral-50 text-[#0a1630] border-[#d3dde8] hover:border-[#0a1630]/40'
          }`}
        title="Institutional Account Portal & Role Switcher"
      >
        <div className="relative">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center font-anton text-xs ${isAuthenticated
              ? user?.role === 'admin'
                ? 'bg-[#1b60b1] text-white'
                : 'bg-[#009767] text-white'
              : 'bg-[#0a1630]/5 text-[#0a1630]'
              }`}
          >
            {isAuthenticated ? (
              user?.name ? user.name[0].toUpperCase() : 'U'
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          {isAuthenticated && (
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0a1630] ${user?.role === 'admin' ? 'bg-[#1b60b1]' : 'bg-[#009767]'
                }`}
            ></span>
          )}
        </div>

        <div className="hidden sm:flex flex-col text-left">
          <span className="font-anton text-[11px] uppercase tracking-wide leading-none">
            {isAuthenticated ? (user?.role === 'admin' ? 'Directorate' : 'Scholar') : 'Portals'}
          </span>
          <span className="text-[9px] font-mono-code text-neutral-400 leading-none mt-0.5 max-w-[115px] truncate">
            {isAuthenticated
              ? user?.role === 'admin'
                ? 'Dr. Rajasekaran'
                : user?.name.split(' ')[0]
              : 'Sign In'}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
            } ${isAuthenticated ? 'text-[#3d7fd6]' : 'text-[#0a1630]/60'}`}
        />
      </button>

      {/* Profile Dropdown Menu in Pure Flux Theme */}
      {isOpen && (
        <div className="fixed sm:absolute right-3 sm:right-0 top-[4.5rem] sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] max-w-[22rem] bg-white border border-[#d3dde8] rounded-3xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150 font-satoshi">
          {/* Active User Header */}
          <div className="p-4 bg-[#f8f9fa] border-b border-[#d3dde8]">
            {isAuthenticated ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono-code text-[10px] uppercase font-bold text-[#0a1630]/60 tracking-wider">
                    ACTIVE INSTITUTIONAL SESSION
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-mono-code font-bold uppercase rounded-md ${user?.role === 'admin'
                      ? 'bg-[#c0202a]/10 text-[#c0202a] border border-[#c0202a]/20'
                      : 'bg-[#009767]/10 text-[#009767] border border-[#009767]/20'
                      }`}
                  >
                    {user?.role === 'admin' ? 'Facility Admin' : 'Research Scholar'}
                  </span>
                </div>

                <div className="font-anton text-lg text-[#0a1630] uppercase tracking-tight truncate">
                  {user?.name}
                </div>
                <div className="text-xs text-[#0a1630]/70 font-satoshi truncate">
                  {user?.title || user?.department}
                </div>
                <div className="flex items-center gap-2 mt-1 text-[10px] font-mono-code text-[#0a1630]/50">
                  <span>ID: {user?.scholarId}</span>
                  {user?.supervisingPi && <span>• PI: {user.supervisingPi}</span>}
                </div>

                {/* Direct Action Pill */}
                <button
                  onClick={handleOpenMyPortal}
                  className="mt-3 w-full py-2 px-3 bg-[#0a1630] text-white hover:bg-[#1b60b1] hover:text-white rounded-xl font-anton text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  {user?.role === 'admin' ? (
                    <>
                      <Shield className="w-3.5 h-3.5 text-[#3d7fd6]" />
                      <span>Open Admin Directorate &rarr;</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5 text-[#009767]" />
                      <span>Open My Scholar Workspace &rarr;</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div>
                <span className="font-mono-code text-[10px] uppercase font-bold text-[#0a1630]/60 tracking-wider block">
                  SRIIF CENTRAL PORTALS
                </span>
                <p className="font-anton text-xl uppercase text-[#0a1630] mt-0.5">
                  Institutional Access
                </p>
                <p className="text-xs text-[#0a1630]/70 mt-1 font-satoshi">
                  Select your role or continue with verified Google single sign-on.
                </p>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    openAuthModal('researcher');
                  }}
                  className="mt-3 w-full py-2 px-3 bg-white border-2 border-[#d3dde8] hover:border-[#0a1630] rounded-xl text-xs font-anton uppercase tracking-wider text-[#0a1630] flex items-center justify-center gap-2 shadow-xs cursor-pointer hover:bg-neutral-50 transition-all"
                >
                  <GoogleGIcon />
                  <span>Sign In with Google</span>
                </button>
              </div>
            )}
          </div>

          {/* Portal Authentication Options (No 1-Click Bypasses) */}
          {!isAuthenticated ? (
            <div className="p-3.5 space-y-2.5">
              <span className="text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/60 tracking-wider block px-1">
                SELECT PORTAL TO AUTHENTICATE
              </span>

              {/* Research Scholar Login Trigger */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  openAuthModal('researcher');
                }}
                className="w-full p-3 bg-white hover:bg-[#f8f9fa] border border-[#d3dde8] hover:border-[#009767] rounded-2xl text-left transition-all flex items-center justify-between group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  <div className="w-8 h-8 rounded-xl bg-[#009767]/10 text-[#009767] flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-anton text-xs uppercase text-[#0a1630] block leading-tight">
                      Research Scholar Login
                    </span>
                    <span className="text-[10px] font-mono-code text-[#0a1630]/60 block truncate mt-0.5">
                      scholar.ananya@gmail.com
                    </span>
                  </div>
                </div>
                <span className="text-xs font-anton text-[#009767] shrink-0 group-hover:translate-x-0.5 transition-transform">
                  Sign In &rarr;
                </span>
              </button>

              {/* Facility Admin Login Trigger */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  openAuthModal('admin');
                }}
                className="w-full p-3 bg-white hover:bg-[#f8f9fa] border border-[#d3dde8] hover:border-[#c0202a] rounded-2xl text-left transition-all flex items-center justify-between group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  <div className="w-8 h-8 rounded-xl bg-[#c0202a]/10 text-[#c0202a] flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-anton text-xs uppercase text-[#0a1630] block leading-tight">
                      Facility Admin Login
                    </span>
                    <span className="text-[10px] font-mono-code text-[#0a1630]/60 block truncate mt-0.5">
                      admin.superintendent@gmail.com
                    </span>
                  </div>
                </div>
                <span className="text-xs font-anton text-[#c0202a] shrink-0 group-hover:translate-x-0.5 transition-transform">
                  Sign In &rarr;
                </span>
              </button>

              {/* Google SSO Quick Trigger */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  openAuthModal('researcher');
                }}
                className="w-full py-2.5 px-3 bg-[#f8f9fa] hover:bg-neutral-200 border border-[#d3dde8] rounded-xl text-xs font-anton uppercase tracking-wider text-[#0a1630] flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all mt-1"
              >
                <GoogleGIcon />
                <span>Continue with Google</span>
              </button>
            </div>
          ) : (
            <div className="p-3.5 space-y-2">
              <span className="text-[10px] font-mono-code uppercase font-bold text-[#0a1630]/60 tracking-wider block px-1">
                SESSION CONTROLS
              </span>
              <button
                onClick={() => {
                  setIsOpen(false);
                  openAuthModal(user?.role === 'admin' ? 'researcher' : 'admin');
                }}
                className="w-full py-2 px-3 bg-white hover:bg-[#f8f9fa] border border-[#d3dde8] rounded-xl text-xs font-anton uppercase tracking-wider text-[#0a1630] flex items-center justify-between cursor-pointer transition-all"
              >
                <span>Switch Role (Re-Authenticate)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Footer Actions */}
          <div className="p-3 bg-[#f8f9fa] border-t border-[#d3dde8] flex items-center gap-2">
            {!isAuthenticated ? (
              <button
                onClick={() => {
                  setIsOpen(false);
                  openAuthModal('researcher');
                }}
                className="w-full py-2 text-center text-xs font-anton uppercase tracking-wider bg-[#0a1630] text-[#3d7fd6] hover:bg-neutral-800 rounded-xl transition-colors cursor-pointer"
              >
                Open Institutional Gateway
              </button>
            ) : (
              <button
                onClick={() => {
                  logout();
                  setIsOpen(false);
                }}
                className="w-full py-2 px-3 text-center text-xs font-anton uppercase tracking-wider bg-[#0a1630] text-white hover:bg-neutral-800 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5 text-[#3d7fd6]" />
                <span>Sign Out of Session</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

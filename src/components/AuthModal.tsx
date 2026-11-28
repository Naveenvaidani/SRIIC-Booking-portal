'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, UserRole } from '../context/AuthContext';
import { X, Lock, User, Mail, Shield, Sparkles, AlertCircle, ArrowRight, Check, UserCheck, KeyRound, CheckCircle2, ArrowLeft } from 'lucide-react';
import { sendRegistrationOtpEmail } from '../services/emailService';

const GoogleGIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalInitialRole,
    closeAuthModal,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    switchAccount,
    seedAccounts,
  } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>('researcher');
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [regStep, setRegStep] = useState<'form' | 'otp_verify'>('form');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Department of Biotechnology');
  const [scholarId, setScholarId] = useState('');
  const [supervisingPi, setSupervisingPi] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthModalOpen) {
      setSelectedRole(authModalInitialRole);
      setErrorMsg(null);
      setRegStep('form');
      setOtpInput('');
      setGeneratedOtp('');
      setOtpNotice(null);
      setEmail(
        authModalInitialRole === 'admin'
          ? 'admin.superintendent@gmail.com'
          : 'scholar.ananya@gmail.com'
      );
      setPassword('');
    }
  }, [isAuthModalOpen, authModalInitialRole]);

  if (!isAuthModalOpen) return null;

  const isEmailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim());
  const isGmailOrAcademic =
    email.toLowerCase().endsWith('@gmail.com') ||
    email.toLowerCase().endsWith('@googlemail.com') ||
    email.includes('.ac.in') ||
    email.includes('.edu') ||
    email.includes('sriif') ||
    email.includes('sriher');

  const handleTabChange = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(role === 'admin' ? 'admin.superintendent@gmail.com' : 'scholar.ananya@gmail.com');
    setPassword('');
    setErrorMsg(null);
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    const target =
      selectedRole === 'admin'
        ? 'admin.superintendent@gmail.com'
        : 'scholar.ananya@gmail.com';
    try {
      const res = await loginWithGoogle(selectedRole, target);
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to authenticate with Google.');
      }
    } catch (e: any) {
      setErrorMsg(e?.message || 'Google Auth Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isEmailValid) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!isGmailOrAcademic) {
      setErrorMsg('Please use a valid @gmail.com address or registered academic institution email.');
      return;
    }

    if (authMode === 'register') {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }

      setIsLoading(true);
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);

      try {
        await sendRegistrationOtpEmail(fullName.trim(), email.trim(), code);
        setOtpNotice(`Verification passcode sent to ${email.trim()}`);
        setRegStep('otp_verify');
      } catch (err: any) {
        setErrorMsg('Failed to send registration OTP email. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(true);
      const res = await loginWithEmail(email, password, selectedRole);
      setIsLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Invalid credentials or user not registered.');
      }
    }
  };

  const handleResendRegistrationOtp = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    try {
      await sendRegistrationOtpEmail(fullName.trim() || 'Scholar', email.trim(), code);
      setOtpNotice(`Fresh registration passcode sent to ${email.trim()}`);
    } catch (err: any) {
      setErrorMsg('Failed to resend code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyRegistrationOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (otpInput.trim() !== generatedOtp.trim()) {
      setErrorMsg('Invalid registration OTP. Check your inbox or use the Dev Quick-Fill helper.');
      return;
    }

    setIsLoading(true);
    const res = await registerWithEmail({
      email: email.trim(),
      name: fullName.trim(),
      password,
      role: selectedRole,
      department: department.trim(),
      scholarId: scholarId.trim(),
      supervisingPi: supervisingPi.trim(),
    });
    setIsLoading(false);

    if (!res.success) {
      setErrorMsg(res.error || 'Failed to complete registration.');
    }
  };

  const roleAccounts = seedAccounts.filter((a) => a.role === selectedRole);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
      <div className="bg-white border border-[#171e19]/15 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-[#171e19] text-white flex items-center justify-between">
          <div>
            <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#ffe17c] block">
              INSTITUTIONAL ACCESS GATEWAY
            </span>
            <h2 className="font-anton text-2xl uppercase tracking-tight text-white mt-0.5">
              {selectedRole === 'admin' ? 'Facility Admin Access' : 'Scholar Workspace Login'}
            </h2>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Toggle Tabs */}
        <div className="grid grid-cols-2 p-1.5 bg-[#f8f9fa] border-b border-[#171e19]/10 gap-1.5">
          <button
            type="button"
            onClick={() => handleTabChange('researcher')}
            className={`py-2 px-3 text-xs font-anton uppercase tracking-wider text-center rounded-xl transition-all cursor-pointer ${
              selectedRole === 'researcher'
                ? 'bg-[#171e19] text-[#ffe17c] shadow-xs'
                : 'text-[#171e19]/70 hover:bg-neutral-200'
            }`}
          >
            Research Scholar
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('admin')}
            className={`py-2 px-3 text-xs font-anton uppercase tracking-wider text-center rounded-xl transition-all cursor-pointer ${
              selectedRole === 'admin'
                ? 'bg-[#171e19] text-[#ffe17c] shadow-xs'
                : 'text-[#171e19]/70 hover:bg-neutral-200'
            }`}
          >
            Facility Admin
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 bg-white overflow-y-auto">
          {regStep === 'otp_verify' ? (
            <div className="space-y-4 animate-in fade-in duration-150">
              <button
                type="button"
                onClick={() => {
                  setRegStep('form');
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold uppercase text-[#171e19]/70 hover:text-[#171e19] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Registration Details</span>
              </button>

              <div className="p-4 bg-[#f8f9fa] border-2 border-[#171e19] rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider bg-[#171e19] text-[#ffe17c] px-2 py-0.5 rounded-md flex items-center gap-1">
                    <KeyRound className="w-3 h-3" />
                    ACCOUNT VERIFICATION
                  </span>
                  <span className="text-[10px] font-mono-code text-[#171e19]/60 font-bold uppercase">
                    EMAIL OTP
                  </span>
                </div>
                <h3 className="font-anton text-xl uppercase text-[#171e19]">
                  Verify Email Address
                </h3>
                <p className="text-xs font-satoshi text-[#171e19]/70 leading-relaxed">
                  We sent a 6-digit verification passcode to <strong>{email}</strong> for scholar account activation.
                </p>

                {/* Quick-fill helper */}
                <div className="pt-2 border-t border-[#171e19]/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-mono-code text-[#171e19]/60">
                    Direct Code Test Helper:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpInput(generatedOtp);
                      setErrorMsg(null);
                    }}
                    className="px-2.5 py-1 bg-[#171e19] text-[#ffe17c] hover:bg-black font-mono-code text-xs font-bold rounded-lg transition-all border border-[#ffe17c]/40 cursor-pointer shadow-xs"
                    title="Click to automatically fill generated OTP for testing"
                  >
                    Quick-Fill: {generatedOtp}
                  </button>
                </div>
              </div>

              {otpNotice && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{otpNotice}</span>
                </div>
              )}

              <form onSubmit={handleVerifyRegistrationOtp} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono-code uppercase font-bold text-[#171e19]/70 mb-1">
                    Enter 6-Digit Passcode
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, ''));
                      setErrorMsg(null);
                    }}
                    placeholder="••••••"
                    className="w-full text-center text-2xl font-mono-code font-bold tracking-[0.5em] py-2.5 px-3 bg-white border-2 border-[#171e19] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ffe17c] text-[#171e19]"
                    autoFocus
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-satoshi flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={otpInput.length < 6 || isLoading}
                  className="w-full py-2.5 px-4 bg-[#171e19] text-white hover:bg-[#ffe17c] hover:text-[#171e19] font-anton text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Verifying...' : 'Verify OTP & Complete Registration'}
                </button>

                <div className="flex items-center justify-between text-xs font-mono-code text-[#171e19]/60 pt-1">
                  <span>Didn&apos;t receive email?</span>
                  <button
                    type="button"
                    onClick={handleResendRegistrationOtp}
                    disabled={isLoading}
                    className="text-[#155A95] font-bold underline hover:text-[#171e19] cursor-pointer"
                  >
                    Resend Code
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
              {/* Institutional Verified Profile Banner */}
          <div className="p-3.5 bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl text-xs font-satoshi space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#171e19]/60">
                VERIFIED DIRECTORY TARGET
              </span>
              <span
                className={`text-[9px] font-mono-code font-bold px-2 py-0.5 rounded-full uppercase border ${
                  selectedRole === 'admin'
                    ? 'bg-[#BA2026]/10 text-[#BA2026] border-[#BA2026]/20'
                    : 'bg-[#1E7E53]/10 text-[#1E7E53] border-[#1E7E53]/20'
                }`}
              >
                {selectedRole === 'admin' ? 'Chief Superintendent' : 'Doctoral JRF'}
              </span>
            </div>
            <div className="font-anton text-base uppercase text-[#171e19]">
              {selectedRole === 'admin' ? 'Dr. K. Rajasekaran' : 'Ananya Sengupta'}
            </div>
            <div className="text-[11px] font-mono-code text-[#171e19]/70">
              ID: {selectedRole === 'admin' ? 'DIR-SRIIF-01' : 'JRF-2026-44'} &nbsp;•&nbsp;{' '}
              {selectedRole === 'admin'
                ? 'Central Research Instrumentation Directorate'
                : 'Department of Biotechnology'}
            </div>
            <div className="pt-1.5 mt-1 border-t border-[#171e19]/10 text-[10px] font-mono-code text-[#171e19]/60 flex items-center justify-between">
              <span>Verified Key:</span>
              <code className="bg-white px-2 py-0.5 rounded-md border border-[#171e19]/15 font-bold text-[#171e19]">
                {selectedRole === 'admin' ? 'Admin@SRIIF2026' : 'Scholar@SRIIF2026'}
              </code>
            </div>
          </div>

          {/* Primary Google Sign-In Action */}
          <div>
            <label className="block text-[11px] font-mono-code uppercase font-bold text-[#171e19]/70 mb-2">
              Method 1: Verified Google Single Sign-On
            </label>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleGoogleAuth}
              className="w-full py-3 px-4 bg-white hover:bg-neutral-50 text-[#171e19] border-2 border-[#171e19]/25 hover:border-[#171e19] rounded-2xl shadow-xs transition-all flex items-center justify-center gap-3 cursor-pointer group disabled:opacity-50"
            >
              <GoogleGIcon />
              <div className="text-left">
                <span className="font-anton text-sm uppercase tracking-wide block leading-tight text-[#171e19]">
                  {selectedRole === 'admin'
                    ? 'Continue with Google (Directorate Admin)'
                    : 'Continue with Google (Research Scholar)'}
                </span>
                <span className="text-[10px] font-mono-code text-[#171e19]/60 block leading-tight mt-0.5">
                  Authenticating as{' '}
                  {selectedRole === 'admin'
                    ? 'admin.superintendent@gmail.com'
                    : 'scholar.ananya@gmail.com'}
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 border-t border-[#171e19]/15"></div>
            <span className="text-[10px] font-mono-code uppercase text-[#171e19]/50 font-bold">
              Method 2: Institutional Email & Password
            </span>
            <div className="flex-1 border-t border-[#171e19]/15"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-[11px] font-mono-code uppercase font-bold text-[#171e19]/70 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Dr. Ramesh Kumar"
                    className="w-full px-3 py-2 bg-white border border-[#171e19]/20 rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#171e19]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-code uppercase font-bold text-[#171e19]/70 mb-1">
                    Department Wing
                  </label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Department of Biotechnology"
                    className="w-full px-3 py-2 bg-white border border-[#171e19]/20 rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#171e19]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-code uppercase font-bold text-[#171e19]/70 mb-1">
                    Supervising PI / Directorate Head
                  </label>
                  <input
                    type="text"
                    value={supervisingPi}
                    onChange={(e) => setSupervisingPi(e.target.value)}
                    placeholder="e.g. Dr. S. Meenakshi"
                    className="w-full px-3 py-2 bg-white border border-[#171e19]/20 rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#171e19]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-mono-code uppercase font-bold text-[#171e19]/70 mb-1">
                Academic or Gmail Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full px-3 py-2 bg-white border border-[#171e19]/20 rounded-xl text-xs font-mono-code focus:outline-none focus:border-[#171e19]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono-code uppercase font-bold text-[#171e19]/70 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-white border border-[#171e19]/20 rounded-xl text-xs font-satoshi focus:outline-none focus:border-[#171e19]"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-satoshi flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-[#171e19] text-white hover:bg-[#ffe17c] hover:text-[#171e19] font-anton text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Authenticating...' : authMode === 'register' ? 'Register New Account' : 'Sign In With Email'}
            </button>
          </form>

              {/* Toggle Register / Sign In */}
              <div className="text-center pt-2 border-t border-[#171e19]/10">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode(authMode === 'signin' ? 'register' : 'signin');
                    setErrorMsg(null);
                  }}
                  className="text-xs font-satoshi text-[#171e19]/70 hover:text-[#171e19] underline underline-offset-4"
                >
                  {authMode === 'signin'
                    ? "Don't have an institutional profile? Register here"
                    : 'Already registered? Sign in here'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

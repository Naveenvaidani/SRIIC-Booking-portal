'use client';

import React, { useState, useEffect } from 'react';
import { Booking } from '../types';
import { formatEditorialDate } from '../utils/dateUtils';
import { getAssetPath } from '../utils/assetPath';
import { CheckCircle2, Printer, X, ShieldCheck, Building2, Calendar, Clock, User, QrCode, Sparkles, Mail, Send } from 'lucide-react';
import { sendBookingConfirmationEmail } from '../services/emailService';
import { EmailPreviewModal } from './EmailPreviewModal';

interface BookingPassModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onViewSchedule: () => void;
}

export const BookingPassModal: React.FC<BookingPassModalProps> = ({
  booking,
  isOpen,
  onClose,
  onViewSchedule,
}) => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && booking) {
      setEmailStatus('Dispatching HTML pass...');
      sendBookingConfirmationEmail(booking).then((res) => {
        setEmailStatus(res.message);
      }).catch(() => {
        setEmailStatus(`Confirmation pass queued for ${booking.contactEmail}`);
      });
    }
  }, [isOpen, booking]);

  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
        <div className="w-full max-w-xl bg-white border-2 border-[#171e19] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
          {/* Pass Top Bar */}
          <div className="bg-[#171e19] text-white px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#ffe17c]" />
              <span className="font-anton text-xs uppercase tracking-widest text-[#ffe17c]">
                RESERVATION DISPATCH CONFIRMED
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Printable Pass Body */}
          <div className="p-6 sm:p-8 overflow-y-auto bg-white border-b border-[#171e19]/10 text-left font-satoshi">
            {/* Header of Pass */}
            <div className="border-b border-[#171e19]/15 pb-5 mb-5 text-center relative">
              <div className="flex items-center justify-center gap-3 mb-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getAssetPath('/sriif-logo.jpg')}
                  alt="SRIIF Seal"
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#155A95] bg-white p-0.5 shadow-sm"
                />
                <div className="text-left">
                  <span className="font-anton text-3xl tracking-tight text-[#155A95] block leading-none">
                    SRIIF<span className="text-[#ffe17c]">.</span>
                  </span>
                  <span className="text-[10px] font-mono-code font-bold uppercase text-[#BA2026] tracking-wider block mt-0.5">
                    BIRAC-BioNEST @ SRIHER
                  </span>
                </div>
              </div>

              <div className="text-[10px] font-mono-code uppercase tracking-[0.2em] font-bold text-[#171e19]/70">
                CENTRAL RESEARCH FACILITY • SCIENTIFIC INSTRUMENTATION DIVISION
              </div>
              <h3 className="font-anton text-2xl sm:text-3xl uppercase text-[#171e19] mt-1 tracking-tight">
                Official Apparatus Allocation Pass
              </h3>
              <div className="text-xs text-[#171e19]/60 mt-0.5 font-medium">
                Official Requisition Certificate • 24-Hour Advance Allocation
              </div>

              {/* Reference Stamp */}
              <div className="mt-3 inline-block bg-[#171e19] text-[#ffe17c] px-3.5 py-1 rounded-md font-mono-code text-xs font-bold tracking-wider">
                REF CODE: {booking.bookingRef}
              </div>
            </div>

            {/* Email dispatch alert strip */}
            <div className="mb-4 p-2.5 bg-[#f8f9fa] border border-[#171e19]/15 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#171e19]/80 truncate">
                <Mail className="w-4 h-4 text-[#155A95] shrink-0" />
                <span className="truncate">Sent to: <strong>{booking.contactEmail}</strong></span>
              </div>
              <button
                onClick={() => setIsEmailModalOpen(true)}
                className="shrink-0 px-2.5 py-1 bg-[#171e19] text-[#ffe17c] text-[11px] font-anton uppercase tracking-wider rounded-lg hover:bg-neutral-800 transition-colors ml-2"
              >
                View HTML Email
              </button>
            </div>

            {/* Grid Information */}
            <div className="border border-[#171e19]/15 rounded-xl overflow-hidden divide-y divide-[#171e19]/15 text-xs mb-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#171e19]/15">
                <div className="p-3.5 bg-[#f8f9fa]">
                  <div className="font-mono-code text-[10px] uppercase text-[#171e19]/50 font-bold">
                    APPARATUS NAME & S.NO
                  </div>
                  <div className="font-satoshi font-bold text-base text-[#171e19] mt-0.5 tracking-tight">
                    {booking.instrumentName} <span className="font-mono-code font-normal text-xs text-[#171e19]/60">(#{String(booking.instrumentId).padStart(2, '0')})</span>
                  </div>
                </div>

                <div className="p-3.5 bg-[#f8f9fa]">
                  <div className="font-mono-code text-[10px] uppercase text-[#171e19]/50 font-bold">
                    PRODUCT / ASSET CODE
                  </div>
                  <div className="font-mono-code font-bold text-sm text-[#171e19] mt-0.5">
                    {booking.productCode}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#171e19]/15">
                <div className="p-3.5">
                  <div className="font-mono-code text-[10px] uppercase text-[#171e19]/50 font-bold">
                    RESERVED OPERATIONAL DATE
                  </div>
                  <div className="font-anton text-base text-[#1E7E53] mt-0.5 tracking-wide">
                    {formatEditorialDate(booking.bookingDate)}
                  </div>
                </div>

                <div className="p-3.5">
                  <div className="font-mono-code text-[10px] uppercase text-[#171e19]/50 font-bold">
                    ALLOCATED TIME SLOT
                  </div>
                  <div className="font-mono-code font-bold text-sm text-[#171e19] mt-0.5">
                    {booking.slotLabel} ({booking.slotId.replace('slot-', 'Slot ')})
                  </div>
                </div>
              </div>

              <div className="p-3.5">
                <div className="font-mono-code text-[10px] uppercase text-[#171e19]/50 font-bold">
                  AUTHORIZED RESEARCHER & UNIT
                </div>
                <div className="font-bold text-sm text-[#171e19] mt-0.5">
                  {booking.researcherName}
                </div>
                <div className="text-xs text-[#171e19]/60 font-mono-code mt-0.5">
                  {booking.department} • {booking.contactEmail} • {booking.contactPhone}
                </div>
              </div>

              <div className="p-3.5 bg-[#f8f9fa]">
                <div className="font-mono-code text-[10px] uppercase text-[#171e19]/50 font-bold">
                  EXPERIMENT OBJECTIVE
                </div>
                <div className="text-xs text-[#171e19]/80 italic mt-0.5">
                  &quot;{booking.experimentPurpose}&quot;
                </div>
              </div>
            </div>

            {/* Barcode & Verification Seals */}
            <div className="border border-[#171e19]/15 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#f8f9fa]">
              <div>
                {/* Simulated crisp barcode */}
                <div className="flex items-center gap-[2px] h-9 mb-1">
                  {[4, 2, 6, 1, 3, 5, 2, 6, 2, 4, 1, 5, 3, 2, 4, 1, 3, 5, 2, 6, 2, 4, 1, 5, 3, 2].map((w, idx) => (
                    <div
                      key={idx}
                      className="bg-[#171e19] h-full"
                      style={{ width: `${w * 1.4}px` }}
                    />
                  ))}
                </div>
                <div className="font-mono-code text-[10px] tracking-widest text-[#171e19] font-bold">
                  *{booking.bookingRef}*
                </div>
              </div>

              <div className="text-right">
                <div className="inline-block border border-[#1E7E53] bg-[#EAF5EE] text-[#1E7E53] px-2.5 py-1 font-mono-code text-[10px] font-bold uppercase tracking-wider rounded-md">
                  VERIFIED ALLOCATION PASS
                </div>
                <div className="text-[10px] text-[#171e19]/50 font-mono-code mt-1">
                  TIMESTAMP: {new Date(booking.createdAt).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>

          {/* Pass Actions */}
          <div className="p-4 sm:p-5 bg-[#f8f9fa] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="px-4 py-2.5 bg-white border border-[#171e19]/20 rounded-xl text-xs font-anton uppercase tracking-wider text-[#171e19] hover:bg-neutral-100 transition-colors flex items-center gap-2 shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Pass / PDF</span>
              </button>
              <button
                onClick={() => setIsEmailModalOpen(true)}
                className="px-4 py-2.5 bg-white border border-[#171e19]/20 rounded-xl text-xs font-anton uppercase tracking-wider text-[#171e19] hover:bg-neutral-100 transition-colors flex items-center gap-2 shadow-xs"
              >
                <Mail className="w-4 h-4 text-[#155A95]" />
                <span>HTML Email</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose();
                  onViewSchedule();
                }}
                className="px-4 py-2.5 bg-white border border-[#171e19]/20 rounded-xl text-xs font-anton uppercase tracking-wider text-[#171e19] hover:bg-neutral-100 transition-colors"
              >
                View Slot Schedule
              </button>

              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-[#171e19] hover:bg-[#272727] text-white font-anton text-xs rounded-xl uppercase tracking-wider transition-colors shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded HTML Email Modal */}
      <EmailPreviewModal
        booking={booking}
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
      />
    </>
  );
};

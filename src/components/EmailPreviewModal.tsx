'use client';

import React, { useState } from 'react';
import { Booking } from '../types';
import { generateBookingConfirmationHtml } from '../utils/bookingEmailTemplate';
import { X, Mail, Check, Copy, Download, ExternalLink, Send } from 'lucide-react';
import { sendBookingConfirmationEmail } from '../services/emailService';

interface EmailPreviewModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EmailPreviewModal: React.FC<EmailPreviewModalProps> = ({
  booking,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<string | null>(null);

  if (!isOpen || !booking) return null;

  const html = generateBookingConfirmationHtml(booking);

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SRIIF_Pass_${booking.bookingRef}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendEmail = async () => {
    setIsSending(true);
    setSendResult(null);
    try {
      const res = await sendBookingConfirmationEmail(booking);
      setSendResult(res.message);
    } catch (e: any) {
      setSendResult('Error dispatching email: ' + (e?.message || 'Network error'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
      <div className="bg-white border-2 border-[#171e19] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#171e19]/10 bg-[#f8f9fa] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#171e19] text-[#ffe17c] flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <span className="font-mono-code text-[10px] font-bold uppercase text-[#171e19]/60 block">
                HTML EMAIL CONFIRMATION PASS
              </span>
              <h3 className="font-anton text-xl uppercase text-[#171e19]">
                Live Email Dispatch Preview
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyHtml}
              className="px-3 py-1.5 bg-white border border-[#171e19]/20 rounded-xl text-xs font-anton uppercase tracking-wider text-[#171e19] hover:bg-neutral-100 flex items-center gap-1.5 shadow-xs"
              title="Copy raw HTML to clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy HTML'}</span>
            </button>

            <button
              onClick={handleDownloadHtml}
              className="px-3 py-1.5 bg-white border border-[#171e19]/20 rounded-xl text-xs font-anton uppercase tracking-wider text-[#171e19] hover:bg-neutral-100 flex items-center gap-1.5 shadow-xs"
              title="Download standalone HTML pass file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .HTML</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-neutral-200 rounded-lg text-[#171e19] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Email Meta Strip */}
        <div className="bg-[#171e19] text-white px-5 py-2.5 text-xs font-mono-code flex flex-wrap items-center justify-between gap-2 border-b border-[#ffe17c]/20">
          <div>
            <span className="text-[#ffe17c]">TO:</span> {booking.contactEmail} &nbsp;|&nbsp; <span className="text-[#ffe17c]">REF:</span> {booking.bookingRef}
          </div>
          <div>
            <span className="text-[#b7c6c2]">FORMAT:</span> Responsive Table HTML (Gmail Certified)
          </div>
        </div>

        {/* Dispatch Banner if triggered */}
        {sendResult && (
          <div className="p-3 bg-[#EAF5EE] border-b border-[#1E7E53]/20 text-[#1E7E53] text-xs font-mono-code font-bold flex items-center gap-2 px-5">
            <Check className="w-4 h-4 shrink-0" />
            <span>{sendResult}</span>
          </div>
        )}

        {/* Rendered HTML Preview Frame */}
        <div className="flex-1 overflow-y-auto bg-[#f4f5f7] p-4 sm:p-6 flex justify-center">
          <div className="w-full max-w-[620px] bg-white rounded-2xl shadow-md border border-[#171e19]/10 overflow-hidden">
            <iframe
              srcDoc={html}
              title="HTML Email Preview"
              className="w-full h-[520px] border-0"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-[#171e19]/10 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#171e19]/60 font-satoshi">
            Recipient: <strong>{booking.contactEmail}</strong> ({booking.researcherName})
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSendEmail}
              disabled={isSending}
              className="px-5 py-2 bg-[#171e19] hover:bg-[#ffe17c] hover:text-[#171e19] text-white font-anton text-xs rounded-xl uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-xs disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSending ? 'Sending Mail...' : 'Trigger SMTP Send'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 border border-[#171e19]/20 rounded-xl text-xs font-anton uppercase tracking-wider text-[#171e19] hover:bg-neutral-100"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Copy,
  Check,
  Calendar,
  ShieldAlert,
  Users,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { useLabVisit, buildGateQrPayload } from '../context/LabVisitContext';
import { useLab } from '../context/LabContext';
import { useAuth } from '../context/AuthContext';
import {
  downloadLabQrPngPoster,
  formatDurationMinutes,
  generateDailyVisitorsRegisterPDF,
  generateLabQrPosterPDF,
} from '../utils/visitorLedgerGenerator';

export function AdminLabQrVisitorsPanel() {
  const {
    labGateQr,
    visitLogs,
    unresolvedFlagsCount,
    isVisitCloudSynced,
    lastVisitSyncAt,
    rotateLabGateQr,
    resolveComplianceFlag,
    refreshVisitLogsFromCloud,
  } = useLabVisit();
  const { todayStr } = useLab();
  const { user } = useAuth();

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedToken, setCopiedToken] = useState(false);
  const [isRotateConfirmOpen, setIsRotateConfirmOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Daily Register Filter State
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [showAllDates, setShowAllDates] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'FLAGGED'>('ALL');
  const [remarkInputs, setRemarkInputs] = useState<Record<string, string>>({});

  // Sync default selectedDate when todayStr changes via Time-Warp
  useEffect(() => {
    setSelectedDate(todayStr);
  }, [todayStr]);

  // Refresh latest responses whenever Admin opens this tab
  useEffect(() => {
    void refreshVisitLogsFromCloud();
  }, [refreshVisitLogsFromCloud]);

  const handleManualSync = async () => {
    setIsRefreshing(true);
    await refreshVisitLogsFromCloud();
    setTimeout(() => setIsRefreshing(false), 350);
  };

  // Render high-res QR code image for the active Gate Token
  useEffect(() => {
    let active = true;
    const payload = buildGateQrPayload(labGateQr.token);
    QRCode.toDataURL(payload, {
      width: 420,
      margin: 2,
      color: {
        dark: '#0a1630',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR generation failed:', err);
      });
    return () => {
      active = false;
    };
  }, [labGateQr.token]);

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(labGateQr.token);
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 1800);
    } catch {}
  };

  // Logs filtered by Selected Date or All Dates
  const logsForSelectedDate = useMemo(
    () => (showAllDates ? visitLogs : visitLogs.filter((l) => l.visitDate === selectedDate)),
    [visitLogs, selectedDate, showAllDates]
  );

  const dateSummary = useMemo(() => {
    const total = logsForSelectedDate.length;
    const active = logsForSelectedDate.filter((l) => l.status === 'ACTIVE IN LAB').length;
    const completed = logsForSelectedDate.filter((l) => l.status === 'COMPLETED').length;
    const flagged = logsForSelectedDate.filter((l) => l.status.startsWith('FLAGGED')).length;
    return { total, active, completed, flagged };
  }, [logsForSelectedDate]);

  const filteredDateLogs = useMemo(() => {
    if (statusFilter === 'ALL') return logsForSelectedDate;
    if (statusFilter === 'ACTIVE') return logsForSelectedDate.filter((l) => l.status === 'ACTIVE IN LAB');
    if (statusFilter === 'COMPLETED') return logsForSelectedDate.filter((l) => l.status === 'COMPLETED');
    return logsForSelectedDate.filter((l) => l.status.startsWith('FLAGGED'));
  }, [logsForSelectedDate, statusFilter]);

  const allFlaggedLogs = useMemo(
    () => visitLogs.filter((l) => l.status.startsWith('FLAGGED')),
    [visitLogs]
  );

  return (
    <div className="py-2 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
            Lab Entry QR &amp; Daily Visitors Register
          </h3>
          <p className="text-xs text-[#0a1630]/65 font-satoshi">
            Manage the official SRIIF lab gate QR token, monitor live visitor occupancy, and audit compliance flags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleManualSync}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-[#d3dde8] hover:bg-[#eef4fb] text-[#0a1630] text-xs font-anton uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#1b60b1] ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync Latest Responses</span>
          </button>

          <button
            type="button"
            onClick={() =>
              generateDailyVisitorsRegisterPDF(
                filteredDateLogs,
                showAllDates ? 'ALL-DATES' : selectedDate,
                dateSummary
              )
            }
            className="px-4 py-2.5 rounded-xl bg-[#0a1630] hover:bg-[#1b60b1] text-white text-xs font-anton uppercase tracking-wider flex items-center gap-2 transition-colors shadow-xs cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export Daily Visitors Register (PDF)</span>
          </button>
        </div>
      </div>

      {/* Sync Mode Diagnostic Strip */}
      <div className="px-4 py-2.5 rounded-2xl bg-[#eef4fb] border border-[#d3dde8] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code">
        <div className="flex items-center gap-2 text-[#0a1630]">
          <span
            className={`w-2 h-2 rounded-full ${
              isVisitCloudSynced ? 'bg-[#009767]' : 'bg-amber-500'
            }`}
          />
          <span>
            {isVisitCloudSynced
              ? `Cloud Gateway Connected • Cross-device visitor responses synced${
                  lastVisitSyncAt
                    ? ` (Last check: ${new Date(lastVisitSyncAt).toLocaleTimeString('en-IN')})`
                    : ''
                }`
              : 'Local + Multi-Tab Sync Active • Deploy updated cloudflare-worker/worker.js to enable cross-device cloud sync'}
          </span>
        </div>
        <span className="font-bold text-[#1b60b1]">
          Total Records: {visitLogs.length}
        </span>
      </div>

      {/* SECTION A: OFFICIAL LAB GATE QR MANAGER + COMPLIANCE ALERTS QUEUE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Official Lab Gate QR Card */}
        <div className="lg:col-span-5 bg-white border-2 border-[#0a1630] rounded-3xl overflow-hidden shadow-xs flex flex-col">
          <div className="bg-[#0a1630] px-5 py-4 text-white text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-mono-code uppercase tracking-wider">
              <QrCode className="w-3 h-3" />
              <span>Version: {labGateQr.versionId}</span>
            </div>
            <h4 className="font-anton text-base sm:text-lg tracking-wide uppercase">
              SRIIF LAB DIGITAL ENTRY &amp; EXIT — SCAN TO CHECK IN / OUT
            </h4>
          </div>

          <div className="p-6 flex-1 flex flex-col items-center justify-between space-y-4 bg-[#f8fafc]">
            <div className="p-3 sm:p-4 bg-white border-2 border-[#d3dde8] rounded-2xl shadow-xs max-w-full">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="SRIIF Official Lab Gate QR Code"
                  className="w-44 h-44 sm:w-52 sm:h-52 max-w-full object-contain"
                />
              ) : (
                <div className="w-44 h-44 sm:w-52 sm:h-52 max-w-full flex items-center justify-center text-xs text-[#62748e]">
                  Generating QR...
                </div>
              )}
            </div>

            <div className="w-full p-3 rounded-xl bg-[#eef4fb] border border-[#d3dde8] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[9px] font-mono-code uppercase font-bold text-[#62748e]">
                  Active Gate Token ({labGateQr.versionId})
                </span>
                <span className="block text-xs font-mono-code font-bold text-[#0a1630] truncate">
                  {labGateQr.token}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyToken}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-[#d3dde8] hover:bg-[#0a1630] hover:text-white text-[11px] font-semibold text-[#0a1630] flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              >
                {copiedToken ? <Check className="w-3.5 h-3.5 text-[#009767]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedToken ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <p className="text-[11px] text-[#62748e] text-center font-mono-code">
              Last Rotated: {new Date(labGateQr.rotatedAt).toLocaleString('en-IN')}
            </p>

            {/* Download & Rotate Controls */}
            <div className="w-full space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!qrDataUrl}
                  onClick={() => qrDataUrl && generateLabQrPosterPDF(qrDataUrl, labGateQr)}
                  className="py-2.5 px-3 rounded-xl bg-[#1b60b1] hover:bg-[#0a1630] disabled:opacity-50 text-white text-xs font-anton uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Printable Lab QR (PDF)</span>
                </button>
                <button
                  type="button"
                  disabled={!qrDataUrl}
                  onClick={() => qrDataUrl && downloadLabQrPngPoster(qrDataUrl, labGateQr)}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#0a1630] hover:bg-[#eef4fb] disabled:opacity-50 text-[#0a1630] text-xs font-anton uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Poster PNG</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsRotateConfirmOpen(true)}
                className="w-full py-2.5 px-3 rounded-xl bg-red-50 hover:bg-[#c0202a] text-[#c0202a] hover:text-white border border-[#c0202a]/35 text-xs font-anton uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerate / Change QR Code</span>
              </button>
            </div>
          </div>
        </div>

        {/* Compliance & Flagged Visitors Queue */}
        <div className="lg:col-span-7 bg-white border border-[#d3dde8] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d3dde8] pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-red-50 border border-[#c0202a]/25 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-[#c0202a]" />
              </div>
              <div>
                <h4 className="font-anton text-lg text-[#0a1630] uppercase tracking-wide">
                  Compliance &amp; Flagged Visitors Queue
                </h4>
                <p className="text-[11px] text-[#62748e]">
                  Auto-flagged Missed Check-Outs (past 18:00 hrs) &amp; Form 404 Missed Check-Ins (+30m No-Show)
                </p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-anton uppercase tracking-wider ${
                unresolvedFlagsCount > 0
                  ? 'bg-[#c0202a] text-white'
                  : 'bg-emerald-50 text-[#009767] border border-[#009767]/30'
              }`}
            >
              {unresolvedFlagsCount} Open Alerts
            </span>
          </div>

          <div className="flex-1 space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {allFlaggedLogs.length === 0 ? (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 bg-[#f8fafc] rounded-2xl border border-dashed border-[#d3dde8]">
                <CheckCircle2 className="w-9 h-9 text-[#009767] mb-2" />
                <p className="font-anton text-base text-[#0a1630] uppercase">
                  Zero Compliance Violations Recorded
                </p>
                <p className="text-xs text-[#62748e] max-w-sm mt-1">
                  All visitors and scheduled Form 404 slot holders are currently compliant with entrance &amp; exit QR gates.
                </p>
              </div>
            ) : (
              allFlaggedLogs.map((flag) => (
                <div
                  key={flag.id}
                  className={`p-4 rounded-2xl border ${
                    flag.flagResolved
                      ? 'bg-[#f8fafc] border-[#d3dde8]'
                      : 'bg-red-50/70 border-[#c0202a]/35'
                  } space-y-2.5`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-anton text-base text-[#0a1630] uppercase">
                          {flag.visitorName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#d3dde8] font-mono-code text-[10px] font-bold text-[#0a1630]">
                          {flag.uniqueId}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#62748e]">
                        {flag.role} • {flag.department} • Date: <strong className="text-[#0a1630]">{flag.visitDate}</strong>
                      </p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-anton uppercase tracking-wider ${
                        flag.flagResolved
                          ? 'bg-emerald-50 text-[#009767] border border-[#009767]/30'
                          : 'bg-[#c0202a] text-white'
                      }`}
                    >
                      {flag.flagResolved ? 'RESOLVED FLAG' : flag.status}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-[#c0202a] flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{flag.flagReason || flag.status}</span>
                  </p>

                  {!flag.flagResolved ? (
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={remarkInputs[flag.id] || ''}
                        onChange={(e) =>
                          setRemarkInputs((p) => ({ ...p, [flag.id]: e.target.value }))
                        }
                        placeholder="Add Superintendent remarks / action taken..."
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#d3dde8] text-xs text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          resolveComplianceFlag(
                            flag.id,
                            remarkInputs[flag.id] || 'Reviewed & cleared by Superintendent',
                            user?.name || 'Dr. K. Rajasekaran'
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-[#0a1630] hover:bg-[#1b60b1] text-white text-xs font-anton uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                      >
                        Resolve / Acknowledge
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] font-mono-code text-[#009767]">
                      Resolved by {flag.resolvedBy}: &ldquo;{flag.adminRemarks}&rdquo;
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* SECTION B: DAILY VISITORS LOG TABLE & DATE/STATUS FILTERS */}
      <div className="bg-white border border-[#d3dde8] rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#d3dde8] pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#1b60b1]" />
            <div>
              <h4 className="font-anton text-xl text-[#0a1630] uppercase tracking-wide">
                Daily Visitors Log ({showAllDates ? 'All Dates' : selectedDate})
              </h4>
              <p className="text-xs text-[#62748e]">
                Total: <strong>{dateSummary.total}</strong> • Active: <strong className="text-[#009767]">{dateSummary.active}</strong> • Completed: <strong className="text-[#1b60b1]">{dateSummary.completed}</strong> • Flagged: <strong className="text-[#c0202a]">{dateSummary.flagged}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Date Picker */}
            <div className="flex items-center gap-2 bg-[#f8fafc] border border-[#d3dde8] rounded-xl px-3 py-1.5">
              <Calendar className="w-4 h-4 text-[#1b60b1]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setShowAllDates(false);
                }}
                className="bg-transparent text-xs font-mono-code font-bold text-[#0a1630] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAllDates((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-anton uppercase tracking-wider border transition-colors cursor-pointer ${
                showAllDates
                  ? 'bg-[#1b60b1] text-white border-[#1b60b1]'
                  : 'bg-white text-[#0a1630] border-[#d3dde8] hover:bg-[#eef4fb]'
              }`}
            >
              {showAllDates ? 'Showing All Dates' : `All Dates (${visitLogs.length})`}
            </button>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap gap-1.5 bg-[#f8fafc] border border-[#d3dde8] p-1 rounded-xl">
              {[
                { id: 'ALL', label: `All (${dateSummary.total})` },
                { id: 'ACTIVE', label: `Active (${dateSummary.active})` },
                { id: 'COMPLETED', label: `Completed (${dateSummary.completed})` },
                { id: 'FLAGGED', label: `Flagged (${dateSummary.flagged})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStatusFilter(pill.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-anton uppercase tracking-wider transition-colors cursor-pointer ${
                    statusFilter === pill.id
                      ? 'bg-[#0a1630] text-white'
                      : 'text-[#0a1630]/75 hover:bg-[#eef4fb]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b-2 border-[#0a1630] text-[10px] font-mono-code uppercase text-[#0a1630]">
                <th className="py-3 pr-3">S.No</th>
                <th className="py-3 pr-4">Visitor Name &amp; Unique ID</th>
                <th className="py-3 pr-4">Role &amp; Department</th>
                <th className="py-3 pr-4">Linked Booking / Purpose</th>
                <th className="py-3 pr-3">Check-In Time</th>
                <th className="py-3 pr-3">Check-Out Time</th>
                <th className="py-3 pr-3">Total Duration</th>
                <th className="py-3">Compliance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d3dde8]/70">
              {filteredDateLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#62748e] space-y-2">
                    <FileText className="w-7 h-7 mx-auto mb-2 text-[#d3dde8]" />
                    <p>
                      No visitor records matching filter on {showAllDates ? 'any date' : selectedDate}.
                    </p>
                    {!showAllDates && visitLogs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowAllDates(true)}
                        className="mt-2 px-3.5 py-1.5 rounded-xl bg-[#1b60b1] text-white text-xs font-anton uppercase tracking-wider cursor-pointer"
                      >
                        View All {visitLogs.length} Logged Visits
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredDateLogs.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-[#f8fafc]">
                    <td className="py-3 pr-3 font-mono-code font-bold text-[#0a1630]">{idx + 1}</td>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-[#0a1630]">{log.visitorName}</p>
                      <p className="font-mono-code text-[11px] text-[#1b60b1]">{log.uniqueId}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#0a1630]">{log.role}</p>
                      <p className="text-[11px] text-[#62748e]">{log.department}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#0a1630]">{log.purpose}</p>
                      {log.linkedBookingId && (
                        <p className="font-mono-code text-[10px] text-[#1b60b1]">
                          Ref: {log.linkedBookingId}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-mono-code font-bold text-[#0a1630]">
                      {log.checkInTime || '—'}
                    </td>
                    <td className="py-3 pr-3 font-mono-code font-bold text-[#0a1630]">
                      {log.checkOutTime || '—'}
                    </td>
                    <td className="py-3 pr-3 font-mono-code text-[#0a1630]">
                      {formatDurationMinutes(log.totalDurationMinutes)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-anton uppercase tracking-wider ${
                          log.status.startsWith('FLAGGED')
                            ? 'bg-red-50 text-[#c0202a] border border-[#c0202a]/35'
                            : log.status === 'ACTIVE IN LAB'
                            ? 'bg-emerald-50 text-[#009767] border border-[#009767]/30'
                            : 'bg-[#eef4fb] text-[#0a1630] border border-[#d3dde8]'
                        }`}
                      >
                        {log.status}
                        {log.flagResolved ? ' (Resolved)' : ''}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rotate QR Confirmation Modal */}
      {isRotateConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a1630]/80 backdrop-blur-xs">
          <div className="bg-white border-2 border-[#0a1630] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#c0202a] px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <h4 className="font-anton text-lg uppercase tracking-wide">
                  Confirm Lab Gate QR Rotation
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsRotateConfirmOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm text-[#0a1630]">
              <p className="font-semibold">
                Rotating the Master Lab Gate QR Code ({labGateQr.versionId}) will immediately invalidate the currently printed entrance sticker.
              </p>
              <p className="text-xs text-[#62748e]">
                Visitors attempting to scan the old QR code will be blocked until the updated printable poster is placed on the SRIIF lab door.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRotateConfirmOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#d3dde8] text-xs font-anton uppercase tracking-wider text-[#0a1630] hover:bg-[#f8fafc] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    rotateLabGateQr(user?.name || 'Dr. K. Rajasekaran');
                    setIsRotateConfirmOpen(false);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#c0202a] hover:bg-[#0a1630] text-white text-xs font-anton uppercase tracking-wider cursor-pointer"
                >
                  Yes, Regenerate Master QR
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

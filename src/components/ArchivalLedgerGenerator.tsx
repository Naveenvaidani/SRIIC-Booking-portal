'use client';

import React, { useState, useMemo } from 'react';
import { useLab } from '../context/LabContext';
import { AuditFilterParams } from '../types';
import {
  generateUsageLedgerPdf,
  filterBookingsForAudit,
  computeLedgerMetrics,
} from '../utils/pdfLedgerGenerator';
import {
  FileText,
  Download,
  Eye,
  AlertTriangle,
  Calendar,
  Filter,
  CheckCircle,
  Building2,
  Clock,
  ShieldAlert,
  X,
  Sparkles,
  ArrowRight,
  UserCheck,
} from 'lucide-react';

type PresetKey = '7d' | '30d' | '365d' | 'custom';

interface ArchivalLedgerProps {
  scholarEmailFilter?: string;
  scholarName?: string;
  scholarId?: string;
  supervisingPi?: string;
}

export default function ArchivalLedgerGenerator({
  scholarEmailFilter,
  scholarName,
  scholarId,
  supervisingPi,
}: ArchivalLedgerProps = {}) {
  const { bookings, instruments, currentDate, todayStr } = useLab();

  // Selected Preset
  const [activePreset, setActivePreset] = useState<PresetKey>('30d');

  // Date range state
  const default30dStart = useMemo(() => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  }, [currentDate]);

  const [startDate, setStartDate] = useState<string>(default30dStart);
  const [endDate, setEndDate] = useState<string>(todayStr);

  // Other filters
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedInstrument, setSelectedInstrument] = useState<number | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'Completed' | 'Incident' | 'No-Show'>('ALL');

  // Preview Modal
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const isScholarView = !!scholarEmailFilter;

  // Apply Presets
  const applyPreset = (preset: PresetKey) => {
    setActivePreset(preset);
    const end = todayStr;
    const d = new Date(currentDate);

    if (preset === '7d') {
      d.setDate(d.getDate() - 7);
      setStartDate(d.toISOString().split('T')[0]);
      setEndDate(end);
    } else if (preset === '30d') {
      d.setDate(d.getDate() - 30);
      setStartDate(d.toISOString().split('T')[0]);
      setEndDate(end);
    } else if (preset === '365d') {
      d.setDate(d.getDate() - 365);
      setStartDate(d.toISOString().split('T')[0]);
      setEndDate(end);
    }
  };

  // Strict Validation Rules:
  // 1. startDate <= endDate
  // 2. endDate <= todayStr (No future dates for archival audits)
  // 3. date difference <= 366 days
  const validation = useMemo(() => {
    if (!startDate || !endDate) {
      return { isValid: false, message: 'Please select both Start Date and End Date.' };
    }

    if (startDate > endDate) {
      return { isValid: false, message: 'Invalid Date Order: Start Date cannot be after End Date.' };
    }

    if (endDate > todayStr) {
      return {
        isValid: false,
        message: `Future Date Prohibited: End Date (${endDate}) cannot exceed today (${todayStr}). Archival ledgers must reflect historical or present records.`,
      };
    }

    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();
    const diffDays = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24));

    if (diffDays > 366) {
      return {
        isValid: false,
        message: `Date Span Exceeded: Selected window is ${diffDays} days. Directorate policy limits each archival ledger export to a maximum of 366 days (1 year).`,
      };
    }

    return { isValid: true, message: null, diffDays };
  }, [startDate, endDate, todayStr]);

  // Construct audit params with scholar scoping
  const filterParams: AuditFilterParams = useMemo(() => {
    return {
      startDate,
      endDate,
      departmentFilter: selectedDept,
      instrumentFilter: selectedInstrument,
      statusFilter: selectedStatus,
      scholarEmailFilter: scholarEmailFilter,
      scholarName: scholarName,
      scholarId: scholarId,
      supervisingPi: supervisingPi,
    };
  }, [startDate, endDate, selectedDept, selectedInstrument, selectedStatus, scholarEmailFilter, scholarName, scholarId, supervisingPi]);

  // Filtered dataset & metrics for live display
  const filteredBookings = useMemo(() => {
    if (!validation.isValid) return [];
    return filterBookingsForAudit(bookings, filterParams);
  }, [bookings, filterParams, validation.isValid]);

  const metrics = useMemo(() => computeLedgerMetrics(filteredBookings), [filteredBookings]);

  // Unique departments for filter dropdown
  const departmentOptions = useMemo(() => {
    const set = new Set<string>();
    bookings.forEach((b) => {
      if (b.department) set.add(b.department.trim());
    });
    return Array.from(set).sort();
  }, [bookings]);

  // Handle PDF Download
  const handleDownloadPdf = () => {
    if (!validation.isValid) return;
    setIsGenerating(true);
    try {
      const { doc, filename } = generateUsageLedgerPdf(bookings, instruments, filterParams);
      doc.save(filename);
    } catch (err) {
      console.error('PDF export error:', err);
      alert('Error generating PDF ledger. Check console for details.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white border border-[#171e19]/15 rounded-3xl p-6 sm:p-8 space-y-6 font-satoshi shadow-xs text-[#171e19]">
      {/* Header Bar */}
      <div className="border-b border-[#171e19]/10 pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span
              className={`font-mono-code text-[11px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider ${
                isScholarView
                  ? 'bg-[#1E7E53] text-white'
                  : 'bg-[#171e19] text-[#ffe17c]'
              }`}
            >
              {isScholarView ? 'FORM 404-S / SCHOLAR AUDIT' : 'FORM 404-B / MASTER AUDIT'}
            </span>
            <span className="font-mono-code text-xs text-[#171e19]/60 uppercase tracking-wider">
              {isScholarView
                ? `Authorized for ${scholarName || 'Scholar'} (${scholarId || 'JRF-2026-44'})`
                : 'Central Directorate Export Engine'}
            </span>
          </div>

          <h2 className="font-anton text-2xl sm:text-3xl uppercase tracking-tight text-[#171e19]">
            {isScholarView
              ? 'My Scholar Beamtime & Usage Audit Ledger'
              : 'Archival Usage Ledger & PDF Generator'}
          </h2>
          <p className="text-xs sm:text-sm text-[#171e19]/70 font-satoshi mt-1 max-w-2xl">
            {isScholarView
              ? `Official audit ledger strictly reflecting analytical apparatus reservations, beamtime hours, and check-out compliance records for ${scholarName || 'Ananya Sengupta'}.`
              : 'Generate verifiable, multi-page institutional usage ledgers for compliance audits, BIRAC-BioNEST reporting, and instrumentation beam-time accounting across all 30 instruments.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            disabled={!validation.isValid}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-anton uppercase tracking-wider rounded-xl border border-[#171e19]/20 bg-white hover:bg-neutral-100 text-[#171e19] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!validation.isValid || isGenerating}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-anton uppercase tracking-wider rounded-xl bg-[#171e19] text-white hover:bg-[#ffe17c] hover:text-[#171e19] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>{isGenerating ? 'Compiling PDF...' : isScholarView ? 'Download My Form 404-S PDF' : 'Download Master PDF'}</span>
          </button>
        </div>
      </div>

      {/* Preset Period Selectors */}
      <div className="space-y-2">
        <label className="block text-xs font-mono-code uppercase tracking-wider text-[#171e19]/70 font-bold">
          1. Select Ledger Audit Horizon
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            { key: '7d', label: 'Last 1 Week (7 Days)' },
            { key: '30d', label: 'Last 1 Month (30 Days)' },
            { key: '365d', label: 'Last 1 Year (365 Days)' },
            { key: 'custom', label: 'Custom Date Range' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => applyPreset(item.key as PresetKey)}
              className={`px-3.5 py-2 text-xs font-anton uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                activePreset === item.key
                  ? 'bg-[#171e19] text-[#ffe17c] shadow-xs'
                  : 'bg-[#f8f9fa] text-[#171e19] border border-[#171e19]/15 hover:bg-neutral-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Date Pickers with Strict Validation Feedback */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl">
        <div>
          <label className="block text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/70 mb-1 font-bold">
            Start Date (From)
          </label>
          <div className="relative">
            <input
              type="date"
              value={startDate}
              max={todayStr}
              onChange={(e) => {
                setActivePreset('custom');
                setStartDate(e.target.value);
              }}
              className="w-full text-xs font-mono-code px-3 py-2 border border-[#171e19]/20 rounded-xl bg-white focus:outline-none focus:border-[#171e19]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/70 mb-1 font-bold">
            End Date (To)
          </label>
          <div className="relative">
            <input
              type="date"
              value={endDate}
              max={todayStr}
              onChange={(e) => {
                setActivePreset('custom');
                setEndDate(e.target.value);
              }}
              className="w-full text-xs font-mono-code px-3 py-2 border border-[#171e19]/20 rounded-xl bg-white focus:outline-none focus:border-[#171e19]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/70 mb-1 font-bold">
            {isScholarView ? 'Apparatus Filter' : 'Department Wing'}
          </label>
          {isScholarView ? (
            <select
              value={selectedInstrument}
              onChange={(e) => setSelectedInstrument(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
              className="w-full text-xs font-satoshi px-3 py-2 border border-[#171e19]/20 rounded-xl bg-white focus:outline-none focus:border-[#171e19]"
            >
              <option value="ALL">All My Apparatuses</option>
              {instruments.map((inst) => (
                <option key={inst.sNo} value={inst.sNo}>
                  #{inst.sNo} - {inst.name}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full text-xs font-satoshi px-3 py-2 border border-[#171e19]/20 rounded-xl bg-white focus:outline-none focus:border-[#171e19]"
            >
              <option value="ALL">All Departments ({departmentOptions.length})</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/70 mb-1 font-bold">
            Session Outcome Status
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="w-full text-xs font-satoshi px-3 py-2 border border-[#171e19]/20 rounded-xl bg-white focus:outline-none focus:border-[#171e19]"
          >
            <option value="ALL">All Session Outcomes</option>
            <option value="Completed">Completed (Clean & Verified)</option>
            <option value="Incident">Incident Flagged (Hardware Alert)</option>
            <option value="No-Show">No-Show / Unverified</option>
          </select>
        </div>
      </div>

      {/* Validation Alert Banner */}
      {!validation.isValid && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <div>
            <h4 className="font-mono-code text-xs font-bold uppercase tracking-wider text-red-800">
              Ledger Export Constraint Blocked
            </h4>
            <p className="text-xs font-satoshi mt-0.5 text-red-700">{validation.message}</p>
          </div>
        </div>
      )}

      {/* Live KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/60 font-bold">
              {isScholarView ? 'My Verified Sessions' : 'Total Sessions'}
            </span>
            <FileText className="w-4 h-4 text-[#155A95]" />
          </div>
          <p className="font-anton text-3xl text-[#171e19] mt-2">
            {metrics.totalBookings}
          </p>
          <p className="text-[11px] font-mono-code text-[#171e19]/60 mt-1">
            {metrics.completedCount} Completed | {metrics.noShowCount} No-Shows
          </p>
        </div>

        <div className="p-4 bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/60 font-bold">
              {isScholarView ? 'My Cumulative Hours' : 'Cumulative Hours'}
            </span>
            <Clock className="w-4 h-4 text-[#155A95]" />
          </div>
          <p className="font-anton text-3xl text-[#171e19] mt-2">
            {metrics.totalHours}{' '}
            <span className="text-sm font-satoshi font-normal text-[#171e19]/60">hrs</span>
          </p>
          <p className="text-[11px] font-mono-code text-[#171e19]/60 mt-1">2.0 hrs / atomic slot</p>
        </div>

        <div className="p-4 bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/60 font-bold">
              {isScholarView ? 'Authorized Wing' : 'Active Wings'}
            </span>
            <Building2 className="w-4 h-4 text-[#155A95]" />
          </div>
          <p className="font-anton text-2xl text-[#171e19] mt-2 truncate">
            {isScholarView ? 'Biotechnology' : metrics.uniqueDepartments}
          </p>
          <p className="text-[11px] font-mono-code text-[#171e19]/60 mt-1">
            {isScholarView ? 'Lab 302 Cleared' : 'Research Directorates'}
          </p>
        </div>

        <div className="p-4 bg-[#f8f9fa] border border-[#171e19]/15 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/60 font-bold">
              Hardware Incidents
            </span>
            <ShieldAlert
              className={`w-4 h-4 ${
                metrics.incidentCount > 0 ? 'text-[#C83E3B]' : 'text-[#1E7E53]'
              }`}
            />
          </div>
          <p
            className={`font-anton text-3xl mt-2 ${
              metrics.incidentCount > 0 ? 'text-[#C83E3B]' : 'text-[#1E7E53]'
            }`}
          >
            {metrics.incidentCount}
          </p>
          <p className="text-[11px] font-mono-code text-[#171e19]/60 mt-1">Flagged during check-out</p>
        </div>
      </div>

      {/* Ledger Table Preview */}
      <div className="border border-[#171e19]/15 rounded-2xl bg-white overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 bg-[#f8f9fa] border-b border-[#171e19]/10 flex items-center justify-between">
          <span className="font-mono-code text-xs font-bold text-[#171e19] uppercase tracking-wider">
            {isScholarView ? `My Matching Ledger Records (${filteredBookings.length})` : `All Matching Facility Records (${filteredBookings.length})`}
          </span>
          <span className="font-mono-code text-[11px] text-[#171e19]/60">
            Window: {startDate} to {endDate}
          </span>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono-code text-[#171e19]/50">
            No historical records match the selected horizon and filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-72">
            <table className="w-full text-left border-collapse font-satoshi text-xs">
              <thead>
                <tr className="bg-[#f8f9fa] text-[11px] font-mono-code text-[#171e19]/70 uppercase tracking-wider border-b border-[#171e19]/10">
                  <th className="py-2.5 px-3">Pass Ref</th>
                  <th className="py-2.5 px-3">Date & Slot</th>
                  <th className="py-2.5 px-3">Instrument</th>
                  <th className="py-2.5 px-3">Scholar</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171e19]/10 font-satoshi">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono-code font-bold text-[#171e19]">{b.bookingRef}</td>
                    <td className="py-2.5 px-3 text-[#171e19]/80 font-mono-code">
                      {b.bookingDate} <br />
                      <span className="text-[10px] text-[#171e19]/60">{b.slotLabel}</span>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#171e19]">
                      {b.instrumentName}
                      {b.productCode && b.productCode !== 'N/A' && (
                        <span className="block text-[10px] font-mono-code text-[#171e19]/50">[{b.productCode}]</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#171e19]/80">
                      {b.researcherName}
                      {b.scholarId && (
                        <span className="block text-[10px] font-mono-code text-[#171e19]/50">{b.scholarId}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#171e19]/80">{b.department}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[10px] font-mono-code font-bold uppercase tracking-wider rounded-full border ${
                          b.checkOutStatus === 'Incident'
                            ? 'bg-red-50 border-red-200 text-[#C83E3B]'
                            : b.checkOutStatus === 'No-Show'
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : b.checkOutStatus === 'Completed'
                            ? 'bg-emerald-50 border-emerald-200 text-[#1E7E53]'
                            : 'bg-neutral-100 border-neutral-200 text-[#171e19]/70'
                        }`}
                      >
                        {b.checkOutStatus || 'Reserved'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Live PDF Template Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
          <div className="bg-white border border-[#171e19]/15 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#171e19] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#ffe17c]" />
                <h3 className="font-anton text-xl uppercase tracking-tight text-white">
                  {isScholarView
                    ? 'Form 404-S Scholar Beamtime Ledger — Print Preview'
                    : 'Form 404-B Master Archival Ledger — Print Preview'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Mock A4 Paper */}
            <div className="p-6 overflow-y-auto flex-1 bg-neutral-100">
              <div className="max-w-[760px] mx-auto bg-white border border-[#171e19]/15 rounded-2xl p-8 shadow-sm font-satoshi text-[#171e19] space-y-5">
                {/* Simulated Masthead */}
                <div className="border-b border-[#171e19]/20 pb-4 text-center">
                  <h1 className="font-anton text-2xl tracking-tight uppercase text-[#171e19]">
                    SRI RAMACHANDRA INSTITUTE OF HIGHER EDUCATION & RESEARCH
                  </h1>
                  <p className="text-[10px] font-mono-code tracking-widest text-[#171e19]/70 uppercase mt-1">
                    SRIIF Central Research Instrumentation Directorate | BIRAC-BioNEST Facility
                  </p>
                  <div className="mt-3 pt-3 border-t border-[#171e19]/15 flex items-center justify-between text-xs font-mono-code">
                    <span className="font-bold text-[#BA2026]">
                      {isScholarView
                        ? 'FORM 404-S: INDIVIDUAL SCHOLAR BEAMTIME AUDIT'
                        : 'FORM 404-B: OFFICIAL MASTER ARCHIVAL LEDGER'}
                    </span>
                    <span className="text-[#171e19]/60">
                      Window: {startDate} to {endDate}
                    </span>
                  </div>
                </div>

                {/* Simulated Summary Strip */}
                <div className="grid grid-cols-4 gap-2 p-3 bg-[#f8f9fa] border border-[#171e19]/15 rounded-xl text-center">
                  <div>
                    <span className="block text-[10px] font-mono-code uppercase text-[#171e19]/60">
                      Sessions
                    </span>
                    <span className="font-anton text-xl text-[#171e19]">
                      {metrics.totalBookings}
                    </span>
                  </div>
                  <div className="border-l border-[#171e19]/15">
                    <span className="block text-[10px] font-mono-code uppercase text-[#171e19]/60">
                      Beam Hours
                    </span>
                    <span className="font-anton text-xl text-[#171e19]">
                      {metrics.totalHours} hrs
                    </span>
                  </div>
                  <div className="border-l border-[#171e19]/15">
                    <span className="block text-[10px] font-mono-code uppercase text-[#171e19]/60">
                      Division
                    </span>
                    <span className="font-anton text-lg text-[#171e19] truncate block">
                      {isScholarView ? 'Biotech' : metrics.uniqueDepartments}
                    </span>
                  </div>
                  <div className="border-l border-[#171e19]/15">
                    <span className="block text-[10px] font-mono-code uppercase text-[#171e19]/60">
                      Incidents
                    </span>
                    <span className="font-anton text-xl text-[#C83E3B]">
                      {metrics.incidentCount}
                    </span>
                  </div>
                </div>

                {/* Simulated Table */}
                <div className="border border-[#171e19]/15 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs font-satoshi">
                    <thead className="bg-[#f8f9fa] border-b border-[#171e19]/15 font-mono-code text-[11px] text-[#171e19]/80 uppercase">
                      <tr>
                        <th className="p-2.5 border-r border-[#171e19]/10">Ref Code</th>
                        <th className="p-2.5 border-r border-[#171e19]/10">Date & Slot</th>
                        <th className="p-2.5 border-r border-[#171e19]/10">Instrument</th>
                        <th className="p-2.5 border-r border-[#171e19]/10">Scholar</th>
                        <th className="p-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171e19]/10">
                      {filteredBookings.slice(0, 5).map((b) => (
                        <tr key={b.id}>
                          <td className="p-2.5 font-mono-code font-bold border-r border-[#171e19]/10 text-[#171e19]">
                            {b.bookingRef}
                          </td>
                          <td className="p-2.5 border-r border-[#171e19]/10 font-mono-code text-[#171e19]/70">
                            {b.bookingDate} {b.slotLabel}
                          </td>
                          <td className="p-2.5 font-medium border-r border-[#171e19]/10 text-[#171e19]">
                            {b.instrumentName}
                          </td>
                          <td className="p-2.5 border-r border-[#171e19]/10 text-[#171e19]/80">{b.researcherName}</td>
                          <td className="p-2.5 font-mono-code text-[10px] font-bold text-center uppercase">{b.checkOutStatus || 'Reserved'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Simulated Institutional Signatures */}
                <div className="pt-6 border-t border-[#171e19]/15 grid grid-cols-3 gap-4 text-center text-[10px] font-mono-code text-[#171e19]/60">
                  <div className="border-t border-[#171e19]/20 pt-1.5">
                    {isScholarView ? 'Scholar Self-Declaration' : 'Floor Technical Officer'} <br />
                    (Verification & Bay Check)
                  </div>
                  <div className="border-t border-[#171e19]/20 pt-1.5">
                    {isScholarView ? 'Supervising PI (Dr. S. Meenakshi)' : 'Biosafety Officer'} <br />
                    (SOP & Sterilization Audit)
                  </div>
                  <div className="border-t border-[#171e19]/20 pt-1.5">
                    Chief Superintendent <br />
                    (Directorate Countersign)
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-[#f8f9fa] border-t border-[#171e19]/10 flex items-center justify-between">
              <span className="text-xs font-mono-code text-[#171e19]/60">
                {isScholarView
                  ? 'Form 404-S is strictly limited to verified scholar beamtime records.'
                  : 'PDF complies with BIRAC-BioNEST & SRIIF §4.2 Institutional Ledger Mandate.'}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="px-4 py-2 text-xs font-anton uppercase tracking-wider rounded-xl border border-[#171e19]/20 bg-white hover:bg-neutral-100 cursor-pointer"
                >
                  Close Preview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPreviewOpen(false);
                    handleDownloadPdf();
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-anton uppercase tracking-wider rounded-xl bg-[#171e19] text-white hover:bg-[#ffe17c] hover:text-[#171e19] transition-all shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

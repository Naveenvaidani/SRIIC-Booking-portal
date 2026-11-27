'use client';

import React, { useState, useMemo } from 'react';
import { Instrument, InstrumentCondition, TimeSlotId } from '../types';
import { useLab } from '../context/LabContext';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building,
  Info,
  X,
  FileDown,
  Maximize2,
  AlertOctagon,
  BookOpen,
} from 'lucide-react';

interface LedgerDirectoryProps {
  onReserveClick: (instrument: Instrument) => void;
  initialViewMode?: 'table' | 'cards';
}

export const LedgerDirectory: React.FC<LedgerDirectoryProps> = ({
  onReserveClick,
  initialViewMode = 'table',
}) => {
  const { instruments, getInstrumentSlotsTomorrow, tomorrowFormatted, stats } = useLab();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState<'ALL' | 'Working' | 'Not Working'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(initialViewMode);

  // Lightbox / Image inspection modal state
  const [inspectInstrument, setInspectInstrument] = useState<Instrument | null>(null);

  // Extract all categories
  const categories = useMemo(() => {
    const set = new Set(instruments.map((i) => i.category));
    return ['ALL', ...Array.from(set)];
  }, [instruments]);

  // Filtered dataset
  const filteredInstruments = useMemo(() => {
    return instruments.filter((inst) => {
      // Condition filter
      if (conditionFilter !== 'ALL' && inst.condition !== conditionFilter) {
        return false;
      }
      // Category filter
      if (selectedCategory !== 'ALL' && inst.category !== selectedCategory) {
        return false;
      }
      // Search query (Name, Company, Product Code, S.No, Category, Location)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = inst.name.toLowerCase().includes(q);
        const matchCompany = inst.company.toLowerCase().includes(q);
        const matchCode = inst.productCode.toLowerCase().includes(q);
        const matchSNo = String(inst.sNo).includes(q) || `#${inst.sNo}`.includes(q);
        const matchCategory = inst.category.toLowerCase().includes(q);
        const matchLocation = inst.labLocation.toLowerCase().includes(q);
        return matchName || matchCompany || matchCode || matchSNo || matchCategory || matchLocation;
      }
      return true;
    });
  }, [instruments, conditionFilter, selectedCategory, searchQuery]);

  // Quick export CSV of visible ledger
  const exportLedgerCSV = () => {
    const headers = [
      'S.No',
      'Instrument Name',
      'Company',
      'Product Code',
      'Condition',
      'Maintenance Date',
      'Maintenance Reason',
      'Safety Level',
      'Category',
      'Location',
      'SOP Summary',
    ];
    const rows = filteredInstruments.map((i) => [
      i.sNo,
      `"${i.name.replace(/"/g, '""')}"`,
      `"${i.company.replace(/"/g, '""')}"`,
      `"${i.productCode.replace(/"/g, '""')}"`,
      i.condition,
      i.maintenanceDate || 'N/A',
      `"${(i.maintenanceReason || '').replace(/"/g, '""')}"`,
      i.safetyLevel || 'General',
      `"${i.category.replace(/"/g, '""')}"`,
      `"${i.labLocation.replace(/"/g, '""')}"`,
      `"${(i.sopSummary || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `SRIIF_Core_Ledger_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#FAF9F6]">
      {/* Control Header & Filters */}
      <div className="border-b-2 border-[#0D0D0D] bg-[#FAF9F6] p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Section Headline */}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-widest text-[#0D0D0D] bg-[#F0EFEA] border border-[#0D0D0D] px-2 py-0.5">
                SECTION I • CORE FLEET LEDGER
              </span>
              <span className="text-xs text-[#555555] font-mono-code">
                DISPLAYING {filteredInstruments.length} OF {instruments.length} INDEXED APPARATUS
              </span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-black text-[#0D0D0D] uppercase mt-1">
              {viewMode === 'table' ? 'Tabular Inventory Register' : 'Visual Equipment Dossier Cards'}
            </h2>
          </div>

          {/* View Mode Toggle & CSV Export */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              onClick={exportLedgerCSV}
              className="px-3 py-2 text-xs font-mono-code font-bold uppercase tracking-wider bg-[#FAF9F6] text-[#0D0D0D] border-2 border-[#0D0D0D] hover:bg-[#F0EFEA] transition-colors flex items-center gap-1.5 shadow-[2px_2px_0px_#0D0D0D]"
              title="Download CSV Register"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <div className="flex border-2 border-[#0D0D0D] bg-[#F0EFEA] p-0.5">
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1.5 text-xs font-mono-code font-bold uppercase flex items-center gap-1.5 transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#0D0D0D] text-[#FAF9F6]'
                    : 'text-[#0D0D0D] hover:bg-neutral-200'
                }`}
                title="Tabular Ledger View"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`px-2.5 py-1.5 text-xs font-mono-code font-bold uppercase flex items-center gap-1.5 transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-[#0D0D0D] text-[#FAF9F6]'
                    : 'text-[#0D0D0D] hover:bg-neutral-200'
                }`}
                title="Dossier Card View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cards (30)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#555555]">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Instrument, Maker, Asset Code (e.g. 'DB BIB 20', 'Centrifuge', 'Thermo')..."
              className="w-full pl-9 pr-8 py-2.5 bg-[#FFFFFF] border-2 border-[#0D0D0D] text-xs sm:text-sm font-editorial-sans text-[#0D0D0D] placeholder-[#777777] focus:outline-none focus:ring-0 focus:border-[#0D0D0D] focus:shadow-[3px_3px_0px_#0D0D0D] transition-shadow"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#555555] hover:text-[#0D0D0D]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Condition Filter Tabs */}
          <div className="md:col-span-4 flex border-2 border-[#0D0D0D] bg-[#F0EFEA] p-0.5">
            <button
              onClick={() => setConditionFilter('ALL')}
              className={`flex-1 py-1.5 px-2 text-xs font-mono-code font-bold uppercase tracking-wider text-center transition-colors ${
                conditionFilter === 'ALL'
                  ? 'bg-[#0D0D0D] text-[#FAF9F6]'
                  : 'text-[#0D0D0D] hover:bg-neutral-200'
              }`}
            >
              All ({instruments.length})
            </button>
            <button
              onClick={() => setConditionFilter('Working')}
              className={`flex-1 py-1.5 px-2 text-xs font-mono-code font-bold uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-1 ${
                conditionFilter === 'Working'
                  ? 'bg-[#1E7E53] text-[#FAF9F6]'
                  : 'text-[#1E7E53] hover:bg-neutral-200'
              }`}
            >
              <span>Working</span>
              <span className="text-[10px] bg-[#1E7E53]/20 px-1 py-0.2">
                ({stats.operationalCount})
              </span>
            </button>
            <button
              onClick={() => setConditionFilter('Not Working')}
              className={`flex-1 py-1.5 px-2 text-xs font-mono-code font-bold uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-1 ${
                conditionFilter === 'Not Working'
                  ? 'bg-[#C83E3B] text-[#FAF9F6]'
                  : 'text-[#C83E3B] hover:bg-neutral-200'
              }`}
            >
              <span>Maint.</span>
              <span className="text-[10px] bg-[#C83E3B]/20 px-1 py-0.2">
                ({stats.outOfServiceCount})
              </span>
            </button>
          </div>

          {/* Category Filter Dropdown */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-2.5 px-3 bg-[#FFFFFF] border-2 border-[#0D0D0D] text-xs font-mono-code uppercase text-[#0D0D0D] focus:outline-none focus:ring-0 focus:shadow-[3px_3px_0px_#0D0D0D] transition-shadow cursor-pointer"
            >
              <option value="ALL">ALL CATEGORIES ({instruments.length})</option>
              {categories
                .filter((c) => c !== 'ALL')
                .map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table or Card View */}
      {filteredInstruments.length === 0 ? (
        <div className="p-12 text-center border-b-2 border-[#0D0D0D] bg-[#FAF9F6]">
          <div className="inline-block p-3 border-2 border-[#0D0D0D] bg-[#F0EFEA] mb-3">
            <Info className="w-6 h-6 text-[#0D0D0D]" />
          </div>
          <h3 className="font-serif-display text-xl font-bold uppercase text-[#0D0D0D]">
            No Matching Apparatus Found
          </h3>
          <p className="text-sm text-[#555555] max-w-md mx-auto mt-1">
            No equipment matched your search query &quot;{searchQuery}&quot; under the active filter
            criteria.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setConditionFilter('ALL');
              setSelectedCategory('ALL');
            }}
            className="mt-4 px-4 py-2 bg-[#0D0D0D] text-[#FAF9F6] text-xs font-mono-code uppercase font-bold tracking-wider hover:bg-neutral-800"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* EDITORIAL LEDGER TABLE VIEW */
        <div className="overflow-x-auto border-b-2 border-[#0D0D0D]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F0EFEA] border-b-2 border-[#0D0D0D] text-[11px] font-mono-code uppercase tracking-wider text-[#0D0D0D]">
                <th className="py-3 px-3 border-r border-[#0D0D0D] w-14 text-center font-bold">
                  S.NO
                </th>
                <th className="py-3 px-3 border-r border-[#0D0D0D] w-16 text-center font-bold">
                  PHOTO
                </th>
                <th className="py-3 px-4 border-r border-[#0D0D0D] min-w-[240px]">
                  INSTRUMENT NAME & SPEC
                </th>
                <th className="py-3 px-4 border-r border-[#0D0D0D] min-w-[160px]">
                  MANUFACTURER / COMPANY
                </th>
                <th className="py-3 px-3 border-r border-[#0D0D0D] min-w-[130px] text-center">
                  PRODUCT CODE
                </th>
                <th className="py-3 px-4 border-r border-[#0D0D0D] min-w-[180px]">
                  CONDITION STATUS
                </th>
                <th className="py-3 px-4 border-r border-[#0D0D0D] min-w-[190px]">
                  TOMORROW&apos;S SLOTS ({tomorrowFormatted.split(',')[0].slice(0, 3)})
                </th>
                <th className="py-3 px-4 min-w-[150px] text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0D0D0D] font-editorial-sans text-sm bg-[#FFFFFF]">
              {filteredInstruments.map((instrument) => {
                const isWorking = instrument.condition === 'Working';
                const slots = getInstrumentSlotsTomorrow(instrument.sNo);
                const bookedCount = slots.filter((s) => s.isBooked).length;
                const openSlots = slots.length - bookedCount;
                const isFullyBooked = isWorking && openSlots === 0;

                return (
                  <tr
                    key={instrument.sNo}
                    className={`hover:bg-[#FAF9F6] transition-colors ${
                      !isWorking ? 'bg-[#FDF1F0]/30' : ''
                    }`}
                  >
                    {/* S.No */}
                    <td className="py-3.5 px-3 border-r border-[#0D0D0D] text-center font-mono-code font-bold text-xs text-[#555555]">
                      #{String(instrument.sNo).padStart(2, '0')}
                    </td>

                    {/* Thumbnail Image with Lightbox Trigger */}
                    <td className="py-2.5 px-3 border-r border-[#0D0D0D] text-center">
                      <button
                        onClick={() => setInspectInstrument(instrument)}
                        className="group relative w-12 h-12 border border-[#0D0D0D] overflow-hidden bg-[#FAF9F6] inline-block shadow-[1px_1px_0px_#0D0D0D] hover:shadow-[2px_2px_0px_#0D0D0D] transition-shadow"
                        title="Click to view full photo and specs"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={instrument.imageUrl}
                          alt={instrument.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Maximize2 className="w-3 h-3 text-white" />
                        </div>
                      </button>
                    </td>

                    {/* Instrument Name, Category & Safety Level */}
                    <td className="py-3.5 px-4 border-r border-[#0D0D0D]">
                      <div className="flex items-center gap-2">
                        <span className="font-serif-display font-bold text-[#0D0D0D] text-base leading-snug">
                          {instrument.name}
                        </span>
                        {instrument.safetyLevel && (
                          <span
                            className={`text-[9px] font-mono-code font-bold uppercase px-1.5 py-0.2 border shrink-0 ${
                              instrument.safetyLevel === 'BSL-2'
                                ? 'bg-amber-100 text-amber-900 border-amber-800'
                                : instrument.safetyLevel === 'High Voltage'
                                ? 'bg-red-100 text-red-900 border-red-800'
                                : 'bg-[#F0EFEA] text-[#333333] border-[#0D0D0D]/40'
                            }`}
                          >
                            {instrument.safetyLevel}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-[10px] font-mono-code uppercase bg-[#F0EFEA] border border-[#0D0D0D]/40 px-1.5 py-0.2 text-[#333333]">
                          {instrument.category}
                        </span>
                        <span className="text-[11px] text-[#777777] italic font-editorial-italic">
                          {instrument.labLocation}
                        </span>
                      </div>
                    </td>

                    {/* Company */}
                    <td className="py-3.5 px-4 border-r border-[#0D0D0D] font-medium text-[#222222]">
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-[#777777] shrink-0" />
                        <span className="font-semibold text-[#0D0D0D]">{instrument.company}</span>
                      </div>
                    </td>

                    {/* Product Code */}
                    <td className="py-3.5 px-3 border-r border-[#0D0D0D] text-center">
                      {instrument.productCode === 'N/A' ? (
                        <span className="font-mono-code text-xs text-[#888888] bg-[#F0EFEA] px-2 py-0.5 border border-dashed border-[#888888]">
                          N/A
                        </span>
                      ) : (
                        <span className="font-mono-code text-xs font-bold bg-[#0D0D0D] text-[#FAF9F6] px-2 py-0.5 tracking-wider inline-block">
                          {instrument.productCode}
                        </span>
                      )}
                    </td>

                    {/* Condition Status */}
                    <td className="py-3.5 px-4 border-r border-[#0D0D0D]">
                      {isWorking ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAF5EE] border border-[#1E7E53] text-[#1E7E53] text-xs font-mono-code font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7E53]" />
                          <span>Working</span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FDF1F0] border border-[#C83E3B] text-[#C83E3B] text-xs font-mono-code font-bold uppercase tracking-wider">
                            <AlertTriangle className="w-3.5 h-3.5 text-[#C83E3B]" />
                            <span>Not Working</span>
                          </div>
                          {instrument.maintenanceDate && (
                            <div className="text-[11px] font-mono-code text-[#C83E3B] flex items-center gap-1 font-semibold">
                              <span>Down: {instrument.maintenanceDate}</span>
                            </div>
                          )}
                          {instrument.maintenanceReason && (
                            <div
                              className="text-[11px] text-[#666666] line-clamp-1 italic"
                              title={instrument.maintenanceReason}
                            >
                              {instrument.maintenanceReason}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Tomorrow's Slot Availability */}
                    <td className="py-3.5 px-4 border-r border-[#0D0D0D]">
                      {!isWorking ? (
                        <div className="text-xs font-mono-code text-[#C83E3B] italic">
                          Slots Suspended (Out of Order)
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center justify-between text-xs font-mono-code mb-1.5">
                            <span className="font-bold text-[#0D0D0D]">
                              {openSlots} / {slots.length} Open
                            </span>
                            <span className="text-[10px] text-[#666666]">
                              {bookedCount > 0 ? `${bookedCount} Reserved` : 'All Open'}
                            </span>
                          </div>

                          {/* Visual Slot Mini Bars */}
                          <div className="grid grid-cols-4 gap-1">
                            {slots.map((slot) => (
                              <div
                                key={slot.slotId}
                                className={`h-4 border text-[9px] font-mono-code font-bold flex items-center justify-center uppercase transition-all ${
                                  slot.isBooked
                                    ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D]'
                                    : 'bg-[#EAF5EE] text-[#1E7E53] border-[#1E7E53]'
                                }`}
                                title={
                                  slot.isBooked
                                    ? `Slot ${slot.label}: Reserved by ${slot.booking?.researcherName} (${slot.booking?.department})`
                                    : `Slot ${slot.label}: Open for Tomorrow`
                                }
                              >
                                {slot.slotId.replace('slot-', 'S')}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Action Button */}
                    <td className="py-3.5 px-4 text-center">
                      {!isWorking ? (
                        <button
                          disabled
                          className="w-full py-2 px-3 bg-[#F0EFEA] text-[#888888] border border-[#888888] text-xs font-mono-code uppercase font-semibold cursor-not-allowed line-through flex items-center justify-center gap-1.5"
                          title="Booking disabled: Apparatus is under maintenance"
                        >
                          <span>Maintenance Hold</span>
                        </button>
                      ) : isFullyBooked ? (
                        <button
                          disabled
                          className="w-full py-2 px-3 bg-[#F0EFEA] text-[#0D0D0D] border-2 border-[#0D0D0D] text-xs font-mono-code uppercase font-bold cursor-not-allowed"
                        >
                          Fully Booked
                        </button>
                      ) : (
                        <button
                          onClick={() => onReserveClick(instrument)}
                          className="w-full py-2 px-3 bg-[#0D0D0D] text-[#FAF9F6] text-xs font-mono-code uppercase font-bold tracking-wider hover:bg-neutral-800 transition-all flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_#555555] active:translate-y-0.5"
                        >
                          <span>Reserve Slot</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* DEDICATED VISUAL CARDS (DOSSIER) VIEW */
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-b-2 border-[#0D0D0D]">
          {filteredInstruments.map((instrument) => {
            const isWorking = instrument.condition === 'Working';
            const slots = getInstrumentSlotsTomorrow(instrument.sNo);
            const bookedCount = slots.filter((s) => s.isBooked).length;
            const openSlots = slots.length - bookedCount;
            const isFullyBooked = isWorking && openSlots === 0;

            return (
              <div
                key={instrument.sNo}
                className={`border-2 border-[#0D0D0D] bg-[#FFFFFF] flex flex-col justify-between relative shadow-[4px_4px_0px_#0D0D0D] transition-transform hover:-translate-y-1 ${
                  !isWorking ? 'bg-[#FDF1F0]/15' : ''
                }`}
              >
                <div>
                  {/* Photo Header with floating tags */}
                  <div className="relative h-48 w-full border-b-2 border-[#0D0D0D] overflow-hidden bg-[#FAF9F6] group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={instrument.imageUrl}
                      alt={instrument.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Top Floating Badge Bar */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="font-mono-code text-[11px] font-bold bg-[#0D0D0D] text-white px-2 py-0.5 shadow-[2px_2px_0px_rgba(0,0,0,0.4)]">
                        #{String(instrument.sNo).padStart(2, '0')}
                      </span>

                      {/* Working / Maintenance Pill */}
                      {isWorking ? (
                        <span className="inline-flex items-center gap-1 font-mono-code text-[10px] font-bold uppercase tracking-wider bg-[#1E7E53] text-white px-2 py-0.5 border border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D]">
                          <CheckCircle2 className="w-3 h-3" /> WORKING
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono-code text-[10px] font-bold uppercase tracking-wider bg-[#C83E3B] text-white px-2 py-0.5 border border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D]">
                          <AlertTriangle className="w-3 h-3" /> NOT WORKING
                        </span>
                      )}
                    </div>

                    {/* Bottom Floating Bar */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                      {instrument.safetyLevel && (
                        <span className="font-mono-code text-[10px] font-bold uppercase bg-[#FAF9F6]/90 backdrop-blur-xs text-[#0D0D0D] border border-[#0D0D0D] px-2 py-0.5">
                          {instrument.safetyLevel}
                        </span>
                      )}
                      <button
                        onClick={() => setInspectInstrument(instrument)}
                        className="pointer-events-auto ml-auto bg-[#0D0D0D]/80 hover:bg-[#0D0D0D] text-white p-1.5 transition-colors border border-white/50"
                        title="Enlarge Image & Full Spec"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5">
                    {/* Product Code Strip */}
                    <div className="flex items-center justify-between border-b border-[#0D0D0D]/15 pb-2 mb-2">
                      <span className="font-mono-code text-[11px] text-[#555555]">ASSET CODE:</span>
                      {instrument.productCode !== 'N/A' ? (
                        <span className="font-mono-code text-xs font-bold bg-[#0D0D0D] text-[#FAF9F6] px-2 py-0.5">
                          {instrument.productCode}
                        </span>
                      ) : (
                        <span className="font-mono-code text-xs text-[#777777] bg-[#F0EFEA] px-1.5 py-0.2 border border-dashed border-[#888888]">
                          N/A
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-serif-display text-xl font-bold text-[#0D0D0D] leading-snug">
                      {instrument.name}
                    </h3>

                    {/* Manufacturer & Category */}
                    <div className="mt-2 flex items-center justify-between text-xs font-mono-code text-[#555555]">
                      <span className="font-semibold text-[#0D0D0D] flex items-center gap-1">
                        <Building className="w-3 h-3" />
                        {instrument.company}
                      </span>
                      <span className="text-[10px] bg-[#F0EFEA] px-1.5 py-0.2 border border-[#0D0D0D]/20">
                        {instrument.category}
                      </span>
                    </div>

                    {/* Location */}
                    <div className="mt-1 text-xs text-[#666666] italic font-editorial-italic">
                      Location: {instrument.labLocation}
                    </div>

                    {/* SOP Rule Summary */}
                    {instrument.sopSummary && (
                      <div className="mt-3 p-2.5 bg-[#F0EFEA]/70 border-l-2 border-[#0D0D0D] text-[11px] leading-relaxed text-[#333333]">
                        <span className="font-mono-code font-bold uppercase text-[9px] block text-[#555555]">
                          SOP DIRECTIVE:
                        </span>
                        {instrument.sopSummary}
                      </div>
                    )}

                    {/* Maintenance Details */}
                    {!isWorking && (
                      <div className="mt-3 p-2.5 bg-[#FDF1F0] border border-[#C83E3B] text-[11px] text-[#C83E3B]">
                        <div className="font-mono-code font-bold uppercase">
                          Down Since: {instrument.maintenanceDate || 'Indefinite'}
                        </div>
                        {instrument.maintenanceReason && (
                          <div className="mt-0.5 text-neutral-700 italic">
                            {instrument.maintenanceReason}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tomorrow's Slot Grid */}
                    {isWorking && (
                      <div className="mt-4 pt-3 border-t border-[#0D0D0D]/15">
                        <div className="text-[10px] font-mono-code uppercase text-[#555555] mb-1.5 flex justify-between">
                          <span>Tomorrow&apos;s Window ({tomorrowFormatted.split(',')[0].slice(0, 3)})</span>
                          <span className="font-bold text-[#1E7E53]">
                            {openSlots} of {slots.length} Slots Open
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {slots.map((s) => (
                            <div
                              key={s.slotId}
                              className={`h-5 border text-[9px] font-mono-code font-bold flex items-center justify-center uppercase ${
                                s.isBooked
                                  ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D]'
                                  : 'bg-[#EAF5EE] text-[#1E7E53] border-[#1E7E53]'
                              }`}
                              title={
                                s.isBooked
                                  ? `Reserved: ${s.booking?.researcherName} (${s.booking?.department})`
                                  : `Available: ${s.label}`
                              }
                            >
                              {s.slotId.replace('slot-', 'S')}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="p-4 pt-0">
                  <div className="border-t-2 border-[#0D0D0D] pt-3">
                    {!isWorking ? (
                      <button
                        disabled
                        className="w-full py-2 bg-[#F0EFEA] text-[#888888] border border-[#888888] text-xs font-mono-code uppercase font-semibold cursor-not-allowed line-through"
                      >
                        Maintenance Lockout
                      </button>
                    ) : isFullyBooked ? (
                      <button
                        disabled
                        className="w-full py-2 bg-[#F0EFEA] text-[#0D0D0D] border-2 border-[#0D0D0D] text-xs font-mono-code uppercase font-bold cursor-not-allowed"
                      >
                        Fully Booked for Tomorrow
                      </button>
                    ) : (
                      <button
                        onClick={() => onReserveClick(instrument)}
                        className="w-full py-2.5 bg-[#0D0D0D] text-[#FAF9F6] text-xs font-mono-code uppercase font-bold tracking-wider hover:bg-neutral-800 transition-all flex items-center justify-center gap-2 shadow-[2px_2px_0px_#555555] active:translate-y-0.5"
                      >
                        <span>Reserve for Tomorrow</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LIGHTBOX / FULL EQUIPMENT INSPECTION MODAL */}
      {inspectInstrument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-[#FAF9F6] border-2 border-[#0D0D0D] shadow-[8px_8px_0px_#0D0D0D] w-full max-w-2xl max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="border-b-2 border-[#0D0D0D] bg-[#F0EFEA] p-4 flex items-center justify-between sticky top-0 z-10">
              <div>
                <span className="font-mono-code text-[10px] font-bold uppercase text-[#555555] block">
                  APPARATUS #{String(inspectInstrument.sNo).padStart(2, '0')} • DOSSIER ARCHIVE
                </span>
                <h3 className="font-serif-display text-lg sm:text-xl font-bold uppercase text-[#0D0D0D]">
                  {inspectInstrument.name}
                </h3>
              </div>
              <button
                onClick={() => setInspectInstrument(null)}
                className="p-1.5 border border-[#0D0D0D] bg-white hover:bg-[#FAF9F6] transition-colors"
              >
                <X className="w-4 h-4 text-[#0D0D0D]" />
              </button>
            </div>

            {/* Modal Image */}
            <div className="w-full h-64 sm:h-80 bg-neutral-900 border-b-2 border-[#0D0D0D] overflow-hidden relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={inspectInstrument.imageUrl}
                alt={inspectInstrument.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="font-mono-code text-xs font-bold bg-[#0D0D0D] text-white px-2 py-0.5">
                  CODE: {inspectInstrument.productCode}
                </span>
                <span
                  className={`font-mono-code text-xs font-bold uppercase px-2 py-0.5 ${
                    inspectInstrument.condition === 'Working'
                      ? 'bg-[#1E7E53] text-white'
                      : 'bg-[#C83E3B] text-white'
                  }`}
                >
                  {inspectInstrument.condition}
                </span>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3 font-mono-code text-xs">
                <div className="border border-[#0D0D0D] p-2.5 bg-white">
                  <span className="text-[#555555] block text-[10px]">MANUFACTURER</span>
                  <span className="font-bold text-[#0D0D0D] text-sm">{inspectInstrument.company}</span>
                </div>
                <div className="border border-[#0D0D0D] p-2.5 bg-white">
                  <span className="text-[#555555] block text-[10px]">CATEGORY</span>
                  <span className="font-bold text-[#0D0D0D] text-sm">{inspectInstrument.category}</span>
                </div>
                <div className="border border-[#0D0D0D] p-2.5 bg-white">
                  <span className="text-[#555555] block text-[10px]">LAB LOCATION</span>
                  <span className="font-bold text-[#0D0D0D] text-sm">{inspectInstrument.labLocation}</span>
                </div>
                <div className="border border-[#0D0D0D] p-2.5 bg-white">
                  <span className="text-[#555555] block text-[10px]">SAFETY LEVEL</span>
                  <span className="font-bold text-[#0D0D0D] text-sm">{inspectInstrument.safetyLevel || 'General'}</span>
                </div>
              </div>

              {inspectInstrument.specNotes && (
                <div className="bg-white border border-[#0D0D0D] p-3">
                  <span className="font-mono-code text-[10px] font-bold uppercase text-[#555555] block mb-1">
                    TECHNICAL SPECIFICATION NOTES:
                  </span>
                  <p className="text-neutral-800 leading-relaxed italic font-editorial-italic text-sm sm:text-base">
                    {inspectInstrument.specNotes}
                  </p>
                </div>
              )}

              {inspectInstrument.sopSummary && (
                <div className="bg-[#FEF3C7] border border-[#D97706] p-3 text-neutral-900">
                  <span className="font-mono-code text-[10px] font-bold uppercase text-[#D97706] block mb-1">
                    MANDATORY SOP DIRECTIVE:
                  </span>
                  <p className="leading-relaxed font-editorial-sans text-xs sm:text-[13px]">
                    {inspectInstrument.sopSummary}
                  </p>
                </div>
              )}

              {inspectInstrument.condition === 'Not Working' && (
                <div className="bg-[#FDF1F0] border border-[#C83E3B] p-3 text-[#C83E3B]">
                  <span className="font-mono-code text-[10px] font-bold uppercase block mb-1">
                    MAINTENANCE BREAKDOWN LOG:
                  </span>
                  <div className="font-mono-code text-xs font-bold">
                    Logged Failure Date: {inspectInstrument.maintenanceDate || 'Indefinite'}
                  </div>
                  <div className="mt-1 text-xs text-neutral-800">
                    Reason: {inspectInstrument.maintenanceReason}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t-2 border-[#0D0D0D] bg-[#F0EFEA] p-4 flex items-center justify-between gap-3">
              <button
                onClick={() => setInspectInstrument(null)}
                className="px-4 py-2 border border-[#0D0D0D] bg-white text-xs font-mono-code uppercase font-bold"
              >
                Close Dossier
              </button>

              {inspectInstrument.condition === 'Working' && (
                <button
                  onClick={() => {
                    const inst = inspectInstrument;
                    setInspectInstrument(null);
                    onReserveClick(inst);
                  }}
                  className="px-5 py-2 bg-[#0D0D0D] text-white text-xs font-mono-code uppercase font-bold hover:bg-neutral-800 shadow-[2px_2px_0px_#555555]"
                >
                  Reserve Next-Day Slot →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

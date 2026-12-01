'use client';

import React, { useState, useMemo } from 'react';
import { Instrument, TimeSlotId } from '../types';
import { useLab } from '../context/LabContext';
import { getAssetPath } from '../utils/assetPath';
import {
  Search,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building,
  Maximize2,
  FileDown,
  X,
  Sparkles,
  Layers,
} from 'lucide-react';

interface BentoGridProps {
  onReserveClick: (instrument: Instrument) => void;
  externalSearchQuery?: string;
  initialConditionFilter?: 'ALL' | 'Working' | 'Not Working';
}

export const BentoGrid: React.FC<BentoGridProps> = ({
  onReserveClick,
  externalSearchQuery = '',
  initialConditionFilter = 'ALL',
}) => {
  const { instruments, getInstrumentSlotsTomorrow, getInstrumentCustomBookingsTomorrow, tomorrowFormatted, stats } = useLab();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState(externalSearchQuery);
  const [conditionFilter, setConditionFilter] = useState<'ALL' | 'Working' | 'Not Working'>(initialConditionFilter);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [inspectInstrument, setInspectInstrument] = useState<Instrument | null>(null);

  // Sync external search query
  React.useEffect(() => {
    if (externalSearchQuery) {
      setSearchQuery(externalSearchQuery);
    }
  }, [externalSearchQuery]);

  // Sync initial condition filter when changed from outside (e.g. Hero KPI card clicks)
  React.useEffect(() => {
    if (initialConditionFilter) {
      setConditionFilter(initialConditionFilter);
    }
  }, [initialConditionFilter]);

  // Scope Bento Grid directory to the 30 laboratory apparatus (Conference Room #31 has its dedicated section below)
  const labInstruments = useMemo(() => {
    return instruments.filter((i) => i.category !== 'Conference & Meeting Space');
  }, [instruments]);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set(labInstruments.map((i) => i.category));
    return ['ALL', ...Array.from(set)];
  }, [labInstruments]);

  // Filtered instruments
  const filteredInstruments = useMemo(() => {
    return labInstruments.filter((inst) => {
      if (conditionFilter !== 'ALL' && inst.condition !== conditionFilter) return false;
      if (selectedCategory !== 'ALL' && inst.category !== selectedCategory) return false;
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
  }, [labInstruments, conditionFilter, selectedCategory, searchQuery]);

  return (
    <section id="inventory" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#ffffff] border-b border-[#d3dde8]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0a1630]/5 border border-[#d3dde8] text-xs font-satoshi font-bold text-[#0a1630] uppercase tracking-wider mb-4">
              <span className="w-2 h-2 rounded-full bg-[#1b60b1]"></span>
              LIVE INSTRUMENT FLEET • 30 ASSETS
            </div>
            <h2 className="font-anton text-3xl sm:text-4xl md:text-5xl text-[#0a1630] uppercase leading-tight tracking-tight">
              CORE APPARATUS BENTO DIRECTORY<span className="text-[#1b60b1]">.</span>
            </h2>
            <p className="mt-3 font-satoshi text-base text-[#0a1630]/70 max-w-xl">
              Inspect real-time telemetry, manufacturer product codes, safety containment classifications, and open apparatus booking slots.
            </p>
          </div>

          {/* Quick Counter Badges */}
          <div className="flex items-center gap-3">
            <span className="font-satoshi text-xs font-bold uppercase tracking-wider bg-[#0a1630] text-white px-3 py-2 rounded-lg">
              Showing {filteredInstruments.length} / {labInstruments.length}
            </span>
            <span className="font-satoshi text-xs font-bold uppercase tracking-wider bg-[#ecfdf5] text-[#009767] border border-[#009767]/30 px-3 py-2 rounded-lg">
              {stats.operationalCount} Ready
            </span>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mb-8 p-4 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#0a1630]/50">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name, maker, code (e.g. 'DB BIB', 'IMPLEN', 'Celfrost')..."
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-[#d3dde8] rounded-lg text-sm font-satoshi text-[#0a1630] placeholder-[#0a1630]/40 focus:outline-none focus:border-[#0a1630] focus:ring-1 focus:ring-[#1b60b1]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#0a1630]/50 hover:text-[#0a1630]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Condition Filter Pill Tabs */}
          <div className="md:col-span-4 flex bg-white border border-[#d3dde8] p-1 rounded-lg">
            <button
              onClick={() => setConditionFilter('ALL')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-satoshi font-bold uppercase tracking-wider transition-all ${
                conditionFilter === 'ALL'
                  ? 'bg-[#0a1630] text-white'
                  : 'text-[#0a1630]/70 hover:text-[#0a1630]'
              }`}
            >
              All ({labInstruments.length})
            </button>
            <button
              onClick={() => setConditionFilter('Working')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-satoshi font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                conditionFilter === 'Working'
                  ? 'bg-[#009767] text-white'
                  : 'text-[#009767] hover:bg-neutral-100'
              }`}
            >
              <span>Ready</span>
              <span className="text-[10px] opacity-80">({stats.operationalCount})</span>
            </button>
            <button
              onClick={() => setConditionFilter('Not Working')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-satoshi font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                conditionFilter === 'Not Working'
                  ? 'bg-[#c0202a] text-white'
                  : 'text-[#c0202a] hover:bg-neutral-100'
              }`}
            >
              <span>Down</span>
              <span className="text-[10px] opacity-80">({stats.outOfServiceCount})</span>
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-2.5 px-3 bg-white border border-[#d3dde8] rounded-lg text-xs font-satoshi font-medium text-[#0a1630] focus:outline-none focus:border-[#0a1630] cursor-pointer"
            >
              <option value="ALL">ALL CATEGORIES ({labInstruments.length})</option>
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

        {/* Bento Grid */}
        {filteredInstruments.length === 0 ? (
          <div className="p-12 text-center bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl">
            <h3 className="font-anton text-2xl uppercase text-[#0a1630]">No Matching Instruments</h3>
            <p className="mt-2 text-sm text-[#0a1630]/60 font-satoshi">
              No apparatus matched &quot;{searchQuery}&quot; under the active filter selection.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setConditionFilter('ALL');
                setSelectedCategory('ALL');
              }}
              className="mt-4 px-5 py-2 bg-[#0a1630] text-white font-anton text-sm rounded-lg uppercase tracking-wider"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInstruments.map((inst, index) => {
              const isWorking = inst.condition === 'Working';
              const slots = getInstrumentSlotsTomorrow(inst.sNo);
              const customBookings = getInstrumentCustomBookingsTomorrow(inst.sNo);
              const bookedCount = slots.filter((s) => s.isBooked).length;
              const openSlots = slots.length - bookedCount;
              const isFullyBooked = isWorking && openSlots === 0 && customBookings.length === 0;

              return (
                <div
                  key={inst.sNo}
                  className={`bg-[#f8f9fa] border border-[#d3dde8] rounded-2xl overflow-hidden flex flex-col justify-between transition-card hover:-translate-y-1.5 hover:shadow-xl hover:border-[#0a1630]/30 relative group ${
                    !isWorking ? 'opacity-90 bg-neutral-100/70' : ''
                  }`}
                >
                  <div>
                    {/* Image Banner - Zoomed out with object-contain */}
                    <div className="relative h-60 w-full overflow-hidden bg-white p-4 border-b border-[#d3dde8] flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getAssetPath(inst.imageUrl)}
                        alt={inst.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = getAssetPath('/sriif-logo-c.png');
                        }}
                        className="max-h-full max-w-full object-contain object-center group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* Floating Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                        <span className="font-mono-code text-[11px] font-bold bg-[#0a1630] text-white px-2.5 py-0.5 rounded-md shadow-sm">
                          #{String(inst.sNo).padStart(2, '0')}
                        </span>

                        {isWorking ? (
                          <span className="inline-flex items-center gap-1 font-satoshi text-[11px] font-bold uppercase bg-[#009767] text-white px-2.5 py-0.5 rounded-full shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                            OPERATIONAL
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-satoshi text-[11px] font-bold uppercase bg-[#c0202a] text-white px-2.5 py-0.5 rounded-full shadow-sm">
                            <AlertTriangle className="w-3 h-3" />
                            MAINTENANCE
                          </span>
                        )}
                      </div>

                      {/* Bottom Floating Info */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                        {inst.safetyLevel && (
                          <span className="font-satoshi text-[10px] font-bold uppercase bg-white/90 backdrop-blur-xs text-[#0a1630] px-2 py-0.5 rounded-md shadow-xs">
                            {inst.safetyLevel}
                          </span>
                        )}
                        <button
                          onClick={() => setInspectInstrument(inst)}
                          className="bg-black/70 hover:bg-black text-white p-1.5 rounded-md transition-colors backdrop-blur-xs ml-auto"
                          title="Enlarge Photo & Tech Specs"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5">
                      {/* Product Code Strip */}
                      <div className="flex items-center justify-between text-xs font-mono-code mb-2">
                        <span className="text-[#0a1630]/50 uppercase font-semibold">CODE:</span>
                        {inst.productCode !== 'N/A' ? (
                          <span className="font-bold bg-[#eef4fb] text-[#1b60b1] border border-[#1b60b1]/30 px-2 py-0.5 rounded-md">
                            {inst.productCode}
                          </span>
                        ) : (
                          <span className="text-neutral-400">N/A</span>
                        )}
                      </div>

                      {/* Instrument Name */}
                      <h3 className="font-satoshi font-bold text-lg sm:text-xl text-[#0a1630] tracking-tight leading-snug line-clamp-2 min-h-[3.25rem]" title={inst.name}>
                        {inst.name}
                      </h3>

                      {/* Manufacturer & Location */}
                      <div className="mt-2 flex items-center justify-between text-xs font-satoshi text-[#0a1630]/70">
                        <span className="font-bold text-[#0a1630]">{inst.company}</span>
                        <span className="bg-white border border-[#d3dde8] px-2 py-0.5 rounded-md">
                          {inst.category}
                        </span>
                      </div>

                      <div className="mt-1 text-xs text-[#0a1630]/50 font-satoshi italic">
                        {inst.labLocation}
                      </div>

                      {/* SOP Summary */}
                      {inst.sopSummary && (
                        <div className="mt-3 p-2.5 bg-white border border-[#d3dde8] rounded-lg text-[11px] text-[#0a1630]/70 leading-relaxed font-satoshi">
                          <span className="font-bold text-[#0a1630] block uppercase text-[10px]">
                            SOP DIRECTIVE:
                          </span>
                          {inst.sopSummary}
                        </div>
                      )}

                      {/* Breakdown Note if broken */}
                      {!isWorking && (
                        <div className="mt-3 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 font-satoshi">
                          <div className="font-bold">Down Since: {inst.maintenanceDate || 'Indefinite'}</div>
                          {inst.maintenanceReason && (
                            <div className="mt-0.5 text-red-700 italic">{inst.maintenanceReason}</div>
                          )}
                        </div>
                      )}

                      {/* Slot Grid */}
                      {isWorking && (
                        <div className="mt-4 pt-3 border-t border-[#d3dde8]">
                          <div className="text-[11px] font-satoshi uppercase text-[#0a1630]/60 mb-2 flex justify-between font-bold">
                            <span>Slot Availability</span>
                            <span className="text-[#009767]">
                              {openSlots} / {slots.length} Free
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5">
                            {slots.map((s) => (
                              <div
                                key={s.slotId}
                                className={`h-6 rounded-md text-[10px] font-mono-code font-bold flex items-center justify-center uppercase transition-all ${
                                  s.isBooked
                                    ? 'bg-[#0a1630] text-white'
                                    : 'bg-[#ecfdf5] text-[#009767] border border-[#009767]/30'
                                }`}
                                title={
                                  s.isBooked
                                    ? `Reserved: ${s.booking?.researcherName} (${s.booking?.slotLabel})`
                                    : `Open: ${s.label}`
                                }
                              >
                                {s.slotId.replace('slot-', 'S')}
                              </div>
                            ))}
                          </div>
                          {customBookings.length > 0 && (
                            <div className="mt-2 text-[10px] font-mono-code font-bold text-[#1b60b1] bg-[#eef4fb] border border-[#1b60b1]/25 px-2 py-1 rounded-md truncate">
                              +{customBookings.length} Custom Slot: {customBookings.map((cb) => cb.slotLabel).join(', ')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Action Button */}
                  <div className="p-5 pt-0">
                    {!isWorking ? (
                      <button
                        disabled
                        className="w-full py-2.5 bg-neutral-200 text-neutral-400 font-anton text-sm rounded-xl uppercase tracking-wider cursor-not-allowed line-through"
                      >
                        Maintenance Lockout
                      </button>
                    ) : isFullyBooked ? (
                      <button
                        disabled
                        className="w-full py-2.5 bg-neutral-200 text-[#0a1630] font-anton text-sm rounded-xl uppercase tracking-wider cursor-not-allowed"
                      >
                        Fully Booked
                      </button>
                    ) : (
                      <button
                        onClick={() => onReserveClick(inst)}
                        className="w-full py-3 bg-[#0a1630] hover:bg-[#1b60b1] hover:text-[#0a1630] text-white font-anton text-base rounded-xl uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 group-hover:bg-[#1b60b1] group-hover:text-[#0a1630]"
                      >
                        <span>Book Slot</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox / High-Res Spec Modal */}
      {inspectInstrument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white border-2 border-[#0a1630] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
            <div className="border-b border-[#d3dde8] p-5 flex items-center justify-between">
              <div>
                <span className="font-mono-code text-xs text-[#0a1630]/60 font-bold uppercase">
                  APPARATUS #{String(inspectInstrument.sNo).padStart(2, '0')}
                </span>
                <h3 className="font-satoshi font-bold text-xl sm:text-2xl text-[#0a1630] tracking-tight leading-snug mt-0.5">
                  {inspectInstrument.name}
                </h3>
              </div>
              <button
                onClick={() => setInspectInstrument(null)}
                className="p-2 hover:bg-neutral-100 rounded-lg text-[#0a1630]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-72 sm:h-96 w-full overflow-hidden bg-white p-6 flex items-center justify-center relative border-b border-[#d3dde8]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath(inspectInstrument.imageUrl)}
                alt={inspectInstrument.name}
                className="max-h-full max-w-full object-contain object-center"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="font-mono-code text-xs font-bold bg-[#0a1630] text-[#1b60b1] px-2.5 py-1 rounded-md">
                  CODE: {inspectInstrument.productCode}
                </span>
                <span
                  className={`font-satoshi text-xs font-bold uppercase px-2.5 py-1 rounded-md text-white ${
                    inspectInstrument.condition === 'Working' ? 'bg-[#009767]' : 'bg-[#c0202a]'
                  }`}
                >
                  {inspectInstrument.condition}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4 font-satoshi text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">MANUFACTURER</span>
                  <span className="font-bold text-[#0a1630] text-sm">{inspectInstrument.company}</span>
                </div>
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">CATEGORY</span>
                  <span className="font-bold text-[#0a1630] text-sm">{inspectInstrument.category}</span>
                </div>
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">LOCATION</span>
                  <span className="font-bold text-[#0a1630] text-sm">{inspectInstrument.labLocation}</span>
                </div>
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">SAFETY LEVEL</span>
                  <span className="font-bold text-[#0a1630] text-sm">{inspectInstrument.safetyLevel || 'General'}</span>
                </div>
              </div>

              {inspectInstrument.specNotes && (
                <div className="p-4 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-xs font-bold uppercase text-[#0a1630]/60 block mb-1">
                    SPECIFICATION NOTES:
                  </span>
                  <p className="text-[#0a1630]/80 leading-relaxed">{inspectInstrument.specNotes}</p>
                </div>
              )}

              {inspectInstrument.sopSummary && (
                <div className="p-4 bg-[#1b60b1]/20 border border-[#1b60b1] rounded-xl">
                  <span className="text-xs font-bold uppercase text-[#0a1630] block mb-1">
                    MANDATORY SOP RULE:
                  </span>
                  <p className="text-[#0a1630] leading-relaxed">{inspectInstrument.sopSummary}</p>
                </div>
              )}
            </div>

            <div className="border-t border-[#d3dde8] p-5 flex items-center justify-between">
              <button
                onClick={() => setInspectInstrument(null)}
                className="px-5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-[#0a1630] font-anton text-xs rounded-lg uppercase"
              >
                Close
              </button>

              {inspectInstrument.condition === 'Working' && (
                <button
                  onClick={() => {
                    const inst = inspectInstrument;
                    setInspectInstrument(null);
                    onReserveClick(inst);
                  }}
                  className="px-6 py-2.5 bg-[#0a1630] hover:bg-[#1b60b1] text-white hover:text-white font-anton text-sm rounded-lg uppercase transition-colors"
                >
                  Book Slot →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

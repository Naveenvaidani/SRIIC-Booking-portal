'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLab } from '../context/LabContext';
import { Instrument } from '../types';
import { getAssetPath } from '../utils/assetPath';
import {
  ArrowRight,
  Monitor,
  Users,
  Wifi,
  Clock,
  Maximize2,
  X,
  AlertTriangle,
  CalendarCheck,
  Sparkles,
} from 'lucide-react';

interface ConferenceRoomSectionProps {
  onReserveClick: (instrument: Instrument) => void;
}

export const ConferenceRoomSection: React.FC<ConferenceRoomSectionProps> = ({
  onReserveClick,
}) => {
  const {
    instruments,
    getInstrumentSlotsTomorrow,
    getInstrumentCustomBookingsTomorrow,
    tomorrowFormatted,
  } = useLab();
  const [isInspectOpen, setIsInspectOpen] = useState(false);
  const inspectDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = inspectDialogRef.current;
    if (!dialog) return;

    if (isInspectOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isInspectOpen]);

  useEffect(() => {
    const dialog = inspectDialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const handleClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!isDialogContent) {
        dialog.close();
      }
    };

    dialog.addEventListener('click', handleClick);
    return () => dialog.removeEventListener('click', handleClick);
  }, []);

  // Locate Conference Room (#31) from shared facility registry
  const conferenceRoom = instruments.find(
    (inst) => inst.sNo === 31 || inst.category === 'Conference & Meeting Space'
  );

  if (!conferenceRoom) return null;

  const isWorking = conferenceRoom.condition === 'Working';
  const slots = getInstrumentSlotsTomorrow(conferenceRoom.sNo);
  const customBookings = getInstrumentCustomBookingsTomorrow(conferenceRoom.sNo);
  const bookedCount = slots.filter((s) => s.isBooked).length;
  const openSlots = slots.length - bookedCount;
  const isFullyBooked = isWorking && openSlots === 0 && customBookings.length === 0;

  return (
    <section
      id="conference-room"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] border-b border-[#d3dde8]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header matching BentoGrid styling */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-anton text-3xl sm:text-4xl md:text-5xl text-[#0a1630] uppercase leading-tight tracking-tight">
              CONFERENCE ROOM BOOKING<span className="text-[#c0202a]">.</span>
            </h2>
            <p className="mt-3 font-satoshi text-base text-[#0a1630]/70 max-w-2xl">
              Reserve the executive SRIIF boardroom for BIRAC-BioNEST review panels, startup pitch evaluations, doctoral synopsis seminars, and multi-PI collaborative briefings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 self-start lg:self-auto">
            <span className="font-satoshi text-xs font-bold uppercase tracking-wider bg-[#0a1630] text-white px-3.5 py-2 rounded-lg">
              25+ Seat Boardroom
            </span>
            <span
              className={`font-satoshi text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg border ${
                isWorking
                  ? 'bg-[#ecfdf5] text-[#009767] border-[#009767]/30'
                  : 'bg-red-50 text-[#c0202a] border-red-200'
              }`}
            >
              {isWorking ? `${openSlots} / ${slots.length} Slots Open` : 'Maintenance Hold'}
            </span>
          </div>
        </div>

        {/* Main Showcase Card matching Main Page Template */}
        <div className="bg-white border border-[#d3dde8] rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 group">
          {/* Left Column: High-Res Conference Room Image */}
          <div className="lg:col-span-6 relative min-h-[16rem] sm:min-h-[22rem] lg:min-h-full aspect-[4/3] lg:aspect-auto bg-[#0a1630] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#d3dde8] flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath(conferenceRoom.imageUrl)}
              alt={conferenceRoom.name}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.src = getAssetPath('/sriif-logo-c.png');
              }}
              className={
                conferenceRoom.imageUrl.includes('sriif-logo')
                  ? 'max-h-40 w-auto object-contain p-4 bg-white rounded-2xl shadow-md'
                  : 'w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500'
              }
            />

            {/* Subtle dark gradient overlay at edges for badge readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/30 pointer-events-none" />

            {/* Floating Top Badges */}
            <div className="absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 flex flex-wrap items-center justify-end gap-2 pointer-events-none">
              {isWorking ? (
                <span className="inline-flex items-center gap-1.5 font-satoshi text-[10px] sm:text-[11px] font-bold uppercase bg-[#009767] text-white px-2.5 sm:px-3 py-1 rounded-full shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                  OPERATIONAL
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-satoshi text-[10px] sm:text-[11px] font-bold uppercase bg-[#c0202a] text-white px-2.5 sm:px-3 py-1 rounded-full shadow-sm">
                  <AlertTriangle className="w-3 h-3" />
                  MAINTENANCE
                </span>
              )}
            </div>

            {/* Bottom Floating Expand Button */}
            <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsInspectOpen(true)}
                className="bg-black/75 hover:bg-black text-white p-2 rounded-lg transition-colors backdrop-blur-xs cursor-pointer flex items-center gap-1.5 text-xs font-satoshi font-semibold"
                title="Inspect Conference Room Photo & Amenities"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">View Room</span>
              </button>
            </div>
          </div>

          {/* Right Column: Telemetry, Amenities, Slot Availability & CTA */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-9 flex flex-col justify-between bg-white">
            <div>
              {/* Code Strip */}
              <div className="flex items-center justify-between gap-2 text-xs font-mono-code mb-3 flex-wrap">
                <span className="text-[#0a1630]/60 uppercase font-semibold">
                  FACILITY CODE:
                </span>
                <span className="font-bold bg-[#eef4fb] text-[#1b60b1] border border-[#1b60b1]/30 px-2.5 py-0.5 rounded-md">
                  {conferenceRoom.productCode}
                </span>
              </div>

              {/* Room Title */}
              <h3 className="font-anton text-2xl sm:text-3xl text-[#0a1630] uppercase tracking-tight leading-tight">
                {conferenceRoom.name}
              </h3>

              <p className="mt-2 font-satoshi text-sm text-[#45556c] leading-relaxed">
                {conferenceRoom.specNotes}
              </p>

              {/* 4 Key Room Specifications Grid */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-satoshi">
                <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#d3dde8] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4 text-[#1b60b1]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-code uppercase font-bold text-[#62748e] block">
                      CAPACITY
                    </span>
                    <span className="font-bold text-[#0a1630]">25+ Table &amp; Gallery</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#d3dde8] flex items-center justify-center shrink-0">
                    <Monitor className="w-4 h-4 text-[#c0202a]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-code uppercase font-bold text-[#62748e] block">
                      AV SYSTEM
                    </span>
                    <span className="font-bold text-[#0a1630]">Projector + TV &amp; VC</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#d3dde8] flex items-center justify-center shrink-0">
                    <Wifi className="w-4 h-4 text-[#009767]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-code uppercase font-bold text-[#62748e] block">
                      CONNECTIVITY
                    </span>
                    <span className="font-bold text-[#0a1630]">Dual-Band Casting</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#d3dde8] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#d3dde8] flex items-center justify-center shrink-0">
                    <CalendarCheck className="w-4 h-4 text-[#0a1630]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-code uppercase font-bold text-[#62748e] block">
                      WINDOW
                    </span>
                    <span className="font-bold text-[#0a1630]">Rolling 24-Hr Policy</span>
                  </div>
                </div>
              </div>

              {/* Room Etiquette / SOP Box */}
              {conferenceRoom.sopSummary && (
                <div className="mt-4 p-3 bg-[#f8fafc] border border-[#d3dde8] rounded-xl text-xs text-[#0a1630]/80 leading-relaxed font-satoshi">
                  <span className="font-bold text-[#0a1630] block uppercase text-[10px] font-mono-code mb-0.5">
                    FACILITY CONDUCT DIRECTIVE:
                  </span>
                  {conferenceRoom.sopSummary}
                </div>
              )}

              {/* Live Tomorrow Slot Availability Grid */}
              <div className="mt-5 pt-4 border-t border-[#d3dde8]">
                <div className="text-xs font-satoshi uppercase text-[#0a1630]/70 mb-2.5 flex flex-wrap items-center justify-between gap-2 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#1b60b1] shrink-0" />
                    <span>Schedule Window: {tomorrowFormatted}</span>
                  </span>
                  <span className="text-[#009767] font-mono-code">
                    {openSlots} / {slots.length} Free
                  </span>
                </div>

                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 gap-2">
                  {slots.map((s) => (
                    <div
                      key={s.slotId}
                      className={`p-2 rounded-xl text-center transition-all border ${
                        s.isBooked
                          ? 'bg-[#0a1630] text-white border-[#0a1630]'
                          : 'bg-[#ecfdf5] text-[#009767] border-[#009767]/30'
                      }`}
                      title={
                        s.isBooked
                          ? `Reserved by ${s.booking?.researcherName} (${s.booking?.slotLabel})`
                          : `Available: ${s.label}`
                      }
                    >
                      <div className="font-mono-code text-[10px] font-bold uppercase">
                        {s.slotId.replace('slot-', 'SLOT ')}
                      </div>
                      <div className="font-mono-code text-[10px] sm:text-[11px] font-bold mt-0.5">
                        {s.label}
                      </div>
                      <div className="text-[9px] font-satoshi font-bold uppercase mt-0.5 opacity-80">
                        {s.isBooked ? 'Reserved' : 'Open'}
                      </div>
                    </div>
                  ))}
                </div>
                {customBookings.length > 0 && (
                  <div className="mt-2.5 p-2.5 bg-[#eef4fb] border border-[#1b60b1]/25 rounded-xl text-[11px] font-mono-code text-[#1b60b1] font-bold">
                    Active Custom Reservations: {customBookings.map((cb) => `${cb.slotLabel} (${cb.researcherName})`).join(' • ')}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 pt-5 border-t border-[#d3dde8] flex flex-col sm:flex-row gap-3">
              {!isWorking ? (
                <button
                  disabled
                  className="flex-1 py-3.5 bg-neutral-200 text-neutral-400 font-anton text-sm rounded-full uppercase tracking-wider cursor-not-allowed line-through"
                >
                  Room Maintenance Lockout
                </button>
              ) : isFullyBooked ? (
                <button
                  disabled
                  className="flex-1 py-3.5 bg-neutral-200 text-[#0a1630] font-anton text-sm rounded-full uppercase tracking-wider cursor-not-allowed"
                >
                  Fully Booked for Tomorrow
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onReserveClick(conferenceRoom)}
                  className="flex-1 py-3.5 px-6 bg-gradient-to-r from-[#1d5ba4] via-[#7d3765] to-[#c0202a] hover:brightness-110 text-white font-satoshi font-bold text-sm rounded-full shadow-sm transition-all duration-200 transform hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer tracking-wide"
                >
                  <Sparkles className="w-4 h-4 text-[#fee685]" />
                  <span>Book Conference Room</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsInspectOpen(true)}
                className="px-5 py-3.5 bg-white hover:bg-[#f8fafc] text-[#0a1630] font-anton text-xs rounded-full border border-[#d3dde8] shadow-2xs transition-colors uppercase tracking-wider cursor-pointer"
              >
                Inspect Details
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* High-Res Room Inspection Modal (native top-layer <dialog>) */}
      <dialog
        ref={inspectDialogRef}
        aria-labelledby="conference-room-dialog-title"
        onClose={() => setIsInspectOpen(false)}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="m-auto p-0 bg-white border-2 border-[#0a1630] rounded-2xl shadow-2xl w-[calc(100%-2rem)] max-w-2xl max-h-[92vh] overflow-y-auto"
      >
        {isInspectOpen && (
          <div>
            <div className="border-b border-[#d3dde8] p-5 flex items-center justify-between">
              <div>
                <span className="font-mono-code text-xs text-[#0a1630]/60 font-bold uppercase">
                  FACILITY SUITE • SUITE 104
                </span>
                <h1
                  id="conference-room-dialog-title"
                  className="font-satoshi font-bold text-xl sm:text-2xl text-[#0a1630] tracking-tight leading-snug mt-0.5"
                >
                  {conferenceRoom.name}
                </h1>
              </div>
              <button
                type="button"
                autoFocus
                aria-label="Close conference room details"
                onClick={() => setIsInspectOpen(false)}
                className="p-2 hover:bg-neutral-100 rounded-lg text-[#0a1630] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="min-h-[15rem] h-[clamp(15rem,42vw,24rem)] w-full overflow-hidden bg-[#0a1630] relative border-b border-[#d3dde8] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetPath(conferenceRoom.imageUrl)}
                alt={conferenceRoom.name}
                decoding="async"
                className={
                  conferenceRoom.imageUrl.includes('sriif-logo')
                    ? 'max-h-40 w-auto object-contain p-4 bg-white rounded-2xl shadow-md'
                    : 'w-full h-full object-cover object-center'
                }
              />
              <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-2">
                <span className="font-mono-code text-xs font-bold bg-[#0a1630] text-white px-2.5 py-1 rounded-md">
                  CODE: {conferenceRoom.productCode}
                </span>
                <span
                  className={`font-satoshi text-xs font-bold uppercase px-2.5 py-1 rounded-md text-white ${
                    isWorking ? 'bg-[#009767]' : 'bg-[#c0202a]'
                  }`}
                >
                  {conferenceRoom.condition}
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-4 font-satoshi text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">SEATING &amp; CAPACITY</span>
                  <span className="font-bold text-[#0a1630] text-sm">25+ Table &amp; Gallery Seats</span>
                </div>
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">CATEGORY</span>
                  <span className="font-bold text-[#0a1630] text-sm">{conferenceRoom.category}</span>
                </div>
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">LOCATION</span>
                  <span className="font-bold text-[#0a1630] text-sm">{conferenceRoom.labLocation}</span>
                </div>
                <div className="p-3 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-[#0a1630]/50 block font-bold uppercase">AV / DISPLAY</span>
                  <span className="font-bold text-[#0a1630] text-sm">Projector + Display + Polycom VC</span>
                </div>
              </div>

              {conferenceRoom.specNotes && (
                <div className="p-4 bg-[#f8f9fa] rounded-xl border border-[#d3dde8]">
                  <span className="text-xs font-bold uppercase text-[#0a1630]/60 block mb-1">
                    SUITE SPECIFICATION:
                  </span>
                  <p className="text-[#0a1630]/80 leading-relaxed">{conferenceRoom.specNotes}</p>
                </div>
              )}

              {conferenceRoom.sopSummary && (
                <div className="p-4 bg-[#eef4fb] border border-[#1b60b1]/40 rounded-xl">
                  <span className="text-xs font-bold uppercase text-[#0a1630] block mb-1">
                    MANDATORY USAGE GUIDELINE:
                  </span>
                  <p className="text-[#0a1630] leading-relaxed">{conferenceRoom.sopSummary}</p>
                </div>
              )}
            </div>

            <div className="border-t border-[#d3dde8] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsInspectOpen(false)}
                className="px-5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-[#0a1630] font-anton text-xs rounded-lg uppercase cursor-pointer"
              >
                Close
              </button>

              {isWorking && !isFullyBooked && (
                <button
                  type="button"
                  onClick={() => {
                    setIsInspectOpen(false);
                    onReserveClick(conferenceRoom);
                  }}
                  className="px-6 py-2.5 bg-[#0a1630] hover:bg-[#1b60b1] text-white font-anton text-sm rounded-lg uppercase transition-colors cursor-pointer"
                >
                  Book Slot →
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};

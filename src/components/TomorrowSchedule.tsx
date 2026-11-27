'use client';

import React, { useState, useMemo } from 'react';
import { useLab } from '../context/LabContext';
import { STANDARD_SLOTS, Booking } from '../types';
import {
  Calendar,
  Clock,
  Search,
  Trash2,
  AlertCircle,
  FileDown,
  User,
  Building,
  CheckCircle2,
  CalendarDays,
  Plus,
} from 'lucide-react';

interface TomorrowScheduleProps {
  onGoToDirectory: () => void;
}

export const TomorrowSchedule: React.FC<TomorrowScheduleProps> = ({ onGoToDirectory }) => {
  const { bookings, tomorrowStr, tomorrowFormatted, cancelBooking, instruments } = useLab();

  const [searchQuery, setSearchQuery] = useState('');
  const [slotFilter, setSlotFilter] = useState<string>('ALL');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Filter bookings strictly for tomorrow
  const tomorrowBookings = useMemo(() => {
    return bookings.filter((b) => b.bookingDate === tomorrowStr);
  }, [bookings, tomorrowStr]);

  // Apply search & slot filters
  const filteredBookings = useMemo(() => {
    return tomorrowBookings.filter((b) => {
      if (slotFilter !== 'ALL' && b.slotId !== slotFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          b.researcherName.toLowerCase().includes(q) ||
          b.department.toLowerCase().includes(q) ||
          b.instrumentName.toLowerCase().includes(q) ||
          b.bookingRef.toLowerCase().includes(q) ||
          b.experimentPurpose.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tomorrowBookings, slotFilter, searchQuery]);

  const handleCancel = (bookingId: string) => {
    cancelBooking(bookingId);
    setCancellingId(null);
  };

  const exportScheduleCSV = () => {
    const headers = ['Ref Code', 'Slot', 'Instrument', 'Researcher Name', 'Department', 'Email', 'Phone', 'Purpose'];
    const rows = filteredBookings.map((b) => [
      b.bookingRef,
      b.slotLabel,
      `"${b.instrumentName.replace(/"/g, '""')}"`,
      `"${b.researcherName.replace(/"/g, '""')}"`,
      `"${b.department.replace(/"/g, '""')}"`,
      b.contactEmail,
      b.contactPhone,
      `"${b.experimentPurpose.replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Tomorrow_Schedule_${tomorrowStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white min-h-[70vh] font-satoshi max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <div className="border-b border-[#171e19]/10 bg-white pb-6 pt-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#171e19] text-[#ffe17c] px-2.5 py-0.5 rounded-md">
                ALLOCATION TIMETABLE
              </span>
              <span className="text-xs text-[#171e19]/60 font-mono-code">
                TARGET WINDOW: {tomorrowStr}
              </span>
            </div>
            <h2 className="font-anton text-3xl sm:text-5xl text-[#171e19] uppercase mt-1 tracking-tight">
              Active Apparatus Booking Schedule
            </h2>
            <p className="text-sm text-[#171e19]/70 mt-1 font-satoshi">
              Confirmed apparatus reservations for <strong>{tomorrowFormatted}</strong> across all operational sessions
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              onClick={exportScheduleCSV}
              disabled={filteredBookings.length === 0}
              className="px-4 py-2.5 text-xs font-anton uppercase tracking-wider bg-white text-[#171e19] border border-[#171e19]/20 rounded-xl hover:bg-neutral-100 transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export Daily Roster</span>
            </button>

            <button
              onClick={onGoToDirectory}
              className="px-5 py-2.5 text-xs font-anton uppercase tracking-wider bg-[#171e19] text-white hover:bg-[#ffe17c] hover:text-[#171e19] transition-all rounded-xl flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Reserve New Slot</span>
            </button>
          </div>
        </div>

        {/* Filter and search */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#171e19]/50">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bookings by researcher, department, instrument name, or ref..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9fa] border border-[#171e19]/15 rounded-xl text-sm font-satoshi text-[#171e19] focus:outline-none focus:border-[#171e19]"
            />
          </div>

          <div className="md:col-span-6 flex border border-[#171e19]/15 rounded-xl bg-[#f8f9fa] p-1">
            <button
              onClick={() => setSlotFilter('ALL')}
              className={`flex-1 py-1.5 px-2 text-xs font-anton uppercase tracking-wider text-center rounded-lg transition-colors ${
                slotFilter === 'ALL'
                  ? 'bg-[#171e19] text-white'
                  : 'text-[#171e19]/70 hover:bg-neutral-200'
              }`}
            >
              All Slots ({tomorrowBookings.length})
            </button>
            {STANDARD_SLOTS.map((s) => {
              const count = tomorrowBookings.filter((b) => b.slotId === s.id).length;
              return (
                <button
                  key={s.id}
                  onClick={() => setSlotFilter(s.id)}
                  className={`flex-1 py-1.5 px-2 text-xs font-anton uppercase tracking-wider text-center rounded-lg transition-colors ${
                    slotFilter === s.id
                      ? 'bg-[#171e19] text-white'
                      : 'text-[#171e19]/70 hover:bg-neutral-200'
                  }`}
                >
                  {s.id.replace('slot-', 'S')} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bookings Table / Empty State */}
      <div className="py-6">
        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center bg-[#f8f9fa] border border-[#171e19]/10 rounded-2xl">
            <div className="inline-block p-3 bg-white border border-[#171e19]/15 rounded-full mb-3">
              <CalendarDays className="w-6 h-6 text-[#171e19]" />
            </div>
            <h3 className="font-anton text-2xl uppercase text-[#171e19]">
              No Confirmed Slots Found
            </h3>
            <p className="text-sm text-[#171e19]/60 max-w-md mx-auto mt-1 font-satoshi">
              {searchQuery
                ? `No reservations matched your query "${searchQuery}".`
                : `There are currently no slots booked under this filter.`}
            </p>
            <button
              onClick={onGoToDirectory}
              className="mt-5 px-6 py-2.5 bg-[#ffe17c] text-[#171e19] font-anton text-sm rounded-xl uppercase tracking-wider hover:bg-[#fad866] transition-colors"
            >
              Browse 30 Instruments & Book
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#171e19]/15 rounded-2xl bg-white shadow-xs">
            <table className="w-full text-left border-collapse font-satoshi text-sm">
              <thead>
                <tr className="bg-[#f8f9fa] border-b border-[#171e19]/15 text-[11px] font-mono-code uppercase tracking-wider text-[#171e19]/80">
                  <th className="py-3 px-4">REF CODE</th>
                  <th className="py-3 px-4">SLOT WINDOW</th>
                  <th className="py-3 px-4">INSTRUMENT</th>
                  <th className="py-3 px-4">RESEARCHER</th>
                  <th className="py-3 px-4">DEPARTMENT</th>
                  <th className="py-3 px-4">EXPERIMENT PURPOSE</th>
                  <th className="py-3 px-4 text-center">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171e19]/10">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#f8f9fa] transition-colors">
                    <td className="py-3 px-4 font-mono-code font-bold text-xs text-[#155A95]">
                      {b.bookingRef}
                    </td>
                    <td className="py-3 px-4 font-mono-code font-bold text-xs text-[#171e19]">
                      <span className="bg-[#171e19]/5 border border-[#171e19]/10 px-2 py-0.5 rounded-md">
                        {b.slotLabel}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-anton text-base uppercase text-[#171e19]">
                      {b.instrumentName}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#171e19]">
                      {b.researcherName}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#171e19]/70">
                      {b.department}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#171e19]/70 italic max-w-xs truncate" title={b.experimentPurpose}>
                      &quot;{b.experimentPurpose}&quot;
                    </td>
                    <td className="py-3 px-4 text-center">
                      {cancellingId === b.id ? (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleCancel(b.id)}
                            className="px-2 py-1 bg-red-600 text-white text-[11px] font-anton uppercase rounded-md"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setCancellingId(null)}
                            className="px-2 py-1 bg-neutral-200 text-[#171e19] text-[11px] font-anton uppercase rounded-md"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setCancellingId(b.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Revoke Slot Reservation"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

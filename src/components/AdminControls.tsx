'use client';

import React, { useState } from 'react';
import { useLab } from '../context/LabContext';
import { Instrument, InstrumentCondition } from '../types';
import {
  Settings,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  Sparkles,
  Shield,
  FileEdit,
  Building,
  Info,
} from 'lucide-react';

export const AdminControls: React.FC = () => {
  const {
    instruments,
    toggleCondition,
    resetDemoData,
    setVirtualDateOffset,
    resetVirtualDate,
    virtualDaysOffset,
    currentDate,
    todayStr,
    tomorrowStr,
    tomorrowFormatted,
    stats,
  } = useLab();

  // Dialog state for setting maintenance reason
  const [editingInstrument, setEditingInstrument] = useState<Instrument | null>(null);
  const [maintenanceDateInput, setMaintenanceDateInput] = useState('');
  const [maintenanceReasonInput, setMaintenanceReasonInput] = useState('');
  const [filterSearch, setFilterSearch] = useState('');

  const openMaintenanceModal = (inst: Instrument) => {
    setEditingInstrument(inst);
    setMaintenanceDateInput(inst.maintenanceDate || new Date().toLocaleDateString('en-GB'));
    setMaintenanceReasonInput(
      inst.maintenanceReason || 'Scheduled calibration and preventative maintenance.'
    );
  };

  const handleSaveCondition = () => {
    if (!editingInstrument) return;
    const newCondition: InstrumentCondition =
      editingInstrument.condition === 'Working' ? 'Not Working' : 'Working';

    toggleCondition(
      editingInstrument.sNo,
      newCondition,
      maintenanceDateInput,
      maintenanceReasonInput
    );
    setEditingInstrument(null);
  };

  const handleQuickToggle = (inst: Instrument) => {
    if (inst.condition === 'Working') {
      // Prompt for maintenance reason & date
      openMaintenanceModal(inst);
    } else {
      // Re-enable instrument to Working
      toggleCondition(inst.sNo, 'Working');
    }
  };

  const filtered = instruments.filter(
    (i) =>
      i.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
      i.company.toLowerCase().includes(filterSearch.toLowerCase()) ||
      i.productCode.toLowerCase().includes(filterSearch.toLowerCase()) ||
      String(i.sNo).includes(filterSearch)
  );

  return (
    <div className="bg-[#FAF9F6]">
      {/* Header */}
      <div className="border-b-2 border-[#0D0D0D] p-4 sm:p-6 bg-[#FAF9F6]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-widest bg-[#0D0D0D] text-[#FAF9F6] px-2 py-0.5">
                SECTION III • FACILITY SUPERVISION
              </span>
              <span className="text-xs text-[#555555] font-mono-code">
                ROLE: CHIEF LAB SUPERINTENDENT
              </span>
            </div>
            <h2 className="font-anton text-3xl sm:text-4xl text-[#171e19] uppercase mt-1 tracking-tight">
              Admin Inventory & Maintenance Controls
            </h2>
            <p className="text-xs sm:text-sm text-[#171e19]/70 mt-0.5 font-satoshi">
              Override instrument operating conditions, log equipment breakdown, and simulate reservation dates
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              onClick={() => {
                if (window.confirm('Reset all bookings and inventory conditions back to original factory demo state?')) {
                  resetDemoData();
                }
              }}
              className="px-4 py-2 text-xs font-mono-code font-bold uppercase tracking-wider bg-[#FDF1F0] text-[#C83E3B] border-2 border-[#C83E3B] hover:bg-[#C83E3B] hover:text-white transition-colors flex items-center gap-1.5 shadow-[2px_2px_0px_#C83E3B]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo State</span>
            </button>
          </div>
        </div>

        {/* Date Simulation Control Box */}
        <div className="mt-5 border-2 border-[#0D0D0D] bg-[#FFFFFF] p-4 shadow-[3px_3px_0px_#0D0D0D]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0D0D0D]" />
                <span className="font-mono-code text-xs font-bold uppercase tracking-wider text-[#0D0D0D]">
                  VIRTUAL TIME-WARP ENGINE (TEST 24-HR DAY-PRIOR POLICY)
                </span>
                {virtualDaysOffset !== 0 && (
                  <span className="bg-[#C83E3B] text-white text-[10px] font-mono-code font-bold px-1.5 py-0.2">
                    ACTIVE (+{virtualDaysOffset} DAYS)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#555555] mt-1 font-editorial-sans">
                Simulated Today: <strong className="text-[#0D0D0D]">{todayStr}</strong> | Tomorrow&apos;s Window: <strong className="text-[#1E7E53]">{tomorrowFormatted}</strong>
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 1)}
                className="px-3 py-1.5 bg-[#FAF9F6] border border-[#0D0D0D] text-xs font-mono-code font-bold uppercase hover:bg-neutral-200 transition-colors"
                title="Advance virtual clock by 1 day"
              >
                +1 Day Forward
              </button>
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 7)}
                className="px-3 py-1.5 bg-[#FAF9F6] border border-[#0D0D0D] text-xs font-mono-code font-bold uppercase hover:bg-neutral-200 transition-colors"
                title="Advance virtual clock by 1 week"
              >
                +1 Week Forward
              </button>
              {virtualDaysOffset !== 0 && (
                <button
                  onClick={resetVirtualDate}
                  className="px-3 py-1.5 bg-[#0D0D0D] text-[#FAF9F6] border border-[#0D0D0D] text-xs font-mono-code font-bold uppercase hover:bg-neutral-800 transition-colors"
                  title="Reset to real device system clock"
                >
                  Reset Clock
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Instruments Inventory Table with Toggles */}
      <div className="p-4 sm:p-6 border-b-2 border-[#0D0D0D] bg-[#FAF9F6]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="font-serif-display text-xl font-bold uppercase text-[#0D0D0D]">
            Apparatus Condition Overrides (30 Total)
          </h3>

          <div className="w-full sm:w-72">
            <input
              type="text"
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              placeholder="Filter instrument to modify..."
              className="w-full px-3 py-1.5 bg-white border-2 border-[#0D0D0D] text-xs font-mono-code focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto border-2 border-[#0D0D0D] bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F0EFEA] border-b-2 border-[#0D0D0D] text-[11px] font-mono-code uppercase tracking-wider text-[#0D0D0D]">
                <th className="py-2.5 px-3 border-r border-[#0D0D0D] w-12 text-center">S.NO</th>
                <th className="py-2.5 px-4 border-r border-[#0D0D0D] min-w-[200px]">INSTRUMENT NAME</th>
                <th className="py-2.5 px-3 border-r border-[#0D0D0D] min-w-[130px]">MAKER</th>
                <th className="py-2.5 px-3 border-r border-[#0D0D0D] min-w-[110px] text-center">CODE</th>
                <th className="py-2.5 px-3 border-r border-[#0D0D0D] min-w-[150px]">CURRENT CONDITION</th>
                <th className="py-2.5 px-4 border-r border-[#0D0D0D] min-w-[220px]">MAINTENANCE LOG NOTES</th>
                <th className="py-2.5 px-3 min-w-[140px] text-center">TOGGLE CONDITION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0D0D0D] font-editorial-sans text-xs">
              {filtered.map((inst) => {
                const isWorking = inst.condition === 'Working';
                return (
                  <tr
                    key={inst.sNo}
                    className={`hover:bg-[#FAF9F6] transition-colors ${
                      !isWorking ? 'bg-[#FDF1F0]/40' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 border-r border-[#0D0D0D] text-center font-mono-code font-bold text-[#555555]">
                      #{String(inst.sNo).padStart(2, '0')}
                    </td>

                    <td className="py-2.5 px-4 border-r border-[#0D0D0D] font-bold text-[#0D0D0D]">
                      {inst.name}
                    </td>

                    <td className="py-2.5 px-3 border-r border-[#0D0D0D] text-[#555555]">
                      {inst.company}
                    </td>

                    <td className="py-2.5 px-3 border-r border-[#0D0D0D] text-center font-mono-code">
                      {inst.productCode !== 'N/A' ? (
                        <span className="font-bold bg-[#0D0D0D] text-[#FAF9F6] px-1.5 py-0.2 text-[10px]">
                          {inst.productCode}
                        </span>
                      ) : (
                        <span className="text-[#888888]">N/A</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 border-r border-[#0D0D0D]">
                      {isWorking ? (
                        <span className="inline-flex items-center gap-1 text-[#1E7E53] font-mono-code font-bold uppercase text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Working
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#C83E3B] font-mono-code font-bold uppercase text-[11px]">
                          <AlertTriangle className="w-3.5 h-3.5" /> Not Working
                        </span>
                      )}
                    </td>

                    <td className="py-2.5 px-4 border-r border-[#0D0D0D] text-[11px] text-[#666666]">
                      {inst.maintenanceDate ? (
                        <div>
                          <span className="font-mono-code font-bold text-[#C83E3B]">Since: {inst.maintenanceDate}</span>
                          <span className="block italic truncate">{inst.maintenanceReason}</span>
                        </div>
                      ) : (
                        <span className="text-neutral-400 font-mono-code">Normal operation; no fault logged.</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => handleQuickToggle(inst)}
                        className={`w-full py-1.5 px-2 text-[11px] font-mono-code uppercase font-bold border transition-colors ${
                          isWorking
                            ? 'bg-[#FDF1F0] text-[#C83E3B] border-[#C83E3B] hover:bg-[#C83E3B] hover:text-white'
                            : 'bg-[#EAF5EE] text-[#1E7E53] border-[#1E7E53] hover:bg-[#1E7E53] hover:text-white'
                        }`}
                      >
                        {isWorking ? 'Mark Not Working' : 'Restore to Working'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for setting maintenance date & reason */}
      {editingInstrument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-[#FAF9F6] border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] p-6">
            <div className="flex items-center justify-between border-b-2 border-[#0D0D0D] pb-3 mb-4">
              <h3 className="font-serif-display text-xl font-bold uppercase text-[#0D0D0D]">
                Record Maintenance Breakdown
              </h3>
              <button
                onClick={() => setEditingInstrument(null)}
                className="font-mono-code text-xs font-bold border border-[#0D0D0D] px-2 py-1 hover:bg-[#0D0D0D] hover:text-white"
              >
                ESC
              </button>
            </div>

            <p className="text-xs text-[#555555] mb-4">
              Apparatus: <strong className="text-[#0D0D0D]">#{editingInstrument.sNo} — {editingInstrument.name}</strong> ({editingInstrument.company})
            </p>

            <div className="space-y-4 text-xs font-mono-code">
              <div>
                <label className="block uppercase font-bold mb-1 text-[#0D0D0D]">
                  Downtime Date Stamp:
                </label>
                <input
                  type="text"
                  value={maintenanceDateInput}
                  onChange={(e) => setMaintenanceDateInput(e.target.value)}
                  placeholder="DD-MM-YYYY (e.g. 27-11-2026)"
                  className="w-full px-3 py-2 bg-white border-2 border-[#0D0D0D] text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block uppercase font-bold mb-1 text-[#0D0D0D]">
                  Fault Diagnosis / Maintenance Reason:
                </label>
                <textarea
                  rows={3}
                  value={maintenanceReasonInput}
                  onChange={(e) => setMaintenanceReasonInput(e.target.value)}
                  placeholder="Describe technical issue, required parts, or service request..."
                  className="w-full px-3 py-2 bg-white border-2 border-[#0D0D0D] text-sm font-sans focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t-2 border-[#0D0D0D] flex items-center justify-end gap-2">
              <button
                onClick={() => setEditingInstrument(null)}
                className="px-4 py-2 border border-[#0D0D0D] bg-white text-xs font-mono-code uppercase font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCondition}
                className="px-5 py-2 bg-[#C83E3B] text-white border-2 border-[#C83E3B] text-xs font-mono-code uppercase font-bold hover:bg-red-700"
              >
                Confirm Downtime Lockdown
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

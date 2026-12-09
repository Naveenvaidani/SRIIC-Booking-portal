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
  Search,
  X,
  Calendar,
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
    <div className="bg-white min-h-[70vh] font-satoshi max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <div className="border-b border-[#d3dde8] bg-white pb-6 pt-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider bg-[#0a1630] text-[#3d7fd6] px-2.5 py-0.5 rounded-md">
                FACILITY SUPERVISION
              </span>
              <span className="text-xs text-[#0a1630]/60 font-mono-code">
                ROLE: CHIEF LAB SUPERINTENDENT
              </span>
            </div>
            <h2 className="font-anton text-3xl sm:text-5xl text-[#0a1630] uppercase mt-1 tracking-tight">
              Admin Inventory & Maintenance Controls
            </h2>
            <p className="text-sm text-[#0a1630]/70 mt-1 font-satoshi">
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
              className="px-4 py-2.5 text-xs font-anton uppercase tracking-wider bg-red-50 text-[#c0202a] border border-[#c0202a]/30 hover:bg-[#c0202a] hover:text-white rounded-xl transition-all flex items-center gap-1.5 shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Factory State</span>
            </button>
          </div>
        </div>

        {/* Date Simulation Control Box */}
        <div className="mt-6 border border-[#3d7fd6]/40 bg-[#0a1630] text-white p-5 rounded-2xl shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#3d7fd6]" />
                <span className="font-anton text-xs uppercase tracking-wider text-[#3d7fd6]">
                  VIRTUAL TIME-WARP ENGINE (TEST 24-HR ADVANCE POLICY)
                </span>
                {virtualDaysOffset !== 0 && (
                  <span className="bg-[#c0202a] text-white text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-md">
                    +{virtualDaysOffset} DAYS AHEAD
                  </span>
                )}
              </div>
              <p className="text-xs text-[#d3dde8] mt-1 font-satoshi">
                Simulated Today: <strong className="text-white font-mono-code">{todayStr}</strong> &nbsp;|&nbsp; Tomorrow&apos;s Window: <strong className="text-[#3d7fd6] font-mono-code">{tomorrowFormatted}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 1)}
                className="px-3.5 py-2 bg-white/10 hover:bg-[#1b60b1] hover:text-white text-white border border-white/20 text-xs font-anton uppercase tracking-wider rounded-xl transition-all"
                title="Advance virtual clock by 1 day"
              >
                +1 Day Forward
              </button>
              <button
                onClick={() => setVirtualDateOffset(virtualDaysOffset + 7)}
                className="px-3.5 py-2 bg-white/10 hover:bg-[#1b60b1] hover:text-white text-white border border-white/20 text-xs font-anton uppercase tracking-wider rounded-xl transition-all"
                title="Advance virtual clock by 1 week"
              >
                +1 Week Forward
              </button>
              {virtualDaysOffset !== 0 && (
                <button
                  onClick={resetVirtualDate}
                  className="px-3.5 py-2 bg-[#1b60b1] text-white font-anton text-xs uppercase tracking-wider rounded-xl hover:bg-[#3d7fd6] transition-all cursor-pointer"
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
      <div className="py-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-anton text-xl sm:text-2xl uppercase text-[#0a1630]">
              Apparatus Operational Status Overrides ({instruments.length} Total)
            </h3>
            <p className="text-xs text-[#0a1630]/60 font-satoshi">
              Switch apparatus between Operational and Maintenance Hold to dynamically update booking availability.
            </p>
          </div>

          <div className="w-full sm:w-80 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#0a1630]/40">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              placeholder="Filter instrument to modify..."
              className="w-full pl-9 pr-4 py-2 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl text-xs font-satoshi text-[#0a1630] focus:outline-none focus:border-[#0a1630]"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-[#d3dde8] rounded-2xl bg-white shadow-xs">
          <table className="w-full text-left border-collapse text-xs font-satoshi">
            <thead>
              <tr className="bg-[#f8f9fa] border-b border-[#d3dde8] text-[11px] font-mono-code uppercase tracking-wider text-[#0a1630]/80">
                <th className="py-3 px-3 text-center w-14">S.NO</th>
                <th className="py-3 px-4 min-w-[200px]">INSTRUMENT NAME</th>
                <th className="py-3 px-3 min-w-[130px]">MAKER</th>
                <th className="py-3 px-3 min-w-[110px] text-center">CODE</th>
                <th className="py-3 px-3 min-w-[150px]">CURRENT CONDITION</th>
                <th className="py-3 px-4 min-w-[220px]">MAINTENANCE LOG NOTES</th>
                <th className="py-3 px-3 min-w-[160px] text-center">OVERRIDE STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0a1630]/10">
              {filtered.map((inst) => {
                const isWorking = inst.condition === 'Working';
                return (
                  <tr
                    key={inst.sNo}
                    className={`hover:bg-[#f8f9fa] transition-colors ${
                      !isWorking ? 'bg-[#FDF1F0]/40' : ''
                    }`}
                  >
                    <td className="py-3 px-3 text-center font-mono-code font-bold text-[#0a1630]/60">
                      {String(inst.sNo).padStart(2, '0')}
                    </td>

                    <td className="py-3 px-4 font-satoshi font-bold text-sm text-[#0a1630]">
                      {inst.name}
                    </td>

                    <td className="py-3 px-3 text-[#0a1630]/70">
                      {inst.company}
                    </td>

                    <td className="py-3 px-3 text-center font-mono-code">
                      {inst.productCode !== 'N/A' ? (
                        <span className="font-bold bg-[#0a1630] text-[#3d7fd6] px-2 py-0.5 rounded text-[10px]">
                          {inst.productCode}
                        </span>
                      ) : (
                        <span className="text-[#0a1630]/40">N/A</span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      {isWorking ? (
                        <span className="inline-flex items-center gap-1.5 text-[#009767] font-mono-code font-bold uppercase text-[11px] bg-[#ecfdf5] px-2.5 py-1 rounded-md">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Working
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#c0202a] font-mono-code font-bold uppercase text-[11px] bg-[#FDF1F0] px-2.5 py-1 rounded-md">
                          <AlertTriangle className="w-3.5 h-3.5" /> Not Working
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-[11px] text-[#0a1630]/70">
                      {inst.maintenanceDate ? (
                        <div>
                          <span className="font-mono-code font-bold text-[#c0202a]">Since: {inst.maintenanceDate}</span>
                          <span className="block italic truncate text-neutral-500">{inst.maintenanceReason}</span>
                        </div>
                      ) : (
                        <span className="text-neutral-400 font-mono-code">Normal operation; zero faults.</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => handleQuickToggle(inst)}
                        className={`w-full py-1.5 px-3 text-[11px] font-anton uppercase tracking-wider rounded-xl transition-all shadow-xs ${
                          isWorking
                            ? 'bg-[#FDF1F0] text-[#c0202a] border border-[#c0202a]/30 hover:bg-[#c0202a] hover:text-white'
                            : 'bg-[#ecfdf5] text-[#009767] border border-[#009767]/30 hover:bg-[#009767] hover:text-white'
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-satoshi animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-2xl border-2 border-[#0a1630] shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#d3dde8] pb-4 mb-4">
              <div>
                <span className="text-[10px] font-mono-code uppercase font-bold text-[#c0202a] tracking-wider block">
                  SAFETY OVERRIDE ACTION
                </span>
                <h3 className="font-anton text-2xl uppercase text-[#0a1630]">
                  Record Maintenance Breakdown
                </h3>
              </div>
              <button
                onClick={() => setEditingInstrument(null)}
                className="p-1.5 border border-[#d3dde8] rounded-lg hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5 text-[#0a1630]" />
              </button>
            </div>

            <p className="text-xs text-[#0a1630]/70 mb-5">
              Apparatus: <strong className="text-[#0a1630] font-satoshi font-bold text-sm">{editingInstrument.name}</strong> ({editingInstrument.company})
            </p>

            <div className="space-y-4 text-xs font-satoshi">
              <div>
                <label className="block uppercase font-bold mb-1.5 text-[#0a1630] font-mono-code">
                  Downtime Inception Date:
                </label>
                <input
                  type="text"
                  value={maintenanceDateInput}
                  onChange={(e) => setMaintenanceDateInput(e.target.value)}
                  placeholder="DD-MM-YYYY (e.g. 27-11-2026)"
                  className="w-full px-4 py-2.5 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl text-sm font-satoshi focus:outline-none focus:border-[#0a1630]"
                />
              </div>

              <div>
                <label className="block uppercase font-bold mb-1.5 text-[#0a1630] font-mono-code">
                  Fault Diagnosis / Maintenance Reason:
                </label>
                <textarea
                  rows={3}
                  value={maintenanceReasonInput}
                  onChange={(e) => setMaintenanceReasonInput(e.target.value)}
                  placeholder="Describe technical issue, required parts, or service ticket number..."
                  className="w-full px-4 py-2.5 bg-[#f8f9fa] border border-[#d3dde8] rounded-xl text-sm font-satoshi focus:outline-none focus:border-[#0a1630]"
                />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#d3dde8] flex items-center justify-end gap-2.5">
              <button
                onClick={() => setEditingInstrument(null)}
                className="px-4 py-2.5 border border-[#d3dde8] rounded-xl bg-white text-xs font-anton uppercase tracking-wider hover:bg-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCondition}
                className="px-5 py-2.5 bg-[#c0202a] text-white rounded-xl text-xs font-anton uppercase tracking-wider hover:bg-red-700 transition-colors shadow-xs"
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

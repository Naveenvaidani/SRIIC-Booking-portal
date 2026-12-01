/**
 * Date utilities for the strict 24-Hour Day-Prior Booking Policy
 * Policy: "Tomorrow = Today + 1 Day". Only slots for Tomorrow can be reserved.
 */

export function toDateStringYYYYMMDD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTomorrow(baseDate: Date = new Date()): Date {
  const tomorrow = new Date(baseDate);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow;
}

export function getTomorrowDateStr(baseDate: Date = new Date()): string {
  return toDateStringYYYYMMDD(getTomorrow(baseDate));
}

export function getTodayDateStr(baseDate: Date = new Date()): string {
  return toDateStringYYYYMMDD(baseDate);
}

export function formatEditorialDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseDateString(date) : date;
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatEditorialDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? parseDateString(date) : date;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
}

export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isStrictlyTomorrow(candidateDateStr: string, baseDate: Date = new Date()): boolean {
  return candidateDateStr === getTomorrowDateStr(baseDate);
}

export function formatLiveClock(date: Date): { timeStr: string; dateStr: string; dayStr: string } {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}:${seconds} IST`;

  const dateStr = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();

  const dayStr = date.toLocaleDateString('en-GB', { weekday: 'long' }).toUpperCase();

  return { timeStr, dateStr, dayStr };
}

export const MAX_CUSTOM_DAILY_MINUTES = 180; // 3 hours max per day
export const FACILITY_OPEN_MINUTES = 9 * 60; // 09:00
export const FACILITY_CLOSE_MINUTES = 18 * 60; // 18:00

/**
 * Parse a time label such as "09:00 – 11:00" or "10:30 - 13:00" into minutes from midnight.
 */
export function parseSlotTimeRange(slotLabel?: string): { startMinutes: number; endMinutes: number } | null {
  if (!slotLabel) return null;
  const match = slotLabel.match(/(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const startMinutes = Number(match[1]) * 60 + Number(match[2]);
  const endMinutes = Number(match[3]) * 60 + Number(match[4]);
  if (isNaN(startMinutes) || isNaN(endMinutes)) return null;
  return { startMinutes, endMinutes };
}

/**
 * Compute slot duration in minutes (falls back to 120 mins for standard 2-hr blocks).
 */
export function getSlotDurationMinutes(slotLabel?: string): number {
  const parsed = parseSlotTimeRange(slotLabel);
  if (!parsed || parsed.endMinutes <= parsed.startMinutes) return 120;
  return parsed.endMinutes - parsed.startMinutes;
}

/**
 * Check whether two time ranges overlap: [startA, endA) vs [startB, endB).
 */
export function doSlotLabelsOverlap(labelA?: string, labelB?: string): boolean {
  const a = parseSlotTimeRange(labelA);
  const b = parseSlotTimeRange(labelB);
  if (!a || !b) return false;
  return a.startMinutes < b.endMinutes && a.endMinutes > b.startMinutes;
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const m = String(totalMinutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function generateBookingReference(instrumentId: number, slotId: string): string {
  const year = new Date().getFullYear();
  const randomHex = Math.floor(1000 + Math.random() * 9000);
  const slotNum = slotId === 'custom' ? 'CS' : slotId.replace('slot-', 'S');
  return `SRIIF-${year}-${String(instrumentId).padStart(2, '0')}${slotNum}-${randomHex}`;
}

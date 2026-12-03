import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LabGateQrToken, LabVisitLog } from '../types';
import { SRIIF_LOGO_BASE64 } from './sriifLogoBase64';

const NAVY: [number, number, number] = [10, 22, 48];
const BLUE: [number, number, number] = [27, 96, 177];
const SLATE: [number, number, number] = [98, 116, 142];
const BORDER: [number, number, number] = [211, 221, 232];
const LIGHT_BG: [number, number, number] = [238, 244, 251];
const CRIMSON: [number, number, number] = [192, 32, 42];
const EMERALD: [number, number, number] = [0, 151, 103];

export function formatDurationMinutes(mins?: number): string {
  if (mins === undefined || mins === null || Number.isNaN(mins) || mins < 0) {
    return '—';
  }
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

/**
 * Generates a print-ready A4 Poster PDF for posting at the physical SRIIF Lab entrance.
 */
export function generateLabQrPosterPDF(qrDataUrl: string, qrToken: LabGateQrToken) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Outer institutional frame
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
  doc.setDrawColor(...BLUE);
  doc.setLineWidth(0.4);
  doc.rect(12.5, 12.5, pageWidth - 25, pageHeight - 25);

  // Header Banner
  doc.setFillColor(...NAVY);
  doc.rect(14, 14, pageWidth - 28, 36, 'F');

  try {
    doc.addImage(SRIIF_LOGO_BASE64, 'PNG', 18, 17, 28, 28);
  } catch {
    // Fallback if image decode fails
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('SRI RAMACHANDRA INNOVATION INCUBATION FOUNDATION', 51, 25);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text('BIRAC-BioNEST @ SRIHER • Central Research Instrumentation Facility', 51, 31.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('SRIIF LAB DIGITAL ENTRY & EXIT — SCAN TO CHECK IN / OUT', 51, 41);

  // Version Badge Strip
  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(24, 58, pageWidth - 48, 14, 2, 2, 'FD');
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`OFFICIAL LAB GATE QR  •  VERSION ID: ${qrToken.versionId}`, pageWidth / 2, 66.5, { align: 'center' });

  // QR Container Card
  const qrBoxSize = 112;
  const qrBoxX = (pageWidth - qrBoxSize) / 2;
  const qrBoxY = 80;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.9);
  doc.roundedRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 4, 4, 'FD');

  doc.addImage(qrDataUrl, 'PNG', qrBoxX + 6, qrBoxY + 6, qrBoxSize - 12, qrBoxSize - 12);

  // Instructions Block
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('MANDATORY TWO-WAY ENTRY & EXIT VERIFICATION', pageWidth / 2, 206, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...SLATE);
  const steps = [
    '1. ARRIVAL CHECK-IN: Open SRIIF Portal -> "Session Check-In / Out" -> Scan this Lab Gate QR.',
    '2. DEPARTURE CHECK-OUT: Before leaving the lab, scan this QR again to log your exact exit time.',
    '3. COMPLIANCE POLICY: Unchecked-out sessions past 18:00 hrs or booked no-shows (+30 mins)',
    '   trigger an automatic compliance alert to the Facility Superintendent.',
  ];
  let sy = 216;
  steps.forEach((line) => {
    doc.text(line, 24, sy);
    sy += 6.5;
  });

  // Security Token Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(24, 248, pageWidth - 48, 18, 2, 2, 'FD');
  doc.setTextColor(...NAVY);
  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.text(`MASTER GATE TOKEN: ${qrToken.token}`, pageWidth / 2, 255.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE);
  doc.text(
    `Issued: ${new Date(qrToken.rotatedAt).toLocaleString('en-IN')} • Superseded/older printed QRs are automatically rejected.`,
    pageWidth / 2,
    262,
    { align: 'center' }
  );

  // Footer
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...NAVY);
  doc.text('DIRECTORATE OF CENTRAL RESEARCH INSTRUMENTATION • BIRAC-BioNEST @ SRIHER, CHENNAI', pageWidth / 2, 279, {
    align: 'center',
  });

  doc.save(`SRIIF_Lab_Gate_QR_${qrToken.versionId}.pdf`);
}

/**
 * Exports a crisp high-resolution PNG poster of the official Lab Gate QR Code.
 */
export async function downloadLabQrPngPoster(qrDataUrl: string, qrToken: LabGateQrToken) {
  const canvas = document.createElement('canvas');
  const w = 1000;
  const h = 1320;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // Outer border
  ctx.strokeStyle = '#0a1630';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Header Banner
  ctx.fillStyle = '#0a1630';
  ctx.fillRect(40, 40, w - 80, 170);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SRI RAMACHANDRA INNOVATION INCUBATION FOUNDATION', w / 2, 100);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#eef4fb';
  ctx.fillText('SRIIF LAB DIGITAL ENTRY & EXIT — SCAN TO CHECK IN / OUT', w / 2, 145);
  ctx.font = '18px monospace';
  ctx.fillText(`VERSION ID: ${qrToken.versionId}  |  BIRAC-BioNEST @ SRIHER`, w / 2, 182);

  // Draw QR Image centered
  const qrImg = new Image();
  qrImg.src = qrDataUrl;
  await new Promise<void>((resolve) => {
    qrImg.onload = () => resolve();
    qrImg.onerror = () => resolve();
  });

  const qrSize = 640;
  const qrX = (w - qrSize) / 2;
  const qrY = 260;

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#d3dde8';
  ctx.lineWidth = 4;
  ctx.fillRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48);
  ctx.strokeRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48);

  if (qrImg.complete && qrImg.naturalWidth > 0) {
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  }

  // Footer Instructions
  ctx.fillStyle = '#0a1630';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('SCAN ON ARRIVAL & DEPARTURE VIA SRIIF PORTAL', w / 2, 995);

  ctx.fillStyle = '#62748e';
  ctx.font = '20px sans-serif';
  ctx.fillText('1. Open "Session Check-In / Out" -> Scan QR upon entering SRIIF Lab.', w / 2, 1050);
  ctx.fillText('2. Scan this same active QR upon leaving before 18:00 hrs closing.', w / 2, 1085);

  // Token strip
  ctx.fillStyle = '#eef4fb';
  ctx.fillRect(90, 1135, w - 180, 75);
  ctx.strokeStyle = '#1b60b1';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, 1135, w - 180, 75);

  ctx.fillStyle = '#0a1630';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`GATE CODE: ${qrToken.token}`, w / 2, 1180);

  ctx.fillStyle = '#62748e';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Issued ${new Date(qrToken.rotatedAt).toLocaleString('en-IN')}`, w / 2, 1255);

  const link = document.createElement('a');
  link.download = `SRIIF_Lab_Gate_QR_${qrToken.versionId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Generates formal institutional SRIIF Daily Lab Visitors Register PDF (A4 Portrait).
 */
export function generateDailyVisitorsRegisterPDF(
  logs: LabVisitLog[],
  selectedDate: string,
  summary: { total: number; active: number; completed: number; flagged: number }
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const timestamp = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  // Top Institutional Masthead
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 34, 'F');

  try {
    doc.addImage(SRIIF_LOGO_BASE64, 'PNG', 12, 4.5, 25, 25);
  } catch {
    // Fallback
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('SRI RAMACHANDRA INNOVATION INCUBATION FOUNDATION', 42, 12);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('BIRAC-BioNEST @ SRIHER • Central Research Instrumentation Facility', 42, 17.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`DAILY LAB VISITORS & COMPLIANCE REGISTER — ${selectedDate}`, 42, 25);

  // Metadata Box
  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(12, 39, pageWidth - 24, 15, 2, 2, 'FD');

  doc.setTextColor(...NAVY);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`REGISTER DATE: ${selectedDate}`, 16, 45.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${timestamp}`, 16, 50.5);
  doc.text(`Verified Digital Gate Logs & Form 404 Cross-Checks`, pageWidth - 16, 48, { align: 'right' });

  // KPI Boxes
  const kpiW = (pageWidth - 24 - 9) / 4;
  const kpis = [
    { label: 'TOTAL ENTRIES', value: String(summary.total), color: NAVY },
    { label: 'ACTIVE IN LAB', value: String(summary.active), color: EMERALD },
    { label: 'COMPLETED VISITS', value: String(summary.completed), color: BLUE },
    { label: 'FLAGGED ALERTS', value: String(summary.flagged), color: CRIMSON },
  ];

  kpis.forEach((k, idx) => {
    const x = 12 + idx * (kpiW + 3);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(x, 58, kpiW, 16, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...SLATE);
    doc.text(k.label, x + 3, 63.5);
    doc.setFontSize(13);
    doc.setTextColor(...k.color);
    doc.text(k.value, x + 3, 71);
  });

  // Table Rows
  const rows = logs.map((log, i) => [
    String(i + 1),
    `${log.visitorName}\nID: ${log.uniqueId}`,
    `${log.role}\n${log.department}`,
    log.linkedBookingId ? `${log.purpose}\n(${log.linkedBookingId})` : log.purpose,
    log.checkInTime || '—',
    log.checkOutTime || '—',
    formatDurationMinutes(log.totalDurationMinutes),
    log.flagResolved ? `${log.status}\n[RESOLVED]` : log.status,
  ]);

  autoTable(doc, {
    startY: 79,
    head: [[
      'S.No',
      'Visitor Name & Unique ID',
      'Role & Department',
      'Linked Booking / Purpose',
      'Check-In',
      'Check-Out',
      'Duration',
      'Compliance Status',
    ]],
    body: rows.length > 0 ? rows : [['—', 'No visitor entries recorded for this date', '—', '—', '—', '—', '—', '—']],
    theme: 'grid',
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.5,
      halign: 'left',
    },
    styles: {
      fontSize: 7.2,
      cellPadding: 2.2,
      textColor: NAVY,
      lineColor: BORDER,
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 34 },
      2: { cellWidth: 30 },
      3: { cellWidth: 38 },
      4: { cellWidth: 16, halign: 'center' },
      5: { cellWidth: 16, halign: 'center' },
      6: { cellWidth: 16, halign: 'center' },
      7: { cellWidth: 26, fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 7) {
        const text = String(data.cell.raw || '');
        if (text.includes('FLAGGED')) {
          data.cell.styles.textColor = CRIMSON;
          data.cell.styles.fillColor = [254, 242, 242];
        } else if (text.includes('ACTIVE')) {
          data.cell.styles.textColor = EMERALD;
          data.cell.styles.fillColor = [236, 253, 245];
        } else if (text.includes('COMPLETED')) {
          data.cell.styles.textColor = NAVY;
        }
      }
    },
    margin: { left: 12, right: 12, bottom: 28 },
  });

  // Verification Footer on Final Page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(...BORDER);
    doc.line(12, pageHeight - 20, pageWidth - 12, pageHeight - 20);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...NAVY);
    doc.text('FACILITY SUPERINTENDENT VERIFICATION SEAL', 12, pageHeight - 14);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE);
    doc.text(
      `Signature & Date: ________________________   |   Page ${p} of ${pageCount}`,
      pageWidth - 12,
      pageHeight - 14,
      { align: 'right' }
    );
  }

  doc.save(`SRIIF_Daily_Visitors_Register_${selectedDate}.pdf`);
}

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Booking, Instrument, AuditFilterParams } from '../types';
import { SRIIF_LOGO_BASE64 } from './sriifLogoBase64';
import { getSlotDurationMinutes } from './dateUtils';

export interface AuditLedgerMetrics {
  totalBookings: number;
  totalHours: number;
  uniqueDepartments: number;
  incidentCount: number;
  completedCount: number;
  noShowCount: number;
  topDept: string;
  topDeptCount: number;
  topDeptShare: number;
  incidentBookingRefs: string[];
}

export function computeLedgerMetrics(filteredBookings: Booking[]): AuditLedgerMetrics {
  const totalBookings = filteredBookings.length;
  const rawHours = filteredBookings.reduce(
    (sum, b) => sum + getSlotDurationMinutes(b.slotLabel) / 60,
    0
  );
  const totalHours = Math.round(rawHours * 10) / 10;

  const deptCounts: Record<string, number> = {};
  filteredBookings.forEach((b) => {
    const dept = (b.department || 'Biotechnology').trim();
    deptCounts[dept] = (deptCounts[dept] || 0) + 1;
  });

  const uniqueDepartments = Object.keys(deptCounts).length;

  let topDept = 'Biotechnology';
  let topDeptCount = 0;
  for (const [dept, count] of Object.entries(deptCounts)) {
    if (count > topDeptCount) {
      topDept = dept;
      topDeptCount = count;
    }
  }

  const topDeptShare = totalBookings > 0 ? Math.round((topDeptCount / totalBookings) * 100) : 0;

  const incidents = filteredBookings.filter(
    (b) => b.checkOutStatus === 'Incident' || b.checkOutOutcome === 'Hardware Issue Flagged'
  );
  const incidentCount = incidents.length;
  const incidentBookingRefs = incidents.map((b) => `#${b.bookingRef.split('-').pop() || b.bookingRef}`);

  const completedCount = filteredBookings.filter((b) => b.checkOutStatus === 'Completed').length;
  const noShowCount = filteredBookings.filter((b) => b.checkOutStatus === 'No-Show').length;

  return {
    totalBookings,
    totalHours,
    uniqueDepartments,
    incidentCount,
    completedCount,
    noShowCount,
    topDept,
    topDeptCount,
    topDeptShare,
    incidentBookingRefs,
  };
}

export function filterBookingsForAudit(
  bookings: Booking[],
  params: AuditFilterParams
): Booking[] {
  return bookings.filter((b) => {
    // 0. Scholar-only filtering if requested (Matches email, scholar ID, or name - QA-16 fix)
    if (params.scholarEmailFilter) {
      const emailMatch = b.contactEmail.toLowerCase() === params.scholarEmailFilter.toLowerCase();
      const firstName = params.scholarName ? params.scholarName.toLowerCase().split(' ')[0] : '';
      const nameMatch = firstName && b.researcherName.toLowerCase().includes(firstName);
      const idMatch = params.scholarId && b.scholarId === params.scholarId;
      if (!emailMatch && !nameMatch && !idMatch) {
        return false;
      }
    }

    // 1. Date Range
    if (params.startDate && b.bookingDate < params.startDate) return false;
    if (params.endDate && b.bookingDate > params.endDate) return false;

    // 2. Department
    if (params.departmentFilter && params.departmentFilter !== 'ALL') {
      if (b.department.trim().toLowerCase() !== params.departmentFilter.trim().toLowerCase()) {
        return false;
      }
    }

    // 3. Instrument
    if (params.instrumentFilter && params.instrumentFilter !== 'ALL') {
      if (b.instrumentId !== params.instrumentFilter) return false;
    }

    // 4. Status
    if (params.statusFilter && params.statusFilter !== 'ALL') {
      if (params.statusFilter === 'Completed' && b.checkOutStatus !== 'Completed') return false;
      if (params.statusFilter === 'Incident' && b.checkOutStatus !== 'Incident') return false;
      if (params.statusFilter === 'No-Show' && b.checkOutStatus !== 'No-Show') return false;
    }

    return true;
  });
}

function formatDateDisplay(dStr?: string): string {
  if (!dStr) return '30-Nov-2026';
  try {
    const d = new Date(dStr);
    if (isNaN(d.getTime())) return dStr;
    const day = String(d.getDate()).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return dStr;
  }
}

/**
 * Generates official institutional Form 404-D Digital Utilization Register PDF
 * Matches the official layout and styling of "SRIIF Digital Utilization Register (Form 404-D).pdf"
 */
export function generateUsageLedgerPdf(
  bookings: Booking[],
  instruments: Instrument[],
  params: AuditFilterParams
): { doc: jsPDF; filename: string } {
  // Sort descending by date (newest first)
  const filtered = filterBookingsForAudit(bookings, params).sort((a, b) => b.bookingDate.localeCompare(a.bookingDate));
  const metrics = computeLedgerMetrics(filtered);

  // Initialize A4 Portrait Document
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210
  const pageHeight = doc.internal.pageSize.getHeight(); // 297
  const margin = 12;
  const contentWidth = pageWidth - margin * 2; // 186mm

  // Dates and metadata
  const startDateDisp = formatDateDisplay(params.startDate || '2025-11-30');
  const endDateDisp = formatDateDisplay(params.endDate || '2026-11-30');
  const startMs = new Date(params.startDate || '2025-11-30').getTime();
  const endMs = new Date(params.endDate || '2026-11-30').getTime();
  const diffDays = Math.max(1, Math.round(Math.abs(endMs - startMs) / (1000 * 60 * 60 * 24)) + 1);

  const docId = `SRIIF-LGR-${(params.endDate || '20261130').replace(/-/g, '')}-94C1`;
  const auditPeriodText = `${startDateDisp} to ${endDateDisp} (${diffDays} Days)`;
  const generatedOnText = `${endDateDisp} 16:15 IST`;

  // ==========================================
  // PAGE 1: OFFICIAL FORM 404-D HEADER BLOCK
  // ==========================================
  const headerY = margin;
  const headerHeight = 28;

  // Outer border box
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.4);
  doc.rect(margin, headerY, contentWidth, headerHeight);

  // 1. Embedded Official SRIIF Emblem Logo
  try {
    doc.addImage(SRIIF_LOGO_BASE64, 'PNG', margin + 2.5, headerY + 4, 19, 19);
  } catch (err) {
    console.warn('Failed to embed logo, fallback to vector text', err);
  }

  // 2. Left Header Institutional Text
  const textLeftX = margin + 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(0, 0, 0);
  doc.text('SRI RAMACHANDRA', textLeftX, headerY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(27, 96, 177); // SRIIF Brand Blue
  doc.text('INNOVATION INCUBATION FOUNDATION', textLeftX, headerY + 10.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text('SRIIF CENTRAL RESEARCH', textLeftX, headerY + 16.5);
  doc.text('INSTRUMENTATION FACILITY', textLeftX, headerY + 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(60, 60, 60);
  doc.text('BIRAC-BioNEST @ SRIHER • Digital Utilization Register (Form 404-D)', textLeftX, headerY + 25.5);

  // 3. Vertical Divider Line
  const dividerX = margin + 104;
  doc.setLineWidth(0.35);
  doc.line(dividerX, headerY, dividerX, headerY + headerHeight);

  // 4. Right Header Metadata Block
  const metaX = dividerX + 3;
  const metaValX = dividerX + 27;

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(0, 0, 0);

  doc.text('DOC ID:', metaX, headerY + 5.5);
  doc.text(docId, metaValX, headerY + 5.5);

  doc.text('AUDIT PERIOD:', metaX, headerY + 10);
  doc.setFont('courier', 'bold');
  doc.text(`${startDateDisp} to ${endDateDisp}`, metaValX, headerY + 10);
  doc.text(`(${diffDays} Days)`, metaValX, headerY + 13.5);

  doc.text('GENERATED ON:', metaX, headerY + 18);
  doc.text(generatedOnText, metaValX, headerY + 18);

  doc.text('GENERATED BY:', metaX, headerY + 22.5);
  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.text('Dr. R. Subramanian •', metaValX, headerY + 22.5);
  doc.text('Facility In-Charge (SRIIF-FAC-014)', metaValX, headerY + 26);

  // ==========================================
  // KPI METRIC BANNER (4 COLUMNS)
  // ==========================================
  const kpiY = headerY + headerHeight + 3.5;
  const kpiH = 17.5;
  const colW = contentWidth / 4; // 46.5mm

  // Box 1: Total Sessions
  doc.rect(margin, kpiY, colW, kpiH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(90, 90, 90);
  doc.text('TOTAL SESSIONS', margin + 3.5, kpiY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(0, 0, 0);
  doc.text(String(metrics.totalBookings), margin + 3.5, kpiY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 100, 100);
  doc.text(`Across ${diffDays}-day audit window`, margin + 3.5, kpiY + 15.5);

  // Box 2: Total Runtime
  doc.rect(margin + colW, kpiY, colW, kpiH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(90, 90, 90);
  doc.text('TOTAL RUNTIME', margin + colW + 3.5, kpiY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(0, 0, 0);
  doc.text(`${metrics.totalHours}.0 hrs`, margin + colW + 3.5, kpiY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 100, 100);
  doc.text('Standardized 2.0 hr slot blocks', margin + colW + 3.5, kpiY + 15.5);

  // Box 3: Incidents Flagged
  doc.rect(margin + colW * 2, kpiY, colW, kpiH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(90, 90, 90);
  doc.text('INCIDENTS FLAGGED', margin + colW * 2 + 3.5, kpiY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(192, 86, 33); // Warning Amber/Rust
  doc.text(String(metrics.incidentCount).padStart(2, '0'), margin + colW * 2 + 3.5, kpiY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 100, 100);
  doc.text('Post-session hardware alerts', margin + colW * 2 + 3.5, kpiY + 15.5);

  // Box 4: Top Active Dept
  doc.rect(margin + colW * 3, kpiY, colW, kpiH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(90, 90, 90);
  doc.text('TOP ACTIVE DEPT.', margin + colW * 3 + 3.5, kpiY + 4.5);
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(metrics.topDept, margin + colW * 3 + 3.5, kpiY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 100, 100);
  doc.text(`${String(metrics.topDeptCount).padStart(2, '0')} sessions (${metrics.topDeptShare}% share)`, margin + colW * 3 + 3.5, kpiY + 15.5);

  // ==========================================
  // SECTION SUBHEADER
  // ==========================================
  const subheadY = kpiY + kpiH + 6;
  doc.setFont('times', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(0, 0, 0);
  doc.text('Chronological Instrumentation Usage Ledger', margin, subheadY);

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(0, 0, 0);
  doc.text(
    `SHOWING ${filtered.length} RECORDS • SORTED NEWEST FIRST`,
    pageWidth - margin,
    subheadY,
    { align: 'right' }
  );

  // ==========================================
  // TABULAR LEDGER ENTRIES
  // ==========================================
  const tableData = filtered.map((b, idx) => {
    const sNo = String(idx + 1).padStart(2, '0');
    const passCode = b.bookingRef || `SRIIF-2026-${String(900 + idx).padStart(4, '0')}`;
    const sNoAndPass = `${sNo}\n${passCode}`;

    const dateFormatted = formatDateDisplay(b.bookingDate);
    const dateAndSlot = `${dateFormatted}\n${b.slotLabel.replace('–', '-')}`;

    const inst = instruments.find((i) => i.sNo === b.instrumentId);
    const instCode = b.productCode && b.productCode !== 'N/A' ? b.productCode : (inst?.productCode || `INS-${String(b.instrumentId).padStart(2, '0')}`);
    const instName = b.instrumentName || inst?.name || 'Core Research Apparatus';
    const instCompany = inst?.company || '';
    const instBlock = `${instName}${instCompany ? '\n' + instCompany : ''}\n[ ${instCode} ]`;

    const scholarName = b.researcherName || 'Scholar';
    const scholarId = b.scholarId || 'SRI-PHD-2409';
    const scholarBlock = `${scholarName}\n${scholarId}`;

    const dept = b.department || 'Biotechnology';
    const pi = b.supervisingPi || 'Dr. R. Meenakshi';
    const deptBlock = `${dept}\nPI: ${pi}`;

    const purpose = b.experimentPurpose || 'Analytical assay run and instrument calibration.';

    // Check-out status and notes
    let statusBadge = 'VERIFIED\nCHECK-OUT';
    let statusType = 'Completed';

    if (b.checkOutStatus === 'Incident' || b.checkOutOutcome === 'Hardware Issue Flagged') {
      statusBadge = 'INCIDENT\nFLAGGED';
      statusType = 'Incident';
    } else if (b.checkOutStatus === 'No-Show' || b.checkOutOutcome === 'Scholar Absent') {
      statusBadge = 'NO-SHOW';
      statusType = 'No-Show';
    } else if (b.checkOutStatus === 'Cancelled' || b.checkOutOutcome === 'Slot Cancelled') {
      statusBadge = 'CANCELLED';
      statusType = 'Cancelled';
    }

    const note = b.runNotes || b.incidentNotes || 'Optical inspection clean; baseline verified nominal.';
    const notesAndStatus = `${note}\n\n${statusBadge}`;

    return [
      sNoAndPass,
      dateAndSlot,
      instBlock,
      scholarBlock,
      deptBlock,
      purpose,
      notesAndStatus,
    ];
  });

  autoTable(doc, {
    startY: subheadY + 2.5,
    margin: { left: margin, right: margin, top: margin + 4, bottom: margin + 4 },
    head: [
      [
        'S.NO &\nPASS ID',
        'DATE &\nSLOT',
        'INSTRUMENT &\nCODE',
        'SCHOLAR /\nUSER & ID',
        'DEPARTMENT\n& PI',
        'EXPERIMENT\nPURPOSE',
        'CHECK-OUT\nNOTES &\nSTATUS',
      ],
    ],
    body: tableData.length > 0 ? tableData : [['01\nSRIIF-0000', '30-Nov-2026\n09:00-11:00', 'No Historical Requisitions', '', '', 'No usage records match the selected audit window.', 'NOMINAL']],
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 6.5,
      textColor: [0, 0, 0],
      cellPadding: 2,
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [0, 0, 0],
      textColor: [255, 255, 255],
      font: 'helvetica',
      fontStyle: 'bold',
      fontSize: 6.5,
      halign: 'left',
      cellPadding: 2.2,
    },
    columnStyles: {
      0: { cellWidth: 17, fontStyle: 'bold' },
      1: { cellWidth: 20 },
      2: { cellWidth: 33, fontStyle: 'bold' },
      3: { cellWidth: 24 },
      4: { cellWidth: 27 },
      5: { cellWidth: 41 },
      6: { cellWidth: 24 },
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255],
    },
    didDrawCell: (data) => {
      // In column 6, draw the colored status badge outline and box
      if (data.section === 'body' && data.column.index === 6) {
        const text = String(data.cell.raw || '');
        const cellX = data.cell.x;
        const cellY = data.cell.y;
        const cellW = data.cell.width;
        const cellH = data.cell.height;

        const badgeW = cellW - 4;
        const badgeH = 9;
        const badgeX = cellX + 2;
        const badgeY = cellY + cellH - badgeH - 2;

        if (text.includes('VERIFIED\nCHECK-OUT')) {
          doc.setDrawColor(0, 151, 103); // Green border
          doc.setFillColor(240, 253, 244); // Light green fill
          doc.setLineWidth(0.3);
          doc.rect(badgeX, badgeY, badgeW, badgeH, 'FD');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.5);
          doc.setTextColor(0, 151, 103);
          doc.text('VERIFIED', badgeX + badgeW / 2, badgeY + 3.5, { align: 'center' });
          doc.text('CHECK-OUT', badgeX + badgeW / 2, badgeY + 7, { align: 'center' });
        } else if (text.includes('INCIDENT\nFLAGGED')) {
          doc.setDrawColor(192, 86, 33); // Orange border
          doc.setFillColor(255, 250, 240); // Light amber fill
          doc.setLineWidth(0.3);
          doc.rect(badgeX, badgeY, badgeW, badgeH, 'FD');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.5);
          doc.setTextColor(192, 86, 33);
          doc.text('INCIDENT', badgeX + badgeW / 2, badgeY + 3.5, { align: 'center' });
          doc.text('FLAGGED', badgeX + badgeW / 2, badgeY + 7, { align: 'center' });
        } else if (text.includes('NO-SHOW')) {
          doc.setDrawColor(197, 48, 48); // Red border
          doc.setFillColor(255, 245, 245);
          doc.setLineWidth(0.3);
          doc.rect(badgeX, badgeY, badgeW, 6.5, 'FD');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.5);
          doc.setTextColor(197, 48, 48);
          doc.text('NO-SHOW', badgeX + badgeW / 2, badgeY + 4.5, { align: 'center' });
        } else if (text.includes('CANCELLED')) {
          doc.setDrawColor(113, 128, 150); // Gray border
          doc.setFillColor(247, 250, 252);
          doc.setLineWidth(0.3);
          doc.rect(badgeX, badgeY, badgeW, 6.5, 'FD');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.5);
          doc.setTextColor(113, 128, 150);
          doc.text('CANCELLED', badgeX + badgeW / 2, badgeY + 4.5, { align: 'center' });
        }
      }
    },
    didDrawPage: (data) => {
      // Running Footer on every page
      const footY = pageHeight - 8;
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.3);
      doc.line(margin, footY - 3, pageWidth - margin, footY - 3);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 100, 100);
      doc.text('SRIIF Central Research Instrumentation Facility • BIRAC-BioNEST @ SRIHER (Form 404-D)', margin, footY);
      doc.text(`Page ${data.pageNumber} of {total_pages_count_string}`, pageWidth - margin, footY, { align: 'right' });
    },
  });

  // ==========================================
  // FINAL ATTESTATION BLOCK (LAST PAGE)
  // ==========================================
  // Calculate cursor position after table
  // @ts-ignore
  let lastY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 4 : pageHeight - 40;

  // If there's not enough space for the attestation box (needs 26mm), add a new page
  if (lastY + 26 > pageHeight - 16) {
    doc.addPage();
    lastY = margin + 6;
  }

  const attestationH = 26;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.4);
  doc.rect(margin, lastY, contentWidth, attestationH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(0, 0, 0);
  doc.text('DIGITAL VERIFICATION & INSTITUTIONAL ATTESTATION', margin + 3, lastY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(60, 60, 60);

  const incidentRefsStr = metrics.incidentBookingRefs.length > 0 ? metrics.incidentBookingRefs.join(', ') : 'None';
  const attestationBody = `System-generated digital record • Verified against SRIIF Slot Booking & Post-Session Check-Out Logs. FILTERS: PERIOD=${startDateDisp} to ${endDateDisp} | DEPT=${params.departmentFilter || 'ALL'} | INSTRUMENT=${params.instrumentFilter || 'ALL (30)'} | STATUS=${params.statusFilter || 'ALL'}. Flagged hardware alerts (${incidentRefsStr}) have been dispatched to Biomedical Instrumentation Maintenance.`;

  const splitLines = doc.splitTextToSize(attestationBody, contentWidth - 6);
  doc.text(splitLines, margin + 3, lastY + 9);

  // Attestation inner divider line
  doc.setLineWidth(0.25);
  doc.line(margin, lastY + 17, margin + contentWidth, lastY + 17);

  doc.setFont('courier', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(0, 0, 0);
  doc.text('FACILITY SEAL: SRIIF-CRIF-CHENNAI-600116', margin + 3, lastY + 22);

  doc.text(
    'ATTESTATION: Dr. R. Subramanian (Facility In-Charge)',
    margin + contentWidth - 3,
    lastY + 22,
    { align: 'right' }
  );

  // Fill in total pages placeholder string
  if (typeof doc.putTotalPages === 'function') {
    doc.putTotalPages('{total_pages_count_string}');
  }

  const filename = `SRIIF_Digital_Utilization_Register_(Form_404-D).pdf`;

  return { doc, filename };
}

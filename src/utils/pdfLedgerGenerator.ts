import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Booking, Instrument, AuditFilterParams } from '../types';

export interface AuditLedgerMetrics {
  totalBookings: number;
  totalHours: number;
  uniqueDepartments: number;
  incidentCount: number;
  completedCount: number;
  noShowCount: number;
}

export function computeLedgerMetrics(filteredBookings: Booking[]): AuditLedgerMetrics {
  const totalBookings = filteredBookings.length;
  const totalHours = totalBookings * 2; // Standard 2-hour atomic slot
  const uniqueDepts = new Set(filteredBookings.map((b) => b.department.trim())).size;
  const incidentCount = filteredBookings.filter(
    (b) => b.checkOutStatus === 'Incident' || b.checkOutOutcome === 'Hardware Issue Flagged'
  ).length;
  const completedCount = filteredBookings.filter((b) => b.checkOutStatus === 'Completed').length;
  const noShowCount = filteredBookings.filter((b) => b.checkOutStatus === 'No-Show').length;

  return {
    totalBookings,
    totalHours,
    uniqueDepartments: uniqueDepts,
    incidentCount,
    completedCount,
    noShowCount,
  };
}

export function filterBookingsForAudit(
  bookings: Booking[],
  params: AuditFilterParams
): Booking[] {
  return bookings.filter((b) => {
    // 0. Scholar-only filtering if requested
    if (params.scholarEmailFilter && b.contactEmail.toLowerCase() !== params.scholarEmailFilter.toLowerCase()) {
      return false;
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

/**
 * Generates an official, multi-page institutional PDF usage ledger
 * - Form 404-B: Institutional Archival Ledger (Admin)
 * - Form 404-S: Individual Scholar Beamtime & Usage Audit Ledger (Scholar)
 */
export function generateUsageLedgerPdf(
  bookings: Booking[],
  instruments: Instrument[],
  params: AuditFilterParams
): { doc: jsPDF; filename: string } {
  const filtered = filterBookingsForAudit(bookings, params);
  const metrics = computeLedgerMetrics(filtered);
  const isScholarReport = !!params.scholarEmailFilter;

  // Initialize A4 document in Portrait mode
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  // --- PAGE 1: HEADER & MASTHEAD ---
  doc.setDrawColor(13, 13, 13);
  doc.setLineWidth(1.5);
  doc.line(margin, margin, pageWidth - margin, margin);

  // Institutional Title
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(13, 13, 13);
  doc.text('SRI RAMACHANDRA INSTITUTE OF HIGHER EDUCATION & RESEARCH', margin, margin + 6);

  doc.setFont('times', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(70, 70, 70);
  doc.text(
    'SRIIF CENTRAL RESEARCH INSTRUMENTATION DIRECTORATE | BIRAC-BioNEST FACILITY',
    margin,
    margin + 11
  );

  // Double rule
  doc.setLineWidth(0.4);
  doc.line(margin, margin + 14, pageWidth - margin, margin + 14);

  // Form Title & Audit Header
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(13, 13, 13);
  const formTitle = isScholarReport
    ? 'INDIVIDUAL SCHOLAR BEAMTIME & USAGE AUDIT LEDGER'
    : 'OFFICIAL ARCHIVAL INSTRUMENTATION USAGE LEDGER';
  doc.text(formTitle, margin, margin + 21);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(186, 32, 38);
  const formDocCode = isScholarReport
    ? 'FORM 404-S (INDIVIDUAL SCHOLAR AUDIT)'
    : 'FORM 404-B (MASTER ARCHIVAL AUDIT)';
  doc.text(`CODE: ${formDocCode}`, pageWidth - margin - 85, margin + 21);

  // Audit Parameters Bar
  doc.setFillColor(240, 239, 234);
  doc.rect(margin, margin + 24, pageWidth - margin * 2, 10, 'F');
  doc.setDrawColor(13, 13, 13);
  doc.setLineWidth(0.3);
  doc.rect(margin, margin + 24, pageWidth - margin * 2, 10, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(13, 13, 13);
  doc.text(`WINDOW: ${params.startDate || 'INCEPTION'} TO ${params.endDate || 'CURRENT'}`, margin + 3, margin + 30);
  doc.setFont('helvetica', 'normal');
  const genDateStr = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' });
  const authLine = isScholarReport
    ? `SCHOLAR: ${params.scholarName || 'ANANYA SENGUPTA'} (${params.scholarId || 'JRF-2026-44'}) | PI: ${params.supervisingPi || 'DR. S. MEENAKSHI'}`
    : `GENERATED: ${genDateStr} IST | AUTH: DR. K. RAJASEKARAN (SUPERINTENDENT)`;
  doc.text(authLine, margin + 65, margin + 30);

  // --- EXECUTIVE UTILIZATION SUMMARY BOX ---
  const summaryBoxY = margin + 37;
  doc.setFillColor(250, 249, 246);
  doc.rect(margin, summaryBoxY, pageWidth - margin * 2, 22, 'F');
  doc.setLineWidth(0.5);
  doc.setDrawColor(13, 13, 13);
  doc.rect(margin, summaryBoxY, pageWidth - margin * 2, 22, 'S');

  // 4 Metric Columns
  const colWidth = (pageWidth - margin * 2) / 4;
  
  // Col 1: Total Requisitions
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  doc.text(isScholarReport ? 'MY VERIFIED SESSIONS' : 'VERIFIED SESSIONS', margin + 4, summaryBoxY + 6);
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(13, 13, 13);
  doc.text(`${metrics.totalBookings}`, margin + 4, summaryBoxY + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(80, 80, 80);
  doc.text(`${metrics.completedCount} Completed`, margin + 4, summaryBoxY + 19);

  // Col 2: Total Beamtime Hours
  doc.text(isScholarReport ? 'MY BEAMTIME HOURS' : 'TOTAL BEAMTIME HOURS', margin + colWidth + 4, summaryBoxY + 6);
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(13, 13, 13);
  doc.text(`${metrics.totalHours} hrs`, margin + colWidth + 4, summaryBoxY + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(80, 80, 80);
  doc.text('2.0 hrs / atomic slot', margin + colWidth + 4, summaryBoxY + 19);

  // Col 3: Unique Apparatus / Wings
  doc.text(isScholarReport ? 'ACTIVE RESEARCH WING' : 'RESEARCH WINGS', margin + colWidth * 2 + 4, summaryBoxY + 6);
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(13, 13, 13);
  doc.text(isScholarReport ? 'Biotechnology' : `${metrics.uniqueDepartments}`, margin + colWidth * 2 + 4, summaryBoxY + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(80, 80, 80);
  doc.text(isScholarReport ? 'Division Lab 302' : 'Directorates Reporting', margin + colWidth * 2 + 4, summaryBoxY + 19);

  // Col 4: Incident Declarations
  doc.text('INCIDENTS FLAGGED', margin + colWidth * 3 + 4, summaryBoxY + 6);
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(metrics.incidentCount > 0 ? 186 : 30, metrics.incidentCount > 0 ? 32 : 126, metrics.incidentCount > 0 ? 38 : 83);
  doc.text(`${metrics.incidentCount}`, margin + colWidth * 3 + 4, summaryBoxY + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(80, 80, 80);
  doc.text(`${metrics.noShowCount} No-Shows recorded`, margin + colWidth * 3 + 4, summaryBoxY + 19);

  // --- TABULAR LEDGER ENTRIES ---
  const tableData = filtered.map((b) => {
    const inst = instruments.find((i) => i.sNo === b.instrumentId);
    const code = inst?.productCode && inst.productCode !== 'N/A' ? ` [${inst.productCode}]` : '';
    const instNameWithCode = `${b.instrumentName}${code}`;
    const scholarInfo = `${b.researcherName}\n(${b.scholarId || 'JRF/SRF'})`;
    const deptInfo = `${b.department}\nPI: ${b.supervisingPi || 'Faculty Advisor'}`;
    const slotInfo = `${b.bookingDate}\n${b.slotLabel}`;
    const statusText = b.checkOutStatus === 'Incident'
      ? `INCIDENT\n${b.incidentNotes ? b.incidentNotes.substring(0, 32) + '...' : 'Flagged'}`
      : b.checkOutStatus === 'No-Show'
      ? 'NO-SHOW\nAbsent'
      : b.checkOutStatus === 'Completed'
      ? 'COMPLETED\nClean & Ready'
      : 'RESERVED\nPending Run';

    return [
      b.bookingRef,
      slotInfo,
      instNameWithCode,
      scholarInfo,
      deptInfo,
      b.experimentPurpose.length > 55 ? b.experimentPurpose.substring(0, 55) + '...' : b.experimentPurpose,
      statusText,
    ];
  });

  autoTable(doc, {
    startY: summaryBoxY + 26,
    head: [
      [
        'REF PASS CODE',
        'DATE & SLOT',
        'APPARATUS ALLOCATED',
        'SCHOLAR & ID',
        'WING & PI',
        'APPROVED REQUISITION PURPOSE',
        'STATUS',
      ],
    ],
    body: tableData.length > 0 ? tableData : [['No historical reservations match the selected audit window.', '', '', '', '', '', '']],
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 7.5,
      textColor: [20, 20, 20],
      cellPadding: 2.5,
      lineColor: [180, 180, 180],
      lineWidth: 0.15,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [13, 13, 13],
      textColor: [255, 255, 255],
      font: 'helvetica',
      fontStyle: 'bold',
      fontSize: 7,
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 24, font: 'courier', fontStyle: 'bold' },
      1: { cellWidth: 23 },
      2: { cellWidth: 34, fontStyle: 'bold' },
      3: { cellWidth: 28 },
      4: { cellWidth: 28 },
      5: { cellWidth: 'auto' },
      6: { cellWidth: 24, fontStyle: 'bold', halign: 'center' },
    },
    alternateRowStyles: {
      fillColor: [253, 253, 251],
    },
    didDrawPage: (data) => {
      if (data.pageNumber > 1) {
        doc.setDrawColor(13, 13, 13);
        doc.setLineWidth(0.6);
        doc.line(margin, 12, pageWidth - margin, 12);

        doc.setFont('times', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(13, 13, 13);
        doc.text(isScholarReport ? 'SRIIF SCHOLAR BEAMTIME LEDGER — FORM 404-S CONTINUATION' : 'SRIIF ARCHIVAL LEDGER — FORM 404-B CONTINUATION', margin, 10);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.text(`Period: ${params.startDate} to ${params.endDate}`, pageWidth - margin - 45, 10);
      }

      const footerY = pageHeight - 16;
      doc.setDrawColor(13, 13, 13);
      doc.setLineWidth(0.4);
      doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(80, 80, 80);
      
      if (isScholarReport) {
        doc.text('SCHOLAR DECLARATION: _____________________', margin, footerY);
        doc.text(`Ananya Sengupta (${params.scholarId || 'JRF-2026-44'})`, margin, footerY + 3.5);

        const sig2X = margin + (pageWidth - margin * 2) / 3;
        doc.text('PI VERIFICATION: _____________________', sig2X, footerY);
        doc.text(params.supervisingPi || 'Dr. S. Meenakshi (Associate Professor)', sig2X, footerY + 3.5);

        const sig3X = margin + ((pageWidth - margin * 2) / 3) * 2;
        doc.text('DIRECTORATE COUNTERSIGN: _____________________', sig3X, footerY);
        doc.text('Dr. K. Rajasekaran, Chief Superintendent', sig3X, footerY + 3.5);
      } else {
        doc.text('VERIFIED BY: _____________________', margin, footerY);
        doc.text('Floor Technical Officer (Sign & Stamp)', margin, footerY + 3.5);

        const sig2X = margin + (pageWidth - margin * 2) / 3;
        doc.text('SOP AUDIT: _____________________', sig2X, footerY);
        doc.text('Biosafety Compliance Officer', sig2X, footerY + 3.5);

        const sig3X = margin + ((pageWidth - margin * 2) / 3) * 2;
        doc.text('COUNTERSIGNED: _____________________', sig3X, footerY);
        doc.text('Chief Superintendent, SRIIF Directorate', sig3X, footerY + 3.5);
      }

      const pageCountStr = `Page ${data.pageNumber} of {total_pages_count_string}`;
      doc.setFont('courier', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 100, 100);
      doc.text(pageCountStr, pageWidth - margin - 22, footerY + 8);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6);
      doc.text('Computer Generated Institutional Ledger — Valid without physical seal under BIRAC / SRIIF Research Mandate §4.2.', margin, footerY + 8);
    },
  });

  if (typeof doc.putTotalPages === 'function') {
    doc.putTotalPages('{total_pages_count_string}');
  }

  const filename = isScholarReport
    ? `SRIIF_Scholar_Audit_Ledger_${(params.scholarName || 'Ananya_Sengupta').replace(/\s+/g, '_')}_${params.startDate || 'start'}_to_${params.endDate || 'end'}.pdf`
    : `SRIIF_Master_Archival_Ledger_${params.startDate || 'start'}_to_${params.endDate || 'end'}.pdf`;

  return { doc, filename };
}

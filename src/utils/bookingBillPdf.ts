import type { MyBookingItem } from '../types/booking';
import {
  drawStayEaseBillLogo,
  STAYEASE_BRAND_NAME,
  STAYEASE_LOGO_RGB,
} from './billLogo';
import {
  type BillCustomerInfo,
  buildBillBreakdown,
  COMPOUNDING_NOTE,
  formatBillDate,
  formatBillDateTime,
  formatBillStatusLabel,
  formatBillSummaryLine,
  formatGuestGender,
  formatPdfInr,
  formatShortBillDate,
} from './bookingBill';

const NAVY: [number, number, number] = [15, 23, 42];
const MUTED: [number, number, number] = [71, 85, 105];
const BORDER: [number, number, number] = [226, 232, 240];
const SOFT_BG: [number, number, number] = [248, 250, 252];
const SUBHEAD_BG: [number, number, number] = [241, 245, 249];
const DANGER: [number, number, number] = [185, 28, 28];
const DANGER_BG: [number, number, number] = [254, 242, 242];
const SUCCESS: [number, number, number] = [4, 120, 87];
const SUCCESS_BG: [number, number, number] = [236, 253, 245];
const WARN_TEXT: [number, number, number] = [146, 64, 14];
const WARN_BG: [number, number, number] = [255, 251, 235];
const WARN_BORDER: [number, number, number] = [253, 230, 138];

type AutoTableRow = (
  | string
  | {
      content: string;
      colSpan?: number;
      styles?: Record<string, unknown>;
    }
)[];

/**
 * Dynamically imports jsPDF and jspdf-autotable only when generating a PDF.
 */
export async function buildBookingBillPdf(
  booking: MyBookingItem,
  customer?: BillCustomerInfo | null,
) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const autoTable =
    typeof autoTableModule.default === 'function'
      ? autoTableModule.default
      : (autoTableModule as unknown as { autoTable: typeof autoTableModule.default })
          .autoTable;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    putOnlyUsedFonts: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;
  const footerReserve = 16;
  const statusUpper = (booking.bookingStatus ?? '').toUpperCase();
  const isCancelled = statusUpper === 'CANCELLED';

  function ensureSpace(neededMm: number, currentY: number): number {
    if (currentY + neededMm > pageHeight - footerReserve) {
      doc.addPage();
      return 16;
    }
    return currentY;
  }

  function drawSectionHeading(title: string, y: number): number {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...STAYEASE_LOGO_RGB);
    doc.text(title.toUpperCase(), margin, y);
    return y + 3.2;
  }

  let cursorY = 11;

  // ── 1. HEADER: logo, StayEase, "Booking Bill", booking #, booked date & status ──
  drawStayEaseBillLogo(doc, margin, cursorY, 11.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...NAVY);
  doc.text(STAYEASE_BRAND_NAME, margin + 15, cursorY + 5.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text('Booking Bill', margin + 15, cursorY + 10.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text(`Booking #${booking.id}`, pageWidth - margin, cursorY + 4.5, {
    align: 'right',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  if (booking.createdAt) {
    doc.text(
      `Booked ${formatBillDateTime(booking.createdAt)}`,
      pageWidth - margin,
      cursorY + 9.2,
      { align: 'right' },
    );
  }

  const statusText = formatBillStatusLabel(statusUpper || 'UNKNOWN').toUpperCase();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  const pillW = doc.getTextWidth(statusText) + 7;
  const pillX = pageWidth - margin - pillW;
  const pillY = cursorY + 11.8;
  const pillFill = isCancelled
    ? DANGER_BG
    : statusUpper === 'CONFIRMED'
      ? SUCCESS_BG
      : SOFT_BG;
  const pillTextColor = isCancelled
    ? DANGER
    : statusUpper === 'CONFIRMED'
      ? SUCCESS
      : NAVY;
  doc.setFillColor(...pillFill);
  doc.roundedRect(pillX, pillY, pillW, 5.2, 1.5, 1.5, 'F');
  doc.setTextColor(...pillTextColor);
  doc.text(statusText, pillX + pillW / 2, pillY + 3.6, { align: 'center' });

  cursorY += 18;
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.35);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 4.5;

  if (isCancelled) {
    doc.setFillColor(...DANGER_BG);
    doc.setDrawColor(254, 202, 202);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, cursorY, contentWidth, 8.2, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...DANGER);
    doc.text('CANCELLED', margin + 4, cursorY + 5.4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(127, 29, 29);
    doc.text('This booking has been cancelled.', margin + 25, cursorY + 5.4);
    cursorY += 11.5;
  }

  // ── 2. "Booked by" beside "Hotel" ──
  const colGap = 10;
  const colW = (contentWidth - colGap) / 2;
  const leftX = margin;
  const rightX = margin + colW + colGap;

  let leftY = cursorY;
  const customerName = customer?.name?.trim();
  const customerEmail = customer?.email?.trim();
  if (customerName || customerEmail) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...STAYEASE_LOGO_RGB);
    doc.text('BOOKED BY', leftX, leftY);
    leftY += 4.6;

    if (customerName) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...NAVY);
      const nameLines = doc.splitTextToSize(customerName, colW) as string[];
      doc.text(nameLines, leftX, leftY);
      leftY += nameLines.length * 4.3;
    }
    if (customerEmail) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...MUTED);
      const emailLines = doc.splitTextToSize(customerEmail, colW) as string[];
      doc.text(emailLines, leftX, leftY);
      leftY += emailLines.length * 4.1;
    }
  }

  let rightY = cursorY;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...STAYEASE_LOGO_RGB);
  doc.text('HOTEL', rightX, rightY);
  rightY += 4.6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  const hotelNameLines = doc.splitTextToSize(booking.hotelName, colW) as string[];
  doc.text(hotelNameLines, rightX, rightY);
  rightY += hotelNameLines.length * 4.3;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...MUTED);
  const contact = booking.hotelContactInfo;
  const hotelDetails = [
    booking.hotelCity?.trim(),
    contact?.address?.trim(),
    contact?.phoneNumber?.trim() ? `Phone: ${contact.phoneNumber.trim()}` : '',
    contact?.email?.trim(),
  ].filter((value): value is string => Boolean(value));

  for (const line of hotelDetails) {
    const wrapped = doc.splitTextToSize(line, colW) as string[];
    doc.text(wrapped, rightX, rightY);
    rightY += wrapped.length * 4;
  }

  cursorY = Math.max(leftY, rightY) + 3.5;
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.25);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 4.5;

  // ── 3. Stay details (room type, capacity, check-in, check-out, rooms) ──
  cursorY = ensureSpace(22, cursorY);
  cursorY = drawSectionHeading('Stay details', cursorY);
  cursorY += 1.2;

  const stayFacts: { label: string; value: string }[] = [
    { label: 'Room type', value: booking.roomType },
    ...(booking.roomCapacity
      ? [
          {
            label: 'Capacity',
            value: `${booking.roomCapacity} ${booking.roomCapacity === 1 ? 'guest' : 'guests'} / room`,
          },
        ]
      : []),
    { label: 'Check-in', value: formatBillDate(booking.checkInDate) },
    { label: 'Check-out', value: formatBillDate(booking.checkOutDate) },
    {
      label: 'Number of rooms',
      value: `${booking.roomsCount} ${booking.roomsCount === 1 ? 'room' : 'rooms'}`,
    },
  ];

  const factColW = (contentWidth - 10) / 2;
  stayFacts.forEach((fact, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const fx = margin + col * (factColW + 10);
    const fy = cursorY + row * 4.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...MUTED);
    doc.text(`${fact.label}:`, fx, fy);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...NAVY);
    doc.text(fact.value, fx + 27, fy);
  });

  cursorY += Math.ceil(stayFacts.length / 2) * 4.8 + 3;

  // ── 4. "Visitor details" table (No., Name, Gender, Age) ──
  const guests = booking.guests?.filter((g) => g?.name?.trim()) ?? [];
  if (guests.length > 0) {
    // Keep heading attached to at least header + 2 rows
    cursorY = ensureSpace(28, cursorY);
    cursorY = drawSectionHeading('Visitor details', cursorY);

    autoTable(doc, {
      startY: cursorY,
      margin: { left: margin, right: margin, bottom: footerReserve },
      showHead: 'everyPage',
      head: [['No.', 'Name', 'Gender', 'Age']],
      body: guests.map((g, index) => [
        String(index + 1),
        g.name.trim(),
        formatGuestGender(g.gander),
        Number.isFinite(g.age) && g.age > 0 ? String(g.age) : '—',
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 8.2,
        cellPadding: { top: 1.9, right: 2.8, bottom: 1.9, left: 2.8 },
        textColor: NAVY,
        lineColor: BORDER,
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: NAVY,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },
      alternateRowStyles: {
        fillColor: SOFT_BG,
      },
      columnStyles: {
        0: { cellWidth: 14, halign: 'center' },
        1: { halign: 'left' },
        2: { cellWidth: 32, halign: 'left' },
        3: { cellWidth: 20, halign: 'right' },
      },
      didParseCell(data) {
        if (data.section === 'head') {
          if (data.column.index === 0) data.cell.styles.halign = 'center';
          if (data.column.index === 3) data.cell.styles.halign = 'right';
        }
      },
    });

    const visitorEndY =
      (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
        ?.finalY ?? cursorY;
    cursorY = visitorEndY + 5;
  }

  // ── 5. "Bill details" table (Description | Why it applies | Amount) ──
  cursorY = ensureSpace(42, cursorY);
  cursorY = drawSectionHeading('Bill details', cursorY);

  const breakdown = buildBillBreakdown(
    booking.charges,
    booking.roomsCount,
    booking.amount,
  );

  // One-line summary above the table using real values
  if (breakdown) {
    const summaryText = formatBillSummaryLine(breakdown, formatPdfInr).replace(
      '×',
      'x',
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...NAVY);
    const summaryLines = doc.splitTextToSize(summaryText, contentWidth) as string[];
    doc.text(summaryLines, margin, cursorY + 0.8);
    cursorY += summaryLines.length * 4 + 1.5;
  }

  const billRows: AutoTableRow[] = [];

  if (breakdown) {
    billRows.push([
      {
        content: 'Room price',
        styles: { fillColor: SUBHEAD_BG, textColor: NAVY, fontStyle: 'bold' },
      },
      {
        content: 'Price of the room for each night',
        styles: { fillColor: SUBHEAD_BG, textColor: MUTED },
      },
      {
        content: '',
        styles: { fillColor: SUBHEAD_BG },
      },
    ]);

    for (const line of breakdown.roomLines) {
      const qtyLabel = `${line.roomsCount} ${line.roomsCount === 1 ? 'room' : 'rooms'}`;
      billRows.push([
        {
          content: formatBillDate(line.stayDate),
          styles: { cellPadding: { top: 1.8, right: 2.5, bottom: 1.8, left: 5 } },
        },
        {
          content: `${qtyLabel} x ${formatPdfInr(line.perRoomPrice)}`,
          styles: { textColor: MUTED },
        },
        formatPdfInr(line.amount),
      ]);
    }

    billRows.push([
      {
        content: 'Room price subtotal',
        styles: { fontStyle: 'bold', fillColor: SOFT_BG },
      },
      {
        content: 'All nights combined',
        styles: { fillColor: SOFT_BG, textColor: MUTED },
      },
      {
        content: formatPdfInr(breakdown.roomPriceSubtotal),
        styles: { fontStyle: 'bold', fillColor: SOFT_BG, halign: 'right' },
      },
    ]);

    billRows.push([
      {
        content: 'Additional charges',
        colSpan: 3,
        styles: {
          fillColor: SUBHEAD_BG,
          textColor: NAVY,
          fontStyle: 'bold',
          fontSize: 8.2,
        },
      },
    ]);

    for (const item of breakdown.additionalCharges) {
      const isZero = Math.abs(item.amount) <= 0.0001;
      const appliedDates = item.datesApplied
        .map((d) => formatShortBillDate(d))
        .join(', ');
      const whyText = isZero
        ? 'Not applied'
        : appliedDates
          ? `${item.explanation} (Dates: ${appliedDates})`
          : item.explanation;

      billRows.push([
        {
          content: item.label,
          styles: {
            cellPadding: { top: 1.8, right: 2.5, bottom: 1.8, left: 5 },
            textColor: item.isDiscount ? SUCCESS : NAVY,
          },
        },
        {
          content: whyText,
          styles: {
            textColor: isZero ? MUTED : MUTED,
            fontStyle: isZero ? 'italic' : 'normal',
          },
        },
        {
          content: item.isDiscount
            ? `-${formatPdfInr(Math.abs(item.amount))}`
            : formatPdfInr(item.amount),
          styles: {
            halign: 'right',
            textColor: item.isDiscount ? SUCCESS : NAVY,
          },
        },
      ]);
    }

    billRows.push([
      {
        content: 'Additional charges total',
        styles: { fontStyle: 'bold', fillColor: SOFT_BG },
      },
      {
        content: 'Combined hotel and dynamic adjustments',
        styles: { fillColor: SOFT_BG, textColor: MUTED },
      },
      {
        content:
          breakdown.additionalChargesTotal < -0.0001
            ? `-${formatPdfInr(Math.abs(breakdown.additionalChargesTotal))}`
            : formatPdfInr(breakdown.additionalChargesTotal),
        styles: { fontStyle: 'bold', fillColor: SOFT_BG, halign: 'right' },
      },
    ]);
  } else {
    billRows.push([
      {
        content: 'Detailed charge breakdown is unavailable for this booking.',
        colSpan: 3,
        styles: { textColor: MUTED, fontStyle: 'italic' },
      },
    ]);
  }

  // Highlighted Grand total row
  billRows.push([
    {
      content: 'Grand total',
      styles: {
        fillColor: NAVY,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9.8,
        cellPadding: { top: 3.4, right: 2.5, bottom: 3.4, left: 3 },
      },
    },
    {
      content: 'Total for all rooms and nights',
      styles: {
        fillColor: NAVY,
        textColor: [226, 232, 240],
        fontSize: 7.8,
        cellPadding: { top: 3.4, right: 2.5, bottom: 3.4, left: 2.5 },
      },
    },
    {
      content: formatPdfInr(booking.amount),
      styles: {
        fillColor: NAVY,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10.2,
        halign: 'right',
        cellPadding: { top: 3.4, right: 3, bottom: 3.4, left: 2.5 },
      },
    },
  ]);

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin, bottom: footerReserve },
    showHead: 'everyPage',
    head: [['Description', 'Why it applies', 'Amount']],
    body: billRows,
    styles: {
      font: 'helvetica',
      fontSize: 7.9,
      cellPadding: { top: 1.85, right: 2.5, bottom: 1.85, left: 2.5 },
      textColor: NAVY,
      lineColor: BORDER,
      lineWidth: 0.2,
      valign: 'middle',
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    columnStyles: {
      0: { halign: 'left', cellWidth: 48 },
      1: { halign: 'left' },
      2: { halign: 'right', cellWidth: 34 },
    },
    didParseCell(data) {
      if (data.section === 'head' && data.column.index === 2) {
        data.cell.styles.halign = 'right';
      }
    },
  });

  const billEndY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
      ?.finalY ?? cursorY;
  cursorY = billEndY + 4;

  // Compounding percentage note directly below the table
  if (breakdown) {
    cursorY = ensureSpace(8, cursorY);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.8);
    doc.setTextColor(...MUTED);
    doc.text(COMPOUNDING_NOTE, margin, cursorY);
    cursorY += 5;
  }

  // Mismatch warning (only if computed total differs from booking.amount beyond rounding)
  if (breakdown?.hasMismatch) {
    cursorY = ensureSpace(16, cursorY);
    doc.setFillColor(...WARN_BG);
    doc.setDrawColor(...WARN_BORDER);
    doc.setLineWidth(0.3);
    const warningMsg = `Warning: Itemized total (${formatPdfInr(breakdown.computedTotal)}) differs from the recorded booking amount (${formatPdfInr(breakdown.bookingAmount)}). The Grand total shows the recorded booking amount.`;
    const wrappedWarn = doc.splitTextToSize(warningMsg, contentWidth - 8) as string[];
    const boxH = Math.max(10, wrappedWarn.length * 4.2 + 4.5);
    doc.roundedRect(margin, cursorY, contentWidth, boxH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...WARN_TEXT);
    doc.text(wrappedWarn, margin + 4, cursorY + 5.2);
  }

  // ── Page Numbers & optional CANCELLED watermark on every page ──
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);

    if (isCancelled) {
      doc.saveGraphicsState();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(54);
      doc.setTextColor(220, 38, 38);
      const gState = new (doc as unknown as {
        GState: new (opts: { opacity: number }) => unknown;
      }).GState({ opacity: 0.08 });
      doc.setGState(gState as never);
      doc.text('CANCELLED', pageWidth / 2 + 16, pageHeight / 2 + 24, {
        align: 'center',
        angle: 32,
      });
      doc.restoreGraphicsState();
    }

    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      `${STAYEASE_BRAND_NAME} · Booking #${booking.id}`,
      margin,
      pageHeight - 8.5,
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 8.5,
      { align: 'right' },
    );
  }

  return doc;
}

export async function downloadBookingBillPdf(
  booking: MyBookingItem,
  customer?: BillCustomerInfo | null,
): Promise<string> {
  const doc = await buildBookingBillPdf(booking, customer);
  const filename = `StayEase-Bill-${booking.id}.pdf`;
  doc.save(filename);
  return filename;
}

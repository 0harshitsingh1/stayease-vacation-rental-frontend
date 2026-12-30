import type { jsPDF } from 'jspdf';

/**
 * Single source of truth for the original StayEase placeholder logo used on
 * booking bills (both on-screen and inside generated PDFs). Replace here to
 * swap the logo everywhere at once.
 */
export const STAYEASE_BRAND_NAME = 'StayEase';
export const STAYEASE_LOGO_PRIMARY_HEX = '#E8475F';
export const STAYEASE_LOGO_RGB: [number, number, number] = [232, 71, 95];

/**
 * Minimal geometric StayEase roof-and-arch emblem rendered as an SVG markup
 * string (used on screen inside BookingBillModal).
 */
export const STAYEASE_LOGO_VIEWBOX = '0 0 40 40';

/**
 * Draws the same original vector StayEase emblem directly onto a jsPDF page so
 * the PDF logo stays razor-sharp at every zoom level (selectable text, no blur).
 */
export function drawStayEaseBillLogo(
  doc: jsPDF,
  x: number,
  y: number,
  sizeMm = 11,
): void {
  const s = sizeMm / 40;
  const radius = 9 * s;

  // Rounded coral emblem square
  doc.setFillColor(
    STAYEASE_LOGO_RGB[0],
    STAYEASE_LOGO_RGB[1],
    STAYEASE_LOGO_RGB[2],
  );
  doc.roundedRect(x, y, sizeMm, sizeMm, radius, radius, 'F');

  // Minimalist roof chevron
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(2.6 * s);
  doc.setLineCap('round');
  doc.setLineJoin('round');
  doc.line(x + 9 * s, y + 20 * s, x + 20 * s, y + 10.5 * s);
  doc.line(x + 20 * s, y + 10.5 * s, x + 31 * s, y + 20 * s);

  // Clean stay base / doorway arch
  doc.setLineWidth(2.2 * s);
  doc.line(x + 13 * s, y + 18.5 * s, x + 13 * s, y + 29 * s);
  doc.line(x + 27 * s, y + 18.5 * s, x + 27 * s, y + 29 * s);
  doc.line(x + 13 * s, y + 29 * s, x + 27 * s, y + 29 * s);

  // Warm gold center door accent
  doc.setFillColor(255, 241, 201);
  doc.rect(x + 18 * s, y + 22.5 * s, 4 * s, 6.5 * s, 'F');
}

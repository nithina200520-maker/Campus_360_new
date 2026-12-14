import { ROMAN_SEM_MAP, buildColumnSheetRows, getUsnShortDisplay } from './examAllocator.js';

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 36;
const CONTENT_W = PAGE_W - MARGIN * 2;

function toPdfAscii(value) {
  return String(value ?? '')
    .replace(/[–—]/g, '-')
    .replace(/•/g, '*')
    .replace(/[≥]/g, '>=')
    .replace(/[≤]/g, '<=')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escPdfText(value) {
  return toPdfAscii(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function formatPdfDate(schedule) {
  const raw = String(schedule?.examDate || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-');
    return `${d}/${m}/${y}`;
  }
  return schedule?.dateDisplay || raw || '-';
}

function formatRomanSem(semesterStr = '') {
  return (
    String(semesterStr || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => ROMAN_SEM_MAP[s] || s)
      .join(', ') || 'All'
  );
}

function wrapLines(text, maxChars = 90) {
  const clean = toPdfAscii(text).trim();
  if (!clean) return [''];
  const words = clean.split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class PdfDocBuilder {
  constructor() {
    this.pages = [];
    this.currentOps = [];
    this.cursorY = MARGIN;
    this.newPage();
  }

  py(topY) {
    return (PAGE_H - topY).toFixed(2);
  }

  newPage() {
    if (this.currentOps.length > 0 || this.pages.length === 0) {
      const ops = [];
      this.pages.push(ops);
      this.currentOps = ops;
    }
    this.cursorY = MARGIN;
  }

  ensureSpace(neededHeight, contHeaderText = '') {
    if (this.cursorY + neededHeight <= PAGE_H - MARGIN - 16) return false;
    this.newPage();
    if (contHeaderText) {
      this.text(MARGIN, this.cursorY, contHeaderText, {
        font: 'F2',
        size: 8.5,
        color: [0.35, 0.42, 0.52],
      });
      this.line(MARGIN, this.cursorY + 12, PAGE_W - MARGIN, this.cursorY + 12, {
        width: 0.5,
        color: [0.8, 0.84, 0.9],
      });
      this.cursorY += 20;
    }
    return true;
  }

  text(x, topY, str, { font = 'F1', size = 10, color = [0.08, 0.11, 0.18] } = {}) {
    const safe = escPdfText(str);
    const [r, g, b] = color;
    this.currentOps.push(
      `BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${this.py(topY + size * 0.8)} Tm (${safe}) Tj ET`
    );
  }

  centeredText(centerX, topY, str, opts = {}) {
    const font = opts.font || 'F1';
    const size = opts.size || 10;
    const clean = toPdfAscii(str);
    const avgFactor = font === 'F3' ? 0.6 : font === 'F2' ? 0.54 : 0.5;
    const estWidth = clean.length * size * avgFactor;
    this.text(centerX - estWidth / 2, topY, clean, opts);
  }

  line(x1, topY1, x2, topY2, { width = 0.75, color = [0.2, 0.25, 0.35], dash = null } = {}) {
    const [r, g, b] = color;
    const dashCmd = dash ? `[${dash.join(' ')}] 0 d` : '[] 0 d';
    this.currentOps.push(
      `q ${width.toFixed(2)} w ${dashCmd} ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${x1.toFixed(2)} ${this.py(topY1)} m ${x2.toFixed(2)} ${this.py(topY2)} l S Q`
    );
  }

  rect(x, topY, w, h, { stroke = [0.2, 0.25, 0.35], fill = null, lineWidth = 0.75, dash = null } = {}) {
    const bottomY = Number(this.py(topY + h));
    const dashCmd = dash ? `[${dash.join(' ')}] 0 d` : '[] 0 d';
    const parts = ['q', `${lineWidth.toFixed(2)} w`, dashCmd];
    if (fill) {
      parts.push(`${fill[0].toFixed(3)} ${fill[1].toFixed(3)} ${fill[2].toFixed(3)} rg`);
    }
    if (stroke) {
      parts.push(`${stroke[0].toFixed(3)} ${stroke[1].toFixed(3)} ${stroke[2].toFixed(3)} RG`);
    }
    parts.push(`${x.toFixed(2)} ${bottomY.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`);
    parts.push(fill && stroke ? 'B' : fill ? 'f' : 'S');
    parts.push('Q');
    this.currentOps.push(parts.join(' '));
  }

  circle(cx, topY, r, { stroke = [0.2, 0.25, 0.35], fill = null, lineWidth = 0.75 } = {}) {
    const cy = PAGE_H - topY;
    const k = 0.5522847498 * r;
    const parts = ['q', `${lineWidth.toFixed(2)} w`];
    if (fill) {
      parts.push(`${fill[0].toFixed(3)} ${fill[1].toFixed(3)} ${fill[2].toFixed(3)} rg`);
    }
    if (stroke) {
      parts.push(`${stroke[0].toFixed(3)} ${stroke[1].toFixed(3)} ${stroke[2].toFixed(3)} RG`);
    }
    parts.push(
      `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m`,
      `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c`,
      `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c`,
      `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c`,
      `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c`,
      fill && stroke ? 'B' : fill ? 'f' : 'S',
      'Q'
    );
    this.currentOps.push(parts.join(' '));
  }

  buildBytes() {
    const pageCount = this.pages.length;
    // Object IDs:
    // 1: Catalog
    // 2: Pages
    // 3: Font Helvetica (F1)
    // 4: Font Helvetica-Bold (F2)
    // 5: Font Courier-Bold (F3)
    // For each page i (0..pageCount-1): pageObj = 6 + i*2, contentObj = 7 + i*2
    const pageIds = [];
    const bodyStrings = {};

    bodyStrings[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
    bodyStrings[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';
    bodyStrings[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>';

    for (let i = 0; i < pageCount; i++) {
      const pageId = 6 + i * 2;
      const contentId = 7 + i * 2;
      pageIds.push(pageId);

      // Footer page stamp
      this.currentOps = this.pages[i];
      this.text(MARGIN, PAGE_H - MARGIN + 4, `Campus 360 AI Seating Generator - GEC Mosalehosahalli`, {
        font: 'F1',
        size: 7.5,
        color: [0.45, 0.5, 0.6],
      });
      this.text(PAGE_W - MARGIN - 54, PAGE_H - MARGIN + 4, `Page ${i + 1} of ${pageCount}`, {
        font: 'F2',
        size: 7.5,
        color: [0.35, 0.4, 0.5],
      });

      const streamText = this.pages[i].join('\n');
      const streamBytesLen = new TextEncoder().encode(streamText).length;
      bodyStrings[contentId] = `<< /Length ${streamBytesLen} >>\nstream\n${streamText}\nendstream`;
      bodyStrings[pageId] =
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`;
    }

    bodyStrings[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    bodyStrings[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`;

    const totalObjs = 5 + pageCount * 2;
    const encoder = new TextEncoder();
    const parts = [];
    const offsets = new Array(totalObjs + 1).fill(0);
    let byteLen = 0;

    const pushChunk = (str) => {
      const bytes = encoder.encode(str);
      parts.push(bytes);
      byteLen += bytes.length;
    };

    pushChunk('%PDF-1.4\n');
    for (let id = 1; id <= totalObjs; id++) {
      offsets[id] = byteLen;
      pushChunk(`${id} 0 obj\n${bodyStrings[id]}\nendobj\n`);
    }

    const xrefStart = byteLen;
    pushChunk(`xref\n0 ${totalObjs + 1}\n`);
    pushChunk('0000000000 65535 f \r\n');
    for (let id = 1; id <= totalObjs; id++) {
      pushChunk(`${String(offsets[id]).padStart(10, '0')} 00000 n \r\n`);
    }
    pushChunk(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

    const merged = new Uint8Array(byteLen);
    let cursor = 0;
    for (const chunk of parts) {
      merged.set(chunk, cursor);
      cursor += chunk.length;
    }
    return merged;
  }
}

/**
 * Generates an official GEC Mosalehosahalli A4 PDF seating sheet directly in-memory
 * from AI-analyzed exam schedule & room/bench data (zero external dependencies).
 */
export function generateAllocationPdfBytes(schedule, { includeBenchDiagrams = true } = {}) {
  const doc = new PdfDocBuilder();
  const dateFormatted = formatPdfDate(schedule);
  const semFormatted = formatRomanSem(schedule?.semester);
  const subjectTitle = `${schedule?.subjectCode || 'EXAM'} - ${schedule?.subjectName || 'Examination Schedule'}`;
  const contTitle = `GEC Mosalehosahalli | ${schedule?.subjectCode || 'Exam'} (${dateFormatted})`;

  // Page 1 Header
  doc.centeredText(PAGE_W / 2, doc.cursorY, 'GOVERNMENT ENGINEERING COLLEGE, MOSALEHOSAHALLI', {
    font: 'F2',
    size: 13.5,
    color: [0.06, 0.14, 0.3],
  });
  doc.cursorY += 18;
  doc.centeredText(PAGE_W / 2, doc.cursorY, 'Official Examination Hall & Vertical Bench Seating Allocation Sheet', {
    font: 'F2',
    size: 9.5,
    color: [0.22, 0.3, 0.42],
  });
  doc.cursorY += 15;
  doc.line(MARGIN, doc.cursorY, PAGE_W - MARGIN, doc.cursorY, { width: 1.4, color: [0.1, 0.2, 0.38] });
  doc.cursorY += 8;

  // Exam Metadata Summary Box
  const branchLines = wrapLines(`Branches: ${schedule?.department || 'All Branches'}`, 88);
  const metaHeight = 46 + branchLines.length * 12;
  doc.rect(MARGIN, doc.cursorY, CONTENT_W, metaHeight, {
    fill: [0.95, 0.97, 0.99],
    stroke: [0.75, 0.82, 0.9],
    lineWidth: 0.75,
  });

  let my = doc.cursorY + 7;
  doc.text(MARGIN + 10, my, `Date: ${dateFormatted} (${schedule?.session || 'Morning'})`, { font: 'F2', size: 9 });
  doc.text(MARGIN + 215, my, `Sem: ${semFormatted}`, { font: 'F2', size: 9 });
  doc.text(MARGIN + 315, my, `Scheme: ${schedule?.scheme || '2022'}`, { font: 'F2', size: 9 });
  doc.text(MARGIN + 405, my, `Type: ${schedule?.examMode || 'Regular'}`, { font: 'F2', size: 9 });

  my += 14;
  doc.text(MARGIN + 10, my, `Subject: ${subjectTitle.slice(0, 62)}`, { font: 'F2', size: 9 });
  doc.text(MARGIN + 355, my, `Duration: ${schedule?.duration || '2 Hours 30 Minutes'}`, { font: 'F1', size: 8.5 });

  my += 14;
  doc.text(MARGIN + 10, my, `Sections: ${schedule?.sections || 'All'}`, { font: 'F1', size: 8.5 });
  doc.text(MARGIN + 185, my, `Category: ${schedule?.examType || 'Semester End Exam (SEE)'}`, { font: 'F1', size: 8.5 });

  my += 13;
  for (const bl of branchLines) {
    doc.text(MARGIN + 10, my, bl, { font: 'F1', size: 8.5, color: [0.15, 0.22, 0.35] });
    my += 12;
  }
  doc.cursorY += metaHeight + 14;

  const rooms = Array.isArray(schedule?.roomAllocations) ? schedule.roomAllocations : [];
  if (rooms.length === 0) {
    doc.text(MARGIN, doc.cursorY, 'No examination rooms allocated for this schedule yet.', { font: 'F1', size: 10 });
    return doc.buildBytes();
  }

  for (const room of rooms) {
    const sheetRows = buildColumnSheetRows(room);
    const rowsPerCol = room.rowsPerCol || Math.ceil((room.desksCount || sheetRows.length || 2) / 2);
    const rangesText =
      Array.isArray(room.branchUsnRanges) && room.branchUsnRanges.length > 0
        ? room.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay} (${b.count})`).join(' | ')
        : room.usnRangeSummary || room.usnRange || 'USN Range TBA';
    const rangeWrapped = wrapLines(rangesText, 86);

    const headerHeight = 28 + rangeWrapped.length * 11;
    doc.ensureSpace(headerHeight + 70, contTitle);

    // Room Header Strip
    doc.rect(MARGIN, doc.cursorY, CONTENT_W, headerHeight, {
      fill: [0.92, 0.95, 0.99],
      stroke: [0.2, 0.3, 0.48],
      lineWidth: 0.9,
    });
    doc.text(MARGIN + 10, doc.cursorY + 6, `${room.roomNumber || 'Room'} (${room.floor || ''})`, {
      font: 'F2',
      size: 10.5,
      color: [0.05, 0.12, 0.28],
    });
    doc.text(MARGIN + 225, doc.cursorY + 7, `Desks: ${room.desksCount || sheetRows.length} | Seated: ${room.assignedCount ?? room.capacity ?? 0}`, {
      font: 'F1',
      size: 8.5,
    });
    doc.text(MARGIN + 365, doc.cursorY + 7, `Invigilator: ${room.invigilatorName || 'TBA'}`, {
      font: 'F2',
      size: 8.5,
      color: [0.55, 0.1, 0.18],
    });
    let ry = doc.cursorY + 21;
    for (const rl of rangeWrapped) {
      doc.text(MARGIN + 10, ry, rl, { font: 'F3', size: 8, color: [0.12, 0.25, 0.42] });
      ry += 11;
    }
    doc.cursorY += headerHeight + 8;

    // Two-column paired USN listing (matching handwritten GEC Mosalehosahalli sheet)
    if (sheetRows.length > 0) {
      const colW = (CONTENT_W - 14) / 2;
      const drawTableHeader = () => {
        doc.ensureSpace(32, contTitle);
        doc.text(MARGIN + 4, doc.cursorY, `${room.roomNumber} - Col 1 (Desks 1-${rowsPerCol})`, {
          font: 'F2',
          size: 8.5,
          color: [0.08, 0.22, 0.45],
        });
        doc.text(MARGIN + colW + 18, doc.cursorY, `${room.roomNumber} - Col 2 (Desks ${rowsPerCol + 1}-${room.desksCount || sheetRows.length})`, {
          font: 'F2',
          size: 8.5,
          color: [0.08, 0.22, 0.45],
        });
        doc.line(MARGIN, doc.cursorY + 11, MARGIN + colW, doc.cursorY + 11, { width: 0.6, color: [0.4, 0.5, 0.65] });
        doc.line(MARGIN + colW + 14, doc.cursorY + 11, PAGE_W - MARGIN, doc.cursorY + 11, { width: 0.6, color: [0.4, 0.5, 0.65] });
        doc.cursorY += 15;
      };

      drawTableHeader();
      for (const row of sheetRows) {
        if (doc.ensureSpace(15, contTitle)) {
          drawTableHeader();
        }
        doc.text(MARGIN + 4, doc.cursorY, row.col1Text || '', { font: 'F3', size: 8.5, color: [0.08, 0.1, 0.16] });
        doc.text(MARGIN + colW + 18, doc.cursorY, row.col2Text || '', { font: 'F3', size: 8.5, color: [0.08, 0.1, 0.16] });
        doc.line(MARGIN, doc.cursorY + 11.5, MARGIN + colW, doc.cursorY + 11.5, { width: 0.3, color: [0.85, 0.88, 0.92] });
        doc.line(MARGIN + colW + 14, doc.cursorY + 11.5, PAGE_W - MARGIN, doc.cursorY + 11.5, { width: 0.3, color: [0.85, 0.88, 0.92] });
        doc.cursorY += 13.5;
      }
      doc.cursorY += 6;
    }

    // Vector Vertical Bench Diagram (matching Image 3: bottom-to-top columns + Invigilator + Door)
    const matrix = Array.isArray(room.seatMatrix) ? room.seatMatrix : [];
    if (includeBenchDiagrams && matrix.length > 0 && matrix.length <= 50) {
      const col1 = matrix.filter((d) => (d.columnIndex || (d.deskNo <= rowsPerCol ? 1 : 2)) === 1).reverse();
      const col2 = matrix.filter((d) => (d.columnIndex || (d.deskNo <= rowsPerCol ? 1 : 2)) === 2).reverse();
      const maxDiagramRows = Math.max(col1.length, col2.length, 1);
      const rowH = 19;
      const boxH = 15;
      const diagramH = 22 + maxDiagramRows * rowH + 34;

      if (diagramH < 640) {
        doc.ensureSpace(diagramH + 8, contTitle);
        const startY = doc.cursorY;
        doc.rect(MARGIN, startY, CONTENT_W, diagramH, {
          fill: [0.99, 0.99, 1],
          stroke: [0.22, 0.34, 0.52],
          lineWidth: 0.9,
          dash: [3, 2],
        });

        doc.centeredText(
          PAGE_W / 2,
          startY + 5,
          `${room.roomNumber} Vertical Seating Diagram (${room.leftLabel || 'L'} Left / ${room.rightLabel || 'R'} Right - Front at Bottom)`,
          { font: 'F2', size: 8, color: [0.2, 0.28, 0.42] }
        );

        const dColW = (CONTENT_W - 60) / 2;
        const leftColX = MARGIN + 18;
        const rightColX = MARGIN + 42 + dColW;
        const gridTop = startY + 20;

        const drawBench = (desk, x, y) => {
          if (!desk) return;
          doc.rect(x, y, dColW, boxH, {
            fill: [0.97, 0.98, 1],
            stroke: [0.3, 0.4, 0.56],
            lineWidth: 0.7,
          });
          const lTxt = desk.leftSeat?.occupied ? (desk.leftSeat.shortNo || getUsnShortDisplay(desk.leftSeat.usn)) : '--';
          const rTxt = desk.rightSeat?.occupied ? (desk.rightSeat.shortNo || getUsnShortDisplay(desk.rightSeat.usn)) : '--';

          // Left dot + USN short number
          doc.circle(x + 9, y + boxH / 2, 2.3, {
            fill: desk.leftSeat?.occupied ? [0.05, 0.45, 0.65] : null,
            stroke: [0.2, 0.3, 0.45],
          });
          doc.text(x + 15, y + 3.5, lTxt, { font: 'F3', size: 7.5, color: [0.05, 0.2, 0.45] });

          // Center desk label
          doc.centeredText(x + dColW / 2, y + 4, `D${desk.deskNo}`, { font: 'F1', size: 6.8, color: [0.45, 0.5, 0.6] });

          // Right USN short number + dot (right-aligned inside bench box)
          const rTxtX = x + dColW - 15 - rTxt.length * 4.5;
          doc.text(rTxtX, y + 3.5, rTxt, { font: 'F3', size: 7.5, color: [0.6, 0.3, 0.05] });
          doc.circle(x + dColW - 9, y + boxH / 2, 2.3, {
            fill: desk.rightSeat?.occupied ? [0.85, 0.48, 0.05] : null,
            stroke: [0.45, 0.3, 0.15],
          });
        };

        for (let r = 0; r < maxDiagramRows; r++) {
          const y = gridTop + r * rowH;
          drawBench(col2[r], leftColX, y);
          drawBench(col1[r], rightColX, y);
        }

        // Branch labels under left & right columns
        const footerY = gridTop + maxDiagramRows * rowH + 2;
        const lLabel = room.leftLabel || matrix[0]?.leftSeat?.branch || 'CS';
        const rLabel = room.rightLabel || matrix[0]?.rightSeat?.branch || 'EC';
        doc.text(leftColX + 12, footerY, lLabel, { font: 'F2', size: 8, color: [0.05, 0.35, 0.55] });
        doc.text(leftColX + dColW - 26, footerY, rLabel, { font: 'F2', size: 8, color: [0.65, 0.35, 0.05] });
        doc.text(rightColX + 12, footerY, lLabel, { font: 'F2', size: 8, color: [0.05, 0.35, 0.55] });
        doc.text(rightColX + dColW - 26, footerY, rLabel, { font: 'F2', size: 8, color: [0.65, 0.35, 0.05] });

        // Bottom Invigilator & Door row
        const bottomLineY = startY + diagramH - 16;
        doc.line(MARGIN + 10, bottomLineY - 3, PAGE_W - MARGIN - 10, bottomLineY - 3, {
          width: 0.4,
          color: [0.82, 0.85, 0.9],
        });
        doc.circle(MARGIN + 18, bottomLineY + 5, 2.8, { fill: [0.75, 0.12, 0.2], stroke: [0.55, 0.1, 0.15] });
        doc.text(MARGIN + 25, bottomLineY + 1, `Invigilator: ${room.invigilatorName || 'TBA'}`, {
          font: 'F2',
          size: 8.5,
          color: [0.55, 0.1, 0.18],
        });
        doc.rect(PAGE_W - MARGIN - 54, bottomLineY - 1, 42, 13, {
          fill: [0.9, 0.98, 0.93],
          stroke: [0.1, 0.55, 0.35],
          lineWidth: 0.8,
        });
        doc.centeredText(PAGE_W - MARGIN - 33, bottomLineY + 2, 'DOOR', {
          font: 'F2',
          size: 7.5,
          color: [0.06, 0.45, 0.28],
        });

        doc.cursorY += diagramH + 12;
      }
    } else {
      doc.cursorY += 8;
    }
  }

  return doc.buildBytes();
}

export function generateAllocationPdfBlob(schedule, opts = {}) {
  const bytes = generateAllocationPdfBytes(schedule, opts);
  return new Blob([bytes], { type: 'application/pdf' });
}

export function triggerPdfDownload(schedule, opts = {}) {
  const blob = generateAllocationPdfBlob(schedule, opts);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const code = String(schedule?.subjectCode || 'Exam').replace(/[^a-zA-Z0-9_-]/g, '_');
  const datePart = String(schedule?.examDate || 'Schedule').replace(/[^0-9-]/g, '');
  a.href = url;
  a.download = `GEC_Seating_${code}_${datePart || 'AI'}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

import {
  buildNoticeBoardRoomModel,
  buildBranchStudentQueueWithMeta,
  getBranchShortCode,
} from './examAllocator.js';

// A4 Landscape dimensions (841.89 x 595.28 pt) matching 3-4 side-by-side Notice-Board Slips
const PAGE_W = 841.89;
const PAGE_H = 595.28;
const MARGIN = 18;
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

function estimateWidth(str, font, size) {
  const clean = toPdfAscii(str);
  const factor = font === 'F3' ? 0.6 : font === 'F2' ? 0.54 : 0.5;
  return clean.length * size * factor;
}

class LandscapePdfBuilder {
  constructor() {
    this.pages = [];
    this.currentOps = [];
    this.newPage();
  }

  py(topY) {
    return (PAGE_H - topY).toFixed(2);
  }

  newPage() {
    const ops = [];
    this.pages.push(ops);
    this.currentOps = ops;
  }

  text(x, topY, str, { font = 'F1', size = 8, color = [0.06, 0.08, 0.12] } = {}) {
    const safe = escPdfText(str);
    const [r, g, b] = color;
    this.currentOps.push(
      `BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${this.py(topY + size * 0.82)} Tm (${safe}) Tj ET`
    );
  }

  centeredText(centerX, topY, str, { font = 'F1', size = 8, maxW = null, color = [0.06, 0.08, 0.12] } = {}) {
    const clean = toPdfAscii(str);
    let finalSize = size;
    if (maxW && maxW > 10) {
      const est = estimateWidth(clean, font, size);
      if (est > maxW) {
        finalSize = Math.max(5.2, Number(((size * maxW) / est).toFixed(2)));
      }
    }
    const w = estimateWidth(clean, font, finalSize);
    this.text(centerX - w / 2, topY + (size - finalSize) * 0.35, clean, { font, size: finalSize, color });
  }

  fitText(x, topY, str, { font = 'F1', size = 8, maxW = 100, color = [0.06, 0.08, 0.12] } = {}) {
    const clean = toPdfAscii(str);
    let finalSize = size;
    const est = estimateWidth(clean, font, size);
    if (est > maxW && maxW > 10) {
      finalSize = Math.max(5.2, Number(((size * maxW) / est).toFixed(2)));
    }
    this.text(x, topY + (size - finalSize) * 0.35, clean, { font, size: finalSize, color });
  }

  line(x1, topY1, x2, topY2, { width = 0.65, color = [0.15, 0.2, 0.28] } = {}) {
    const [r, g, b] = color;
    this.currentOps.push(
      `q ${width.toFixed(2)} w ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${x1.toFixed(2)} ${this.py(topY1)} m ${x2.toFixed(2)} ${this.py(topY2)} l S Q`
    );
  }

  rect(x, topY, w, h, { stroke = [0.15, 0.2, 0.28], fill = null, lineWidth = 0.7 } = {}) {
    const bottomY = Number(this.py(topY + h));
    const parts = ['q', `${lineWidth.toFixed(2)} w`];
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

  buildBytes({ title = '' } = {}) {
    const pageCount = this.pages.length;
    const pageIds = [];
    const bodyStrings = {};

    bodyStrings[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
    bodyStrings[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';
    bodyStrings[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>';

    for (let i = 0; i < pageCount; i += 1) {
      const pageId = 6 + i * 2;
      const contentId = 7 + i * 2;
      pageIds.push(pageId);

      const streamText = this.pages[i].join('\n');
      const streamBytesLen = new TextEncoder().encode(streamText).length;
      bodyStrings[contentId] = `<< /Length ${streamBytesLen} >>\nstream\n${streamText}\nendstream`;
      bodyStrings[pageId] =
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`;
    }

    bodyStrings[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    bodyStrings[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`;

    const cleanDocTitle = String(title || '').trim();
    let totalObjs = 5 + pageCount * 2;
    let infoRef = '';
    if (cleanDocTitle) {
      const infoId = totalObjs + 1;
      totalObjs = infoId;
      bodyStrings[infoId] = `<< /Title (${escPdfText(cleanDocTitle)}) /Producer (Campus 360 AI Seating Generator) >>`;
      infoRef = ` /Info ${infoId} 0 R`;
    }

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
    for (let id = 1; id <= totalObjs; id += 1) {
      offsets[id] = byteLen;
      pushChunk(`${id} 0 obj\n${bodyStrings[id]}\nendobj\n`);
    }

    const xrefStart = byteLen;
    pushChunk(`xref\n0 ${totalObjs + 1}\n`);
    pushChunk('0000000000 65535 f \r\n');
    for (let id = 1; id <= totalObjs; id += 1) {
      pushChunk(`${String(offsets[id]).padStart(10, '0')} 00000 n \r\n`);
    }
    pushChunk(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R${infoRef} >>\nstartxref\n${xrefStart}\n%%EOF\n`);

    const merged = new Uint8Array(byteLen);
    let cursor = 0;
    for (const chunk of parts) {
      merged.set(chunk, cursor);
      cursor += chunk.length;
    }
    return merged;
  }
}

function drawRoomNoticeSlip(doc, model, x, topY, slipW, maxSlipH, baseScale = 1) {
  const isNarrow = slipW < 220;
  const headerH = isNarrow ? 58 : 64;
  const thH = isNarrow ? 15 : 16;
  const footerRowH = isNarrow ? 15 : 16;
  const footerTotalH = footerRowH * 3;
  const availTableH = Math.max(120, maxSlipH - headerH - thH - footerTotalH - 8);
  const rowCount = Math.max(1, model.rows.length);
  const rowH = Math.min(18, Math.max(10.5, Number((availTableH / rowCount).toFixed(2))));

  const c1W = Math.round(slipW * 0.13);
  const c2W = Math.round(slipW * 0.37);
  const c3W = Math.round(slipW * 0.13);
  const c4W = slipW - c1W - c2W - c3W;

  const x0 = x;
  const x1 = x0 + c1W;
  const x2 = x1 + c2W;
  const x3 = x2 + c3W;
  const x4 = x0 + slipW;

  const fontSizeMeta = isNarrow ? 6.6 : 7.4;
  const fontSizeCell = rowH >= 15 ? (isNarrow ? 7.3 : 8.2) : Math.max(5.8, rowH * 0.56);

  // Outer Slip Header Text Block (matches GEC Mosalehosahalli board sheets)
  doc.centeredText(x0 + slipW / 2, topY + 2, model.collegeName, {
    font: 'F2',
    size: isNarrow ? 7.2 : 8.2,
    maxW: slipW - 8,
  });
  doc.centeredText(x0 + slipW / 2, topY + 13, model.heading, {
    font: 'F1',
    size: isNarrow ? 7.2 : 8.0,
    maxW: slipW - 8,
  });

  doc.fitText(x0 + 3, topY + 25, `Date : ${model.dateDisplay}`, {
    font: 'F1',
    size: fontSizeMeta,
    maxW: slipW * 0.48,
  });
  doc.fitText(x0 + slipW * 0.49, topY + 25, `Time : ${model.timeDisplay}`, {
    font: 'F1',
    size: fontSizeMeta,
    maxW: slipW * 0.50,
  });

  doc.fitText(x0 + 3, topY + 36, `Sub code : ${model.subCodeDisplay}`, {
    font: 'F1',
    size: fontSizeMeta,
    maxW: slipW * 0.52,
  });
  doc.fitText(x0 + slipW * 0.54, topY + 36, `R No : ${model.roomNumber}`, {
    font: 'F2',
    size: fontSizeMeta,
    maxW: slipW * 0.45,
  });

  doc.centeredText(x0 + slipW / 2, topY + 48, model.examBanner, {
    font: 'F2',
    size: isNarrow ? 7.0 : 7.8,
    maxW: slipW - 6,
  });

  // Table Top Y
  const tblTopY = topY + headerH;
  const thBottomY = tblTopY + thH;
  const rowsBottomY = thBottomY + rowCount * rowH;
  const footerBottomY = rowsBottomY + footerTotalH;

  // Header shaded band
  doc.rect(x0, tblTopY, slipW, thH, {
    fill: [0.94, 0.95, 0.97],
    stroke: [0.15, 0.2, 0.28],
    lineWidth: 0.75,
  });
  doc.centeredText(x0 + c1W / 2, tblTopY + 4, 'Sl NO', { font: 'F2', size: isNarrow ? 6.2 : 7.0, maxW: c1W - 2 });
  doc.centeredText(x1 + c2W / 2, tblTopY + 4, 'USN', { font: 'F2', size: isNarrow ? 6.5 : 7.2, maxW: c2W - 4 });
  doc.centeredText(x2 + c3W / 2, tblTopY + 4, 'SL NO', { font: 'F2', size: isNarrow ? 6.2 : 7.0, maxW: c3W - 2 });
  doc.centeredText(x3 + c4W / 2, tblTopY + 4, 'USN', { font: 'F2', size: isNarrow ? 6.5 : 7.2, maxW: c4W - 4 });

  // Outer rectangle of complete table + footer
  doc.rect(x0, tblTopY, slipW, footerBottomY - tblTopY, {
    stroke: [0.15, 0.2, 0.28],
    lineWidth: 0.85,
  });

  // Vertical column dividers all the way down through rows & footer
  doc.line(x1, tblTopY, x1, footerBottomY, { width: 0.6 });
  doc.line(x2, tblTopY, x2, footerBottomY, { width: 0.75 });
  doc.line(x3, tblTopY, x3, footerBottomY, { width: 0.6 });

  // USN Data Rows
  for (let i = 0; i < rowCount; i += 1) {
    const r = model.rows[i];
    const ry = thBottomY + i * rowH;
    const textOffsetY = (rowH - fontSizeCell) * 0.42;

    doc.centeredText(x0 + c1W / 2, ry + textOffsetY, String(r.leftSl), {
      font: 'F1',
      size: fontSizeCell,
      maxW: c1W - 2,
    });
    if (r.leftUsn) {
      doc.centeredText(x1 + c2W / 2, ry + textOffsetY, r.leftUsn, {
        font: 'F1',
        size: fontSizeCell,
        maxW: c2W - 4,
      });
    }

    doc.centeredText(x2 + c3W / 2, ry + textOffsetY, String(r.rightSl), {
      font: 'F1',
      size: fontSizeCell,
      maxW: c3W - 2,
    });
    if (r.rightUsn) {
      doc.centeredText(x3 + c4W / 2, ry + textOffsetY, r.rightUsn, {
        font: 'F1',
        size: fontSizeCell,
        maxW: c4W - 4,
      });
    }

    doc.line(x0, ry + rowH, x4, ry + rowH, { width: 0.45, color: [0.35, 0.4, 0.48] });
  }

  // Thick separator above branch count summary footer
  doc.line(x0, rowsBottomY, x4, rowsBottomY, { width: 0.85, color: [0.15, 0.2, 0.28] });

  // 3-Row Footer Matrix: CS/CV/EC counts on left, EE/ME/Room No on right
  for (let fIdx = 0; fIdx < model.footerRows.length; fIdx += 1) {
    const f = model.footerRows[fIdx];
    const fy = rowsBottomY + fIdx * footerRowH;
    const fyText = fy + (footerRowH - (fontSizeCell + 0.3)) * 0.4;

    doc.centeredText(x0 + c1W / 2, fyText, f.c1Label || '', {
      font: 'F2',
      size: fontSizeMeta + 0.4,
      maxW: c1W - 2,
    });
    doc.centeredText(x1 + c2W / 2, fyText, String(f.c1Count ?? ''), {
      font: 'F2',
      size: fontSizeMeta + 0.4,
      maxW: c2W - 4,
    });
    doc.centeredText(x2 + c3W / 2, fyText, f.c2Label || '', {
      font: 'F2',
      size: fontSizeMeta + 0.4,
      maxW: c3W - 2,
    });
    doc.centeredText(x3 + c4W / 2, fyText, String(f.c2Count ?? ''), {
      font: f.isRoomCell ? 'F2' : 'F2',
      size: fontSizeMeta + 0.4,
      maxW: c4W - 4,
    });

    if (fIdx < model.footerRows.length - 1) {
      doc.line(x0, fy + footerRowH, x4, fy + footerRowH, { width: 0.55 });
    }
  }
}

/**
 * Resolves the human-readable PDF document title and safe download filename.
 */
export function resolvePdfBaseTitle(schedule, opts = {}) {
  const custom = String(opts?.pdfTitle || schedule?.pdfTitle || schedule?.aiAnalysis?.pdfTitle || '').trim();
  if (custom) return custom.replace(/\.pdf$/i, '').trim();
  const code = String(schedule?.subjectCode || 'Exam').trim();
  const datePart = String(schedule?.examDate || 'Schedule').replace(/[^0-9-]/g, '');
  return `GEC_Seating_${code}_${datePart || 'AI'}`;
}

export function resolvePdfFilename(schedule, opts = {}) {
  const baseTitle = resolvePdfBaseTitle(schedule, opts);
  const custom = String(opts?.pdfTitle || schedule?.pdfTitle || schedule?.aiAnalysis?.pdfTitle || '').trim();
  if (custom) {
    const cleaned = baseTitle
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/[. ]+$/, '')
      .trim();
    return `${cleaned || 'GEC_Seating_Arrangement'}.pdf`;
  }
  const code = String(schedule?.subjectCode || 'Exam').replace(/[^a-zA-Z0-9_-]/g, '_');
  const datePart = String(schedule?.examDate || 'Schedule').replace(/[^0-9-]/g, '');
  return `GEC_Seating_${code}_${datePart || 'AI'}.pdf`;
}

/**
 * Generates A4 Landscape Notice-Board Seating PDF with 3-4 hall columns side by side per page,
 * matching the official Government Engineering College, Mosalehosahalli board format.
 */
export function generateAllocationPdfBytes(schedule, opts = {}) {
  const doc = new LandscapePdfBuilder();
  const pdfDocTitle = resolvePdfBaseTitle(schedule, opts);
  const rooms = Array.isArray(schedule?.roomAllocations) ? schedule.roomAllocations : [];

  if (rooms.length === 0) {
    doc.centeredText(PAGE_W / 2, 100, 'GOVT. ENGINEERING COLLEGE, Mosalehosahalli - No rooms allocated yet.', {
      font: 'F2',
      size: 12,
    });
    return doc.buildBytes({ title: pdfDocTitle });
  }

  // Match real board sheets: 3 columns if divisible by 3 (or 3 rooms), otherwise up to 4 columns side by side
  const perPage = rooms.length === 3 ? 3 : Math.min(4, Math.max(2, rooms.length));
  const chunks = [];
  for (let i = 0; i < rooms.length; i += perPage) {
    chunks.push(rooms.slice(i, i + perPage));
  }

  chunks.forEach((group, pageIdx) => {
    if (pageIdx > 0) doc.newPage();

    const activeCols = rooms.length === 1 ? 1 : (group.length <= 3 && rooms.length <= 3 ? group.length : perPage);
    const gap = activeCols >= 4 ? 6 : 10;
    const slipW = rooms.length === 1
      ? Math.min(310, CONTENT_W)
      : (CONTENT_W - gap * (activeCols - 1)) / activeCols;
    const startOffsetX = rooms.length === 1 ? MARGIN + (CONTENT_W - slipW) / 2 : MARGIN;
    const maxSlipH = PAGE_H - MARGIN * 2 - 20;

    group.forEach((room, colIdx) => {
      const model = buildNoticeBoardRoomModel(room, schedule);
      const sx = startOffsetX + colIdx * (slipW + gap);
      drawRoomNoticeSlip(doc, model, sx, MARGIN, slipW, maxSlipH);
    });

    // Compute branch subject key + audit footer strips cleanly below slips
    const branchMetaList = Array.isArray(schedule?.aiAnalysis?.branchSummary) && schedule.aiAnalysis.branchSummary.length > 0
      ? schedule.aiAnalysis.branchSummary
      : (Array.isArray(schedule?.branchConfigs) ? schedule.branchConfigs : []);
    const subjectKeyParts = branchMetaList
      .map((b) => {
        const sc = String(b.shortCode || getBranchShortCode(b.department)).toUpperCase();
        const code = String(b.branchSubjectCode || '').trim();
        const name = String(b.branchSubjectName || '').trim();
        if (!code && !name) return '';
        return `${sc}: ${code || schedule?.subjectCode || ''}${name ? ` (${name})` : ''}`;
      })
      .filter(Boolean);
    const subjectLine = subjectKeyParts.length > 0 ? `Papers: ${subjectKeyParts.join('  |  ')}` : '';

    let skippedList = Array.isArray(schedule?.aiAnalysis?.skippedUsns) ? schedule.aiAnalysis.skippedUsns : [];
    let addedList = Array.isArray(schedule?.aiAnalysis?.addedUsns) ? schedule.aiAnalysis.addedUsns : [];
    if (skippedList.length === 0 && addedList.length === 0 && Array.isArray(schedule?.branchConfigs)) {
      const metas = schedule.branchConfigs.map((b) => buildBranchStudentQueueWithMeta(b));
      skippedList = metas.flatMap((m) => m.skippedUsns || []);
      addedList = metas.flatMap((m) => m.addedUsns || []);
    }
    const auditParts = [];
    if (skippedList.length > 0) auditParts.push(`Skipped (${skippedList.length}): ${skippedList.join(', ')}`);
    if (addedList.length > 0) auditParts.push(`Added (${addedList.length}): ${addedList.join(', ')}`);
    const auditLine = auditParts.join('  |  ');

    if (subjectLine && auditLine) {
      doc.fitText(MARGIN, PAGE_H - MARGIN - 15, subjectLine, {
        font: 'F2',
        size: 6.8,
        maxW: CONTENT_W - 64,
        color: [0.18, 0.28, 0.42],
      });
      doc.fitText(MARGIN, PAGE_H - MARGIN - 6, auditLine, {
        font: 'F1',
        size: 6.5,
        maxW: CONTENT_W - 64,
        color: [0.35, 0.42, 0.5],
      });
    } else {
      doc.fitText(
        MARGIN,
        PAGE_H - MARGIN - 8,
        subjectLine || auditLine || 'GOVT. ENGINEERING COLLEGE, Mosalehosahalli - Seating Arrangement',
        {
          font: subjectLine ? 'F2' : 'F1',
          size: 6.8,
          maxW: CONTENT_W - 64,
          color: subjectLine ? [0.18, 0.28, 0.42] : [0.35, 0.42, 0.5],
        }
      );
    }
    doc.text(PAGE_W - MARGIN - 54, PAGE_H - MARGIN - 8, `Page ${pageIdx + 1} of ${chunks.length}`, {
      font: 'F2',
      size: 7,
      color: [0.32, 0.38, 0.46],
    });
  });

  return doc.buildBytes({ title: pdfDocTitle });
}

export function generateAllocationPdfBlob(schedule, opts = {}) {
  const bytes = generateAllocationPdfBytes(schedule, opts);
  return new Blob([bytes], { type: 'application/pdf' });
}

export function triggerPdfDownload(schedule, opts = {}) {
  const blob = generateAllocationPdfBlob(schedule, opts);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = resolvePdfFilename(schedule, opts);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

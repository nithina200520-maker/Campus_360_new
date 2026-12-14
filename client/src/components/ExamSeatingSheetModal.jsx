import React, { useState } from 'react';
import { Download, Printer, X, LayoutGrid, FileSpreadsheet, FileText } from 'lucide-react';
import {
  ROMAN_SEM_MAP,
  buildColumnSheetRows,
  generateAllocationCsvString,
} from '../utils/examAllocator';
import { triggerPdfDownload } from '../utils/examPdfGenerator';
import ExamRoomBenchDiagram from './ExamRoomBenchDiagram';

function formatSheetDate(schedule) {
  const raw = schedule?.examDate || '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-');
    return `${d}/${m}/${y}`;
  }
  return schedule?.dateDisplay || raw || '';
}

function formatRomanSemesters(semesterStr = '') {
  return String(semesterStr || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => ROMAN_SEM_MAP[s] || s)
    .join(', ') || 'All';
}

export function triggerCsvDownload(schedule) {
  const csv = generateAllocationCsvString(schedule);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const code = (schedule?.subjectCode || 'Exam').replace(/[^a-zA-Z0-9_-]/g, '_');
  const datePart = (schedule?.examDate || 'Schedule').replace(/[^0-9-]/g, '');
  a.href = url;
  a.download = `GEC_Seating_${code}_${datePart}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPrintableSheetHtml(schedule, includeBenchDiagrams = true) {
  const dateFormatted = formatSheetDate(schedule);
  const semFormatted = formatRomanSemesters(schedule?.semester);
  const roomsHtml = (schedule?.roomAllocations || []).map((room) => {
    const colRows = buildColumnSheetRows(room);
    const col1List = colRows.filter((r) => r.col1Text);
    const col2List = colRows.filter((r) => r.col2Text);
    const rowsPerCol = room.rowsPerCol || Math.ceil((room.desksCount || colRows.length) / 2);

    const benchSvgHtml = includeBenchDiagrams
      ? (() => {
          const matrix = Array.isArray(room.seatMatrix) ? room.seatMatrix : [];
          const col1 = matrix.filter((d) => (d.columnIndex || (d.deskNo <= rowsPerCol ? 1 : 2)) === 1).reverse();
          const col2 = matrix.filter((d) => (d.columnIndex || (d.deskNo <= rowsPerCol ? 1 : 2)) === 2).reverse();
          const firstDesk = matrix[0];
          const lLabel = room.leftLabel || firstDesk?.leftSeat?.branch || 'CS';
          const rLabel = room.rightLabel || firstDesk?.rightSeat?.branch || 'EC';
          const renderBenchCard = (d) => `
            <div class="bench-box">
              <span>• ${escapeHtml(d.leftSeat?.occupied ? d.leftSeat.shortNo : '—')}</span>
              <span class="desk-id">D${d.deskNo}</span>
              <span>${escapeHtml(d.rightSeat?.occupied ? d.rightSeat.shortNo : '—')} •</span>
            </div>
          `;
          return `
            <div class="diagram-box">
              <div class="diagram-cols">
                <div class="diagram-col">
                  ${col2.map(renderBenchCard).join('')}
                  <div class="branch-footer"><span>${escapeHtml(lLabel)}</span><span>${escapeHtml(rLabel)}</span></div>
                </div>
                <div class="diagram-col">
                  ${col1.map(renderBenchCard).join('')}
                  <div class="branch-footer"><span>${escapeHtml(lLabel)}</span><span>${escapeHtml(rLabel)}</span></div>
                </div>
              </div>
              <div class="diagram-bottom">
                <span>● Invigilator: <strong>${escapeHtml(room.invigilatorName || 'TBA')}</strong></span>
                <span>Door</span>
              </div>
            </div>
          `;
        })()
      : '';

    const summaryRanges = Array.isArray(room.branchUsnRanges) && room.branchUsnRanges.length > 0
      ? room.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay} (${b.count})`).join(' &nbsp;|&nbsp; ')
      : escapeHtml(room.usnRange || '');

    return `
      <div class="room-block">
        <div class="room-meta">
          <div><strong>${escapeHtml(room.roomNumber)}</strong> (${escapeHtml(room.floor || '')})</div>
          <div>Invigilator: <strong>${escapeHtml(room.invigilatorName || 'TBA')}</strong></div>
        </div>
        <div class="room-ranges">${summaryRanges}</div>
        <div class="col-grid">
          <div>
            <div class="col-title">${escapeHtml(room.roomNumber)} — Column 1 (Desks 1–${rowsPerCol})</div>
            ${col1List.map((r) => `<div class="pair-line">${escapeHtml(r.col1Text)}</div>`).join('') || '<div class="pair-line">No seats</div>'}
          </div>
          <div>
            <div class="col-title">${escapeHtml(room.roomNumber)} — Column 2 (Desks ${rowsPerCol + 1}–${room.desksCount || colRows.length})</div>
            ${col2List.map((r) => `<div class="pair-line">${escapeHtml(r.col2Text)}</div>`).join('') || '<div class="pair-line">—</div>'}
          </div>
        </div>
        ${benchSvgHtml}
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>GEC Mosalehosahalli - Seating Sheet (${escapeHtml(schedule?.subjectCode || '')})</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 0; font-size: 12px; }
    .header { text-align: center; border-bottom: 2px solid #111827; padding-bottom: 8px; margin-bottom: 12px; }
    .header h1 { font-size: 18px; margin: 0 0 2px; text-transform: uppercase; letter-spacing: 0.4px; }
    .header p { margin: 2px 0; font-size: 11px; color: #374151; }
    .meta-row { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; font-weight: 600; border: 1px solid #d1d5db; padding: 6px 10px; border-radius: 4px; background: #f9fafb; }
    .room-block { border: 1.5px solid #1f2937; border-radius: 6px; padding: 10px 12px; margin-bottom: 14px; page-break-inside: avoid; }
    .room-meta { display: flex; justify-content: space-between; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; margin-bottom: 4px; font-size: 13px; }
    .room-ranges { font-size: 11px; color: #374151; margin-bottom: 8px; font-family: monospace; }
    .col-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .col-title { font-weight: 700; text-decoration: underline; margin-bottom: 6px; font-size: 12px; }
    .pair-line { font-family: monospace; font-size: 12px; font-weight: 700; padding: 3px 0; border-bottom: 1px solid #e5e7eb; }
    .diagram-box { margin-top: 10px; border: 1px dashed #6b7280; padding: 8px; border-radius: 4px; }
    .diagram-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: end; }
    .diagram-col { display: flex; flex-direction: column; gap: 4px; }
    .bench-box { display: flex; justify-content: space-between; border: 1px solid #374151; padding: 3px 8px; font-family: monospace; font-size: 11px; font-weight: 700; border-radius: 3px; }
    .desk-id { color: #6b7280; font-size: 9px; }
    .branch-footer { display: flex; justify-content: space-between; font-weight: 700; font-size: 11px; padding: 2px 6px 0; }
    .diagram-bottom { display: flex; justify-content: space-between; margin-top: 6px; padding-top: 4px; border-top: 1px solid #e5e7eb; font-size: 11px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Government Engineering College, Mosalehosahalli</h1>
    <p>Examination Hall Bench &amp; USN Seating Allocation Sheet</p>
  </div>
  <div class="meta-row">
    <span>Date: ${escapeHtml(dateFormatted)} (${escapeHtml(schedule?.session || 'Morning')})</span>
    <span>Sem: ${escapeHtml(semFormatted)}</span>
    <span>Scheme: ${escapeHtml(schedule?.scheme || '2022')}</span>
    <span>Type: ${escapeHtml(schedule?.examMode || 'Regular')}</span>
    <span>Duration: ${escapeHtml(schedule?.duration || '2 Hours 30 Minutes')}</span>
  </div>
  <div class="meta-row">
    <span>Subject: ${escapeHtml(schedule?.subjectCode || '')} — ${escapeHtml(schedule?.subjectName || '')}</span>
    <span>Branches: ${escapeHtml(schedule?.department || '')}</span>
    <span>Sections: ${escapeHtml(schedule?.sections || 'All')}</span>
  </div>
  ${roomsHtml}
</body>
</html>`;
}

export function printOfficialSeatingSheet(schedule, includeBenchDiagrams = true) {
  const html = buildPrintableSheetHtml(schedule, includeBenchDiagrams);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1000);
    }
  }, 150);
}

export default function ExamSeatingSheetModal({ schedule, onClose }) {
  const [showDiagrams, setShowDiagrams] = useState(true);
  if (!schedule) return null;

  const dateFormatted = formatSheetDate(schedule);
  const semFormatted = formatRomanSemesters(schedule.semester);
  const rooms = schedule.roomAllocations || [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-[#07132a] border border-cyan-400/50 shadow-[0_0_50px_rgba(0,242,254,0.25)] overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Controls */}
        <div className="px-5 py-4 border-b border-cyan-500/20 bg-[#061024] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-black text-white">
              Official Seating Allocation Sheet ({schedule.subjectCode})
            </h2>
            <p className="text-[11px] text-slate-400">
              Government Engineering College, Mosalehosahalli • AI-Generated PDF, CSV Export &amp; Printable Sheet
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDiagrams((prev) => !prev)}
              className="px-3 py-1.5 rounded-xl bg-[#0c1b3a] border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{showDiagrams ? 'Hide Bench Diagrams' : 'Show Bench Diagrams'}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerCsvDownload(schedule)}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Download CSV</span>
            </button>
            <button
              type="button"
              onClick={() => triggerPdfDownload(schedule, { includeBenchDiagrams: showDiagrams })}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download AI PDF</span>
            </button>
            <button
              type="button"
              onClick={() => printOfficialSeatingSheet(schedule, showDiagrams)}
              className="px-3 py-1.5 rounded-xl bg-[#0c1b3a] border border-cyan-500/30 hover:border-cyan-400 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sheet Body Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#040b19]">
          {/* Official Header Matching Handwritten Sheet */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#08152e] border border-cyan-500/30 text-center space-y-2">
            <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-wide">
              Government Engineering College, Mosalehosahalli
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-cyan-300">
              <span>Date: <strong className="text-white">{dateFormatted}</strong> ({schedule.session || 'Morning'})</span>
              <span>Sem: <strong className="text-white">{semFormatted}</strong></span>
              <span>Scheme: <strong className="text-white">{schedule.scheme || '2022'}</strong></span>
              <span>Type: <strong className="text-white">{schedule.examMode || 'Regular'}</strong></span>
              <span>Duration: <strong className="text-white">{schedule.duration}</strong></span>
            </div>
            <div className="text-xs text-slate-300">
              <strong>{schedule.subjectCode}</strong> — {schedule.subjectName} • Branches: <strong className="text-cyan-200">{schedule.department}</strong>
              {schedule.sections ? <> • Sections: <strong className="text-amber-300">{schedule.sections}</strong></> : null}
            </div>
          </div>

          {rooms.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[#08152e] border border-cyan-500/20 text-xs text-slate-400">
              No rooms allocated yet for this examination schedule.
            </div>
          ) : (
            rooms.map((room, idx) => {
              const sheetRows = buildColumnSheetRows(room);
              const rowsPerCol = room.rowsPerCol || Math.ceil((room.desksCount || sheetRows.length) / 2);

              return (
                <div key={room.id || idx} className="p-4 sm:p-5 rounded-2xl bg-[#08152e] border border-cyan-500/25 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-cyan-500/20">
                    <div>
                      <h4 className="text-base font-black text-white">
                        {room.roomNumber} <span className="text-xs font-semibold text-cyan-300">({room.floor})</span>
                      </h4>
                      <div className="text-[11px] font-mono text-cyan-300 mt-0.5">
                        {Array.isArray(room.branchUsnRanges) && room.branchUsnRanges.length > 0
                          ? room.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay} (${b.count})`).join(' | ')
                          : room.usnRange}
                      </div>
                    </div>
                    <div className="text-xs text-rose-200 font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-400" />
                      <span>Invigilator: {room.invigilatorName || 'TBA'}</span>
                    </div>
                  </div>

                  {/* Two-Column Paired USN Sheet Matching Image 2 */}
                  {sheetRows.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 rounded-xl bg-[#040b19] border border-cyan-500/20 space-y-1.5">
                        <div className="text-xs font-black text-cyan-300 underline mb-2">
                          {room.roomNumber} — Column 1 (Desks 1–{rowsPerCol})
                        </div>
                        {sheetRows.map((row) => row.col1Text && (
                          <div key={`c1-${row.rowNo}`} className="font-mono text-xs font-bold text-white border-b border-cyan-500/10 py-1">
                            {row.col1Text}
                          </div>
                        ))}
                      </div>

                      <div className="p-3 rounded-xl bg-[#040b19] border border-cyan-500/20 space-y-1.5">
                        <div className="text-xs font-black text-cyan-300 underline mb-2">
                          {room.roomNumber} — Column 2 (Desks {rowsPerCol + 1}–{room.desksCount || sheetRows.length})
                        </div>
                        {sheetRows.map((row) => row.col2Text && (
                          <div key={`c2-${row.rowNo}`} className="font-mono text-xs font-bold text-white border-b border-cyan-500/10 py-1">
                            {row.col2Text}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {showDiagrams && (
                    <ExamRoomBenchDiagram room={room} schedule={schedule} />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

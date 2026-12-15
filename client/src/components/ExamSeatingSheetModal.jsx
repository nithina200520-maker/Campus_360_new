import React, { useEffect, useState } from 'react';
import { Download, Printer, X, LayoutGrid, FileSpreadsheet } from 'lucide-react';
import {
  buildNoticeBoardRoomModel,
  generateAllocationCsvString,
  getBranchShortCode,
} from '../utils/examAllocator';
import { resolvePdfBaseTitle, triggerPdfDownload } from '../utils/examPdfGenerator';
import ExamRoomBenchDiagram from './ExamRoomBenchDiagram';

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

function buildBranchSubjectLegendList(schedule) {
  const raw = Array.isArray(schedule?.aiAnalysis?.branchSummary) && schedule.aiAnalysis.branchSummary.length > 0
    ? schedule.aiAnalysis.branchSummary
    : (Array.isArray(schedule?.branchConfigs) ? schedule.branchConfigs : []);
  return raw
    .map((b) => {
      const branch = String(b.shortCode || getBranchShortCode(b.department)).toUpperCase();
      const code = String(b.branchSubjectCode || '').trim();
      const name = String(b.branchSubjectName || '').trim();
      if (!code && !name) return null;
      return {
        branch,
        subjectCode: code || schedule?.subjectCode || '',
        subjectName: name || schedule?.subjectName || '',
        benchSide: b.benchSide || 'auto',
        count: b.studentCount ?? b.netCount ?? 0,
      };
    })
    .filter(Boolean);
}

function buildPrintableSheetHtml(schedule, opts = {}) {
  const rooms = Array.isArray(schedule?.roomAllocations) ? schedule.roomAllocations : [];
  const docTitle = resolvePdfBaseTitle(schedule, opts);
  const subjectLegend = buildBranchSubjectLegendList(schedule);
  const perPage = rooms.length === 3 ? 3 : Math.min(4, Math.max(2, rooms.length));
  const pages = [];
  for (let i = 0; i < rooms.length; i += perPage) {
    pages.push(rooms.slice(i, i + perPage));
  }
  if (pages.length === 0) pages.push([]);

  const legendFooterHtml = subjectLegend.length > 0
    ? `<div class="legend-strip">${subjectLegend.map((item) =>
        `<span><strong>${escapeHtml(item.branch)}</strong>: ${escapeHtml(item.subjectCode)}${item.subjectName ? ` (${escapeHtml(item.subjectName)})` : ''}</span>`
      ).join(' &nbsp;|&nbsp; ')}</div>`
    : '';

  const pagesHtml = pages
    .map((group) => {
      const cols = rooms.length === 1 ? 1 : perPage;
      const cardsHtml = group
        .map((room) => {
          const m = buildNoticeBoardRoomModel(room, schedule);
          const dataRowsHtml = m.rows
            .map(
              (r) => `
              <tr>
                <td class="sl">${escapeHtml(r.leftSl)}</td>
                <td class="usn">${escapeHtml(r.leftUsn)}</td>
                <td class="sl div-l">${escapeHtml(r.rightSl)}</td>
                <td class="usn">${escapeHtml(r.rightUsn)}</td>
              </tr>`
            )
            .join('');

          const footerRowsHtml = m.footerRows
            .map(
              (f, fi) => `
              <tr class="${fi === 0 ? 'footer-start' : ''}">
                <td class="br-lbl">${escapeHtml(f.c1Label)}</td>
                <td class="br-cnt">${escapeHtml(f.c1Count)}</td>
                <td class="br-lbl div-l">${escapeHtml(f.c2Label)}</td>
                <td class="br-cnt">${escapeHtml(f.c2Count)}</td>
              </tr>`
            )
            .join('');

          return `
            <div class="slip">
              <div class="slip-hdr">
                <div class="col-name">${escapeHtml(m.collegeName)}</div>
                <div class="arr-title">${escapeHtml(m.heading)}</div>
                <div class="meta-line">
                  <span>Date : ${escapeHtml(m.dateDisplay)}</span>
                  <span>Time : ${escapeHtml(m.timeDisplay)}</span>
                </div>
                <div class="meta-line">
                  <span>Sub code : ${escapeHtml(m.subCodeDisplay)}</span>
                  <span><strong>R No : ${escapeHtml(m.roomNumber)}</strong></span>
                </div>
                <div class="sem-line">${escapeHtml(m.examBanner)}</div>
              </div>
              <table class="grid">
                <thead>
                  <tr>
                    <th class="sl">Sl NO</th>
                    <th>USN</th>
                    <th class="sl div-l">SL NO</th>
                    <th>USN</th>
                  </tr>
                </thead>
                <tbody>
                  ${dataRowsHtml}
                  ${footerRowsHtml}
                </tbody>
              </table>
            </div>`;
        })
        .join('');

      return `
        <div class="sheet-page-wrap">
          <div class="sheet-page" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));">
            ${cardsHtml}
          </div>
          ${legendFooterHtml}
        </div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(docTitle)}</title>
  <style>
    @page { size: A4 landscape; margin: 7mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 0; font-size: 9px; }
    .sheet-page-wrap { page-break-after: always; }
    .sheet-page-wrap:last-child { page-break-after: auto; }
    .sheet-page { display: grid; gap: 8px; align-items: start; }
    .legend-strip { margin-top: 6px; padding-top: 4px; border-top: 0.8px solid #cbd5e1; font-size: 7.5px; color: #334155; }
    .slip { width: 100%; }
    .slip-hdr { text-align: center; margin-bottom: 3px; }
    .col-name { font-size: 9px; font-weight: 700; letter-spacing: 0.1px; }
    .arr-title { font-size: 8.5px; font-weight: 600; margin: 1px 0 2px; }
    .meta-line { display: flex; justify-content: space-between; font-size: 8px; padding: 0 2px; }
    .sem-line { font-size: 8.5px; font-weight: 700; margin-top: 2px; }
    table.grid { width: 100%; border-collapse: collapse; border: 1.4px solid #1f2937; }
    table.grid th, table.grid td { border: 0.8px solid #374151; padding: 2px 3px; text-align: center; height: 15px; font-size: 8.5px; }
    table.grid th { background: #f3f4f6; font-size: 7.5px; font-weight: 700; }
    td.sl, th.sl { width: 13%; }
    td.usn { width: 37%; font-weight: 600; letter-spacing: 0.1px; }
    td.div-l, th.div-l { border-left: 1.4px solid #1f2937 !important; }
    tr.footer-start td { border-top: 1.5px solid #1f2937 !important; }
    td.br-lbl, td.br-cnt { font-weight: 700; font-size: 8.5px; }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>`;
}

export function printOfficialSeatingSheet(schedule, opts = {}) {
  const html = buildPrintableSheetHtml(schedule, opts);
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
  const [showDiagrams, setShowDiagrams] = useState(false);
  const [pdfTitle, setPdfTitle] = useState('');

  useEffect(() => {
    setPdfTitle(schedule?.aiAnalysis?.pdfTitle || schedule?.pdfTitle || '');
  }, [schedule]);

  if (!schedule) return null;

  const rooms = Array.isArray(schedule.roomAllocations) ? schedule.roomAllocations : [];
  const subjectLegend = buildBranchSubjectLegendList(schedule);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-7xl max-h-[93vh] flex flex-col rounded-3xl bg-[#07132a] border border-cyan-400/50 shadow-[0_0_50px_rgba(0,242,254,0.25)] overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Controls */}
        <div className="px-5 py-4 border-b border-cyan-500/20 bg-[#061024] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-black text-white">
              Official Notice-Board Seating Sheet ({schedule.subjectCode})
            </h2>
            <p className="text-[11px] text-slate-400">
              GOVT. ENGINEERING COLLEGE, Mosalehosahalli • Landscape Side-by-Side Hall Format (AI Generated)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#0c1b3a] border border-cyan-500/30 rounded-xl px-2.5 py-1">
              <span className="text-[10px] font-bold text-cyan-300">PDF Title:</span>
              <input
                type="text"
                value={pdfTitle}
                onChange={(e) => setPdfTitle(e.target.value)}
                placeholder="Custom PDF name..."
                className="w-36 sm:w-44 bg-transparent text-white text-xs outline-none placeholder:text-slate-500"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowDiagrams((prev) => !prev)}
              className="px-3 py-1.5 rounded-xl bg-[#0c1b3a] border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{showDiagrams ? 'Hide Hall Benches' : 'Show Hall Benches'}</span>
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
              onClick={() => triggerPdfDownload(schedule, { pdfTitle })}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download AI PDF</span>
            </button>
            <button
              type="button"
              onClick={() => printOfficialSeatingSheet(schedule, { pdfTitle })}
              className="px-3 py-1.5 rounded-xl bg-[#0c1b3a] border border-cyan-500/30 hover:border-cyan-400 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Landscape</span>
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

        {/* Sheet Body Preview matching Official Printed Notice-Board Format */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-slate-100 text-slate-900">
          {rooms.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white border border-slate-300 text-xs text-slate-500">
              No rooms allocated yet for this examination schedule.
            </div>
          ) : (
            <>
              <div className="bg-slate-100 text-slate-900">
                {(subjectLegend.length > 0 ||
                (Array.isArray(schedule?.aiAnalysis?.skippedUsns) && schedule.aiAnalysis.skippedUsns.length > 0) ||
                (Array.isArray(schedule?.aiAnalysis?.addedUsns) && schedule.aiAnalysis.addedUsns.length > 0)) ? (
                  <div className="mb-4 p-3 rounded-xl bg-white border border-slate-300 flex flex-wrap items-center gap-4 text-[11px] text-slate-800">
                    {subjectLegend.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-slate-900">Exam Papers:</strong>
                        {subjectLegend.map((item, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px]">
                            <strong>{item.branch}</strong>: {item.subjectCode}{item.subjectName ? ` (${item.subjectName})` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                    {Array.isArray(schedule?.aiAnalysis?.skippedUsns) && schedule.aiAnalysis.skippedUsns.length > 0 && (
                      <span>
                        <strong className="text-rose-700">Skipped ({schedule.aiAnalysis.skippedUsns.length}):</strong>{' '}
                        <span className="font-mono">{schedule.aiAnalysis.skippedUsns.join(', ')}</span>
                      </span>
                    )}
                    {Array.isArray(schedule?.aiAnalysis?.addedUsns) && schedule.aiAnalysis.addedUsns.length > 0 && (
                      <span>
                        <strong className="text-emerald-700">Added ({schedule.aiAnalysis.addedUsns.length}):</strong>{' '}
                        <span className="font-mono">{schedule.aiAnalysis.addedUsns.join(', ')}</span>
                      </span>
                    )}
                  </div>
                ) : null}
              </div>

              <div className={`grid gap-4 ${
                rooms.length === 1
                  ? 'grid-cols-1 max-w-md mx-auto'
                  : rooms.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : rooms.length === 3
                      ? 'grid-cols-1 md:grid-cols-3'
                      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
              }`}>
                {rooms.map((room, idx) => {
                  const m = buildNoticeBoardRoomModel(room, schedule);
                  return (
                    <div
                      key={room.id || idx}
                      className="bg-white p-3 rounded-lg border border-slate-300 shadow-sm flex flex-col"
                    >
                      <div className="text-center space-y-0.5 mb-2">
                        <div className="text-[11px] font-bold tracking-tight text-slate-900">
                          {m.collegeName}
                        </div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-800">
                          {m.heading}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-700 pt-0.5">
                          <span>Date : {m.dateDisplay}</span>
                          <span>Time : {m.timeDisplay}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-700">
                          <span>Sub code : {m.subCodeDisplay}</span>
                          <span className="font-bold text-slate-900">R No : {m.roomNumber}</span>
                        </div>
                        <div className="text-[10.5px] font-bold text-slate-900 pt-0.5">
                          {m.examBanner}
                        </div>
                      </div>

                      <table className="w-full border-collapse border border-slate-800 text-[10px] text-center">
                        <thead>
                          <tr className="bg-slate-100 text-slate-900 font-bold">
                            <th className="border border-slate-700 py-1 px-1 w-[13%]">Sl NO</th>
                            <th className="border border-slate-700 py-1 px-1 w-[37%]">USN</th>
                            <th className="border border-slate-700 border-l-2 border-l-slate-900 py-1 px-1 w-[13%]">SL NO</th>
                            <th className="border border-slate-700 py-1 px-1 w-[37%]">USN</th>
                          </tr>
                        </thead>
                        <tbody>
                          {m.rows.map((r) => (
                            <tr key={r.leftSl} className="hover:bg-slate-50">
                              <td className="border border-slate-400 py-0.5 px-1 font-medium text-slate-700">{r.leftSl}</td>
                              <td className="border border-slate-400 py-0.5 px-1 font-mono font-semibold text-slate-900">{r.leftUsn}</td>
                              <td className="border border-slate-400 border-l-2 border-l-slate-900 py-0.5 px-1 font-medium text-slate-700">{r.rightSl}</td>
                              <td className="border border-slate-400 py-0.5 px-1 font-mono font-semibold text-slate-900">{r.rightUsn}</td>
                            </tr>
                          ))}
                          {m.footerRows.map((f, fi) => (
                            <tr
                              key={`f-${fi}`}
                              className={`bg-slate-50 font-bold text-slate-900 ${fi === 0 ? 'border-t-2 border-t-slate-900' : ''}`}
                            >
                              <td className="border border-slate-700 py-1 px-1">{f.c1Label}</td>
                              <td className="border border-slate-700 py-1 px-1">{f.c1Count}</td>
                              <td className="border border-slate-700 border-l-2 border-l-slate-900 py-1 px-1">{f.c2Label}</td>
                              <td className="border border-slate-700 py-1 px-1">{f.c2Count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>

              {showDiagrams && (
                <div className="space-y-4 pt-4 border-t border-slate-300">
                  <div className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Classroom Desk Maps (Preview)
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {rooms.map((room, rIdx) => (
                      <div key={rIdx} className="p-4 rounded-2xl bg-white border border-slate-300">
                        <ExamRoomBenchDiagram room={room} schedule={schedule} printable />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

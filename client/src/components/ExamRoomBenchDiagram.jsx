import React, { useMemo, useState } from 'react';
import { getUsnShortDisplay } from '../utils/examAllocator';

function buildFallbackLayout(room, schedule, studentUsn = '', benchOverride = null) {
  const depts = String(schedule?.department || '')
    .split(',')
    .map((d) => d.trim())
    .filter(Boolean);
  const shortCodes = depts.map((d) => {
    const lower = d.toLowerCase();
    if (lower.includes('computer')) return 'CS';
    if (lower.includes('electronics')) return 'EC';
    if (lower.includes('electrical')) return 'EE';
    if (lower.includes('civil')) return 'CV';
    if (lower.includes('mechanical')) return 'ME';
    if (lower.includes('artificial')) return 'AD';
    if (lower.includes('information')) return 'IS';
    return d.slice(0, 2).toUpperCase();
  });
  const leftLabel = shortCodes[0] || 'CS';
  const rightLabel = shortCodes[1] || leftLabel;

  const cleanStart = String(room?.startUsn || '').trim().toUpperCase();
  const cleanEnd = String(room?.endUsn || '').trim().toUpperCase();
  const m1 = cleanStart.match(/^(.*?)(\d+)$/);
  const m2 = cleanEnd.match(/^(.*?)(\d+)$/);
  let count = Math.max(2, parseInt(room?.capacity, 10) || 16);
  let usns = [];
  if (m1 && m2 && m1[1] === m2[1]) {
    const startN = parseInt(m1[2], 10);
    const endN = parseInt(m2[2], 10);
    if (!Number.isNaN(startN) && !Number.isNaN(endN) && endN >= startN) {
      count = Math.min(120, endN - startN + 1);
      const w = Math.max(m1[2].length, m2[2].length);
      usns = Array.from({ length: count }, (_, idx) => `${m1[1]}${String(startN + idx).padStart(w, '0')}`);
    }
  }

  const totalBenches = benchOverride && benchOverride >= 2
    ? benchOverride
    : (parseInt(room?.desksCount, 10) || Math.max(4, Math.min(40, count)));
  const rowsPerCol = Math.ceil(totalBenches / 2);
  const cleanTarget = String(studentUsn || '').trim().toUpperCase();
  const isDual = shortCodes.length >= 2;

  const makeDesk = (deskNo) => {
    const leftUsn = deskNo <= count ? (usns[deskNo - 1] || `${leftLabel}${String(deskNo).padStart(3, '0')}`) : null;
    const rightUsn = isDual && deskNo <= count
      ? `4HG24${rightLabel}${String(deskNo).padStart(3, '0')}`
      : null;

    return {
      benchNo: deskNo,
      leftSeat: {
        occupied: Boolean(leftUsn),
        shortNo: leftUsn ? getUsnShortDisplay(leftUsn) : '',
        branch: leftLabel,
        usn: leftUsn,
        isCurrentUser: Boolean(cleanTarget && leftUsn && leftUsn.toUpperCase() === cleanTarget),
      },
      rightSeat: {
        occupied: Boolean(rightUsn),
        shortNo: rightUsn ? getUsnShortDisplay(rightUsn) : '',
        branch: rightLabel,
        usn: rightUsn,
        isCurrentUser: Boolean(cleanTarget && rightUsn && rightUsn.toUpperCase() === cleanTarget),
      },
    };
  };

  const rightColumn = Array.from({ length: rowsPerCol }, (_, i) => makeDesk(i + 1)).reverse();
  const leftColumn = Array.from({ length: totalBenches - rowsPerCol }, (_, i) => makeDesk(rowsPerCol + i + 1)).reverse();

  return {
    totalBenches,
    rowsPerCol,
    studentCount: count * (isDual ? 2 : 1),
    leftLabel,
    rightLabel,
    leftColumn,
    rightColumn,
  };
}

export function buildRoomBenchLayout(room, schedule, studentUsn = '', benchOverride = null) {
  const matrix = Array.isArray(room?.seatMatrix) ? room.seatMatrix : [];
  if (matrix.length === 0) {
    const base = buildFallbackLayout(room, schedule, studentUsn, benchOverride);
    let matchedSeat = null;
    for (const b of [...base.rightColumn, ...base.leftColumn]) {
      if (b.leftSeat.isCurrentUser) {
        matchedSeat = { benchNo: b.benchNo, side: 'Left Seat', seat: b.leftSeat };
        break;
      }
      if (b.rightSeat.isCurrentUser) {
        matchedSeat = { benchNo: b.benchNo, side: 'Right Seat', seat: b.rightSeat };
        break;
      }
    }
    return { ...base, matchedSeat };
  }

  const cleanTarget = String(studentUsn || '').trim().toUpperCase();
  const totalBenches = matrix.length;
  const rowsPerCol = room?.rowsPerCol || Math.ceil(totalBenches / 2);

  const normalizedDesks = matrix.map((d) => {
    const leftU = d.leftSeat?.occupied ? d.leftSeat.usn : null;
    const rightU = d.rightSeat?.occupied ? d.rightSeat.usn : null;
    return {
      benchNo: d.deskNo,
      columnIndex: d.columnIndex || (d.deskNo <= rowsPerCol ? 1 : 2),
      leftSeat: {
        occupied: Boolean(d.leftSeat?.occupied),
        shortNo: d.leftSeat?.shortNo || (leftU ? getUsnShortDisplay(leftU) : ''),
        branch: d.leftSeat?.branch || room.leftLabel || 'CS',
        usn: leftU,
        isCurrentUser: Boolean(cleanTarget && leftU && leftU.toUpperCase() === cleanTarget),
      },
      rightSeat: {
        occupied: Boolean(d.rightSeat?.occupied),
        shortNo: d.rightSeat?.shortNo || (rightU ? getUsnShortDisplay(rightU) : ''),
        branch: d.rightSeat?.branch || room.rightLabel || 'EC',
        usn: rightU,
        isCurrentUser: Boolean(cleanTarget && rightU && rightU.toUpperCase() === cleanTarget),
      },
    };
  });

  // Right column (Column 1: front-to-back bottom-to-top, e.g. 04 top -> 01 bottom)
  // Left column (Column 2: front-to-back bottom-to-top, e.g. 08 top -> 05 bottom)
  const rightColumn = normalizedDesks.filter((d) => d.columnIndex === 1).reverse();
  const leftColumn = normalizedDesks.filter((d) => d.columnIndex === 2).reverse();

  let matchedSeat = null;
  let assignedCount = 0;
  for (const b of normalizedDesks) {
    if (b.leftSeat.occupied) assignedCount += 1;
    if (b.rightSeat.occupied) assignedCount += 1;
    if (!matchedSeat && b.leftSeat.isCurrentUser) {
      matchedSeat = { benchNo: b.benchNo, side: 'Left Seat', seat: b.leftSeat };
    }
    if (!matchedSeat && b.rightSeat.isCurrentUser) {
      matchedSeat = { benchNo: b.benchNo, side: 'Right Seat', seat: b.rightSeat };
    }
  }

  const firstDesk = normalizedDesks[0];
  return {
    totalBenches,
    rowsPerCol,
    studentCount: assignedCount,
    leftLabel: room?.leftLabel || firstDesk?.leftSeat?.branch || 'CS',
    rightLabel: room?.rightLabel || firstDesk?.rightSeat?.branch || 'EC',
    leftColumn,
    rightColumn,
    matchedSeat,
  };
}

/**
 * Classroom Bench Seating Diagram matching the Room No 103 layout:
 * - Two vertical columns filled bottom-to-top (Right col: 01..04, Left col: 05..08)
 * - Left vertical side of every desk = Branch 1 (CS) back-to-back
 * - Right vertical side of every desk = Branch 2 (EC) back-to-back
 * - Invigilator spot at bottom-left, Door at bottom-right
 */
export default function ExamRoomBenchDiagram({
  room,
  schedule,
  studentUsn = '',
  compact = false,
  printable = false,
}) {
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [customBenches, setCustomBenches] = useState(null);

  const hasStoredMatrix = Array.isArray(room?.seatMatrix) && room.seatMatrix.length > 0;

  const layout = useMemo(
    () => buildRoomBenchLayout(room, schedule, studentUsn, hasStoredMatrix ? null : customBenches),
    [room, schedule, studentUsn, customBenches, hasStoredMatrix]
  );

  const invigilatorDisplay = room?.invigilatorName || 'TBA';
  const showBranchPairLabels = layout.leftLabel !== layout.rightLabel || layout.rightColumn.some((d) => d.rightSeat.occupied);

  const renderBenchBox = (bench) => {
    const hasStudentMatch = bench.leftSeat.isCurrentUser || bench.rightSeat.isCurrentUser;
    const leftText = bench.leftSeat.occupied ? (bench.leftSeat.shortNo || String(bench.benchNo).padStart(2, '0')) : '—';
    const rightText = bench.rightSeat.occupied ? (bench.rightSeat.shortNo || String(bench.benchNo).padStart(2, '0')) : '—';

    return (
      <div
        key={bench.benchNo}
        className={`relative flex items-center justify-between rounded-lg border px-2.5 sm:px-3 transition-all ${
          compact ? 'py-1.5' : 'py-2'
        } ${
          printable
            ? 'bg-slate-50 border-slate-400 text-slate-900'
            : hasStudentMatch
              ? 'bg-emerald-950/80 border-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
              : 'bg-[#071631] border-cyan-400/50 hover:border-cyan-300'
        }`}
      >
        {/* Left side (Vertical Branch 1 column, e.g. CS) */}
        <button
          type="button"
          onClick={() => setSelectedSeat({ benchNo: bench.benchNo, side: 'Left Seat', ...bench.leftSeat })}
          title={bench.leftSeat.occupied ? `Desk ${bench.benchNo} • Left (${bench.leftSeat.branch}): ${bench.leftSeat.usn}` : `Desk ${bench.benchNo} • Left Seat (Vacant)`}
          className="flex items-center gap-1.5 group cursor-pointer"
        >
          <span
            className={`inline-block rounded-full transition-transform group-hover:scale-125 ${
              compact ? 'w-2 h-2' : 'w-2.5 h-2.5'
            } ${
              bench.leftSeat.isCurrentUser
                ? 'bg-emerald-400 ring-4 ring-emerald-400/40 animate-pulse'
                : bench.leftSeat.occupied
                  ? (printable ? 'bg-slate-900' : 'bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.8)]')
                  : 'border border-slate-500 bg-transparent'
            }`}
          />
          <span
            className={`font-mono font-bold ${compact ? 'text-[10px]' : 'text-xs'} ${
              printable
                ? 'text-slate-900'
                : bench.leftSeat.isCurrentUser
                  ? 'text-emerald-300'
                  : bench.leftSeat.occupied
                    ? 'text-white'
                    : 'text-slate-500'
            }`}
          >
            {leftText}
          </span>
        </button>

        {/* Center desk label (D1..Dn matching diagram specification) */}
        <span className={`text-[9px] font-mono font-bold select-none ${
          hasStudentMatch
            ? 'text-emerald-300'
            : printable
              ? 'text-slate-600'
              : 'text-cyan-300/75'
        }`}>
          {hasStudentMatch ? `D${bench.benchNo}*` : `D${bench.benchNo}`}
        </span>

        {/* Right side (Vertical Branch 2 column, e.g. EC) */}
        <button
          type="button"
          onClick={() => setSelectedSeat({ benchNo: bench.benchNo, side: 'Right Seat', ...bench.rightSeat })}
          title={bench.rightSeat.occupied ? `Desk ${bench.benchNo} • Right (${bench.rightSeat.branch}): ${bench.rightSeat.usn}` : `Desk ${bench.benchNo} • Right Seat (Vacant)`}
          className="flex items-center gap-1.5 group cursor-pointer"
        >
          <span
            className={`font-mono font-bold ${compact ? 'text-[10px]' : 'text-xs'} ${
              printable
                ? 'text-slate-900'
                : bench.rightSeat.isCurrentUser
                  ? 'text-emerald-300'
                  : bench.rightSeat.occupied
                    ? 'text-white'
                    : 'text-slate-500'
            }`}
          >
            {rightText}
          </span>
          <span
            className={`inline-block rounded-full transition-transform group-hover:scale-125 ${
              compact ? 'w-2 h-2' : 'w-2.5 h-2.5'
            } ${
              bench.rightSeat.isCurrentUser
                ? 'bg-emerald-400 ring-4 ring-emerald-400/40 animate-pulse'
                : bench.rightSeat.occupied
                  ? (printable ? 'bg-slate-700' : 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]')
                  : 'border border-slate-500 bg-transparent'
            }`}
          />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-3 text-left">
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b ${printable ? 'border-slate-300' : 'border-cyan-500/20'}`}>
        <div>
          <div className={`text-[10px] font-bold uppercase tracking-wider ${printable ? 'text-slate-600' : 'text-cyan-400'}`}>
            Examination Hall Vertical Bench Layout
          </div>
          <h3 className={`text-lg sm:text-xl font-black tracking-wide uppercase ${printable ? 'text-slate-900' : 'text-white'}`}>
            {room?.roomNumber || 'Room 103'}
            {room?.floor ? (
              <span className={`text-xs font-semibold ml-2 normal-case ${printable ? 'text-slate-600' : 'text-slate-300'}`}>
                ({room.floor})
              </span>
            ) : null}
          </h3>
          <div className={`text-[11px] ${printable ? 'text-slate-700' : 'text-slate-400'}`}>
            {room?.buildingName || 'Main Academic Block'} • USN Ranges:{' '}
            <span className={`font-mono font-bold ${printable ? 'text-slate-900' : 'text-cyan-300'}`}>
              {room?.usnRange || `${room?.startUsn || 'Start'} – ${room?.endUsn || 'End'}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className={`px-2.5 py-1 rounded-lg border font-bold ${printable ? 'bg-slate-100 border-slate-300 text-slate-900' : 'bg-[#040b19] border-cyan-500/30 text-cyan-300'}`}>
            {layout.totalBenches} Desks
          </span>
          <span className={`px-2.5 py-1 rounded-lg border font-bold ${printable ? 'bg-slate-100 border-slate-300 text-slate-900' : 'bg-[#040b19] border-amber-500/30 text-amber-300'}`}>
            {layout.studentCount} Students
          </span>
          {!compact && !hasStoredMatrix && !printable && (
            <div className="flex items-center gap-1 bg-[#040b19] border border-cyan-500/30 rounded-lg px-2 py-0.5">
              <span className="text-[10px] text-slate-400">Desks:</span>
              <button
                type="button"
                onClick={() => setCustomBenches(Math.max(4, layout.totalBenches - 2))}
                className="px-1.5 text-cyan-300 font-bold hover:text-white cursor-pointer"
              >-</button>
              <span className="font-mono text-white font-bold">{layout.totalBenches}</span>
              <button
                type="button"
                onClick={() => setCustomBenches(Math.min(40, layout.totalBenches + 2))}
                className="px-1.5 text-cyan-300 font-bold hover:text-white cursor-pointer"
              >+</button>
            </div>
          )}
        </div>
      </div>

      {layout.matchedSeat && (
        <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-xs text-emerald-200 flex items-center justify-between gap-2">
          <span>
            <strong className="text-emerald-300">Your Allocated Seat:</strong> Desk <strong>#{layout.matchedSeat.benchNo}</strong> • <strong>{layout.matchedSeat.side}</strong> ({layout.matchedSeat.seat.branch})
          </span>
          <span className="font-mono font-bold text-white">{layout.matchedSeat.seat.usn}</span>
        </div>
      )}

      {/* Room Outer Walls + 2 Vertical Bench Columns (Left Col: Benches N..half+1, Right Col: Benches half..1) + Bottom-Left Invigilator + Bottom-Right Door */}
      <div className={`relative rounded-2xl border-2 p-3 sm:p-5 pb-10 ${
        printable
          ? 'border-slate-700 bg-white'
          : 'border-cyan-400/70 bg-[#040d1f] shadow-[inset_0_0_30px_rgba(6,182,212,0.1)]'
      }`}>
        <div className="grid grid-cols-2 gap-4 sm:gap-10 items-end">
          {/* Left Column (Benches rowsPerCol+1 .. D from bottom to top, e.g. 05 bottom -> 08 top) */}
          <div className="space-y-2">
            {layout.leftColumn.map(renderBenchBox)}
            <div className={`flex items-center justify-between px-3 pt-1 text-[11px] font-black tracking-wider ${printable ? 'text-slate-900' : 'text-cyan-300'}`}>
              <span>{layout.leftLabel}</span>
              {showBranchPairLabels && <span className={printable ? 'text-slate-700' : 'text-amber-300'}>{layout.rightLabel}</span>}
            </div>
          </div>

          {/* Right Column (Benches 1 .. rowsPerCol from bottom to top, e.g. 01 bottom -> 04 top) */}
          <div className="space-y-2">
            {layout.rightColumn.map(renderBenchBox)}
            <div className={`flex items-center justify-between px-3 pt-1 text-[11px] font-black tracking-wider ${printable ? 'text-slate-900' : 'text-cyan-300'}`}>
              <span>{layout.leftLabel}</span>
              {showBranchPairLabels && <span className={printable ? 'text-slate-700' : 'text-amber-300'}>{layout.rightLabel}</span>}
            </div>
          </div>
        </div>

        {/* Bottom-Left Invigilator Spot (matches sketch "● Invigilator") */}
        <div className={`mt-4 pt-2 border-t flex items-center justify-between gap-2 ${printable ? 'border-slate-200' : 'border-cyan-500/20'}`}>
          <div className="flex items-center gap-2 text-xs">
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${printable ? 'bg-slate-900' : 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)]'}`} />
            <span className={`font-bold ${printable ? 'text-slate-900' : 'text-rose-200'}`}>
              Invigilator: {invigilatorDisplay}
            </span>
          </div>
          <span className={`text-[10px] font-mono ${printable ? 'text-slate-500' : 'text-slate-400'}`}>
            Left column side = {layout.leftLabel} • Right column side = {showBranchPairLabels ? layout.rightLabel : 'Single Seat'}
          </span>
        </div>

        {/* Door Marker at Bottom-Right */}
        <div className={`absolute -bottom-3 right-6 flex items-center gap-1.5 border-2 px-3 py-0.5 rounded-lg shadow-lg ${
          printable ? 'bg-white border-slate-700 text-slate-900' : 'bg-[#07132a] border-emerald-400'
        }`}>
          <span className={`w-2 h-2 rounded-full ${printable ? 'bg-slate-800' : 'bg-emerald-400 animate-pulse'}`} />
          <span className={`text-[10px] font-black uppercase tracking-widest ${printable ? 'text-slate-900' : 'text-emerald-300'}`}>Door</span>
        </div>
      </div>

      {/* Interactive Seat Click Banner (shows full USN on click) */}
      {selectedSeat && !printable && (
        <div className="p-2.5 rounded-xl bg-[#071631] border border-cyan-500/30 flex items-center justify-between text-xs">
          <div className="text-slate-200">
            <span className="font-bold text-cyan-300">Desk #{selectedSeat.benchNo} ({selectedSeat.side}):</span>{' '}
            {selectedSeat.occupied ? (
              <span className="font-mono font-bold text-white">{selectedSeat.usn} ({selectedSeat.branch})</span>
            ) : (
              <span className="text-slate-400">Vacant seat</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSelectedSeat(null)}
            className="text-slate-400 hover:text-white text-[11px] font-bold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

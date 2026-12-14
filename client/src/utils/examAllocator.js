/**
 * Shared Exam Seating & AI Bench Allocation Engine
 * Used by both the Express backend (server/examDb.js, server/index.js)
 * and React frontend (client/src/components/ExamSystem.jsx).
 */

export const BRANCH_SHORT_MAP = {
  'Computer Science & Engineering': 'CS',
  'Electronics & Communication Engineering': 'EC',
  'Electrical & Electronics Engineering': 'EE',
  'Civil Engineering': 'CV',
  'Mechanical Engineering': 'ME',
  'Artificial Intelligence & Data Science': 'AD',
  'Information Science & Engineering': 'IS',
};

export const ROMAN_SEM_MAP = {
  '1st Semester': 'I',
  '2nd Semester': 'II',
  '3rd Semester': 'III',
  '4th Semester': 'IV',
  '5th Semester': 'V',
  '6th Semester': 'VI',
  '7th Semester': 'VII',
  '8th Semester': 'VIII',
};

export function getBranchShortCode(department = '') {
  const clean = String(department || '').trim();
  if (!clean) return 'GN';
  if (BRANCH_SHORT_MAP[clean]) return BRANCH_SHORT_MAP[clean];
  return clean
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 2)
    .toUpperCase() || 'GN';
}

export function inferBatchYearFromSemester(semester = '', scheme = '2022', examDate = '') {
  const baseYear = examDate && /^\d{4}/.test(examDate)
    ? parseInt(examDate.slice(0, 4), 10)
    : 2026;
  const semText = String(semester || '').toLowerCase();
  let academicOffset = 2; // Default 3rd/4th sem (4HG24...)
  if (semText.includes('1st') || semText.includes('2nd')) academicOffset = 1;
  else if (semText.includes('3rd') || semText.includes('4th')) academicOffset = 2;
  else if (semText.includes('5th') || semText.includes('6th')) academicOffset = 3;
  else if (semText.includes('7th') || semText.includes('8th')) academicOffset = 4;

  // For scheme 2025 with early semesters, keep admission year >= 25 unless overridden
  const yearFull = scheme === '2025' && academicOffset > 2 ? baseYear - 1 : baseYear - academicOffset;
  return String(Math.max(20, yearFull % 100)).padStart(2, '0');
}

export function buildDefaultStartUsn(department, semester = '3rd Semester', scheme = '2022', examDate = '') {
  const branchCode = getBranchShortCode(department);
  const yearTwo = inferBatchYearFromSemester(semester, scheme, examDate);
  return `4HG${yearTwo}${branchCode}001`;
}

export function parseUsnComponents(usn = '') {
  const clean = String(usn || '').trim().toUpperCase();
  const match = clean.match(/^(.*?)(\d+)$/);
  if (!match) {
    return { valid: false, raw: clean, prefix: clean, number: 1, width: 3 };
  }
  return {
    valid: true,
    raw: clean,
    prefix: match[1],
    number: parseInt(match[2], 10),
    width: Math.max(2, match[2].length),
  };
}

export function formatUsnFromStart(startUsn, offsetIndex) {
  const parsed = parseUsnComponents(startUsn);
  if (!parsed.valid) {
    return `${parsed.raw || 'USN'}${String(offsetIndex + 1).padStart(3, '0')}`;
  }
  const num = parsed.number + offsetIndex;
  return `${parsed.prefix}${String(num).padStart(parsed.width, '0')}`;
}

/**
 * Formats USN suffix for room sketch display matching "01, 02, ..., 08"
 * while preserving 3-digit numbers >= 100.
 */
export function getUsnShortDisplay(usn = '') {
  const clean = String(usn || '').trim().toUpperCase();
  if (!clean) return '';
  const match = clean.match(/(\d+)$/);
  if (!match) return clean.slice(-3);
  const n = parseInt(match[1], 10);
  if (n >= 100) return String(n);
  return String(n).padStart(2, '0');
}

/**
 * Generates ordered student objects [{ usn, shortNo, branch, department, section }]
 * for a given branch configuration.
 */
export function buildBranchStudentQueue(branchConfig = {}) {
  const department = String(branchConfig.department || '').trim();
  const shortCode = (branchConfig.shortCode || getBranchShortCode(department)).toUpperCase();
  const sections = String(branchConfig.sections || '').trim();
  const count = Math.max(0, parseInt(branchConfig.studentCount, 10) || 0);
  const startUsn = String(branchConfig.startUsn || '').trim().toUpperCase() || `4HG24${shortCode}001`;
  const customListRaw = String(branchConfig.customUsns || '').trim();

  if (customListRaw) {
    const tokens = customListRaw
      .split(/[\s,;]+/)
      .map((t) => t.trim().toUpperCase())
      .filter(Boolean);

    // Guard: if a single USN (like Ending USN "4HG25CS068") was typed instead of a list,
    // treat it as an inclusive USN range from startUsn..token instead of shrinking count to 1!
    if (tokens.length === 1) {
      const startParsed = parseUsnComponents(startUsn);
      const endParsed = parseUsnComponents(tokens[0]);
      if (startParsed.valid && endParsed.valid && startParsed.prefix === endParsed.prefix && endParsed.number >= startParsed.number) {
        const rangeCount = endParsed.number - startParsed.number + 1;
        const students = [];
        for (let i = 0; i < rangeCount; i += 1) {
          const usn = formatUsnFromStart(startUsn, i);
          students.push({
            usn,
            shortNo: getUsnShortDisplay(usn),
            branch: shortCode,
            department,
            sections,
          });
        }
        return students;
      }
      if (count > 1) {
        // Ignore single accidental token if count > 1
        const students = [];
        for (let i = 0; i < count; i += 1) {
          const usn = formatUsnFromStart(startUsn, i);
          students.push({
            usn,
            shortNo: getUsnShortDisplay(usn),
            branch: shortCode,
            department,
            sections,
          });
        }
        return students;
      }
    }

    if (tokens.length > 0) {
      return tokens.map((usn) => ({
        usn,
        shortNo: getUsnShortDisplay(usn),
        branch: shortCode,
        department,
        sections,
      }));
    }
  }

  // Also honor explicit endUsn if provided without customUsns
  const explicitEndUsn = String(branchConfig.endUsn || '').trim().toUpperCase();
  if (explicitEndUsn && count === 0) {
    const startParsed = parseUsnComponents(startUsn);
    const endParsed = parseUsnComponents(explicitEndUsn);
    if (startParsed.valid && endParsed.valid && startParsed.prefix === endParsed.prefix && endParsed.number >= startParsed.number) {
      const rangeCount = endParsed.number - startParsed.number + 1;
      return Array.from({ length: rangeCount }, (_, i) => {
        const usn = formatUsnFromStart(startUsn, i);
        return { usn, shortNo: getUsnShortDisplay(usn), branch: shortCode, department, sections };
      });
    }
  }

  const students = [];
  for (let i = 0; i < count; i += 1) {
    const usn = formatUsnFromStart(startUsn, i);
    students.push({
      usn,
      shortNo: getUsnShortDisplay(usn),
      branch: shortCode,
      department,
      sections,
    });
  }
  return students;
}

/**
 * Partitions branches into balanced Left and Right vertical desk columns so no
 * same-branch students share a desk, matching the handwritten seating rule:
 * "1 side full CSE back to back vertically and another side vertically as ECE".
 */
function partitionBranchesIntoStreams(branchQueues) {
  if (branchQueues.length === 0) {
    return { leftStream: [], rightStream: [], leftLabel: 'CS', rightLabel: 'EC', mode: 'single' };
  }
  if (branchQueues.length === 1) {
    const q = branchQueues[0];
    return {
      leftStream: [...q.students],
      rightStream: [],
      leftLabel: q.shortCode,
      rightLabel: q.shortCode,
      mode: 'single',
    };
  }
  if (branchQueues.length === 2) {
    const [b1, b2] = branchQueues;
    return {
      leftStream: [...b1.students],
      rightStream: [...b2.students],
      leftLabel: b1.shortCode,
      rightLabel: b2.shortCode,
      mode: 'dual',
    };
  }

  // 3+ branches: greedy balanced 2-partition sorted by branch count descending
  const sorted = [...branchQueues].sort((a, b) => b.students.length - a.students.length);
  const leftStream = [];
  const rightStream = [];
  const leftLabels = [];
  const rightLabels = [];

  for (const q of sorted) {
    if (leftStream.length <= rightStream.length) {
      leftStream.push(...q.students);
      leftLabels.push(q.shortCode);
    } else {
      rightStream.push(...q.students);
      rightLabels.push(q.shortCode);
    }
  }

  return {
    leftStream,
    rightStream,
    leftLabel: leftLabels.join('/') || 'BR1',
    rightLabel: rightLabels.join('/') || 'BR2',
    mode: 'multi',
  };
}

/**
 * Computes contiguous From-To USN ranges per branch inside one room.
 */
function summarizeRoomUsnRanges(seats) {
  const byBranch = new Map();
  for (const desk of seats) {
    for (const side of [desk.leftSeat, desk.rightSeat]) {
      if (!side?.occupied || !side.usn) continue;
      if (!byBranch.has(side.branch)) {
        byBranch.set(side.branch, {
          branch: side.branch,
          department: side.department || side.branch,
          count: 0,
          firstUsn: side.usn,
          lastUsn: side.usn,
          usns: [],
        });
      }
      const entry = byBranch.get(side.branch);
      entry.count += 1;
      entry.lastUsn = side.usn;
      entry.usns.push(side.usn);
    }
  }
  return Array.from(byBranch.values()).map((entry) => ({
    branch: entry.branch,
    department: entry.department,
    count: entry.count,
    startUsn: entry.firstUsn,
    endUsn: entry.lastUsn,
    rangeDisplay: entry.firstUsn === entry.lastUsn
      ? entry.firstUsn
      : `${entry.firstUsn} To ${entry.lastUsn}`,
  }));
}

/**
 * Distributes `totalItems` as evenly as possible across rooms without exceeding each room's capacity.
 */
function computeBalancedQuotas(totalItems, roomCapacities) {
  const n = roomCapacities.length;
  const quotas = new Array(n).fill(0);
  if (n === 0 || totalItems <= 0) return quotas;

  let remaining = Math.min(
    totalItems,
    roomCapacities.reduce((sum, cap) => sum + Math.max(0, cap), 0)
  );

  while (remaining > 0) {
    let progressed = false;
    for (let i = 0; i < n && remaining > 0; i += 1) {
      if (quotas[i] < roomCapacities[i]) {
        quotas[i] += 1;
        remaining -= 1;
        progressed = true;
      }
    }
    if (!progressed) break;
  }
  return quotas;
}

/**
 * Core AI Analysis & Vertical Column Bench Allocator.
 * Supports:
 * - 'balanced' (default): divides each branch equally across all selected rooms (e.g. 68+64 across 3 rooms -> ~23/room each, or 80 across 4 rooms x 10 benches @ 2/bench = 20/room)
 * - 'sequential': fills Room 1 completely before spilling into Room 2
 */
export function analyzeAndAllocateExamSeats({
  branchConfigs = [],
  selectedRooms = [],
  singleBranchMode = 'one-per-desk', // 'one-per-desk' | 'two-per-desk'
  distributionMode = 'balanced', // 'balanced' | 'sequential'
} = {}) {
  const normalizedBranches = branchConfigs
    .filter((b) => b && (b.department || b.shortCode))
    .map((b) => {
      const shortCode = (b.shortCode || getBranchShortCode(b.department)).toUpperCase();
      const students = buildBranchStudentQueue({ ...b, shortCode });
      return {
        department: b.department || shortCode,
        shortCode,
        studentCount: students.length,
        startUsn: students[0]?.usn || (b.startUsn || '').toUpperCase(),
        endUsn: students[students.length - 1]?.usn || '',
        sections: b.sections || '',
        students,
      };
    });

  const totalStudents = normalizedBranches.reduce((sum, b) => sum + b.students.length, 0);
  const { leftStream, rightStream, leftLabel, rightLabel, mode } = partitionBranchesIntoStreams(normalizedBranches);

  const allowSingleTwoPerDesk = mode === 'single' && singleBranchMode === 'two-per-desk';
  const requiredDesks = mode === 'single'
    ? (allowSingleTwoPerDesk ? Math.ceil(totalStudents / 2) : totalStudents)
    : Math.max(leftStream.length, rightStream.length);

  const cleanRooms = selectedRooms
    .filter((r) => r && (r.roomNumber || r.name))
    .map((r, idx) => {
      const rawDesks = Math.max(2, parseInt(r.desksCount ?? r.desks ?? Math.ceil((r.capacity || 40) / 2), 10) || 20);
      const desksCount = rawDesks;
      const benchColumns = Math.max(1, parseInt(r.benchColumns, 10) || 2);
      return {
        order: idx + 1,
        blueprintNodeCode: r.blueprintNodeCode || r.node_code || '',
        roomNumber: r.roomNumber || r.name,
        labNumber: r.labNumber || (r.category === 'Laboratory' ? (r.roomNumber || r.name) : ''),
        buildingName: r.buildingName || 'Main Academic Block',
        floor: r.floor || 'Ground Floor',
        category: r.category || 'Classroom',
        desksCount,
        benchColumns,
        invigilatorName: (r.invigilatorName || '').trim(),
        additionalInstructions: (r.additionalInstructions || '').trim(),
      };
    });

  const totalDesksConfigured = cleanRooms.reduce((sum, r) => sum + r.desksCount, 0);
  const totalSeatCapacity = mode === 'single' && !allowSingleTwoPerDesk
    ? totalDesksConfigured
    : totalDesksConfigured * 2;

  const isBalanced = distributionMode !== 'sequential';
  const deskCaps = cleanRooms.map((r) => r.desksCount);
  const singleSeatCaps = cleanRooms.map((r) => (allowSingleTwoPerDesk ? r.desksCount * 2 : r.desksCount));

  const leftQuotas = isBalanced
    ? (mode === 'single'
        ? computeBalancedQuotas(leftStream.length, singleSeatCaps)
        : computeBalancedQuotas(leftStream.length, deskCaps))
    : null;
  const rightQuotas = isBalanced && mode !== 'single'
    ? computeBalancedQuotas(rightStream.length, deskCaps)
    : null;

  let leftCursor = 0;
  let rightCursor = 0;
  const allocatedRooms = [];

  for (let roomIdx = 0; roomIdx < cleanRooms.length; roomIdx += 1) {
    const room = cleanRooms[roomIdx];
    const desks = [];
    const D = room.desksCount;
    const cols = Math.min(2, room.benchColumns || 2);
    const rowsPerCol = cols === 2 ? Math.ceil(D / 2) : D;

    const roomTotalLeftTarget = isBalanced
      ? (mode === 'single' ? Math.min(D, leftQuotas[roomIdx]) : leftQuotas[roomIdx])
      : D;
    const roomTotalRightTarget = isBalanced
      ? (mode === 'single'
          ? (allowSingleTwoPerDesk ? Math.max(0, leftQuotas[roomIdx] - D) : 0)
          : rightQuotas[roomIdx])
      : D;

    let leftUsedInRoom = 0;
    let rightUsedInRoom = 0;

    for (let deskNo = 1; deskNo <= D; deskNo += 1) {
      let leftStudent = null;
      let rightStudent = null;

      if (mode === 'single') {
        if (leftUsedInRoom < roomTotalLeftTarget && leftCursor < leftStream.length) {
          leftStudent = leftStream[leftCursor++];
          leftUsedInRoom += 1;
        }
      } else {
        if (leftUsedInRoom < roomTotalLeftTarget && leftCursor < leftStream.length) {
          leftStudent = leftStream[leftCursor++];
          leftUsedInRoom += 1;
        }
        if (rightUsedInRoom < roomTotalRightTarget && rightCursor < rightStream.length) {
          rightStudent = rightStream[rightCursor++];
          rightUsedInRoom += 1;
        }
      }

      const columnIndex = cols === 2 ? (deskNo <= rowsPerCol ? 1 : 2) : 1;
      const rowFromFront = cols === 2
        ? (deskNo <= rowsPerCol ? deskNo : deskNo - rowsPerCol)
        : deskNo;

      desks.push({
        deskNo,
        columnIndex,
        rowFromFront,
        leftSeat: leftStudent
          ? {
              occupied: true,
              usn: leftStudent.usn,
              shortNo: leftStudent.shortNo,
              branch: leftStudent.branch,
              department: leftStudent.department,
            }
          : { occupied: false, usn: null, shortNo: '', branch: leftLabel, department: '' },
        rightSeat: rightStudent
          ? {
              occupied: true,
              usn: rightStudent.usn,
              shortNo: rightStudent.shortNo,
              branch: rightStudent.branch,
              department: rightStudent.department,
            }
          : { occupied: false, usn: null, shortNo: '', branch: rightLabel, department: '' },
      });
    }

    // In single-branch two-per-desk mode, fill right side with remaining room quota sequentially
    if (allowSingleTwoPerDesk) {
      for (const desk of desks) {
        if (isBalanced && rightUsedInRoom >= roomTotalRightTarget) break;
        if (leftCursor < leftStream.length) {
          const st = leftStream[leftCursor++];
          rightUsedInRoom += 1;
          desk.rightSeat = {
            occupied: true,
            usn: st.usn,
            shortNo: st.shortNo,
            branch: st.branch,
            department: st.department,
          };
        }
      }
    }

    const branchUsnRanges = summarizeRoomUsnRanges(desks);
    const assignedStudentsCount = desks.reduce(
      (cnt, d) => cnt + (d.leftSeat.occupied ? 1 : 0) + (d.rightSeat.occupied ? 1 : 0),
      0
    );

    const primaryRange = branchUsnRanges[0];
    const startUsn = branchUsnRanges.length > 0
      ? branchUsnRanges.map((r) => r.startUsn).join(' / ')
      : '';
    const endUsn = branchUsnRanges.length > 0
      ? branchUsnRanges.map((r) => r.endUsn).join(' / ')
      : '';

    const summaryRangeText = branchUsnRanges
      .map((r) => `${r.branch}: ${r.rangeDisplay}`)
      .join(' | ');

    allocatedRooms.push({
      ...room,
      rowsPerCol,
      leftLabel,
      rightLabel,
      capacity: mode === 'single' && !allowSingleTwoPerDesk ? D : D * 2,
      assignedCount: assignedStudentsCount,
      startUsn: primaryRange ? primaryRange.startUsn : '',
      endUsn: primaryRange ? primaryRange.endUsn : '',
      allStartUsns: startUsn,
      allEndUsns: endUsn,
      usnRangeSummary: summaryRangeText || 'Unassigned / Reserve',
      branchUsnRanges,
      seatMatrix: desks,
      additionalInstructions: room.additionalInstructions || (
        room.invigilatorName
          ? `Invigilator: ${room.invigilatorName}${summaryRangeText ? ` • ${summaryRangeText}` : ''}`
          : summaryRangeText
      ),
    });
  }

  const unassignedStudents = [
    ...leftStream.slice(leftCursor),
    ...rightStream.slice(rightCursor),
  ];

  const assignedStudentsTotal = totalStudents - unassignedStudents.length;
  const deficitDesks = Math.max(0, requiredDesks - totalDesksConfigured);

  return {
    feasible: totalStudents > 0 && cleanRooms.length > 0 && unassignedStudents.length === 0,
    mode,
    leftLabel,
    rightLabel,
    totalStudents,
    assignedStudentsTotal,
    unassignedCount: unassignedStudents.length,
    unassignedStudents: unassignedStudents.slice(0, 20),
    totalDesksConfigured,
    requiredDesks,
    deficitDesks,
    totalSeatCapacity,
    utilizationPercent: totalDesksConfigured > 0
      ? Math.min(100, Math.round((assignedStudentsTotal / totalSeatCapacity) * 100))
      : 0,
    branchSummary: normalizedBranches.map(({ students, ...rest }) => rest),
    allocatedRooms,
  };
}

/**
 * Finds exact seat & desk details for a student USN inside a room allocation.
 */
export function findStudentSeatInRoom(roomAllocation, studentUsn = '') {
  const cleanUsn = String(studentUsn || '').trim().toUpperCase();
  if (!cleanUsn || !roomAllocation) return null;

  const matrix = Array.isArray(roomAllocation.seatMatrix) ? roomAllocation.seatMatrix : [];
  for (const desk of matrix) {
    if (desk.leftSeat?.occupied && String(desk.leftSeat.usn || '').toUpperCase() === cleanUsn) {
      return {
        deskNo: desk.deskNo,
        columnIndex: desk.columnIndex || 1,
        side: 'Left Seat',
        branch: desk.leftSeat.branch,
        usn: desk.leftSeat.usn,
      };
    }
    if (desk.rightSeat?.occupied && String(desk.rightSeat.usn || '').toUpperCase() === cleanUsn) {
      return {
        deskNo: desk.deskNo,
        columnIndex: desk.columnIndex || 1,
        side: 'Right Seat',
        branch: desk.rightSeat.branch,
        usn: desk.rightSeat.usn,
      };
    }
  }

  // Fallback: range check across branchUsnRanges or startUsn..endUsn
  const ranges = Array.isArray(roomAllocation.branchUsnRanges) && roomAllocation.branchUsnRanges.length > 0
    ? roomAllocation.branchUsnRanges
    : [{ startUsn: roomAllocation.startUsn, endUsn: roomAllocation.endUsn }];

  for (const rng of ranges) {
    const start = String(rng.startUsn || '').trim().toUpperCase();
    const end = String(rng.endUsn || '').trim().toUpperCase();
    if (!start && !end) continue;
    if (start && cleanUsn < start) continue;
    if (end && cleanUsn > end) continue;
    return { deskNo: null, columnIndex: null, side: '', branch: rng.branch || '', usn: cleanUsn };
  }

  return null;
}

/**
 * Formats room desk pairs column-wise matching the handwritten GEC Mosalehosahalli sheet:
 * Column 1 (Right/Front col 1..rowsPerCol) vs Column 2 (Left col rowsPerCol+1..D).
 */
export function buildColumnSheetRows(roomAllocation) {
  const matrix = Array.isArray(roomAllocation?.seatMatrix) ? roomAllocation.seatMatrix : [];
  if (matrix.length === 0) return [];
  const rowsPerCol = roomAllocation.rowsPerCol || Math.ceil(matrix.length / 2);
  const col1 = matrix.filter((d) => (d.columnIndex || (d.deskNo <= rowsPerCol ? 1 : 2)) === 1);
  const col2 = matrix.filter((d) => (d.columnIndex || (d.deskNo <= rowsPerCol ? 1 : 2)) === 2);
  const maxRows = Math.max(col1.length, col2.length);

  const formatPair = (desk) => {
    if (!desk) return '';
    const l = desk.leftSeat?.occupied ? desk.leftSeat.usn : '';
    const r = desk.rightSeat?.occupied ? desk.rightSeat.usn : '';
    if (l && r) return `${l} - ${r}`;
    return l || r || 'Vacant';
  };

  return Array.from({ length: maxRows }, (_, idx) => ({
    rowNo: idx + 1,
    col1DeskNo: col1[idx]?.deskNo || null,
    col1Text: formatPair(col1[idx]),
    col2DeskNo: col2[idx]?.deskNo || null,
    col2Text: formatPair(col2[idx]),
  }));
}

/**
 * Exports full exam seating arrangement matching the GEC Mosalehosahalli column sheet + student roster as CSV.
 */
export function generateAllocationCsvString(schedule) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [];

  rows.push(['Government Engineering College, Mosalehosahalli']);
  rows.push(['Official Examination Hall & Bench Seating Allocation Sheet']);
  rows.push(['Subject Code', schedule.subjectCode || '', 'Subject Name', schedule.subjectName || '']);
  rows.push(['Date', schedule.dateDisplay || schedule.examDate || '', 'Duration', schedule.duration || '']);
  rows.push(['Semester', schedule.semester || '', 'Scheme', schedule.scheme || '2022', 'Type', schedule.examMode || schedule.examType || 'Regular']);
  rows.push(['Sections', schedule.sections || 'All', 'Branches', schedule.department || '']);
  rows.push([]);

  rows.push(['ROOM SUMMARY & USN RANGES']);
  rows.push(['Room No', 'Floor', 'Desks', 'Students Seated', 'Invigilator', 'Branch-Wise USN Ranges']);
  for (const room of schedule.roomAllocations || []) {
    const ranges = Array.isArray(room.branchUsnRanges) && room.branchUsnRanges.length > 0
      ? room.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay} (${b.count})`).join(' | ')
      : room.usnRange || '';
    rows.push([
      room.roomNumber,
      room.floor || '',
      room.desksCount || '',
      room.assignedCount || '',
      room.invigilatorName || 'TBA',
      ranges,
    ]);
  }
  rows.push([]);

  for (const room of schedule.roomAllocations || []) {
    const sheetRows = buildColumnSheetRows(room);
    if (sheetRows.length === 0) continue;
    rows.push([`${room.roomNumber} (${room.floor || ''})`, `Invigilator: ${room.invigilatorName || 'TBA'}`]);
    rows.push([
      `${room.roomNumber} - Bench Column 1 (Desks 1-${room.rowsPerCol || Math.ceil((room.desksCount || 0) / 2)})`,
      `${room.roomNumber} - Bench Column 2 (Desks ${(room.rowsPerCol || Math.ceil((room.desksCount || 0) / 2)) + 1}-${room.desksCount || ''})`,
    ]);
    for (const sr of sheetRows) {
      rows.push([sr.col1Text, sr.col2Text]);
    }
    rows.push([]);
  }

  rows.push(['FLAT STUDENT DESK ROSTER']);
  rows.push(['Room No', 'Floor', 'Column', 'Desk No', 'Left Seat Branch', 'Left Seat USN', 'Right Seat Branch', 'Right Seat USN', 'Invigilator']);
  for (const room of schedule.roomAllocations || []) {
    for (const desk of room.seatMatrix || []) {
      if (!desk.leftSeat?.occupied && !desk.rightSeat?.occupied) continue;
      rows.push([
        room.roomNumber,
        room.floor || '',
        desk.columnIndex || 1,
        desk.deskNo,
        desk.leftSeat?.occupied ? desk.leftSeat.branch : '',
        desk.leftSeat?.occupied ? desk.leftSeat.usn : '',
        desk.rightSeat?.occupied ? desk.rightSeat.branch : '',
        desk.rightSeat?.occupied ? desk.rightSeat.usn : '',
        room.invigilatorName || 'TBA',
      ]);
    }
  }

  return rows.map((r) => r.map(esc).join(',')).join('\r\n');
}

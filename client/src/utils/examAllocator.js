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
 * Classifies a VTU/college USN into admission year, department code, roll number, and lateral-entry flag (400-499 series).
 */
export function parseUsnClassification(usn = '') {
  const clean = String(usn || '').trim().toUpperCase();
  if (!clean) {
    return { valid: false, usn: '', batchYear: Number.MAX_SAFE_INTEGER, deptCode: '', roll: 0, isLateral: false };
  }
  const m = clean.match(/^[0-9][A-Z]{2}(\d{2})([A-Z]{2,4})(\d{3,4})$/) || clean.match(/^.*?(\d{2})([A-Z]{2,4})(\d{3,4})$/);
  if (!m) {
    return { valid: false, usn: clean, batchYear: Number.MAX_SAFE_INTEGER, deptCode: '', roll: 0, isLateral: false };
  }
  const batchYear = parseInt(m[1], 10);
  const deptCode = m[2];
  const roll = parseInt(m[3], 10);
  const isLateral = roll >= 400 && roll <= 499;
  return { valid: true, usn: clean, batchYear, deptCode, roll, isLateral };
}

function compareUsnYearWise(a, b) {
  const pa = parseUsnClassification(a);
  const pb = parseUsnClassification(b);
  if (pa.batchYear !== pb.batchYear) return pa.batchYear - pb.batchYear;
  if (pa.deptCode !== pb.deptCode) return pa.deptCode.localeCompare(pb.deptCode);
  if (pa.roll !== pb.roll) return pa.roll - pb.roll;
  return String(a).localeCompare(String(b));
}

function resolveMainBatchYear(nonLateralUsns = [], fallbackStartUsn = '') {
  const yearCounts = new Map();
  for (const u of nonLateralUsns) {
    const c = parseUsnClassification(u);
    if (c.valid) {
      yearCounts.set(c.batchYear, (yearCounts.get(c.batchYear) || 0) + 1);
    }
  }
  if (yearCounts.size > 0) {
    let bestYear = null;
    let bestCount = -1;
    for (const [yr, cnt] of yearCounts.entries()) {
      if (cnt > bestCount) {
        bestCount = cnt;
        bestYear = yr;
      }
    }
    if (bestYear !== null) return bestYear;
  }
  const fb = parseUsnClassification(fallbackStartUsn);
  return fb.valid ? fb.batchYear : null;
}

/**
 * Expands comma/space/newline separated USN strings, range tokens (e.g. 4HG24CV401-4HG24CV420),
 * or shorthand roll numbers (e.g. 004, 007) relative to a branch startUsn.
 */
export function parseUsnTokenList(rawText = '', defaultStartUsn = '') {
  const cleanRaw = String(rawText || '').trim();
  if (!cleanRaw) return [];

  const startParsed = parseUsnComponents(defaultStartUsn);
  const rawTokens = cleanRaw
    .split(/[\s,;]+/)
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  const result = [];
  const seen = new Set();
  const pushUnique = (u) => {
    if (u && !seen.has(u)) {
      seen.add(u);
      result.push(u);
    }
  };

  for (const tok of rawTokens) {
    // Support range inside list, e.g. 4HG24CV401-4HG24CV420 or 4HG24CV401..4HG24CV420
    const rangeMatch = tok.match(/^([A-Z0-9]+?)(?:-|\.\.)([A-Z0-9]+)$/);
    if (rangeMatch) {
      const p1 = parseUsnComponents(rangeMatch[1]);
      const p2 = parseUsnComponents(rangeMatch[2]);
      if (p1.valid && p2.valid && p1.prefix === p2.prefix && p2.number >= p1.number && (p2.number - p1.number) <= 600) {
        const w = Math.max(p1.width, p2.width);
        for (let n = p1.number; n <= p2.number; n += 1) {
          pushUnique(`${p1.prefix}${String(n).padStart(w, '0')}`);
        }
        continue;
      }
    }

    // Pure numeric shorthand, e.g. "004" or "17" expanded using branch prefix
    if (/^\d{1,4}$/.test(tok) && startParsed.valid) {
      const num = parseInt(tok, 10);
      pushUnique(`${startParsed.prefix}${String(num).padStart(startParsed.width, '0')}`);
      continue;
    }

    pushUnique(tok);
  }

  return result;
}

/**
 * Generates ordered student objects PLUS skip/add audit details for a branch configuration.
 */
export function buildBranchStudentQueueWithMeta(branchConfig = {}) {
  const department = String(branchConfig.department || '').trim();
  const shortCode = (branchConfig.shortCode || getBranchShortCode(department)).toUpperCase();
  const sections = String(branchConfig.sections || '').trim();
  const branchSubjectCode = String(branchConfig.branchSubjectCode || '').trim().toUpperCase();
  const branchSubjectName = String(branchConfig.branchSubjectName || '').trim();
  const benchSide = ['left', 'right'].includes(branchConfig.benchSide) ? branchConfig.benchSide : 'auto';
  const count = Math.max(0, parseInt(branchConfig.studentCount, 10) || 0);
  const startUsn = String(branchConfig.startUsn || '').trim().toUpperCase() || `4HG24${shortCode}001`;
  const customListRaw = String(branchConfig.customUsns || '').trim();
  const skipRaw = String(branchConfig.skipUsns || '').trim();
  const addRaw = String(branchConfig.addUsns || '').trim();
  const addPosition = branchConfig.addPosition === 'before' ? 'before' : 'after';

  let baseUsns = [];
  if (customListRaw) {
    const tokens = parseUsnTokenList(customListRaw, startUsn);
    if (tokens.length === 1) {
      const startParsed = parseUsnComponents(startUsn);
      const endParsed = parseUsnComponents(tokens[0]);
      if (startParsed.valid && endParsed.valid && startParsed.prefix === endParsed.prefix && endParsed.number >= startParsed.number) {
        const rangeCount = endParsed.number - startParsed.number + 1;
        baseUsns = Array.from({ length: rangeCount }, (_, i) => formatUsnFromStart(startUsn, i));
      } else if (count > 1) {
        baseUsns = Array.from({ length: count }, (_, i) => formatUsnFromStart(startUsn, i));
      } else {
        baseUsns = tokens;
      }
    } else if (tokens.length > 1) {
      baseUsns = tokens;
    }
  }

  if (baseUsns.length === 0) {
    const explicitEndUsn = String(branchConfig.endUsn || '').trim().toUpperCase();
    if (explicitEndUsn && count === 0) {
      const startParsed = parseUsnComponents(startUsn);
      const endParsed = parseUsnComponents(explicitEndUsn);
      if (startParsed.valid && endParsed.valid && startParsed.prefix === endParsed.prefix && endParsed.number >= startParsed.number) {
        const rangeCount = endParsed.number - startParsed.number + 1;
        baseUsns = Array.from({ length: rangeCount }, (_, i) => formatUsnFromStart(startUsn, i));
      }
    } else {
      baseUsns = Array.from({ length: count }, (_, i) => formatUsnFromStart(startUsn, i));
    }
  }

  const skipTokens = parseUsnTokenList(skipRaw, startUsn);
  const skipSet = new Set(skipTokens);

  const skippedUsns = [];
  const remainingBase = [];
  for (const u of baseUsns) {
    if (skipSet.has(u)) {
      skippedUsns.push(u);
    } else {
      remainingBase.push(u);
    }
  }

  const addTokens = parseUsnTokenList(addRaw, startUsn).filter((u) => !skipSet.has(u));
  const baseNonLaterals = [];
  const baseLaterals = [];
  for (const u of remainingBase) {
    if (parseUsnClassification(u).isLateral) baseLaterals.push(u);
    else baseNonLaterals.push(u);
  }

  const addNonLaterals = [];
  const addLaterals = [];
  for (const u of addTokens) {
    if (parseUsnClassification(u).isLateral) addLaterals.push(u);
    else addNonLaterals.push(u);
  }

  const mainBatchYear = resolveMainBatchYear(baseNonLaterals, startUsn);
  const allLaterals = [...baseLaterals, ...addLaterals].sort(compareUsnYearWise);

  const olderYearNonLaterals = [];
  const regularAddNonLaterals = [];
  const regularBaseNonLaterals = [];
  const newerNonLaterals = [];

  const bucketNonLateral = (list, regularTarget) => {
    for (const u of list) {
      const c = parseUsnClassification(u);
      if (mainBatchYear !== null && c.valid && c.batchYear < mainBatchYear) {
        olderYearNonLaterals.push(u);
      } else if (mainBatchYear !== null && c.valid && c.batchYear > mainBatchYear) {
        newerNonLaterals.push(u);
      } else {
        regularTarget.push(u);
      }
    }
  };

  bucketNonLateral(addNonLaterals, regularAddNonLaterals);
  bucketNonLateral(baseNonLaterals, regularBaseNonLaterals);

  olderYearNonLaterals.sort(compareUsnYearWise);
  regularAddNonLaterals.sort(compareUsnYearWise);
  newerNonLaterals.sort(compareUsnYearWise);

  const orderedCandidates = addPosition === 'before'
    ? [
        ...olderYearNonLaterals,
        ...regularAddNonLaterals,
        ...regularBaseNonLaterals,
        ...newerNonLaterals,
        ...allLaterals,
      ]
    : [
        ...regularBaseNonLaterals,
        ...regularAddNonLaterals,
        ...olderYearNonLaterals,
        ...newerNonLaterals,
        ...allLaterals,
      ];

  const seenFinal = new Set();
  const baseSet = new Set(baseUsns);
  const finalUsns = [];
  const actuallyAdded = [];
  for (const u of orderedCandidates) {
    if (!seenFinal.has(u)) {
      seenFinal.add(u);
      finalUsns.push(u);
      if (!baseSet.has(u)) actuallyAdded.push(u);
    }
  }

  const students = finalUsns.map((usn) => ({
    usn,
    shortNo: getUsnShortDisplay(usn),
    branch: shortCode,
    department,
    sections,
    branchSubjectCode,
    branchSubjectName,
  }));

  return {
    students,
    baseCount: baseUsns.length,
    baseStartUsn: baseUsns[0] || startUsn,
    baseEndUsn: baseUsns[baseUsns.length - 1] || '',
    skippedCount: skippedUsns.length,
    skippedUsns,
    addedCount: actuallyAdded.length,
    addedUsns: actuallyAdded,
    netCount: students.length,
    branchSubjectCode,
    branchSubjectName,
    benchSide,
  };
}

/**
 * Generates ordered student objects [{ usn, shortNo, branch, department, section }]
 * for a given branch configuration.
 */
export function buildBranchStudentQueue(branchConfig = {}) {
  return buildBranchStudentQueueWithMeta(branchConfig).students;
}

/**
 * Partitions branches into Left and Right vertical desk streams:
 * - Respects explicit admin `benchSide` ('left' / 'right') for pairings like CSE vs ECE or ECE vs CSE
 * - For 'auto' with 3+ branches, groups branches sharing the same Subject Code on the same side
 *   so students writing identical papers never sit next to each other when avoidable.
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
    const s1 = b1.benchSide || 'auto';
    const s2 = b2.benchSide || 'auto';

    if (s1 === 'left' && s2 === 'left') {
      return {
        leftStream: [...b1.students, ...b2.students],
        rightStream: [],
        leftLabel: `${b1.shortCode}/${b2.shortCode}`,
        rightLabel: '',
        mode: 'dual',
      };
    }
    if (s1 === 'right' && s2 === 'right') {
      return {
        leftStream: [],
        rightStream: [...b1.students, ...b2.students],
        leftLabel: '',
        rightLabel: `${b1.shortCode}/${b2.shortCode}`,
        mode: 'dual',
      };
    }

    const swapToRightFirst = s1 === 'right' || s2 === 'left';
    const leftBranch = swapToRightFirst ? b2 : b1;
    const rightBranch = swapToRightFirst ? b1 : b2;

    return {
      leftStream: [...leftBranch.students],
      rightStream: [...rightBranch.students],
      leftLabel: leftBranch.shortCode,
      rightLabel: rightBranch.shortCode,
      mode: 'dual',
    };
  }

  // 3+ branches: place explicit left/right branches first, then place auto branches grouped by subject code
  const leftStream = [];
  const rightStream = [];
  const leftLabels = [];
  const rightLabels = [];
  const autoQueues = [];

  for (const q of branchQueues) {
    if (q.benchSide === 'left') {
      leftStream.push(...q.students);
      leftLabels.push(q.shortCode);
    } else if (q.benchSide === 'right') {
      rightStream.push(...q.students);
      rightLabels.push(q.shortCode);
    } else {
      autoQueues.push(q);
    }
  }

  // Group auto branches by subject code so identical-paper branches don't face each other across the same bench
  const conflictGroupsMap = new Map();
  for (const q of autoQueues) {
    const key = q.branchSubjectCode ? `SUB:${q.branchSubjectCode}` : `BR:${q.shortCode}`;
    if (!conflictGroupsMap.has(key)) {
      conflictGroupsMap.set(key, { key, branches: [], totalCount: 0 });
    }
    const grp = conflictGroupsMap.get(key);
    grp.branches.push(q);
    grp.totalCount += q.students.length;
  }

  const groups = Array.from(conflictGroupsMap.values()).sort((a, b) => b.totalCount - a.totalCount);

  if (groups.length === 1 && leftLabels.length === 0 && rightLabels.length === 0 && groups[0].branches.length >= 2) {
    // Only 1 conflict group across all auto branches: split by branch count greedily
    const sortedBranches = [...groups[0].branches].sort((a, b) => b.students.length - a.students.length);
    for (const q of sortedBranches) {
      if (leftStream.length <= rightStream.length) {
        leftStream.push(...q.students);
        leftLabels.push(q.shortCode);
      } else {
        rightStream.push(...q.students);
        rightLabels.push(q.shortCode);
      }
    }
  } else {
    for (const grp of groups) {
      const targetLeft = leftStream.length <= rightStream.length;
      if (targetLeft) {
        for (const q of grp.branches) {
          leftStream.push(...q.students);
          leftLabels.push(q.shortCode);
        }
      } else {
        for (const q of grp.branches) {
          rightStream.push(...q.students);
          rightLabels.push(q.shortCode);
        }
      }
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
          branchSubjectCode: side.branchSubjectCode || '',
          branchSubjectName: side.branchSubjectName || '',
          count: 0,
          firstUsn: side.usn,
          lastUsn: side.usn,
          usns: [],
        });
      }
      const entry = byBranch.get(side.branch);
      if (!entry.branchSubjectCode && side.branchSubjectCode) entry.branchSubjectCode = side.branchSubjectCode;
      if (!entry.branchSubjectName && side.branchSubjectName) entry.branchSubjectName = side.branchSubjectName;
      entry.count += 1;
      entry.lastUsn = side.usn;
      entry.usns.push(side.usn);
    }
  }
  return Array.from(byBranch.values()).map((entry) => ({
    branch: entry.branch,
    department: entry.department,
    branchSubjectCode: entry.branchSubjectCode,
    branchSubjectName: entry.branchSubjectName,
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
      const meta = buildBranchStudentQueueWithMeta({ ...b, shortCode });
      return {
        department: b.department || shortCode,
        shortCode,
        branchSubjectCode: meta.branchSubjectCode,
        branchSubjectName: meta.branchSubjectName,
        benchSide: meta.benchSide,
        baseCount: meta.baseCount,
        baseStartUsn: meta.baseStartUsn,
        baseEndUsn: meta.baseEndUsn,
        skippedCount: meta.skippedCount,
        skippedUsns: meta.skippedUsns,
        addedCount: meta.addedCount,
        addedUsns: meta.addedUsns,
        studentCount: meta.netCount,
        startUsn: meta.students[0]?.usn || (b.startUsn || '').toUpperCase(),
        endUsn: meta.students[meta.students.length - 1]?.usn || '',
        sections: b.sections || '',
        students: meta.students,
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
              branchSubjectCode: leftStudent.branchSubjectCode || '',
              branchSubjectName: leftStudent.branchSubjectName || '',
            }
          : { occupied: false, usn: null, shortNo: '', branch: leftLabel, department: '', branchSubjectCode: '', branchSubjectName: '' },
        rightSeat: rightStudent
          ? {
              occupied: true,
              usn: rightStudent.usn,
              shortNo: rightStudent.shortNo,
              branch: rightStudent.branch,
              department: rightStudent.department,
              branchSubjectCode: rightStudent.branchSubjectCode || '',
              branchSubjectName: rightStudent.branchSubjectName || '',
            }
          : { occupied: false, usn: null, shortNo: '', branch: rightLabel, department: '', branchSubjectCode: '', branchSubjectName: '' },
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
            branchSubjectCode: st.branchSubjectCode || '',
            branchSubjectName: st.branchSubjectName || '',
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

    const roomSubjectCodes = Array.from(
      new Set(
        desks.flatMap((d) => [
          d.leftSeat?.occupied ? d.leftSeat.branchSubjectCode : '',
          d.rightSeat?.occupied ? d.rightSeat.branchSubjectCode : '',
        ]).filter(Boolean)
      )
    );

    const roomSubjectDetails = branchUsnRanges.map((b) => ({
      branch: b.branch,
      subjectCode: b.branchSubjectCode || '',
      subjectName: b.branchSubjectName || '',
      count: b.count,
    }));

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
      roomSubjectCodes,
      roomSubjectDetails,
      seatMatrix: desks,
      additionalInstructions: room.additionalInstructions || summaryRangeText,
    });
  }

  const unassignedStudents = [
    ...leftStream.slice(leftCursor),
    ...rightStream.slice(rightCursor),
  ];

  const assignedStudentsTotal = totalStudents - unassignedStudents.length;
  const deficitDesks = Math.max(0, requiredDesks - totalDesksConfigured);

  const totalBaseStudents = normalizedBranches.reduce((sum, b) => sum + (b.baseCount || 0), 0);
  const totalSkipped = normalizedBranches.reduce((sum, b) => sum + (b.skippedCount || 0), 0);
  const totalAdded = normalizedBranches.reduce((sum, b) => sum + (b.addedCount || 0), 0);
  const skippedUsns = normalizedBranches.flatMap((b) => b.skippedUsns || []);
  const addedUsns = normalizedBranches.flatMap((b) => b.addedUsns || []);

  return {
    feasible: totalStudents > 0 && cleanRooms.length > 0 && unassignedStudents.length === 0,
    mode,
    leftLabel,
    rightLabel,
    totalBaseStudents,
    totalSkipped,
    totalAdded,
    skippedUsns,
    addedUsns,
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
        branchSubjectCode: desk.leftSeat.branchSubjectCode || '',
        branchSubjectName: desk.leftSeat.branchSubjectName || '',
      };
    }
    if (desk.rightSeat?.occupied && String(desk.rightSeat.usn || '').toUpperCase() === cleanUsn) {
      return {
        deskNo: desk.deskNo,
        columnIndex: desk.columnIndex || 1,
        side: 'Right Seat',
        branch: desk.rightSeat.branch,
        usn: desk.rightSeat.usn,
        branchSubjectCode: desk.rightSeat.branchSubjectCode || '',
        branchSubjectName: desk.rightSeat.branchSubjectName || '',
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
    return {
      deskNo: null,
      columnIndex: null,
      side: '',
      branch: rng.branch || '',
      usn: cleanUsn,
      branchSubjectCode: rng.branchSubjectCode || '',
      branchSubjectName: rng.branchSubjectName || '',
    };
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
 * Builds the exact GEC Mosalehosahalli Notice-Board Seating Slip data model for one hall
 * matching the official printed board format:
 * - Header: GOVT. ENGINEERING COLLEGE, Mosalehosahalli / SEATING ARRANGEMENT / Date & Time / Sub code & R No / Sem Examination
 * - Rows: Sl NO | USN | SL NO | USN (Left Branch 1..halfRows, Right Branch halfRows+1..2*halfRows)
 * - Footer Grid: CS, CV, EC, EE, ME counts + Room Number
 */
export function buildNoticeBoardRoomModel(roomAllocation, schedule = {}) {
  const matrix = Array.isArray(roomAllocation?.seatMatrix) ? roomAllocation.seatMatrix : [];
  const rawDate = String(schedule?.examDate || '');
  let dateDisplay = schedule?.dateDisplay || rawDate || '-';
  let examSeason = 'Dec/Jan 2026';

  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    const [yyyy, mm, dd] = rawDate.split('-');
    dateDisplay = `${dd}-${mm}-${yyyy}`;
    const mNum = parseInt(mm, 10);
    if (mNum === 11 || mNum === 12) examSeason = `Dec/Jan ${yyyy}`;
    else if (mNum === 1 || mNum === 2) examSeason = `Jan/Feb ${yyyy}`;
    else if (mNum >= 5 && mNum <= 7) examSeason = `May/June ${yyyy}`;
    else examSeason = `${new Date(`${rawDate}T00:00:00`).toLocaleString('en-US', { month: 'short' })} ${yyyy}`;
  }

  const semTokens = String(schedule?.semester || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => ROMAN_SEM_MAP[s] || s);
  const semRoman = semTokens.length > 0 ? semTokens.join(', ') : 'All';
  const customSeason = String(schedule?.examSeason || schedule?.aiAnalysis?.examSeason || '').trim();
  const examBanner = `${semRoman} Semester Examination ${customSeason || examSeason}`;

  const startStr = String(schedule?.startTime || '09:30 AM').trim();
  const endStr = String(schedule?.endTime || '12:00 PM').trim();
  const timeDisplay = `${startStr}-${endStr}`.replace(/\s+/g, '');

  const branchCounts = {};
  const leftSeats = [];
  const rightSeats = [];

  for (const desk of matrix) {
    if (desk.leftSeat?.occupied && desk.leftSeat.usn) {
      const br = String(desk.leftSeat.branch || '').toUpperCase();
      if (br) branchCounts[br] = (branchCounts[br] || 0) + 1;
      leftSeats.push(desk.leftSeat.usn);
    } else {
      leftSeats.push('');
    }
    if (desk.rightSeat?.occupied && desk.rightSeat.usn) {
      const br = String(desk.rightSeat.branch || '').toUpperCase();
      if (br) branchCounts[br] = (branchCounts[br] || 0) + 1;
      rightSeats.push(desk.rightSeat.usn);
    } else {
      rightSeats.push('');
    }
  }

  // Fallback for rooms without precomputed matrix
  if (matrix.length === 0 && roomAllocation?.startUsn) {
    const p1 = parseUsnComponents(roomAllocation.startUsn);
    const p2 = parseUsnComponents(roomAllocation.endUsn || roomAllocation.startUsn);
    if (p1.valid && p2.valid && p1.prefix === p2.prefix && p2.number >= p1.number) {
      const cnt = Math.min(80, p2.number - p1.number + 1);
      for (let i = 0; i < cnt; i += 1) {
        const u = formatUsnFromStart(roomAllocation.startUsn, i);
        if (i < Math.ceil(cnt / 2)) leftSeats.push(u);
        else rightSeats.push(u);
      }
    }
  }

  const desksCount = Math.max(
    parseInt(roomAllocation?.desksCount, 10) || 0,
    matrix.length,
    leftSeats.length,
    rightSeats.length,
    10
  );
  const halfRows = desksCount;

  const rows = Array.from({ length: halfRows }, (_, idx) => ({
    leftSl: idx + 1,
    leftUsn: leftSeats[idx] || '',
    rightSl: halfRows + idx + 1,
    rightUsn: rightSeats[idx] || '',
  }));

  // Map branch summary slots (CS, CV, EC on left col; EE, ME on right col; AD/IS substituted into unused slots if present)
  const baseLeftSlots = ['CS', 'CV', 'EC'];
  const baseRightSlots = ['EE', 'ME'];
  const extraBranches = Object.keys(branchCounts).filter(
    (b) => !baseLeftSlots.includes(b) && !baseRightSlots.includes(b) && branchCounts[b] > 0
  );

  const slots = [...baseLeftSlots, ...baseRightSlots];
  for (const extra of extraBranches) {
    const unusedIdx = slots.findIndex((s) => !branchCounts[s]);
    if (unusedIdx >= 0) slots[unusedIdx] = extra;
  }

  const footerRows = [
    {
      c1Label: slots[0],
      c1Count: branchCounts[slots[0]] || '',
      c2Label: slots[3],
      c2Count: branchCounts[slots[3]] || '',
    },
    {
      c1Label: slots[1],
      c1Count: branchCounts[slots[1]] || '',
      c2Label: slots[4],
      c2Count: branchCounts[slots[4]] || '',
    },
    {
      c1Label: slots[2],
      c1Count: branchCounts[slots[2]] || '',
      c2Label: '',
      c2Count: roomAllocation?.roomNumber || 'Room',
      isRoomCell: true,
    },
  ];

  const activeBranches = Object.keys(branchCounts).filter((b) => branchCounts[b] > 0);
  const cfgList = Array.isArray(schedule?.branchConfigs) ? schedule.branchConfigs : [];
  const roomSpecificCodes = Array.isArray(roomAllocation?.roomSubjectCodes) && roomAllocation.roomSubjectCodes.length > 0
    ? roomAllocation.roomSubjectCodes
    : Array.from(
        new Set([
          ...matrix
            .flatMap((d) => [d.leftSeat?.branchSubjectCode, d.rightSeat?.branchSubjectCode])
            .filter(Boolean),
          ...activeBranches
            .map((br) => cfgList.find((c) => String(c.shortCode || getBranchShortCode(c.department)).toUpperCase() === br)?.branchSubjectCode || '')
            .filter(Boolean),
        ])
      );
  const subCodeDisplay = roomSpecificCodes.length > 0
    ? roomSpecificCodes.join(', ')
    : (schedule?.subjectCode || (activeBranches.length > 0 ? activeBranches.join(',') : 'EXAM'));

  const branchSubjectDetails = activeBranches.map((br) => {
    const cfg = cfgList.find((c) => String(c.shortCode || getBranchShortCode(c.department)).toUpperCase() === br);
    const seatSample = matrix.find(
      (d) => (d.leftSeat?.occupied && d.leftSeat.branch === br) || (d.rightSeat?.occupied && d.rightSeat.branch === br)
    );
    const seatObj = seatSample?.leftSeat?.branch === br ? seatSample.leftSeat : seatSample?.rightSeat;
    return {
      branch: br,
      subjectCode: seatObj?.branchSubjectCode || cfg?.branchSubjectCode || schedule?.subjectCode || '',
      subjectName: seatObj?.branchSubjectName || cfg?.branchSubjectName || schedule?.subjectName || '',
      count: branchCounts[br] || 0,
    };
  });

  return {
    collegeName: 'GOVT. ENGINEERING COLLEGE, Mosalehosahalli',
    heading: 'SEATING ARRANGEMENT',
    dateDisplay,
    timeDisplay,
    subCodeDisplay,
    branchSubjectDetails,
    roomNumber: roomAllocation?.roomNumber || 'Hall',
    floor: roomAllocation?.floor || '',
    examBanner,
    halfRows,
    rows,
    branchCounts,
    footerRows,
    totalSeated: Object.values(branchCounts).reduce((a, b) => a + b, 0) || roomAllocation?.assignedCount || 0,
  };
}

/**
 * Exports full exam seating arrangement matching the GEC Mosalehosahalli notice-board sheet + roster as CSV.
 */
export function generateAllocationCsvString(schedule) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [];
  const rooms = Array.isArray(schedule?.roomAllocations) ? schedule.roomAllocations : [];

  rows.push(['GOVT. ENGINEERING COLLEGE, Mosalehosahalli']);
  rows.push(['SEATING ARRANGEMENT']);
  rows.push(['Subject Code', schedule.subjectCode || '', 'Subject Name', schedule.subjectName || '']);
  rows.push(['Date', schedule.dateDisplay || schedule.examDate || '', 'Time', `${schedule.startTime || '09:30 AM'} - ${schedule.endTime || '12:00 PM'}`, 'Duration', schedule.duration || '']);
  rows.push(['Semester', schedule.semester || '', 'Scheme', schedule.scheme || '2022', 'Type', schedule.examMode || schedule.examType || 'Regular']);
  rows.push([]);

  for (const room of rooms) {
    const model = buildNoticeBoardRoomModel(room, schedule);
    rows.push([model.collegeName]);
    rows.push([model.heading]);
    rows.push(['Date', model.dateDisplay, 'Time', model.timeDisplay]);
    rows.push(['Sub code', model.subCodeDisplay, 'R No', model.roomNumber]);
    rows.push([model.examBanner]);
    rows.push(['Sl NO', 'USN', 'SL NO', 'USN']);
    for (const r of model.rows) {
      rows.push([r.leftSl, r.leftUsn, r.rightSl, r.rightUsn]);
    }
    for (const f of model.footerRows) {
      rows.push([f.c1Label, f.c1Count, f.c2Label, f.c2Count]);
    }
    rows.push([]);
  }

  rows.push(['ROOM SUMMARY & USN RANGES']);
  rows.push(['Room No', 'Floor', 'Desks', 'Students Seated', 'Hall Subject Codes', 'Branch-Wise USN Ranges']);
  for (const room of rooms) {
    const model = buildNoticeBoardRoomModel(room, schedule);
    const ranges = Array.isArray(room.branchUsnRanges) && room.branchUsnRanges.length > 0
      ? room.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay} (${b.count})`).join(' | ')
      : room.usnRange || '';
    rows.push([
      room.roomNumber,
      room.floor || '',
      room.desksCount || '',
      room.assignedCount || '',
      model.subCodeDisplay || '',
      ranges,
    ]);
  }

  const branchSummary = schedule?.aiAnalysis?.branchSummary || schedule?.branchConfigs || [];
  if (branchSummary.length > 0) {
    rows.push([]);
    rows.push(['BRANCH-WISE EXAM PAPER, BENCH SIDE & SKIP/ADD USN AUDIT']);
    rows.push([
      'Branch',
      'Subject Code',
      'Subject Name',
      'Bench Side',
      'Base Count',
      'Skipped Count',
      'Skipped USNs (Excluded)',
      'Added Count',
      'Added USNs (Additional)',
      'Net Active Students',
    ]);
    for (const b of branchSummary) {
      const sUsns = Array.isArray(b.skippedUsns) ? b.skippedUsns : parseUsnTokenList(b.skipUsns, b.startUsn);
      const aUsns = Array.isArray(b.addedUsns) ? b.addedUsns : parseUsnTokenList(b.addUsns, b.startUsn);
      rows.push([
        b.shortCode || b.department || '',
        b.branchSubjectCode || schedule.subjectCode || '',
        b.branchSubjectName || schedule.subjectName || '',
        b.benchSide && b.benchSide !== 'auto' ? b.benchSide.toUpperCase() : 'AUTO',
        b.baseCount ?? b.studentCount ?? 0,
        b.skippedCount ?? sUsns.length,
        sUsns.join(', ') || 'None',
        b.addedCount ?? aUsns.length,
        aUsns.join(', ') || 'None',
        b.studentCount ?? 0,
      ]);
    }
  }

  return rows.map((r) => r.map(esc).join(',')).join('\r\n');
}

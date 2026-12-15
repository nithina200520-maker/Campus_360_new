import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { analyzeAndAllocateExamSeats, findStudentSeatInRoom, getBranchShortCode } from '../client/src/utils/examAllocator.js';

const DB_PATH = path.resolve(process.cwd(), 'instance', 'smart_campus_360.db');

function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Derives schedule-level subjectCode & subjectName from explicit fields or per-branch configs.
 */
function resolveScheduleSubjectSummary(subjectCode, subjectName, branchConfigs = []) {
  const cfgs = Array.isArray(branchConfigs) ? branchConfigs : [];
  const cfgCodes = Array.from(
    new Set(cfgs.map((b) => String(b?.branchSubjectCode || '').trim().toUpperCase()).filter(Boolean))
  );
  const rawNames = cfgs.map((b) => String(b?.branchSubjectName || '').trim()).filter(Boolean);
  const uniqueNames = Array.from(new Set(rawNames));
  const labeledNames = cfgs
    .map((b) => {
      const n = String(b?.branchSubjectName || '').trim();
      const sc = String(b?.shortCode || getBranchShortCode(b?.department || '')).toUpperCase();
      return n ? (cfgs.length > 1 && sc ? `${sc}: ${n}` : n) : '';
    })
    .filter(Boolean);

  const resolvedCode = String(subjectCode || '').trim().toUpperCase() || cfgCodes.join(', ');
  const resolvedName = String(subjectName || '').trim()
    || (uniqueNames.length === 1 ? uniqueNames[0] : labeledNames.join(' | '));
  return { resolvedCode, resolvedName };
}

function ensureTableColumns(db, tableName, columns) {
  const existing = new Set(
    db.prepare(`PRAGMA table_info(${tableName})`).all().map((c) => c.name)
  );
  for (const col of columns) {
    if (!existing.has(col.name)) {
      db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${col.name} ${col.ddl}`);
    }
  }
}

function findRoomConflicts(db, { examDate, session = 'Morning', rooms = [], excludeScheduleId = null }) {
  const conflicts = [];
  const booked = [];
  if (!examDate) return { conflicts, booked };

  const bookedRows = db.prepare(`
    SELECT s.id as schedule_id, s.subject_code, s.subject_name, r.room_number, r.building_name, r.blueprint_node_code
    FROM exam_room_allocations r
    JOIN exam_schedules s ON r.schedule_id = s.id
    WHERE s.exam_date = ?
      AND LOWER(COALESCE(s.session, 'Morning')) = LOWER(?)
      AND s.status != 'cancelled'
      AND (? IS NULL OR s.id != ?)
  `).all(examDate, session || 'Morning', excludeScheduleId, excludeScheduleId);

  for (const row of bookedRows) {
    booked.push({
      scheduleId: row.schedule_id,
      subjectCode: row.subject_code,
      subjectName: row.subject_name,
      roomNumber: row.room_number,
      buildingName: row.building_name,
      blueprintNodeCode: row.blueprint_node_code || '',
    });
  }

  for (const room of rooms) {
    const rName = String(room.roomNumber || room.name || '').trim().toLowerCase();
    const rCode = String(room.blueprintNodeCode || room.node_code || '').trim().toLowerCase();
    const match = bookedRows.find((b) =>
      (rCode && b.blueprint_node_code && b.blueprint_node_code.toLowerCase() === rCode) ||
      (rName && b.room_number && b.room_number.toLowerCase() === rName)
    );
    if (match) {
      conflicts.push({
        roomNumber: room.roomNumber || room.name,
        blueprintNodeCode: room.blueprintNodeCode || room.node_code || '',
        existingSubjectCode: match.subject_code,
        existingSubjectName: match.subject_name,
      });
    }
  }

  return { conflicts, booked };
}

function saveRoomAllocations(db, scheduleId, rooms = []) {
  if (!Array.isArray(rooms) || rooms.length === 0) return;
  const insertRoom = db.prepare(`
    INSERT INTO exam_room_allocations (
      schedule_id, building_name, room_number, lab_number, floor,
      start_usn, end_usn, capacity, additional_instructions,
      blueprint_node_code, desks_count, bench_columns, invigilator_name,
      branch_usn_ranges_json, seat_matrix_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  for (const r of rooms) {
    const branchRanges = Array.isArray(r.branchUsnRanges) ? r.branchUsnRanges : [];
    const seatMatrix = Array.isArray(r.seatMatrix) ? r.seatMatrix : [];
    const desksCount = Math.max(1, parseInt(r.desksCount ?? r.desks ?? Math.ceil((r.capacity || 40) / 2), 10) || 20);
    const benchColumns = Math.max(1, parseInt(r.benchColumns, 10) || 2);
    const startVal = (r.allStartUsns || r.startUsn || '').trim().toUpperCase() || null;
    const endVal = (r.allEndUsns || r.endUsn || '').trim().toUpperCase() || null;

    insertRoom.run(
      scheduleId,
      (r.buildingName || '').trim() || 'Main Academic Block',
      (r.roomNumber || r.name || '').trim() || 'Room 101',
      r.labNumber || null,
      r.floor || 'Ground Floor',
      startVal,
      endVal,
      parseInt(r.capacity, 10) || desksCount * 2,
      r.additionalInstructions || null,
      (r.blueprintNodeCode || r.node_code || '').trim(),
      desksCount,
      benchColumns,
      (r.invigilatorName || '').trim(),
      JSON.stringify(branchRanges),
      JSON.stringify(seatMatrix)
    );
  }
}

function hydrateRoomRow(r) {
  const seatMatrix = safeJsonParse(r.seat_matrix_json, []);
  const branchUsnRanges = safeJsonParse(r.branch_usn_ranges_json, []);
  const desksCount = parseInt(r.desks_count, 10) || Math.max(2, Math.ceil((r.capacity || 40) / 2));
  const benchColumns = parseInt(r.bench_columns, 10) || 2;
  const rowsPerCol = benchColumns === 2 ? Math.ceil(desksCount / 2) : desksCount;

  const assignedCount = Array.isArray(seatMatrix) && seatMatrix.length > 0
    ? seatMatrix.reduce((cnt, d) => cnt + (d.leftSeat?.occupied ? 1 : 0) + (d.rightSeat?.occupied ? 1 : 0), 0)
    : 0;

  const rangeText = Array.isArray(branchUsnRanges) && branchUsnRanges.length > 0
    ? branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay}`).join(' | ')
    : ((r.start_usn && r.end_usn) ? `${r.start_usn} – ${r.end_usn}` : (r.start_usn || 'All'));

  const firstDesk = Array.isArray(seatMatrix) ? seatMatrix[0] : null;
  const leftLabel = firstDesk?.leftSeat?.branch || '';
  const rightLabel = firstDesk?.rightSeat?.branch || '';

  return {
    id: r.id,
    scheduleId: r.schedule_id,
    buildingName: r.building_name,
    roomNumber: r.room_number,
    labNumber: r.lab_number || '',
    floor: r.floor,
    blueprintNodeCode: r.blueprint_node_code || '',
    desksCount,
    benchColumns,
    rowsPerCol,
    invigilatorName: r.invigilator_name || '',
    startUsn: r.start_usn || '',
    endUsn: r.end_usn || '',
    usnRange: rangeText,
    branchUsnRanges,
    seatMatrix,
    assignedCount,
    leftLabel,
    rightLabel,
    capacity: r.capacity || desksCount * 2,
    additionalInstructions: r.additional_instructions || '',
  };
}

export function getDb() {
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA busy_timeout = 5000;');
  return db;
}

// SQLite datetime('now') and SQLAlchemy datetime.utcnow store naive UTC timestamps.
// Normalize them as UTC so formatting and ISO serialization match the user's system time.
function parseDbUtcTimestamp(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const raw = String(value).trim();
  if (!raw) return null;
  const hasTz = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
  const normalized = hasTz ? raw : `${raw.replace(' ', 'T')}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toUtcIso(value) {
  const d = parseDbUtcTimestamp(value);
  return d ? d.toISOString() : (value || null);
}

// Ensure tables and columns exist and seed initial data if empty
export function initExamDb() {
  const db = getDb();
  try {
    // Ensure module name updated to Exam Management System
    db.prepare(`
      UPDATE admin_modules 
      SET name = 'Exam Management System', description = 'Exam schedules, room allocations, timetables, and notifications'
      WHERE key = 'exam'
    `).run();

    // Ensure uploads directory exists
    const uploadsDir = path.resolve(process.cwd(), 'app', 'static', 'uploads', 'exams');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Ensure AI seating & blueprint room columns exist safely without disturbing existing records
    ensureTableColumns(db, 'exam_schedules', [
      { name: 'scheme', ddl: "TEXT DEFAULT '2022'" },
      { name: 'sections', ddl: "TEXT DEFAULT ''" },
      { name: 'exam_mode', ddl: "TEXT DEFAULT 'Regular'" },
      { name: 'branch_configs_json', ddl: "TEXT DEFAULT '[]'" },
      { name: 'ai_analysis_json', ddl: "TEXT DEFAULT '{}'" },
    ]);
    ensureTableColumns(db, 'exam_room_allocations', [
      { name: 'blueprint_node_code', ddl: "TEXT DEFAULT ''" },
      { name: 'desks_count', ddl: 'INTEGER DEFAULT 20' },
      { name: 'bench_columns', ddl: 'INTEGER DEFAULT 2' },
      { name: 'invigilator_name', ddl: "TEXT DEFAULT ''" },
      { name: 'branch_usn_ranges_json', ddl: "TEXT DEFAULT '[]'" },
      { name: 'seat_matrix_json', ddl: "TEXT DEFAULT '[]'" },
    ]);

    // Ensure class_timetables table exists for branch/semester PDF timetables
    db.exec(`
      CREATE TABLE IF NOT EXISTS class_timetables (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        department TEXT NOT NULL,
        semester TEXT NOT NULL,
        section TEXT DEFAULT '',
        academic_year TEXT DEFAULT '',
        class_room TEXT DEFAULT '',
        effective_from TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        attachment_url TEXT NOT NULL,
        attachment_name TEXT NOT NULL,
        uploaded_by_id INTEGER,
        uploaded_by_name TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ensure default Exam Admin is designated if none is active
    const activeAdmin = db.prepare("SELECT id FROM admin_assignments WHERE module_id = 4 AND status = 'active'").get();
    if (!activeAdmin) {
      const teacher = db.prepare("SELECT id FROM users WHERE email = 'teacher@gechassan.ac.in' OR role = 'teacher' LIMIT 1").get();
      if (teacher) {
        db.prepare('DELETE FROM admin_assignments WHERE module_id = 4').run();
        db.prepare(`
          INSERT INTO admin_assignments (
            user_id, module_id, status, permissions_json, assigned_by_id, created_at, updated_at
          ) VALUES (?, 4, 'active', ?, 1, datetime('now'), datetime('now'))
        `).run(
          teacher.id,
          JSON.stringify([
            'schedules:create', 'schedules:edit', 'schedules:delete', 'schedules:publish',
            'rooms:allocate', 'documents:upload', 'notifications:send', 'activity:read'
          ])
        );
        console.log('Designated Dr. Ramesh Kumar as default Exam Management Admin.');
      }
    }
  } catch (err) {
    console.error('Error during initExamDb:', err);
  } finally {
    db.close();
  }
}

// -------------------------------------------------------------
// Exam Schedules CRUD and USN-based Room Matching
// -------------------------------------------------------------

export function getExamSchedules({ usn = '', role = '', department = '', semester = '', search = '', status = '' } = {}) {
  const db = getDb();
  try {
    let sql = 'SELECT * FROM exam_schedules';
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    } else if (role !== 'admin' && role !== 'main_admin' && role !== 'exam_admin') {
      // Non-admins only see published exams
      conditions.push("status IN ('published', 'modified')");
    }

    if (department) {
      conditions.push('department = ?');
      params.push(department);
    }

    if (semester) {
      conditions.push('semester = ?');
      params.push(semester);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY exam_date ASC, start_time ASC';

    const schedules = db.prepare(sql).all(...params);

    // Fetch all room allocations for these schedules
    const roomStmt = db.prepare('SELECT * FROM exam_room_allocations WHERE schedule_id = ? ORDER BY id ASC');

    const cleanUsn = usn ? usn.trim().toUpperCase() : '';
    const today = new Date().toISOString().split('T')[0];

    const results = schedules.map(s => {
      const rawRooms = roomStmt.all(s.id);
      const hydratedRooms = rawRooms.map(hydrateRoomRow);
      const branchConfigs = safeJsonParse(s.branch_configs_json, []);
      const aiAnalysis = safeJsonParse(s.ai_analysis_json, {});

      // Automatic USN Matching (exact seat_matrix_json -> branch_usn_ranges -> fallback range)
      let studentAllocatedRoom = null;
      if (cleanUsn) {
        for (const hr of hydratedRooms) {
          const seatMatch = findStudentSeatInRoom(hr, cleanUsn);
          if (seatMatch) {
            const matchedBranch = String(seatMatch.branch || '').trim().toUpperCase();
            const matchedCfg = branchConfigs.find(
              (b) => String(b?.shortCode || getBranchShortCode(b?.department || '')).toUpperCase() === matchedBranch
            );
            const studentSubjectCode = seatMatch.branchSubjectCode || matchedCfg?.branchSubjectCode || s.subject_code || '';
            const studentSubjectName = seatMatch.branchSubjectName || matchedCfg?.branchSubjectName || s.subject_name || '';
            studentAllocatedRoom = {
              ...hr,
              studentSeat: {
                ...seatMatch,
                branchSubjectCode: studentSubjectCode,
                branchSubjectName: studentSubjectName,
              },
              studentSubjectCode,
              studentSubjectName,
            };
            break;
          }
        }
      }

      // Check if this exam is happening tomorrow (Next Day Exam highlight)
      const examDateStr = s.exam_date ? s.exam_date.split('T')[0] : '';
      const examDate = new Date(examDateStr);
      const currDate = new Date(today);
      const diffDays = Math.round((examDate - currDate) / (1000 * 60 * 60 * 24));
      const isNextDay = diffDays === 1;
      const isToday = diffDays === 0;

      // Format timings
      const formatTime = (timeStr) => {
        if (!timeStr) return '';
        const [h, m] = timeStr.split(':');
        const hour = parseInt(h, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const formattedHour = hour % 12 || 12;
        return `${formattedHour}:${m} ${ampm}`;
      };

      const startFormatted = formatTime(s.start_time);
      const endFormatted = formatTime(s.end_time);
      const dayOfWeek = s.exam_date ? new Date(s.exam_date).toLocaleDateString('en-US', { weekday: 'long' }) : '';
      const dateDisplay = s.exam_date ? new Date(s.exam_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

      return {
        id: s.id,
        subjectCode: s.subject_code,
        subjectName: s.subject_name,
        semester: s.semester,
        department: s.department,
        scheme: s.scheme || '2022',
        sections: s.sections || '',
        examMode: s.exam_mode || 'Regular',
        branchConfigs,
        aiAnalysis,
        examType: s.exam_type || 'Semester End Exam (SEE)',
        examDate: examDateStr,
        dateDisplay,
        dayOfWeek,
        session: s.session || 'Morning',
        startTime: startFormatted,
        endTime: endFormatted,
        duration: s.duration || '2 Hours 30 Minutes',
        status: s.status || 'published',
        instructions: s.instructions || '',
        attachmentUrl: s.attachment_url || '',
        attachmentName: s.attachment_name || '',
        documentType: s.document_type || 'Timetable Document',
        roomAllocations: hydratedRooms,
        roomCount: hydratedRooms.length,
        studentAllocatedRoom,
        isNextDay,
        isToday,
        createdAt: toUtcIso(s.created_at),
        updatedAt: toUtcIso(s.updated_at)
      };
    });

    // Apply client text search if requested
    if (search) {
      const q = search.trim().toLowerCase();
      return results.filter(item => 
        item.subjectCode.toLowerCase().includes(q) ||
        item.subjectName.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.semester.toLowerCase().includes(q) ||
        item.roomAllocations.some(r => 
          r.roomNumber.toLowerCase().includes(q) ||
          r.buildingName.toLowerCase().includes(q) ||
          r.floor.toLowerCase().includes(q) ||
          r.startUsn.toLowerCase().includes(q) ||
          r.endUsn.toLowerCase().includes(q)
        )
      );
    }

    return results;
  } finally {
    db.close();
  }
}

export function getExamScheduleById(id) {
  const db = getDb();
  try {
    const s = db.prepare('SELECT * FROM exam_schedules WHERE id = ?').get(id);
    if (!s) return null;
    const rooms = db.prepare('SELECT * FROM exam_room_allocations WHERE schedule_id = ? ORDER BY id ASC').all(id);
    return {
      ...s,
      scheme: s.scheme || '2022',
      sections: s.sections || '',
      examMode: s.exam_mode || 'Regular',
      branchConfigs: safeJsonParse(s.branch_configs_json, []),
      aiAnalysis: safeJsonParse(s.ai_analysis_json, {}),
      rooms: rooms.map(hydrateRoomRow),
    };
  } finally {
    db.close();
  }
}

export function analyzeExamRoomAvailability({
  branchConfigs = [],
  selectedRooms = [],
  singleBranchMode = 'one-per-desk',
  distributionMode = 'balanced',
  examDate = '',
  session = 'Morning',
  excludeScheduleId = null,
} = {}) {
  const analysis = analyzeAndAllocateExamSeats({
    branchConfigs,
    selectedRooms,
    singleBranchMode,
    distributionMode,
  });

  const db = getDb();
  try {
    const { conflicts, booked } = findRoomConflicts(db, {
      examDate,
      session,
      rooms: selectedRooms,
      excludeScheduleId,
    });
    return {
      success: true,
      ...analysis,
      conflicts,
      bookedRooms: booked,
    };
  } finally {
    db.close();
  }
}

export function createExamSchedule({
  subjectCode,
  subjectName,
  semester,
  department,
  scheme = '2022',
  sections = '',
  examMode = 'Regular',
  branchConfigs = [],
  aiAnalysis = null,
  singleBranchMode = 'one-per-desk',
  distributionMode = 'balanced',
  examType = 'Semester End Exam (SEE)',
  examDate,
  session = 'Morning',
  startTime,
  endTime,
  duration,
  instructions = '',
  rooms = [],
  attachmentUrl = '',
  attachmentName = '',
  documentType = 'Official Timetable',
  createdById = 1,
  creatorName = 'Exam Administration'
}) {
  const db = getDb();
  try {
    // Derive schedule-level subject summary from explicit fields or per-branch configs
    const { resolvedCode, resolvedName } = resolveScheduleSubjectSummary(subjectCode, subjectName, branchConfigs);
    const safeSubjectCode = resolvedCode || 'EXAM-NOTICE';
    const safeSubjectName = resolvedName || (attachmentName ? `Timetable (${attachmentName})` : 'Official Examination Schedule');
    const safeExamDate = (examDate || '').trim() || new Date().toISOString().split('T')[0];
    const safeStartTime = (startTime || '').trim() || '09:30 AM';
    const safeEndTime = (endTime || '').trim() || '12:00 PM';
    const safeDepartment = (department || '').trim() || 'All Departments';
    const safeSemester = (semester || '').trim() || 'All Semesters';

    let finalRooms = Array.isArray(rooms)
      ? rooms.filter((r) => (r && (r.roomNumber || r.name || r.buildingName || r.startUsn || r.endUsn || r.labNumber)))
      : [];

    let finalAnalysis = aiAnalysis || {};
    if (Array.isArray(branchConfigs) && branchConfigs.length > 0 && finalRooms.length > 0) {
      const hasPrecomputedMatrix = finalRooms.every((r) => Array.isArray(r.seatMatrix) && r.seatMatrix.length > 0);
      if (!hasPrecomputedMatrix || !aiAnalysis) {
        const computed = analyzeAndAllocateExamSeats({
          branchConfigs,
          selectedRooms: finalRooms,
          singleBranchMode,
          distributionMode,
        });
        finalRooms = computed.allocatedRooms;
        finalAnalysis = {
          mode: computed.mode,
          leftLabel: computed.leftLabel,
          rightLabel: computed.rightLabel,
          totalBaseStudents: computed.totalBaseStudents,
          totalSkipped: computed.totalSkipped,
          totalAdded: computed.totalAdded,
          skippedUsns: computed.skippedUsns,
          addedUsns: computed.addedUsns,
          totalStudents: computed.totalStudents,
          assignedStudentsTotal: computed.assignedStudentsTotal,
          unassignedCount: computed.unassignedCount,
          totalDesksConfigured: computed.totalDesksConfigured,
          requiredDesks: computed.requiredDesks,
          deficitDesks: computed.deficitDesks,
          totalSeatCapacity: computed.totalSeatCapacity,
          utilizationPercent: computed.utilizationPercent,
          branchSummary: computed.branchSummary,
        };
      }
    }

    // Validate room conflict: prevent overlapping room allocations on same date & session
    if (finalRooms.length > 0 && examDate && safeSubjectCode) {
      const { conflicts } = findRoomConflicts(db, {
        examDate: safeExamDate,
        session,
        rooms: finalRooms,
      });
      if (conflicts.length > 0) {
        const c = conflicts[0];
        throw new Error(`Room conflict: "${c.roomNumber}" is already allocated to "${c.existingSubjectCode} - ${c.existingSubjectName}" for ${safeExamDate} (${session} session).`);
      }
    }

    // Convert 12hr time to 24hr for storage if needed
    const to24 = (t) => {
      if (!t) return '09:30:00';
      if (t.includes(':') && (t.includes('AM') || t.includes('PM'))) {
        const [timePart, modifier] = t.split(' ');
        let [hours, minutes] = timePart.split(':');
        if (hours === '12') hours = '00';
        if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
        return `${String(hours).padStart(2, '0')}:${minutes}:00`;
      }
      return t.length === 5 ? `${t}:00` : t;
    };

    const startTimeDb = to24(safeStartTime);
    const endTimeDb = to24(safeEndTime);

    // Calculate duration string if not supplied
    let durationStr = duration;
    if (!durationStr && startTimeDb && endTimeDb) {
      const [sh, sm] = startTimeDb.split(':').map(Number);
      const [eh, em] = endTimeDb.split(':').map(Number);
      let diffMin = (eh * 60 + em) - (sh * 60 + sm);
      if (diffMin < 0) diffMin += 24 * 60;
      const h = Math.floor(diffMin / 60);
      const m = diffMin % 60;
      durationStr = `${h} Hours ${m > 0 ? m + ' Minutes' : ''}`.trim();
    }

    const insertSchedule = db.prepare(`
      INSERT INTO exam_schedules (
        subject_code, subject_name, exam_date, start_time, end_time, session,
        department, semester, exam_type, duration, status, document_type,
        instructions, attachment_url, attachment_name,
        scheme, sections, exam_mode, branch_configs_json, ai_analysis_json,
        audience_role, notify_count, created_by_id, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        'student', 1, ?, datetime('now'), datetime('now')
      )
    `);

    const result = insertSchedule.run(
      safeSubjectCode,
      safeSubjectName,
      safeExamDate,
      startTimeDb,
      endTimeDb,
      session,
      safeDepartment,
      safeSemester,
      examType,
      durationStr || '2 Hours 30 Minutes',
      documentType,
      instructions,
      attachmentUrl || null,
      attachmentName || null,
      String(scheme || '2022'),
      String(sections || ''),
      String(examMode || 'Regular'),
      JSON.stringify(Array.isArray(branchConfigs) ? branchConfigs : []),
      JSON.stringify(finalAnalysis || {}),
      createdById
    );

    const scheduleId = result.lastInsertRowid;

    // Insert room allocations using shared helper
    saveRoomAllocations(db, scheduleId, finalRooms);

    // DISPATCH AUTOMATIC NOTIFICATIONS TO ALL REGISTERED USERS
    dispatchExamNotification(db, {
      type: 'NEW_EXAM_PUBLISHED',
      subjectCode: safeSubjectCode,
      subjectName: safeSubjectName,
      examDate: safeExamDate,
      session,
      startTime: safeStartTime,
      endTime: safeEndTime,
      rooms: finalRooms,
      createdById
    });

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_SCHEDULE_CREATED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      createdById,
      `Published exam schedule for ${safeSubjectCode} (${safeSubjectName}) [${examMode}, Scheme ${scheme}] on ${safeExamDate} with ${finalRooms.length} room allocations.`
    );

    return { success: true, scheduleId, roomCount: finalRooms.length };
  } finally {
    db.close();
  }
}

export function updateExamSchedule(id, updates, actorId = 1) {
  const db = getDb();
  try {
    const existing = db.prepare('SELECT * FROM exam_schedules WHERE id = ?').get(id);
    if (!existing) throw new Error('Exam schedule not found.');

    const {
      subjectCode,
      subjectName,
      semester,
      department,
      scheme,
      sections,
      examMode,
      branchConfigs,
      aiAnalysis,
      singleBranchMode = 'one-per-desk',
      distributionMode = 'balanced',
      examType,
      examDate,
      session,
      startTime,
      endTime,
      duration,
      instructions,
      rooms,
      attachmentUrl,
      attachmentName,
      documentType,
      status
    } = updates;

    let finalRooms = Array.isArray(rooms) ? rooms : null;
    let finalAnalysis = aiAnalysis;

    if (Array.isArray(finalRooms) && Array.isArray(branchConfigs) && branchConfigs.length > 0 && finalRooms.length > 0) {
      const hasPrecomputedMatrix = finalRooms.every((r) => Array.isArray(r.seatMatrix) && r.seatMatrix.length > 0);
      if (!hasPrecomputedMatrix || !aiAnalysis) {
        const computed = analyzeAndAllocateExamSeats({
          branchConfigs,
          selectedRooms: finalRooms,
          singleBranchMode,
          distributionMode,
        });
        finalRooms = computed.allocatedRooms;
        finalAnalysis = {
          mode: computed.mode,
          leftLabel: computed.leftLabel,
          rightLabel: computed.rightLabel,
          totalBaseStudents: computed.totalBaseStudents,
          totalSkipped: computed.totalSkipped,
          totalAdded: computed.totalAdded,
          skippedUsns: computed.skippedUsns,
          addedUsns: computed.addedUsns,
          totalStudents: computed.totalStudents,
          assignedStudentsTotal: computed.assignedStudentsTotal,
          unassignedCount: computed.unassignedCount,
          totalDesksConfigured: computed.totalDesksConfigured,
          requiredDesks: computed.requiredDesks,
          deficitDesks: computed.deficitDesks,
          totalSeatCapacity: computed.totalSeatCapacity,
          utilizationPercent: computed.utilizationPercent,
          branchSummary: computed.branchSummary,
        };
      }
    }

    if (Array.isArray(finalRooms) && finalRooms.length > 0 && status !== 'cancelled') {
      const targetDate = examDate || existing.exam_date;
      const targetSession = session || existing.session || 'Morning';
      const { conflicts } = findRoomConflicts(db, {
        examDate: targetDate,
        session: targetSession,
        rooms: finalRooms,
        excludeScheduleId: Number(id),
      });
      if (conflicts.length > 0) {
        const c = conflicts[0];
        throw new Error(`Room conflict: "${c.roomNumber}" is already allocated to "${c.existingSubjectCode} - ${c.existingSubjectName}" for ${targetDate} (${targetSession} session).`);
      }
    }

    const { resolvedCode, resolvedName } = resolveScheduleSubjectSummary(
      subjectCode,
      subjectName,
      Array.isArray(branchConfigs) ? branchConfigs : safeJsonParse(existing.branch_configs_json, [])
    );

    db.prepare(`
      UPDATE exam_schedules SET
        subject_code = COALESCE(?, subject_code),
        subject_name = COALESCE(?, subject_name),
        semester = COALESCE(?, semester),
        department = COALESCE(?, department),
        scheme = COALESCE(?, scheme),
        sections = COALESCE(?, sections),
        exam_mode = COALESCE(?, exam_mode),
        branch_configs_json = COALESCE(?, branch_configs_json),
        ai_analysis_json = COALESCE(?, ai_analysis_json),
        exam_type = COALESCE(?, exam_type),
        exam_date = COALESCE(?, exam_date),
        session = COALESCE(?, session),
        start_time = COALESCE(?, start_time),
        end_time = COALESCE(?, end_time),
        duration = COALESCE(?, duration),
        instructions = COALESCE(?, instructions),
        attachment_url = COALESCE(?, attachment_url),
        attachment_name = COALESCE(?, attachment_name),
        document_type = COALESCE(?, document_type),
        status = COALESCE(?, status),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      resolvedCode || null,
      resolvedName || null,
      semester || null,
      department || null,
      scheme !== undefined ? String(scheme) : null,
      sections !== undefined ? String(sections) : null,
      examMode !== undefined ? String(examMode) : null,
      Array.isArray(branchConfigs) ? JSON.stringify(branchConfigs) : null,
      finalAnalysis ? JSON.stringify(finalAnalysis) : null,
      examType || null,
      examDate || null,
      session || null,
      startTime || null,
      endTime || null,
      duration || null,
      instructions !== undefined ? instructions : null,
      attachmentUrl !== undefined ? attachmentUrl : null,
      attachmentName !== undefined ? attachmentName : null,
      documentType || null,
      status || null,
      id
    );

    // Replace room allocations if provided
    if (Array.isArray(finalRooms)) {
      db.prepare('DELETE FROM exam_room_allocations WHERE schedule_id = ?').run(id);
      saveRoomAllocations(db, id, finalRooms);
    }

    // Broadcast modified notification
    dispatchExamNotification(db, {
      type: status === 'cancelled' ? 'EXAM_CANCELLED' : 'EXAM_MODIFIED',
      subjectCode: subjectCode || existing.subject_code,
      subjectName: subjectName || existing.subject_name,
      examDate: examDate || existing.exam_date,
      session: session || existing.session,
      startTime: startTime || existing.start_time,
      endTime: endTime || existing.end_time,
      rooms: finalRooms || [],
      createdById: actorId
    });

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_SCHEDULE_UPDATED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      actorId,
      `Updated exam schedule ID ${id} (${subjectCode || existing.subject_code}).`
    );

    return { success: true };
  } finally {
    db.close();
  }
}

export function cancelExamSchedule(id, actorId = 1) {
  return updateExamSchedule(id, { status: 'cancelled' }, actorId);
}

export function deleteExamSchedule(id, actorId = 1) {
  const db = getDb();
  try {
    const existing = db.prepare('SELECT * FROM exam_schedules WHERE id = ?').get(id);
    if (!existing) throw new Error('Exam schedule not found.');

    db.prepare('DELETE FROM exam_room_allocations WHERE schedule_id = ?').run(id);
    db.prepare('DELETE FROM exam_schedules WHERE id = ?').run(id);

    // Also delete broadcast notifications linked to this subject code across all users
    if (existing.subject_code) {
      db.prepare(`
        DELETE FROM notifications
        WHERE (category = 'exam' OR originating_module = 'exam')
          AND message LIKE ?
      `).run(`%${existing.subject_code}%`);
    }

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_SCHEDULE_DELETED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      actorId,
      `Permanently removed examination schedule for ${existing.subject_code} (${existing.subject_name}).`
    );

    return { success: true };
  } finally {
    db.close();
  }
}

// -------------------------------------------------------------
// Notification Dispatcher
// -------------------------------------------------------------

function dispatchExamNotification(db, { type, subjectCode, subjectName, examDate, session, startTime, endTime, rooms = [], createdById }) {
  const firstRoom = (rooms && rooms[0]) || {};
  const roomName = firstRoom.roomNumber || 'Assigned Examination Room';
  const floorName = firstRoom.floor || 'Campus Center';
  const usnRange = firstRoom.usnRangeSummary
    || (Array.isArray(firstRoom.branchUsnRanges) && firstRoom.branchUsnRanges.length > 0
      ? firstRoom.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay}`).join(' | ')
      : ((firstRoom.startUsn && firstRoom.endUsn)
        ? `${firstRoom.startUsn} – ${firstRoom.endUsn}`
        : (firstRoom.startUsn || 'All Registered USNs')));

  let title = 'NEW EXAMINATION SCHEDULE PUBLISHED';
  if (type === 'EXAM_MODIFIED') title = 'EXAMINATION SCHEDULE MODIFIED';
  if (type === 'EXAM_CANCELLED') title = 'EXAMINATION CANCELLED';

  const formattedDate = examDate ? new Date(examDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) : examDate;

  // Format exactly matching user prompt Requirement 5:
  const message = 
    `Subject: ${subjectCode} – ${subjectName}\n` +
    `Date: ${formattedDate}\n` +
    `Session: ${session || 'Morning'}\n` +
    `Time: ${startTime || '09:30 AM'} – ${endTime || '12:00 PM'}\n` +
    `Room: ${firstRoom.buildingName ? firstRoom.buildingName + ' ' : ''}${roomName}\n` +
    `Floor: ${floorName}\n` +
    `USN Range: ${usnRange}`;

  const insertNotif = db.prepare(`
    INSERT INTO notifications (
      user_id, title, message, category, link_url, is_read, originating_module, audience, created_by_id, created_at
    ) VALUES (?, ?, ?, 'exam', '/exams', 0, 'exam', ?, ?, datetime('now'))
  `);

  // Broadcast to all active users: students, faculty, and admins
  const users = db.prepare('SELECT id, role FROM users WHERE is_active = 1').all();
  for (const u of users) {
    insertNotif.run(u.id, title, message, u.role, createdById || 1);
  }
}

// -------------------------------------------------------------
// Exam Management Admin Role Assignment & Activity Monitoring
// -------------------------------------------------------------

export function isUserAuthorizedForExamManagement(user) {
  if (!user) return false;
  if (user.role === 'admin' || user.role === 'main_admin') return true;
  const db = getDb();
  try {
    // Check by user.id or user.email
    let assignment = null;
    if (user.id) {
      assignment = db.prepare(`
        SELECT id, status, permissions_json FROM admin_assignments
        WHERE user_id = ? AND module_id = 4 AND status = 'active'
      `).get(user.id);
    }
    if (!assignment && user.email) {
      assignment = db.prepare(`
        SELECT a.id, a.status, a.permissions_json 
        FROM admin_assignments a
        JOIN users u ON a.user_id = u.id
        WHERE LOWER(u.email) = LOWER(?) AND a.module_id = 4 AND a.status = 'active'
      `).get(user.email);
    }
    return Boolean(assignment);
  } finally {
    db.close();
  }
}

export function getExamAdminInfo() {
  const db = getDb();
  try {
    const assignment = db.prepare(`
      SELECT a.*, u.full_name, u.email, u.role, u.department, u.phone, u.usn_or_emp_id
      FROM admin_assignments a
      JOIN users u ON a.user_id = u.id
      WHERE a.module_id = 4 AND a.status = 'active'
      ORDER BY a.created_at DESC
      LIMIT 1
    `).get();

    // Also get all registered faculty / staff eligible for Exam Admin
    const eligibleUsers = db.prepare(`
      SELECT id, full_name, email, role, department, usn_or_emp_id
      FROM users
      WHERE role IN ('teacher', 'faculty', 'main_admin') AND is_active = 1
      ORDER BY full_name ASC
    `).all();

    // Recent activity logs for Exam module
    const activityLogs = db.prepare(`
      SELECT a.*, u.full_name as actor_name, u.email as actor_email
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.module = 'EXAM' OR a.action LIKE 'EXAM%'
      ORDER BY a.created_at DESC
      LIMIT 20
    `).all();

    return {
      currentAdmin: assignment ? {
        id: assignment.id,
        userId: assignment.user_id,
        name: assignment.full_name,
        email: assignment.email,
        role: assignment.role,
        department: assignment.department || 'Academic Department',
        employeeId: assignment.usn_or_emp_id || '',
        phone: assignment.phone || '',
        permissions: assignment.permissions_json ? JSON.parse(assignment.permissions_json) : [],
        assignedAt: toUtcIso(assignment.created_at)
      } : null,
      eligibleUsers: eligibleUsers.map(u => ({
        id: u.id,
        name: u.full_name,
        email: u.email,
        role: u.role,
        department: u.department,
        empId: u.usn_or_emp_id
      })),
      activityLogs: activityLogs.map(l => ({
        id: l.id,
        action: l.action,
        details: l.details,
        actorName: l.actor_name || 'System Admin',
        actorEmail: l.actor_email || '',
        createdAt: toUtcIso(l.created_at)
      }))
    };
  } finally {
    db.close();
  }
}

export function assignExamAdmin({ userId, permissions = [], assignedById = 1 }) {
  const db = getDb();
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) throw new Error('User not found.');

    // Revoke any previous active assignment for the exam module (module_id = 4)
    db.prepare(`
      UPDATE admin_assignments 
      SET status = 'revoked', revoked_at = datetime('now'), updated_at = datetime('now')
      WHERE module_id = 4 AND status = 'active'
    `).run();

    const perms = permissions.length > 0 ? permissions : [
      'schedules:create', 'schedules:edit', 'schedules:delete', 'schedules:publish',
      'rooms:allocate', 'documents:upload', 'notifications:send', 'activity:read'
    ];

    const result = db.prepare(`
      INSERT INTO admin_assignments (
        user_id, module_id, status, permissions_json, assigned_by_id, created_at, updated_at
      ) VALUES (?, 4, 'active', ?, ?, datetime('now'), datetime('now'))
    `).run(userId, JSON.stringify(perms), assignedById);

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_ADMIN_ASSIGNED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      assignedById,
      `Main Admin designated ${user.full_name} (${user.email}) as the official Exam Management Admin.`
    );

    // Notification to the newly assigned user
    db.prepare(`
      INSERT INTO notifications (
        user_id, title, message, category, link_url, is_read, originating_module, audience, created_by_id, created_at
      ) VALUES (?, 'EXAM ADMIN PRIVILEGES ASSIGNED', ?, 'exam', '/exams', 0, 'exam', 'personal', ?, datetime('now'))
    `).run(
      userId,
      `You have been designated as the Exam Management Administrator by the College Administration. You now have full authority to publish schedules and allocate rooms.`,
      assignedById
    );

    return { success: true, assignmentId: result.lastInsertRowid };
  } finally {
    db.close();
  }
}

export function removeExamAdmin(assignedById = 1) {
  const db = getDb();
  try {
    const current = db.prepare(`
      SELECT a.*, u.full_name 
      FROM admin_assignments a 
      JOIN users u ON a.user_id = u.id 
      WHERE a.module_id = 4 AND a.status = 'active'
    `).get();

    db.prepare(`
      UPDATE admin_assignments 
      SET status = 'revoked', revoked_at = datetime('now'), updated_at = datetime('now')
      WHERE module_id = 4 AND status = 'active'
    `).run();

    if (current) {
      db.prepare(`
        INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
        VALUES (?, 'EXAM_ADMIN_REVOKED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
      `).run(
        assignedById,
        `Main Admin revoked Exam Management Admin privileges from ${current.full_name}.`
      );
    }

    return { success: true };
  } finally {
    db.close();
  }
}

// -------------------------------------------------------------
// Notifications API for Navbar, Dashboards, and Exam Center
// -------------------------------------------------------------

export function resolveNotificationModuleKey(originatingModule, category) {
  const mod = String(originatingModule || '').trim().toLowerCase();
  const cat = String(category || '').trim().toLowerCase();
  if (mod === 'exam' || cat === 'exam') return 'exam';
  if (mod === 'lost_found' || mod === 'lost-found') return 'lost-found';
  if (mod === 'navigation' || mod === 'campus' || mod === 'campus_navigation' || cat === 'navigation' || cat === 'campus') return 'campus';
  if (['found', 'match', 'claim', 'return', 'admin', 'lost_found'].includes(cat)) return 'lost-found';
  return 'campus';
}

function defaultLinkForModule(moduleKey) {
  if (moduleKey === 'exam') return '/exams';
  if (moduleKey === 'lost-found') return '/lost-found';
  return '/navigation';
}

function defaultSenderForModule(moduleKey) {
  if (moduleKey === 'exam') return 'Exam Admin';
  if (moduleKey === 'lost-found') return 'Lost & Found Desk';
  return 'Campus Admin';
}

export function getAllUserNotifications({ userId = null, role = 'all', unreadOnly = false } = {}) {
  const db = getDb();
  try {
    const cleanUserId = userId ? Number(userId) : null;
    const isAdminRole = ['admin', 'main_admin'].includes(String(role || '').toLowerCase());
    let sql = `
      SELECT
        n.id,
        n.user_id,
        n.title,
        n.message,
        n.category,
        n.originating_module,
        n.link_url,
        n.is_read,
        n.created_at,
        u.full_name as sender_name
      FROM notifications n
      LEFT JOIN users u ON u.id = n.created_by_id
      WHERE 1=1
    `;
    const params = [];

    if (cleanUserId) {
      sql += ' AND (n.user_id = ? OR n.user_id IS NULL)';
      params.push(cleanUserId);
    } else if (!isAdminRole) {
      sql += " AND LOWER(COALESCE(n.category, '')) <> 'admin'";
    }

    sql += ' ORDER BY n.created_at DESC, n.id DESC LIMIT 250';
    const rawRows = db.prepare(sql).all(...params);

    const dedupMap = new Map();
    for (const row of rawRows) {
      const moduleKey = resolveNotificationModuleKey(row.originating_module, row.category);
      const dedupKey = `${moduleKey}::${row.title || ''}::${row.message || ''}`;
      if (!dedupMap.has(dedupKey)) {
        const parsedDate = parseDbUtcTimestamp(row.created_at);
        dedupMap.set(dedupKey, {
          id: row.id,
          userId: row.user_id,
          title: row.title,
          message: row.message,
          body: row.message,
          moduleKey,
          category: row.category || moduleKey,
          originatingModule: row.originating_module || null,
          sender: row.sender_name || defaultSenderForModule(moduleKey),
          linkUrl: row.link_url || defaultLinkForModule(moduleKey),
          isRead: Boolean(row.is_read),
          time: parsedDate ? parsedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'Recently',
          date: parsedDate ? parsedDate.toLocaleDateString('en-GB') : '',
          createdAt: toUtcIso(row.created_at),
          _sortMs: parsedDate ? parsedDate.getTime() : 0
        });
      } else {
        // If user has duplicate copies of the exact same notification, treat as unread if any copy is unread
        const existing = dedupMap.get(dedupKey);
        if (!row.is_read && existing.isRead) {
          existing.isRead = false;
        }
      }
    }

    const allItems = Array.from(dedupMap.values())
      .sort((a, b) => (b._sortMs - a._sortMs) || (b.id - a.id))
      .map(({ _sortMs, ...rest }) => rest);

    const moduleKeys = ['campus', 'exam', 'lost-found'];
    const moduleSummaries = {};
    for (const key of moduleKeys) {
      const items = allItems.filter((item) => item.moduleKey === key);
      const unreadItems = items.filter((item) => !item.isRead);
      const latest = items[0] || null;
      moduleSummaries[key] = {
        moduleKey: key,
        unreadCount: unreadItems.length,
        totalCount: items.length,
        latestTitle: latest ? latest.title : null,
        latestMessage: latest ? latest.message : null,
        latestCreatedAt: latest ? latest.createdAt : null,
        latestTime: latest ? latest.time : null,
        latestDate: latest ? latest.date : null,
        latestSender: latest ? latest.sender : null,
        latestCategory: latest ? latest.category : null,
        items: items.slice(0, 20)
      };
    }

    const notifications = unreadOnly ? allItems.filter((item) => !item.isRead) : allItems;
    const unreadCount = allItems.filter((item) => !item.isRead).length;

    return {
      notifications: notifications.slice(0, 60),
      moduleSummaries,
      unreadCount
    };
  } finally {
    db.close();
  }
}

export function markUserNotificationRead({ id = null, moduleKey = null, userId = null } = {}) {
  const db = getDb();
  try {
    const cleanUserId = userId ? Number(userId) : null;
    const userClause = cleanUserId ? ' AND (user_id = ? OR user_id IS NULL)' : '';
    const userParams = cleanUserId ? [cleanUserId] : [];

    if (id === 'all' || (!id && !moduleKey)) {
      db.prepare(`UPDATE notifications SET is_read = 1 WHERE is_read = 0${userClause}`).run(...userParams);
      return { success: true };
    }

    if (moduleKey) {
      const rows = db.prepare(`SELECT id, originating_module, category FROM notifications WHERE is_read = 0${userClause}`).all(...userParams);
      const matchingIds = rows
        .filter((r) => resolveNotificationModuleKey(r.originating_module, r.category) === moduleKey)
        .map((r) => r.id);
      if (matchingIds.length > 0) {
        const placeholders = matchingIds.map(() => '?').join(', ');
        db.prepare(`UPDATE notifications SET is_read = 1 WHERE id IN (${placeholders})`).run(...matchingIds);
      }
      return { success: true, updatedCount: matchingIds.length };
    }

    const existing = db.prepare('SELECT id, title, message FROM notifications WHERE id = ?').get(Number(id));
    if (existing) {
      db.prepare(`UPDATE notifications SET is_read = 1 WHERE title = ? AND message = ?${userClause}`).run(
        existing.title,
        existing.message,
        ...userParams
      );
    } else {
      db.prepare(`UPDATE notifications SET is_read = 1 WHERE id = ?${userClause}`).run(Number(id), ...userParams);
    }
    return { success: true };
  } finally {
    db.close();
  }
}

export function getExamNotifications({ userId = null, role = 'all', unreadOnly = false } = {}) {
  const db = getDb();
  try {
    let sql;
    const params = [];

    if (userId) {
      // Group by title and message so broadcast notifications appear once as a unique announcement/news item per user
      sql = `
        SELECT MIN(id) as id, title, message, category, link_url, MIN(is_read) as is_read, MAX(created_at) as created_at
        FROM notifications 
        WHERE (category = 'exam' OR originating_module = 'exam')
          AND (user_id = ? OR user_id IS NULL)
      `;
      params.push(userId);
      if (unreadOnly) {
        sql += ' AND is_read = 0';
      }
      sql += ' GROUP BY title, message ORDER BY created_at DESC LIMIT 50';
    } else {
      // Group by title and message so broadcast notifications appear once as a unique announcement/news item
      sql = `
        SELECT MIN(id) as id, title, message, category, link_url, MIN(is_read) as is_read, MAX(created_at) as created_at
        FROM notifications 
        WHERE (category = 'exam' OR originating_module = 'exam')
      `;
      if (unreadOnly) {
        sql += ' AND is_read = 0';
      }
      sql += ' GROUP BY title, message ORDER BY created_at DESC LIMIT 50';
    }

    const list = db.prepare(sql).all(...params);
    let unreadCount = 0;
    if (userId) {
      unreadCount = db.prepare(`
        SELECT COUNT(DISTINCT message) as count FROM notifications 
        WHERE (category = 'exam' OR originating_module = 'exam') AND is_read = 0 AND (user_id = ? OR user_id IS NULL)
      `).get(userId).count;
    } else {
      unreadCount = db.prepare(`
        SELECT COUNT(DISTINCT message) as count FROM notifications 
        WHERE (category = 'exam' OR originating_module = 'exam') AND is_read = 0
      `).get().count;
    }

    return {
      notifications: list.map(n => {
        const parsedDate = parseDbUtcTimestamp(n.created_at);
        return {
          id: n.id,
          title: n.title,
          message: n.message,
          body: n.message,
          time: parsedDate ? parsedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'Recently',
          date: parsedDate ? parsedDate.toLocaleDateString('en-GB') : '',
          isRead: Boolean(n.is_read),
          category: n.category || 'exam',
          linkUrl: n.link_url || '/exams',
          createdAt: toUtcIso(n.created_at)
        };
      }),
      unreadCount
    };
  } finally {
    db.close();
  }
}

export function createExamAnnouncement({ title, message, createdById = 1 }) {
  const db = getDb();
  try {
    const adminUser = db.prepare('SELECT full_name, email FROM users WHERE id = ?').get(createdById);
    const publisherName = adminUser ? adminUser.full_name : 'Allotted Exam Administrator';

    // Broadcast to all active users
    const allUsers = db.prepare("SELECT id FROM users WHERE is_active = 1").all();
    const insertNotif = db.prepare(`
      INSERT INTO notifications (
        user_id, title, message, category, originating_module, audience, is_read, created_by_id, created_at
      ) VALUES (?, ?, ?, 'exam', 'exam', 'all', 0, ?, datetime('now'))
    `);

    for (const u of allUsers) {
      insertNotif.run(u.id, title, message, createdById);
    }

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_ANNOUNCEMENT_POSTED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      createdById,
      `Exam Admin ${publisherName} posted official announcement: "${title}"`
    );

    return { success: true, count: allUsers.length };
  } finally {
    db.close();
  }
}

export function attachAndBroadcastExamPdf({
  scheduleId = null,
  attachmentUrl,
  attachmentName,
  title = '',
  message = '',
  createdById = 1
}) {
  if (!attachmentUrl) {
    throw new Error('Please upload the AI-generated PDF file first before sending.');
  }

  const db = getDb();
  try {
    const adminUser = db.prepare('SELECT full_name, email FROM users WHERE id = ?').get(createdById);
    const publisherName = adminUser ? adminUser.full_name : 'Allotted Exam Administrator';

    let sched = null;
    if (scheduleId) {
      sched = db.prepare('SELECT * FROM exam_schedules WHERE id = ?').get(Number(scheduleId));
      if (sched) {
        db.prepare(`
          UPDATE exam_schedules
          SET attachment_url = ?,
              attachment_name = ?,
              document_type = 'AI-Generated Official Seating PDF',
              updated_at = datetime('now')
          WHERE id = ?
        `).run(attachmentUrl, attachmentName || 'Official_Seating_Allocation.pdf', Number(scheduleId));
      }
    }

    const storedName = String(attachmentUrl).startsWith('/static/uploads/exams/')
      ? String(attachmentUrl).split('/').pop()
      : '';
    const resolvedFileUrl = storedName
      ? `/api/exams/files/${encodeURIComponent(storedName)}?download=1&name=${encodeURIComponent(attachmentName || storedName)}`
      : attachmentUrl;

    const finalTitle = (title || '').trim() || (
      sched
        ? `OFFICIAL AI SEATING ALLOCATION PDF — ${sched.subject_code}`
        : 'OFFICIAL EXAMINATION SEATING ALLOCATION PDF'
    );

    const scheduleContext = sched
      ? `Subject: ${sched.subject_code} – ${sched.subject_name}\nDate: ${sched.exam_date}\nSession: ${sched.session}\nBranches: ${sched.department}\n`
      : '';

    const noteLine = (message || '').trim()
      ? `${message.trim()}\n`
      : 'Official AI-generated examination seating allocation PDF uploaded and verified by Allotted Exam Administrator. Open or download the attached PDF below.\n';

    const finalMessage =
      `${noteLine}` +
      `${scheduleContext}` +
      `Attachment: ${attachmentName || 'Official_Seating_Allocation.pdf'}\n` +
      `FileUrl: ${resolvedFileUrl}`;

    const allUsers = db.prepare('SELECT id, role FROM users WHERE is_active = 1').all();
    const insertNotif = db.prepare(`
      INSERT INTO notifications (
        user_id, title, message, category, link_url, is_read, originating_module, audience, created_by_id, created_at
      ) VALUES (?, ?, ?, 'exam', '/exams', 0, 'exam', ?, ?, datetime('now'))
    `);

    for (const u of allUsers) {
      insertNotif.run(u.id, finalTitle, finalMessage, u.role || 'student', createdById);
    }

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_PDF_BROADCASTED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      createdById,
      `Exam Admin ${publisherName} uploaded and broadcasted PDF "${attachmentName || 'Seating.pdf'}"${sched ? ` for ${sched.subject_code}` : ''} to ${allUsers.length} registered users.`
    );

    return {
      success: true,
      count: allUsers.length,
      scheduleId: sched ? sched.id : null,
      fileUrl: resolvedFileUrl
    };
  } finally {
    db.close();
  }
}

export function markExamNotificationRead(id) {
  const db = getDb();
  try {
    if (id === 'all') {
      db.prepare("UPDATE notifications SET is_read = 1 WHERE category = 'exam' OR originating_module = 'exam'").run();
    } else {
      const notif = db.prepare('SELECT title, message FROM notifications WHERE id = ?').get(id);
      if (notif) {
        db.prepare("UPDATE notifications SET is_read = 1 WHERE title = ? AND message = ? AND (category = 'exam' OR originating_module = 'exam')").run(notif.title, notif.message);
      } else {
        db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(id);
      }
    }
    return { success: true };
  } finally {
    db.close();
  }
}

export function deleteExamNotification(id, actorId = 1) {
  const db = getDb();
  try {
    const existing = db.prepare('SELECT id, title, message FROM notifications WHERE id = ?').get(id);
    if (!existing) {
      return { success: false, message: 'Announcement or notification not found.' };
    }

    // Delete every matching broadcast copy across all users so it disappears everywhere
    const result = db.prepare(`
      DELETE FROM notifications
      WHERE (category = 'exam' OR originating_module = 'exam')
        AND title = ?
        AND message = ?
    `).run(existing.title, existing.message);

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_NOTIFICATION_DELETED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      actorId,
      `Permanently deleted exam bulletin "${existing.title}" across all accounts (${result.changes} rows removed).`
    );

    return { success: true, deletedCount: result.changes };
  } finally {
    db.close();
  }
}

export function deleteAllExamNotifications(actorId = 1) {
  const db = getDb();
  try {
    const result = db.prepare(`
      DELETE FROM notifications
      WHERE category = 'exam' OR originating_module = 'exam'
    `).run();

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'ALL_EXAM_NOTIFICATIONS_DELETED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      actorId,
      `Permanently deleted all exam announcements and notifications everywhere (${result.changes} rows removed).`
    );

    return { success: true, deletedCount: result.changes };
  } finally {
    db.close();
  }
}

export function deleteAllExamData(actorId = 1) {
  const db = getDb();
  try {
    const roomsDeleted = db.prepare('DELETE FROM exam_room_allocations').run().changes;
    const schedulesDeleted = db.prepare('DELETE FROM exam_schedules').run().changes;
    const classTimetablesDeleted = db.prepare('DELETE FROM class_timetables').run().changes;
    const notificationsDeleted = db.prepare(`
      DELETE FROM notifications
      WHERE category = 'exam' OR originating_module = 'exam'
    `).run().changes;
    db.prepare("DELETE FROM audit_logs WHERE module = 'EXAM'").run();

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'ALL_EXAM_DATA_CLEARED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      actorId,
      `Admin cleared entire Exam Management dataset everywhere (${schedulesDeleted} schedules, ${roomsDeleted} room allocations, ${classTimetablesDeleted} class timetables, ${notificationsDeleted} notifications).`
    );

    return {
      success: true,
      deleted: {
        schedules: schedulesDeleted,
        rooms: roomsDeleted,
        classTimetables: classTimetablesDeleted,
        notifications: notificationsDeleted
      }
    };
  } finally {
    db.close();
  }
}

// -------------------------------------------------------------
// Class Timetable PDFs (Branch + Current Semester Upload & Download)
// -------------------------------------------------------------

export function getClassTimetables({ department = '', semester = '', search = '' } = {}) {
  const db = getDb();
  try {
    let sql = 'SELECT * FROM class_timetables WHERE 1=1';
    const params = [];

    if (department && department !== 'All') {
      sql += ' AND LOWER(department) LIKE LOWER(?)';
      params.push(`%${department.trim()}%`);
    }
    if (semester && semester !== 'All') {
      sql += ' AND LOWER(semester) LIKE LOWER(?)';
      params.push(`%${semester.trim()}%`);
    }

    sql += ' ORDER BY created_at DESC, id DESC';
    let rows = db.prepare(sql).all(...params);

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter((r) =>
        (r.title || '').toLowerCase().includes(q) ||
        (r.department || '').toLowerCase().includes(q) ||
        (r.semester || '').toLowerCase().includes(q) ||
        (r.section || '').toLowerCase().includes(q) ||
        (r.class_room || '').toLowerCase().includes(q) ||
        (r.academic_year || '').toLowerCase().includes(q) ||
        (r.attachment_name || '').toLowerCase().includes(q)
      );
    }

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      department: r.department,
      semester: r.semester,
      section: r.section || '',
      academicYear: r.academic_year || '',
      classRoom: r.class_room || '',
      effectiveFrom: r.effective_from || '',
      notes: r.notes || '',
      attachmentUrl: r.attachment_url,
      attachmentName: r.attachment_name,
      uploadedById: r.uploaded_by_id,
      uploadedByName: r.uploaded_by_name || 'Allotted Exam Admin',
      createdAt: toUtcIso(r.created_at),
      updatedAt: toUtcIso(r.updated_at)
    }));
  } finally {
    db.close();
  }
}

export function createClassTimetable(data, uploadedById = 1) {
  const db = getDb();
  try {
    const {
      title,
      department,
      semester,
      section = '',
      academicYear = '',
      classRoom = '',
      effectiveFrom = '',
      notes = '',
      attachmentUrl,
      attachmentName
    } = data;

    const cleanDept = (department || '').trim() || 'Computer Science & Engineering';
    const cleanSem = (semester || '').trim() || '1st Semester';
    const cleanSection = (section || '').trim();
    const cleanTitle = (title || '').trim() || `${cleanSem} — ${cleanDept}${cleanSection ? ` (${cleanSection})` : ''} Class Timetable`;

    if (!attachmentUrl) {
      throw new Error('Please upload a Class Timetable PDF or document before publishing.');
    }

    const uploader = db.prepare('SELECT full_name FROM users WHERE id = ?').get(uploadedById);
    const uploaderName = uploader ? uploader.full_name : 'Allotted Exam Admin';

    const result = db.prepare(`
      INSERT INTO class_timetables (
        title, department, semester, section, academic_year, class_room,
        effective_from, notes, attachment_url, attachment_name,
        uploaded_by_id, uploaded_by_name, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).run(
      cleanTitle,
      cleanDept,
      cleanSem,
      cleanSection,
      (academicYear || '').trim(),
      (classRoom || '').trim(),
      (effectiveFrom || '').trim(),
      (notes || '').trim(),
      attachmentUrl,
      attachmentName || 'Class_Timetable.pdf',
      uploadedById,
      uploaderName
    );

    const timetableId = result.lastInsertRowid;

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'CLASS_TIMETABLE_UPLOADED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      uploadedById,
      `Uploaded Class Timetable PDF "${cleanTitle}" (${cleanDept} • ${cleanSem}) by ${uploaderName}.`
    );

    const users = db.prepare('SELECT id, role FROM users WHERE is_active = 1').all();
    const insertNotif = db.prepare(`
      INSERT INTO notifications (
        user_id, title, message, category, link_url, is_read, originating_module, audience, created_by_id, created_at
      ) VALUES (?, ?, ?, 'exam', '/exams', 0, 'exam', ?, ?, datetime('now'))
    `);
    const notifMsg =
      `Timetable: ${cleanTitle}\n` +
      `Branch: ${cleanDept}\n` +
      `Semester: ${cleanSem}\n` +
      (cleanSection ? `Section: ${cleanSection}\n` : '') +
      (classRoom ? `Lecture Hall: ${classRoom}\n` : '') +
      `Attachment: ${attachmentName || 'Class Timetable PDF'}\n` +
      `FileUrl: ${attachmentUrl}`;

    for (const u of users) {
      insertNotif.run(u.id, 'CLASS TIMETABLE PDF PUBLISHED', notifMsg, u.role, uploadedById || 1);
    }

    return {
      success: true,
      id: timetableId,
      message: 'Class Timetable PDF uploaded and published for students.'
    };
  } finally {
    db.close();
  }
}

export function deleteClassTimetable(id, actorId = 1) {
  const db = getDb();
  try {
    const existing = db.prepare('SELECT * FROM class_timetables WHERE id = ?').get(id);
    if (!existing) {
      throw new Error('Class timetable not found.');
    }

    db.prepare('DELETE FROM class_timetables WHERE id = ?').run(id);

    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'CLASS_TIMETABLE_DELETED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      actorId,
      `Deleted Class Timetable PDF "${existing.title}" (${existing.department} • ${existing.semester}).`
    );

    return { success: true };
  } finally {
    db.close();
  }
}

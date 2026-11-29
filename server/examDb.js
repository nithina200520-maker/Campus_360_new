import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = path.resolve(process.cwd(), 'instance', 'smart_campus_360.db');

export function getDb() {
  return new DatabaseSync(DB_PATH);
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
      const rooms = roomStmt.all(s.id);
      
      // Automatic USN Matching
      let studentAllocatedRoom = null;
      if (cleanUsn) {
        studentAllocatedRoom = rooms.find(r => {
          const start = (r.start_usn || '').trim().toUpperCase();
          const end = (r.end_usn || '').trim().toUpperCase();
          if (!start && !end) return true;
          if (start && cleanUsn < start) return false;
          if (end && cleanUsn > end) return false;
          return true;
        }) || null;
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
        roomAllocations: rooms.map(r => ({
          id: r.id,
          scheduleId: r.schedule_id,
          buildingName: r.building_name,
          roomNumber: r.room_number,
          labNumber: r.lab_number || '',
          floor: r.floor,
          startUsn: r.start_usn || '',
          endUsn: r.end_usn || '',
          usnRange: (r.start_usn && r.end_usn) ? `${r.start_usn} – ${r.end_usn}` : (r.start_usn || 'All'),
          capacity: r.capacity || 40,
          additionalInstructions: r.additional_instructions || ''
        })),
        roomCount: rooms.length,
        studentAllocatedRoom: studentAllocatedRoom ? {
          id: studentAllocatedRoom.id,
          buildingName: studentAllocatedRoom.building_name,
          roomNumber: studentAllocatedRoom.room_number,
          labNumber: studentAllocatedRoom.lab_number || '',
          floor: studentAllocatedRoom.floor,
          startUsn: studentAllocatedRoom.start_usn || '',
          endUsn: studentAllocatedRoom.end_usn || '',
          usnRange: (studentAllocatedRoom.start_usn && studentAllocatedRoom.end_usn)
            ? `${studentAllocatedRoom.start_usn} – ${studentAllocatedRoom.end_usn}`
            : (studentAllocatedRoom.start_usn || 'All'),
          additionalInstructions: studentAllocatedRoom.additional_instructions || ''
        } : null,
        isNextDay,
        isToday,
        createdAt: s.created_at,
        updatedAt: s.updated_at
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
    const rooms = db.prepare('SELECT * FROM exam_room_allocations WHERE schedule_id = ?').all(id);
    return { ...s, rooms };
  } finally {
    db.close();
  }
}

export function createExamSchedule({
  subjectCode,
  subjectName,
  semester,
  department,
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
    // Validate required fields
    if (!subjectCode || !subjectName || !examDate || !startTime || !endTime) {
      throw new Error('Subject code, subject name, exam date, start time, and end time are required.');
    }

    // Validate room conflict: prevent overlapping room allocations for the same exam date & session/time
    if (Array.isArray(rooms) && rooms.length > 0) {
      for (const room of rooms) {
        if (!room.roomNumber) continue;
        const conflict = db.prepare(`
          SELECT s.subject_code, s.subject_name, r.room_number, r.building_name 
          FROM exam_room_allocations r
          JOIN exam_schedules s ON r.schedule_id = s.id
          WHERE s.exam_date = ? 
            AND s.session = ? 
            AND LOWER(r.room_number) = LOWER(?) 
            AND LOWER(r.building_name) = LOWER(?)
            AND s.status != 'cancelled'
          LIMIT 1
        `).get(examDate, session, room.roomNumber.trim(), (room.buildingName || '').trim());

        if (conflict) {
          throw new Error(`Room conflict: "${conflict.room_number}" in "${conflict.building_name}" is already allocated to "${conflict.subject_code} - ${conflict.subject_name}" for ${examDate} (${session} session).`);
        }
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

    const startTimeDb = to24(startTime);
    const endTimeDb = to24(endTime);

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
        instructions, attachment_url, attachment_name, audience_role, notify_count, created_by_id, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, 'student', 1, ?, datetime('now'), datetime('now')
      )
    `);

    const result = insertSchedule.run(
      subjectCode.trim().toUpperCase(),
      subjectName.trim(),
      examDate,
      startTimeDb,
      endTimeDb,
      session,
      department,
      semester,
      examType,
      durationStr || '2 Hours 30 Minutes',
      documentType,
      instructions,
      attachmentUrl || null,
      attachmentName || null,
      createdById
    );

    const scheduleId = result.lastInsertRowid;

    // Insert room allocations
    if (Array.isArray(rooms) && rooms.length > 0) {
      const insertRoom = db.prepare(`
        INSERT INTO exam_room_allocations (
          schedule_id, building_name, room_number, lab_number, floor,
          start_usn, end_usn, capacity, additional_instructions, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `);

      for (const r of rooms) {
        insertRoom.run(
          scheduleId,
          r.buildingName || 'Main Academic Block',
          r.roomNumber || 'Room 101',
          r.labNumber || null,
          r.floor || 'Ground Floor',
          (r.startUsn || '').trim().toUpperCase() || null,
          (r.endUsn || '').trim().toUpperCase() || null,
          parseInt(r.capacity, 10) || 40,
          r.additionalInstructions || null
        );
      }
    }

    // DISPATCH AUTOMATIC NOTIFICATIONS TO ALL REGISTERED USERS
    dispatchExamNotification(db, {
      type: 'NEW_EXAM_PUBLISHED',
      subjectCode: subjectCode.trim().toUpperCase(),
      subjectName: subjectName.trim(),
      examDate,
      session,
      startTime,
      endTime,
      rooms,
      createdById
    });

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (user_id, action, module, details, ip_address, created_at)
      VALUES (?, 'EXAM_SCHEDULE_CREATED', 'EXAM', ?, 'WEB_PORTAL', datetime('now'))
    `).run(
      createdById,
      `Published exam schedule for ${subjectCode} (${subjectName}) on ${examDate} with ${rooms.length} room allocations.`
    );

    return { success: true, scheduleId };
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

    db.prepare(`
      UPDATE exam_schedules SET
        subject_code = COALESCE(?, subject_code),
        subject_name = COALESCE(?, subject_name),
        semester = COALESCE(?, semester),
        department = COALESCE(?, department),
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
      subjectCode ? subjectCode.trim().toUpperCase() : null,
      subjectName ? subjectName.trim() : null,
      semester || null,
      department || null,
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
    if (Array.isArray(rooms)) {
      db.prepare('DELETE FROM exam_room_allocations WHERE schedule_id = ?').run(id);
      const insertRoom = db.prepare(`
        INSERT INTO exam_room_allocations (
          schedule_id, building_name, room_number, lab_number, floor,
          start_usn, end_usn, capacity, additional_instructions, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `);

      for (const r of rooms) {
        insertRoom.run(
          id,
          r.buildingName || 'Main Academic Block',
          r.roomNumber || 'Room 101',
          r.labNumber || null,
          r.floor || 'Ground Floor',
          (r.startUsn || '').trim().toUpperCase() || null,
          (r.endUsn || '').trim().toUpperCase() || null,
          parseInt(r.capacity, 10) || 40,
          r.additionalInstructions || null
        );
      }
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
      rooms: rooms || [],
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
  const usnRange = (firstRoom.startUsn && firstRoom.endUsn) 
    ? `${firstRoom.startUsn} – ${firstRoom.endUsn}` 
    : (firstRoom.startUsn || 'All Registered USNs');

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
        assignedAt: assignment.created_at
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
        createdAt: l.created_at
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
      notifications: list.map(n => ({
        id: n.id,
        title: n.title,
        message: n.message,
        body: n.message,
        time: n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
        date: n.created_at ? new Date(n.created_at).toLocaleDateString('en-GB') : '',
        isRead: Boolean(n.is_read),
        category: n.category || 'exam',
        linkUrl: n.link_url || '/exams',
        createdAt: n.created_at
      })),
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

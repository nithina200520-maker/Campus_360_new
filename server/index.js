import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import fs from 'node:fs';
import { getDbConnection, mockData } from './db.js';
import {
  initExamDb,
  getExamSchedules,
  getExamScheduleById,
  createExamSchedule,
  updateExamSchedule,
  cancelExamSchedule,
  deleteExamSchedule,
  getExamAdminInfo,
  assignExamAdmin,
  removeExamAdmin,
  getExamNotifications,
  markExamNotificationRead,
  createExamAnnouncement,
  isUserAuthorizedForExamManagement
} from './examDb.js';
import {
  initNavDb,
  getAllNavNodes,
  updateNavNode,
  createNavNode,
  deleteNavNode,
  getCalibrationSettings,
  saveCalibrationSettings
} from './navDb.js';

dotenv.config();

const app = express();
const PORT = process.env.SERVER_PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || process.env.SECRET_KEY || 'smart-campus-360-default-dev-secret-key-gec-hassan';
const SHARED_AUTH_API_URL = process.env.SHARED_AUTH_API_URL || 'http://127.0.0.1:5000';

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Serve static uploads (documents, timetables, notices, room allocation sheets)
app.use('/static', express.static(path.resolve(process.cwd(), 'app', 'static')));

// Initialize DB check and Exam Management System database
getDbConnection().catch(() => {});
try {
  initExamDb();
} catch (e) {
  console.error('Exam DB initialization error:', e.message);
}
try {
  initNavDb();
} catch (e) {
  console.error('Nav DB initialization error:', e.message);
}

// Root route: If opened in a web browser, redirect to the primary Frontend (port 5173)
app.get('/', (req, res) => {
  if (req.accepts('html')) {
    return res.redirect('http://localhost:5173/');
  }
  res.json({
    success: true,
    service: 'Campus 360 Unified System API',
    status: 'online',
    frontend: 'http://localhost:5173/',
    authService: 'http://localhost:5000/'
  });
});

// ==========================================
// SECURITY MIDDLEWARE: JWT Token Authentication
// ==========================================
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access Denied: Unauthenticated user. Please login to access this resource.'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Session expired or invalid security token. Please login again.'
      });
    }
    req.user = user;
    next();
  });
};

// Role-Based Authorization Guard
export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: This private interface requires ${allowedRoles.join(' or ')} privileges.`
      });
    }
    next();
  };
};

function forwardSetCookie(upstreamResponse, response) {
  const cookies = typeof upstreamResponse.headers.getSetCookie === 'function'
    ? upstreamResponse.headers.getSetCookie()
    : [upstreamResponse.headers.get('set-cookie')].filter(Boolean);
  if (cookies.length) response.setHeader('Set-Cookie', cookies);
}

// ==========================================
// 1. AUTHENTICATION & REGISTRATION APIs
// ==========================================

app.post('/api/auth/register', async (req, res) => {
  const { role, fullName, usn, universityUSN, facultyId, employeeId, email, phone, phoneNumber, department, semester, currentSemester, academicDesignation, designation, password, confirmPassword } = req.body;
  if (role !== 'student' && role !== 'faculty') {
    return res.status(403).json({
      success: false,
      message: 'Only Student and Faculty accounts can be registered publicly. Admin accounts must be assigned privately.'
    });
  }

  const endpoint = role === 'student' ? '/api/students/register' : '/api/faculty/register';
  const payload = {
    fullName,
    email,
    phoneNumber: phoneNumber || phone,
    department,
    password,
    confirmPassword,
    ...(role === 'student'
      ? { universityUSN: universityUSN || usn, currentSemester: currentSemester || semester }
      : { employeeId: employeeId || facultyId, academicDesignation: academicDesignation || designation }),
  };

  try {
    const response = await fetch(`${SHARED_AUTH_API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      console.error(`Shared registration service returned a non-JSON response (${response.status}).`);
      return res.status(502).json({
        success: false,
        message: 'Registration service returned an unexpected response. Restart the Flask auth service and try again.',
      });
    }
    return res.status(response.status).json(data);
  } catch (err) {
    console.error('Shared registration service unavailable:', err.message);
    return res.status(503).json({
      success: false,
      message: 'Shared registration service is unavailable. Please try again shortly.',
    });
  }
});

async function forwardCampusAdminApi(req, res, endpoint) {
  try {
    const headers = {};
    if (req.method === 'POST') headers['Content-Type'] = 'application/json';
    if (req.headers.authorization) headers.Authorization = req.headers.authorization;
    if (req.headers.cookie) headers.Cookie = req.headers.cookie;
    const response = await fetch(`${SHARED_AUTH_API_URL}${endpoint}`, {
      method: req.method,
      headers,
      ...(req.method === 'POST' ? { body: JSON.stringify(req.body) } : {}),
    });
    forwardSetCookie(response, res);
    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      console.error(`Campus Admin service returned a non-JSON response (${response.status}).`);
      return res.status(502).json({
        success: false,
        message: 'Campus Admin service returned an unexpected response.',
      });
    }
    return res.status(response.status).json(data);
  } catch (err) {
    console.error('Campus Admin service unavailable:', err.message);
    return res.status(503).json({
      success: false,
      message: 'Campus Admin service is unavailable. Please try again shortly.',
    });
  }
}

app.get('/api/campus-admin/setup-status', (req, res) => (
  forwardCampusAdminApi(req, res, '/api/campus-admin/setup-status')
));

app.post('/api/campus-admin/setup', (req, res) => (
  forwardCampusAdminApi(req, res, '/api/campus-admin/setup')
));

app.post('/api/campus-admin/handoff', (req, res) => (
  forwardCampusAdminApi(req, res, '/api/campus-admin/handoff')
));

app.post('/api/campus-admin/handoff/claim', (req, res) => (
  forwardCampusAdminApi(req, res, '/api/campus-admin/handoff/claim')
));

/**
 * STEP 3: Role-Specific User Login
 * Authenticates Student, Faculty, or Admin against database records.
 * Uses bcrypt verification & returns signed JWT token.
 */
app.post('/api/auth/login', async (req, res) => {
  try {
    const { role, identifier, usnOrId, password } = req.body;
    const loginIdentifier = identifier || usnOrId;

    if (!role || !loginIdentifier || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide role, identifier, and password.' 
      });
    }

    if (role === 'student' || role === 'faculty') {
      const endpoint = role === 'student' ? '/api/students/login' : '/api/faculty/login';
      const response = await fetch(`${SHARED_AUTH_API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: loginIdentifier, password }),
      });
      forwardSetCookie(response, res);
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    if (role === 'admin') {
      try {
        const response = await fetch(`${SHARED_AUTH_API_URL}/api/campus-admin/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: loginIdentifier, password }),
        });
        forwardSetCookie(response, res);
        const responseText = await response.text();
        let data;
        try {
          data = responseText ? JSON.parse(responseText) : {};
        } catch {
          console.error(`Main Admin authentication service returned a non-JSON response (${response.status}).`);
          return res.status(502).json({
            success: false,
            message: 'Main Admin authentication returned an unexpected response.',
          });
        }
        return res.status(response.status).json(data);
      } catch (err) {
        console.error('Main Admin authentication service unavailable:', err.message);
        return res.status(503).json({
          success: false,
          message: 'Main Admin authentication service is unavailable. Please try again shortly.',
        });
      }
    }

    if (role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Unsupported account type.' });
    }

    const cleanIdentifier = loginIdentifier.trim();

    // Validation for Student role: Check USN format if identifier looks like a USN
    if (role === 'student') {
      const isUsnCandidate = /^[0-9]/.test(cleanIdentifier) || cleanIdentifier.toUpperCase().startsWith('4');
      if (isUsnCandidate) {
        if (!cleanIdentifier.toUpperCase().startsWith('4HG')) {
          return res.status(400).json({
            success: false,
            message: 'Student USN must start with authorized college code 4HG (e.g. 4HG22CS010).'
          });
        }
        const vtuRegex = /^4HG\d{2}[A-Za-z]{2}\d{3}$/i;
        if (!vtuRegex.test(cleanIdentifier)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid Student USN format. Must follow standard VTU pattern (e.g. 4HG22CS010).'
          });
        }
      }
    }

    let matchedUser = null;

    // Check MySQL database first (supports Student Name, USN/ID, or institutional email)
    const pool = await getDbConnection();
    if (pool) {
      try {
        const [rows] = await pool.query(
          'SELECT * FROM users WHERE (LOWER(full_name) = LOWER(?) OR LOWER(usn_or_id) = LOWER(?) OR LOWER(email) = LOWER(?)) AND role = ? LIMIT 1',
          [cleanIdentifier, cleanIdentifier, cleanIdentifier, role]
        );
        if (rows.length > 0) {
          matchedUser = rows[0];
        }
      } catch (err) {
        console.error('MySQL login query error:', err.message);
      }
    }

    // Fallback to in-memory dataset
    if (!matchedUser) {
      matchedUser = mockData.users.find(u => 
        (u.full_name.toLowerCase() === cleanIdentifier.toLowerCase() ||
         u.usn_or_id.toLowerCase() === cleanIdentifier.toLowerCase() ||
         u.email.toLowerCase() === cleanIdentifier.toLowerCase()) &&
        u.role === role
      );
    }

    // If no user found for this role
    if (!matchedUser) {
      return res.status(401).json({
        success: false,
        message: `Authentication Failed: No registered ${role} account found matching identifier "${cleanIdentifier}". Please check your credentials or register first.`
      });
    }

    // Verify hashed password with bcrypt
    const passwordMatch = await bcrypt.compare(password, matchedUser.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Authentication Failed: Invalid password. Please check your credentials.'
      });
    }

    // Sign JWT token
    const token = jwt.sign(
      {
        id: matchedUser.id,
        name: matchedUser.full_name,
        usnOrId: matchedUser.usn_or_id,
        role: matchedUser.role,
        department: matchedUser.department
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      success: true,
      message: `${matchedUser.role.toUpperCase()} Login Successful!`,
      token,
      user: {
        id: matchedUser.id,
        name: matchedUser.full_name,
        usn: matchedUser.usn_or_id,
        usnOrId: matchedUser.usn_or_id,
        email: matchedUser.email,
        phone: matchedUser.phone,
        role: matchedUser.role,
        department: matchedUser.department,
        semester: matchedUser.semester
      }
    });

  } catch (err) {
    console.error('Login handler error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login authentication.' });
  }
});

/**
 * Forgot Password Endpoint
 * Verifies identifier and returns recovery instructions
 */
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { identifier, role } = req.body;
    if (!identifier) {
      return res.status(400).json({ success: false, message: 'Please provide your registered USN, Faculty ID, or Email.' });
    }

    const cleanId = identifier.trim().toLowerCase();
    const user = mockData.users.find(u => 
      u.usn_or_id.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId
    ) || mockData.authorizedRecords.find(r => r.id.toLowerCase() === cleanId || r.email?.toLowerCase() === cleanId);

    if (user) {
      const email = user.email || `${cleanId}@gechassan.ac.in`;
      return res.json({
        success: true,
        message: `Password reset verification token dispatched to ${email}. For development testing, your instant OTP is: 360360`,
        testOtp: '360360'
      });
    }

    return res.status(404).json({
      success: false,
      message: `No active institutional record found for "${identifier}". Please register first or verify your USN/Faculty ID.`
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error processing password recovery.' });
  }
});

/**
 * Current user profile endpoint
 */
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = mockData.users.find(u => u.usn_or_id === req.user.usnOrId) || req.user;
  res.json({
    success: true,
    user: {
      id: user.id,
      name: user.full_name || user.name,
      usn: user.usn_or_id || user.usnOrId,
      usnOrId: user.usn_or_id || user.usnOrId,
      email: user.email,
      role: user.role,
      department: user.department,
      semester: user.semester
    }
  });
});

// ==========================================
// 2. DASHBOARD DATA (Protected Endpoints)
// ==========================================

// Global Campus Stats
app.get('/api/stats', (req, res) => {
  res.json({ success: true, stats: mockData.stats });
});

// Student Dashboard Private Endpoint
app.get('/api/dashboard/student', authenticateToken, requireRole(['student']), (req, res) => {
  res.json({
    success: true,
    role: 'student',
    profile: req.user,
    stats: mockData.stats,
    activeBookingsCount: mockData.bookings.filter(b => b.usn_or_id === req.user.usnOrId).length
  });
});

// Faculty Dashboard Private Endpoint
app.get('/api/dashboard/faculty', authenticateToken, requireRole(['faculty', 'admin']), (req, res) => {
  res.json({
    success: true,
    role: 'faculty',
    profile: req.user,
    teachingDepartment: req.user.department || 'Computer Science & Engineering',
    assignedClassrooms: ['Seminar Hall A', 'Lab - 1 (CSE Block)', 'Classroom 201'],
    canteenPriorityActive: true,
    activeVouchers: 2
  });
});

// Admin Dashboard Private Endpoint
app.get('/api/dashboard/admin', authenticateToken, requireRole(['admin']), (req, res) => {
  res.json({
    success: true,
    role: 'admin',
    totalRegisteredUsers: mockData.users.length,
    studentsCount: mockData.users.filter(u => u.role === 'student').length,
    facultyCount: mockData.users.filter(u => u.role === 'faculty').length,
    adminCount: mockData.users.filter(u => u.role === 'admin').length,
    systemIntegrity: 'Optimal (100% Operational)',
    campusLocationsCount: mockData.destinations.length
  });
});

// ==========================================
// 3. CAMPUS NAVIGATION APIs
// ==========================================
// Get all navigation nodes (supports ?floor=Ground%20Floor or ?floor=1st%20Floor)
app.get('/api/navigation/nodes', (req, res) => {
  try {
    const floor = req.query.floor || null;
    const nodes = getAllNavNodes(floor);
    res.json({ success: true, nodes });
  } catch (err) {
    console.error('Error fetching navigation nodes:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch navigation nodes.' });
  }
});

// Backwards compatibility endpoint for destinations
app.get('/api/navigation/destinations', (req, res) => {
  try {
    const nodes = getAllNavNodes();
    res.json({ success: true, destinations: nodes });
  } catch (err) {
    res.json({ success: true, destinations: mockData.destinations });
  }
});

// Get distance calibration parameters
app.get('/api/navigation/calibration', (req, res) => {
  try {
    const settings = getCalibrationSettings();
    res.json({ success: true, settings });
  } catch (err) {
    console.error('Error fetching calibration:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch calibration settings.' });
  }
});

// Main Admin Only: Save distance calibration details
app.post('/api/navigation/calibration', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    const result = saveCalibrationSettings(req.body);
    res.json({ success: true, message: 'Calibration details updated successfully.' });
  } catch (err) {
    console.error('Error saving calibration:', err);
    res.status(500).json({ success: false, message: 'Failed to update calibration settings.' });
  }
});

// Main Admin Only: Update node details, photo, and coordinates
app.put('/api/navigation/nodes/:id', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    const result = updateNavNode(req.params.id, req.body);
    if (!result.success) {
      return res.status(400).json({ success: false, message: result.message || 'Node update failed.' });
    }
    res.json({ success: true, message: 'Node updated successfully.' });
  } catch (err) {
    console.error('Error updating navigation node:', err);
    res.status(500).json({ success: false, message: 'Failed to update node.' });
  }
});

// Main Admin Only: Create new navigation node
app.post('/api/navigation/nodes', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    const result = createNavNode(req.body);
    res.json({ success: true, id: result.id, message: 'Node created successfully.' });
  } catch (err) {
    console.error('Error creating navigation node:', err);
    res.status(500).json({ success: false, message: 'Failed to create node.' });
  }
});

// Main Admin Only: Delete navigation node
app.delete('/api/navigation/nodes/:id', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    const result = deleteNavNode(req.params.id);
    res.json({ success: true, message: 'Node removed successfully.' });
  } catch (err) {
    console.error('Error deleting navigation node:', err);
    res.status(500).json({ success: false, message: 'Failed to delete node.' });
  }
});

// Main Admin Only: Upload photo for navigation waypoint / room
app.post('/api/navigation/upload-photo', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    const { imageBase64, fileName, nodeId } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ success: false, message: 'No image data provided.' });
    }

    const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let buffer;
    let ext = 'jpg';

    if (matches && matches.length === 3) {
      const mime = matches[1];
      if (mime.includes('png')) ext = 'png';
      else if (mime.includes('webp')) ext = 'webp';
      buffer = Buffer.from(matches[2], 'base64');
    } else {
      buffer = Buffer.from(imageBase64, 'base64');
    }

    const targetDir = path.resolve(process.cwd(), 'app', 'static', 'uploads', 'navigation');
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const safeName = `nav_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;
    const filePath = path.join(targetDir, safeName);
    fs.writeFileSync(filePath, buffer);

    const photoUrl = `/static/uploads/navigation/${safeName}`;

    if (nodeId) {
      updateNavNode(nodeId, { photo_url: photoUrl });
    }

    res.json({ success: true, photoUrl, message: 'Photo uploaded successfully.' });
  } catch (err) {
    console.error('Error uploading navigation photo:', err);
    res.status(500).json({ success: false, message: 'Photo upload failed.' });
  }
});

app.post('/api/navigation/route', (req, res) => {
  const { startId, destinationId } = req.body;
  const nodes = getAllNavNodes();
  const startNode = nodes.find(n => n.id === Number(startId) || n.node_code === String(startId));
  const destNode = nodes.find(n => n.id === Number(destinationId) || n.node_code === String(destinationId));

  if (!destNode) {
    return res.status(404).json({ success: false, message: 'Destination not found.' });
  }

  const start = startNode || nodes.find(n => n.node_code === 'GF_ENTRANCE_CE') || nodes[0];
  const isMultiFloor = start.floor !== destNode.floor;

  // Calculate approximate distance
  const dx = Math.abs(destNode.x - start.x);
  const dy = Math.abs(destNode.y - start.y);
  const calib = getCalibrationSettings();
  const rawDistM = Math.round(Math.hypot(dx, dy) * (calib.scale_meters_per_px || 0.25));
  const totalMeters = isMultiFloor ? rawDistM + 25 : rawDistM;
  const speed = calib.walking_speed_mps || 1.2;
  const totalSec = Math.round(totalMeters / speed) + (isMultiFloor ? (calib.staircase_climb_seconds || 25) : 0);
  const mins = (totalSec / 60).toFixed(1);

  res.json({
    success: true,
    route: {
      source: start.name,
      destination: destNode.name,
      building: destNode.building,
      floor: destNode.floor,
      isMultiFloor,
      distance: `${totalMeters} m`,
      estimatedTime: `${mins} min`,
      nodes: [start, destNode]
    }
  });
});

// ==========================================
// 4. LOST & FOUND APIs
// ==========================================
app.get('/api/lost-found', (req, res) => {
  const { q } = req.query;
  let items = [...mockData.lostFound];
  if (q) {
    const query = q.toLowerCase();
    items = items.filter(i => 
      i.title.toLowerCase().includes(query) || 
      i.description.toLowerCase().includes(query) || 
      i.location.toLowerCase().includes(query)
    );
  }
  res.json({ success: true, items });
});

app.post('/api/lost-found/report', (req, res) => {
  const { title, category, location, description, image_url } = req.body;
  const newItem = {
    id: Date.now(),
    title: title || 'Reported Item',
    category: category || 'General',
    date_reported: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    location: location || 'Campus Premises',
    image_url: image_url || 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80',
    description: description || 'Reported lost/found on campus.',
    status: 'found'
  };
  mockData.lostFound.unshift(newItem);
  res.json({ success: true, message: 'Item reported successfully!', item: newItem });
});

app.post('/api/lost-found/:id/claim', (req, res) => {
  const { id } = req.params;
  const { proofStatement, contactPhone } = req.body;
  const item = mockData.lostFound.find(i => i.id === Number(id));
  if (item) {
    item.status = 'claimed';
    item.claim_proof = proofStatement;
  }
  res.json({ success: true, message: 'Claim submitted successfully! Administration has been notified.' });
});

// ==========================================
// 5. SMART CANTEEN APIs
// ==========================================
app.get('/api/canteen/menu', (req, res) => {
  const { category } = req.query;
  let menu = mockData.canteenMenu;
  if (category && category !== 'All') {
    menu = menu.filter(m => m.category.toLowerCase() === category.toLowerCase());
  }
  res.json({ success: true, menu });
});

app.post('/api/canteen/book', (req, res) => {
  const { items, totalAmount, date, timeSlot, userName, usn } = req.body;
  const bookingCode = `CAN-${Math.floor(1000 + Math.random() * 9000)}`;
  const booking = {
    id: Date.now(),
    booking_code: bookingCode,
    user_name: userName || 'Student',
    usn_or_id: usn || '4HG22CS045',
    items: items || [],
    total_amount: totalAmount || 0,
    booking_date: date || '14 Oct 2026',
    time_slot: timeSlot || '12:30 PM - 01:00 PM',
    status: 'confirmed',
    created_at: new Date().toISOString()
  };
  mockData.bookings.unshift(booking);
  res.json({ success: true, message: 'Canteen slot reserved successfully!', booking });
});

app.get('/api/canteen/bookings', (req, res) => {
  res.json({ success: true, bookings: mockData.bookings });
});

app.post('/api/canteen/refund', (req, res) => {
  const { bookingCode, reason } = req.body;
  const booking = mockData.bookings.find(b => b.booking_code === bookingCode);
  if (booking) {
    booking.status = 'refund_requested';
    booking.refund_reason = reason;
  }
  res.json({ success: true, message: 'Refund request submitted for verification.' });
});

// ==========================================
// 6. ANNOUNCEMENTS & CAMPUS FEEDS
// ==========================================
app.get('/api/announcements', (req, res) => {
  res.json({ success: true, announcements: mockData.announcements || [] });
});

// ==========================================
// 6.5. EXAM MANAGEMENT SYSTEM APIS
// ==========================================

// Legacy fallback
app.get('/api/exams/schedule', (req, res) => {
  res.json({
    success: true,
    centerCode: '4HG',
    college: 'Government Engineering College, Mosalehosahalli, Hassan',
    university: 'Visvesvaraya Technological University (VTU), Belagavi',
    session: 'Dec 2026 / Jan 2027',
    commencingDate: '26 Nov 2026',
    status: 'Final Approved Timetable Live',
  });
});

// 1. Fetch Examination Schedules with automatic USN matching and smart filters
app.get('/api/exams/schedules', (req, res) => {
  try {
    let userUsn = req.query.usn || '';
    let userRole = req.query.role || '';

    // Check auth header if present
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (!userUsn && decoded.usnOrId) userUsn = decoded.usnOrId;
        if (!userRole && decoded.role) userRole = decoded.role;
      } catch {}
    }

    const schedules = getExamSchedules({
      usn: userUsn,
      role: userRole,
      department: req.query.department || '',
      semester: req.query.semester || '',
      search: req.query.q || req.query.search || '',
      status: req.query.status || ''
    });

    res.json({ success: true, schedules });
  } catch (err) {
    console.error('Error fetching exam schedules:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Fetch single examination schedule details
app.get('/api/exams/schedules/:id', (req, res) => {
  try {
    const schedule = getExamScheduleById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Examination schedule not found.' });
    }
    res.json({ success: true, schedule });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Helper to extract actor from request
function getExamActor(req) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  let user = null;
  if (token) {
    try { user = jwt.verify(token, JWT_SECRET); } catch {}
  }
  const emailCandidate = (user && user.email) ||
    req.headers['x-user-email'] ||
    (req.body && req.body.creatorEmail) ||
    (req.query && req.query.creatorEmail) ||
    (req.query && req.query.email);
  const idCandidate = (user && user.id) ||
    req.headers['x-user-id'] ||
    (req.body && req.body.creatorId) ||
    (req.query && req.query.creatorId) ||
    (req.query && req.query.userId);

  if (!user && (emailCandidate || idCandidate)) {
    user = {
      id: idCandidate ? Number(idCandidate) : null,
      name: (req.body && req.body.creatorName) || 'Exam Admin',
      email: emailCandidate || null,
      role: (req.body && req.body.creatorRole) || 'exam_admin'
    };
  } else if (user) {
    if (!user.email && emailCandidate) user.email = emailCandidate;
    if (!user.id && idCandidate) user.id = Number(idCandidate);
  }
  return user;
}

// 3. Create & Publish New Examination Schedule (Exam Admin or Main Admin only)
app.post('/api/exams/schedules', (req, res) => {
  try {
    const actor = getExamActor(req);
    if (!actor || !isUserAuthorizedForExamManagement(actor)) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Only the assigned Exam Management Admin or Main Admin has permission to publish examination schedules.'
      });
    }

    const result = createExamSchedule({
      ...req.body,
      createdById: actor.id || 1,
      creatorName: actor.name || 'Exam Administration'
    });

    res.status(201).json(result);
  } catch (err) {
    console.error('Error publishing exam schedule:', err);
    res.status(400).json({ success: false, message: err.message });
  }
});

// 4. Update / Edit Examination Schedule (Exam Admin or Main Admin only)
app.put('/api/exams/schedules/:id', (req, res) => {
  try {
    const actor = getExamActor(req);
    if (!actor || !isUserAuthorizedForExamManagement(actor)) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Only the assigned Exam Management Admin or Main Admin has permission to edit examination schedules.'
      });
    }

    const result = updateExamSchedule(req.params.id, req.body, actor.id || 1);
    res.json(result);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 5. Cancel Examination Schedule
app.post('/api/exams/schedules/:id/cancel', (req, res) => {
  try {
    const actor = getExamActor(req);
    if (!actor || !isUserAuthorizedForExamManagement(actor)) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Only the assigned Exam Management Admin or Main Admin has permission to cancel examination schedules.'
      });
    }

    const result = cancelExamSchedule(req.params.id, actor.id || 1);
    res.json(result);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 6. Delete Examination Schedule
app.delete('/api/exams/schedules/:id', (req, res) => {
  try {
    const actor = getExamActor(req);
    if (!actor || !isUserAuthorizedForExamManagement(actor)) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Only the assigned Exam Management Admin or Main Admin has permission to delete examination schedules.'
      });
    }

    const result = deleteExamSchedule(req.params.id, actor.id || 1);
    res.json(result);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 7. Upload Examination Confirmation Documents (PDF, JPG, JPEG, PNG, WEBP)
app.post('/api/exams/upload', (req, res) => {
  try {
    const { filename, fileData, documentType } = req.body;
    if (!filename || !fileData) {
      return res.status(400).json({ success: false, message: 'File name and file content are required.' });
    }

    const ext = path.extname(filename).toLowerCase();
    const allowed = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
    if (!allowed.includes(ext)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file format. Supported formats: PDF, JPG, JPEG, PNG, WEBP.'
      });
    }

    const uploadsDir = path.resolve(process.cwd(), 'app', 'static', 'uploads', 'exams');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const cleanBase = path.basename(filename, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeFilename = `${cleanBase}_${Date.now()}${ext}`;
    const targetPath = path.join(uploadsDir, safeFilename);

    const base64Clean = fileData.replace(/^data:[^;]+;base64,/, '');
    fs.writeFileSync(targetPath, Buffer.from(base64Clean, 'base64'));

    const relativeUrl = `/static/uploads/exams/${safeFilename}`;
    res.json({
      success: true,
      url: relativeUrl,
      filename: safeFilename,
      originalName: filename,
      documentType: documentType || 'Timetable Document'
    });
  } catch (err) {
    console.error('File upload error:', err);
    res.status(500).json({ success: false, message: 'Upload failed: ' + err.message });
  }
});

// 8. Get Exam Management Admin Info & Activity Logs (Main Admin)
app.get('/api/exams/admin-info', (req, res) => {
  try {
    const info = getExamAdminInfo();
    res.json({ success: true, ...info });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 9. Assign or Change Exam Management Admin (Main Admin only)
app.post('/api/exams/assign-admin', (req, res) => {
  try {
    const { userId, permissions, assignerEmail } = req.body;
    const actor = getExamActor(req);

    const isMainAdmin = (actor && (actor.role === 'admin' || actor.role === 'main_admin')) ||
                        assignerEmail === 'admin@gechassan.ac.in' ||
                        assignerEmail === 'myadmin@gechassan.ac.in' ||
                        assignerEmail === 'raghu2026@gmail.com';

    if (!isMainAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Only the Main Administrator has authority to designate the Exam Management Admin.'
      });
    }

    const result = assignExamAdmin({
      userId: Number(userId),
      permissions: permissions || [],
      assignedById: actor ? actor.id : 1
    });

    res.json(result);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 10. Remove Assigned Exam Admin (Main Admin only)
app.post('/api/exams/remove-admin', (req, res) => {
  try {
    const { assignerEmail } = req.body;
    const actor = getExamActor(req);

    const isMainAdmin = (actor && (actor.role === 'admin' || actor.role === 'main_admin')) ||
                        assignerEmail === 'admin@gechassan.ac.in' ||
                        assignerEmail === 'myadmin@gechassan.ac.in' ||
                        assignerEmail === 'raghu2026@gmail.com';

    if (!isMainAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Only the Main Administrator has authority to revoke the Exam Management Admin.'
      });
    }

    const result = removeExamAdmin(actor ? actor.id : 1);
    res.json(result);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 11. Exam Notifications (Visible across Student, Faculty, Admin dashboards and Navbar bell)
app.get('/api/exams/notifications', (req, res) => {
  try {
    const { userId, role, unreadOnly } = req.query;
    const result = getExamNotifications({
      userId: userId ? Number(userId) : null,
      role: role || 'all',
      unreadOnly: unreadOnly === 'true'
    });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 12. Mark Notification as Read
app.post('/api/exams/notifications/mark-read', (req, res) => {
  try {
    const { id } = req.body;
    const result = markExamNotificationRead(id || 'all');
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 13. Create & Post Exam Announcement / News Bulletin (Allotted Exam Admin only)
app.post('/api/exams/announcements', (req, res) => {
  try {
    const actor = getExamActor(req);
    if (!actor || !isUserAuthorizedForExamManagement(actor)) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Only the Allotted Exam Administrator has authority to post official announcements.'
      });
    }

    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Please provide both title and announcement message.' });
    }

    const result = createExamAnnouncement({
      title,
      message,
      createdById: actor.id || 1
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Global Notifications endpoint for Navbar bell & Dashboards
app.get('/api/notifications', (req, res) => {
  try {
    const { userId, role } = req.query;
    const examNotifs = getExamNotifications({ userId, role });
    res.json({
      success: true,
      notifications: examNotifs.notifications,
      unreadCount: examNotifs.unreadCount
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/admin/announcements', authenticateToken, requireRole(['admin']), (req, res) => {
  const { title, category, summary } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, message: 'Announcement title is required.' });
  }
  const newPost = {
    id: Date.now(),
    title,
    category: category || 'Campus General',
    author: req.user.name || 'Campus 360 Admin',
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    summary: summary || ''
  };
  mockData.announcements.unshift(newPost);
  res.json({ success: true, message: 'Announcement published successfully to Campus 360 network.', post: newPost });
});

// ==========================================
// 7. USER MANAGEMENT & ADMIN ROSTER
// ==========================================
app.get('/api/admin/users', authenticateToken, requireRole(['admin']), (req, res) => {
  const { role, q } = req.query;
  let list = mockData.users.map(u => ({
    id: u.id,
    name: u.full_name,
    identifier: u.usn_or_id,
    email: u.email,
    phone: u.phone,
    role: u.role,
    department: u.department,
    semester: u.semester,
    status: u.status || 'active',
    created_at: u.created_at
  }));

  if (role) {
    list = list.filter(u => u.role === role);
  }
  if (q) {
    const query = q.toLowerCase();
    list = list.filter(u => 
      u.name.toLowerCase().includes(query) || 
      u.identifier.toLowerCase().includes(query) || 
      u.email.toLowerCase().includes(query)
    );
  }

  res.json({ success: true, users: list, total: list.length });
});

app.post('/api/admin/users/:id/status', authenticateToken, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = mockData.users.find(u => u.id === Number(id));
  if (user) {
    user.status = status;
    return res.json({ success: true, message: `Account status updated to ${status}.` });
  }
  res.status(404).json({ success: false, message: 'User account not found.' });
});

// Logout endpoint also clears the shared Flask-Login browser session.
app.post('/api/auth/logout', async (req, res) => {
  try {
    const response = await fetch(`${SHARED_AUTH_API_URL}/api/campus-admin/logout`, {
      method: 'POST',
      headers: {
        ...(req.headers.cookie ? { Cookie: req.headers.cookie } : {}),
        ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {}),
      },
    });
    forwardSetCookie(response, res);
    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      return res.status(502).json({ success: false, message: 'Logout service returned an unexpected response.' });
    }
    return res.status(response.status).json(data);
  } catch (err) {
    console.error('Shared logout service unavailable:', err.message);
    return res.status(503).json({ success: false, message: 'Could not confirm server-side logout.' });
  }
});

const server = app.listen(PORT, () => {
  console.log(`[Campus 360 Server] Running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[Campus 360 Server] Port ${PORT} is already in use. Please close the existing instance or run 'python run.py' to automatically clear stale ports.`);
    process.exit(1);
  } else {
    console.error('[Campus 360 Server] Server error:', err.message);
    process.exit(1);
  }
});

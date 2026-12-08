import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  FileText,
  Search,
  Filter,
  Download,
  Printer,
  Bell,
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  GraduationCap,
  Sparkles,
  Building2,
  Users,
  QrCode,
  Megaphone,
  Shield,
  ShieldCheck,
  ArrowLeft,
  Share2,
  Info,
  Plus,
  Trash2,
  Edit3,
  Upload,
  X,
  Compass,
  Eye,
  UserCheck,
  Layers,
  LayoutGrid,
  FileCheck,
  HelpCircle
} from 'lucide-react';
import { formatSystemDate, formatSystemDateTime, formatSystemTime } from '../utils/dateTime';
import { markNotificationsRead } from '../utils/notifications';

const SEMESTERS = ['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester'];
const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Civil Engineering',
  'Mechanical Engineering',
  'Artificial Intelligence & Data Science',
  'Information Science & Engineering'
];
const FLOORS = ['Ground Floor', 'First Floor', 'Second Floor', 'Third Floor'];
const SESSIONS = ['Morning', 'Afternoon', 'Evening'];
const EXAM_TYPES = ['Semester End Exam (SEE)', 'Internal Assessment (IA)', 'Practical / Laboratory Exam'];

const BRANCH_SHORT_MAP = {
  'Computer Science & Engineering': 'CS',
  'Electronics & Communication Engineering': 'EC',
  'Electrical & Electronics Engineering': 'EE',
  'Civil Engineering': 'CV',
  'Mechanical Engineering': 'ME',
  'Artificial Intelligence & Data Science': 'AD',
  'Information Science & Engineering': 'IS',
};

function parseUsnBounds(startUsn, endUsn, fallbackCount = 32) {
  const cleanStart = (startUsn || '').trim().toUpperCase();
  const cleanEnd = (endUsn || '').trim().toUpperCase();
  const m1 = cleanStart.match(/^(.*?)(\d+)$/);
  const m2 = cleanEnd.match(/^(.*?)(\d+)$/);

  if (m1 && m2 && m1[1] === m2[1]) {
    const prefix = m1[1];
    const width = Math.max(m1[2].length, m2[2].length);
    const startNum = parseInt(m1[2], 10);
    const endNum = parseInt(m2[2], 10);
    if (!Number.isNaN(startNum) && !Number.isNaN(endNum) && endNum >= startNum) {
      const count = Math.min(120, endNum - startNum + 1);
      return {
        count,
        usns: Array.from({ length: count }, (_, idx) => `${prefix}${String(startNum + idx).padStart(width, '0')}`)
      };
    }
  }

  const count = Math.max(2, Math.min(120, Number(fallbackCount) || 32));
  return {
    count,
    usns: Array.from({ length: count }, (_, idx) => cleanStart ? `${cleanStart} #${idx + 1}` : `Student ${idx + 1}`)
  };
}

function buildRoomBenchLayout(room, schedule, studentUsn = '', benchOverride = null) {
  const depts = String(schedule?.department || '')
    .split(',')
    .map((d) => d.trim())
    .filter(Boolean);
  const shortCodes = depts.map((d) => BRANCH_SHORT_MAP[d] || d.slice(0, 2).toUpperCase());
  const leftLabel = shortCodes[0] || 'CS';
  const rightLabel = shortCodes[1] || (shortCodes[0] ? shortCodes[0] : 'EC');

  const parsed = parseUsnBounds(room?.startUsn, room?.endUsn, room?.capacity || 32);
  const studentCount = parsed.count;
  const minBenchesForStudents = Math.max(16, Math.ceil(studentCount / 2) % 2 === 0 ? Math.ceil(studentCount / 2) : Math.ceil(studentCount / 2) + 1);
  const totalBenches = benchOverride && benchOverride >= 4
    ? (benchOverride % 2 === 0 ? benchOverride : benchOverride + 1)
    : minBenchesForStudents;
  const rowsPerCol = Math.ceil(totalBenches / 2);

  // Number benches bottom-to-top exactly like the room sketch:
  // Right column (near door): Bench 1 (bottom) -> rowsPerCol (top)
  // Left column: Bench (rowsPerCol + 1) (bottom) -> totalBenches (top)
  const cleanTargetUsn = (studentUsn || '').trim().toUpperCase();
  const isDualBranch = shortCodes.length >= 2;

  const makeBench = (benchNo) => {
    let leftStudentNo = null;
    let rightStudentNo = null;
    let leftUsn = null;
    let rightUsn = null;

    if (isDualBranch) {
      if (benchNo <= studentCount) {
        leftStudentNo = benchNo;
        leftUsn = parsed.usns[benchNo - 1] || `${leftLabel}${String(benchNo).padStart(3, '0')}`;
      }
      if (benchNo <= studentCount) {
        rightStudentNo = benchNo;
        rightUsn = `${rightLabel}${String(benchNo).padStart(3, '0')}`;
      }
    } else {
      // Single-branch allocation: fill left dots 1..totalBenches first, then right dots (totalBenches+1)..studentCount
      if (benchNo <= studentCount) {
        leftStudentNo = benchNo;
        leftUsn = parsed.usns[benchNo - 1];
      }
      const rightIdx = totalBenches + benchNo;
      if (rightIdx <= studentCount) {
        rightStudentNo = rightIdx;
        rightUsn = parsed.usns[rightIdx - 1];
      }
    }

    const leftMatch = Boolean(cleanTargetUsn && leftUsn && leftUsn.toUpperCase() === cleanTargetUsn);
    const rightMatch = Boolean(cleanTargetUsn && rightUsn && rightUsn.toUpperCase() === cleanTargetUsn);

    return {
      benchNo,
      leftSeat: {
        occupied: Boolean(leftStudentNo),
        displayNo: leftStudentNo ? benchNo : benchNo,
        studentNo: leftStudentNo,
        branch: leftLabel,
        usn: leftUsn,
        isCurrentUser: leftMatch
      },
      rightSeat: {
        occupied: Boolean(rightStudentNo),
        displayNo: benchNo,
        studentNo: rightStudentNo,
        branch: rightLabel,
        usn: rightUsn,
        isCurrentUser: rightMatch
      }
    };
  };

  // Build bottom-to-top arrays, then reverse for top-to-bottom flex rendering
  const rightColumn = Array.from({ length: rowsPerCol }, (_, i) => makeBench(i + 1)).reverse();
  const leftColumn = Array.from({ length: rowsPerCol }, (_, i) => makeBench(rowsPerCol + i + 1)).reverse();

  let matchedSeat = null;
  for (const b of [...rightColumn, ...leftColumn]) {
    if (b.leftSeat.isCurrentUser) {
      matchedSeat = { benchNo: b.benchNo, side: 'Left Seat', seat: b.leftSeat };
      break;
    }
    if (b.rightSeat.isCurrentUser) {
      matchedSeat = { benchNo: b.benchNo, side: 'Right Seat', seat: b.rightSeat };
      break;
    }
  }

  return {
    totalBenches,
    rowsPerCol,
    studentCount,
    leftLabel,
    rightLabel,
    leftColumn,
    rightColumn,
    matchedSeat
  };
}

function ExamRoomBenchDiagram({ room, schedule, studentUsn = '', compact = false }) {
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [customBenches, setCustomBenches] = useState(null);
  const layout = useMemo(
    () => buildRoomBenchLayout(room, schedule, studentUsn, customBenches),
    [room, schedule, studentUsn, customBenches]
  );

  const renderBenchBox = (bench) => {
    const hasStudentMatch = bench.leftSeat.isCurrentUser || bench.rightSeat.isCurrentUser;
    return (
      <div
        key={bench.benchNo}
        className={`relative flex items-center justify-between rounded-lg border px-2.5 sm:px-3 transition-all ${
          compact ? 'py-1.5' : 'py-2.5'
        } ${
          hasStudentMatch
            ? 'bg-emerald-950/80 border-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
            : 'bg-[#071631] border-cyan-400/50 hover:border-cyan-300'
        }`}
      >
        {/* Left student seat dot */}
        <button
          type="button"
          onClick={() => setSelectedSeat({ benchNo: bench.benchNo, side: 'Left Seat', ...bench.leftSeat })}
          title={bench.leftSeat.occupied ? `Bench ${bench.benchNo} • Left (${bench.leftSeat.branch}): ${bench.leftSeat.usn}` : `Bench ${bench.benchNo} • Left Seat (Vacant)`}
          className="flex items-center gap-1.5 group cursor-pointer"
        >
          <span
            className={`inline-block rounded-full transition-transform group-hover:scale-125 ${
              compact ? 'w-2 h-2' : 'w-2.5 h-2.5'
            } ${
              bench.leftSeat.isCurrentUser
                ? 'bg-emerald-400 ring-4 ring-emerald-400/40 animate-pulse'
                : bench.leftSeat.occupied
                  ? 'bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.8)]'
                  : 'border border-slate-500 bg-transparent'
            }`}
          />
          <span className={`font-mono font-bold ${compact ? 'text-[10px]' : 'text-xs'} ${
            bench.leftSeat.isCurrentUser ? 'text-emerald-300' : bench.leftSeat.occupied ? 'text-white' : 'text-slate-500'
          }`}>
            {bench.benchNo}
          </span>
        </button>

        {/* Center bench divider / badge */}
        <span className="text-[9px] font-mono text-slate-500 select-none">
          {bench.leftSeat.isCurrentUser || bench.rightSeat.isCurrentUser ? 'YOU' : '—'}
        </span>

        {/* Right student seat dot */}
        <button
          type="button"
          onClick={() => setSelectedSeat({ benchNo: bench.benchNo, side: 'Right Seat', ...bench.rightSeat })}
          title={bench.rightSeat.occupied ? `Bench ${bench.benchNo} • Right (${bench.rightSeat.branch}): ${bench.rightSeat.usn}` : `Bench ${bench.benchNo} • Right Seat (Vacant)`}
          className="flex items-center gap-1.5 group cursor-pointer"
        >
          <span className={`font-mono font-bold ${compact ? 'text-[10px]' : 'text-xs'} ${
            bench.rightSeat.isCurrentUser ? 'text-emerald-300' : bench.rightSeat.occupied ? 'text-white' : 'text-slate-500'
          }`}>
            {bench.benchNo}
          </span>
          <span
            className={`inline-block rounded-full transition-transform group-hover:scale-125 ${
              compact ? 'w-2 h-2' : 'w-2.5 h-2.5'
            } ${
              bench.rightSeat.isCurrentUser
                ? 'bg-emerald-400 ring-4 ring-emerald-400/40 animate-pulse'
                : bench.rightSeat.occupied
                  ? 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]'
                  : 'border border-slate-500 bg-transparent'
            }`}
          />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-3 text-left">
      {/* Top Room Header matching "ROOM 101" */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-cyan-500/20">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
            Examination Hall Bench Layout
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white tracking-wide uppercase">
            {room?.roomNumber || 'ROOM 101'}
            {room?.floor ? <span className="text-xs font-semibold text-slate-300 ml-2 normal-case">({room.floor})</span> : null}
          </h3>
          {room?.buildingName && (
            <div className="text-[11px] text-slate-400">{room.buildingName} • USN Range: <span className="font-mono text-cyan-300">{room.usnRange || `${room.startUsn || 'Start'} – ${room.endUsn || 'End'}`}</span></div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-[#040b19] border border-cyan-500/30 text-cyan-300 font-bold">
            {layout.totalBenches} Benches
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#040b19] border border-amber-500/30 text-amber-300 font-bold">
            {layout.studentCount} Students
          </span>
          {!compact && (
            <div className="flex items-center gap-1 bg-[#040b19] border border-cyan-500/30 rounded-lg px-2 py-0.5">
              <span className="text-[10px] text-slate-400">Benches:</span>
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

      {/* Highlighted Student Seat Banner */}
      {layout.matchedSeat && (
        <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-xs text-emerald-200 flex items-center justify-between gap-2">
          <span>
            <strong className="text-emerald-300">Your Allocated Seat:</strong> Bench <strong>#{layout.matchedSeat.benchNo}</strong> • <strong>{layout.matchedSeat.side}</strong> ({layout.matchedSeat.seat.branch})
          </span>
          <span className="font-mono font-bold text-white">{layout.matchedSeat.seat.usn}</span>
        </div>
      )}

      {/* Room Outer Walls + 2 Bench Columns + Bottom-Right Door */}
      <div className="relative rounded-2xl border-2 border-cyan-400/70 bg-[#040d1f] p-3 sm:p-5 pb-8 shadow-[inset_0_0_30px_rgba(6,182,212,0.1)]">
        <div className="grid grid-cols-2 gap-4 sm:gap-10">
          {/* Left Column (Benches 9..16 from bottom to top) */}
          <div className="space-y-2">
            <div className="space-y-2">
              {layout.leftColumn.map(renderBenchBox)}
            </div>
            <div className="flex items-center justify-between px-3 pt-1 text-[11px] font-black tracking-wider text-cyan-300">
              <span>{layout.leftLabel}</span>
              <span className="text-amber-300">{layout.rightLabel}</span>
            </div>
          </div>

          {/* Right Column (Benches 1..8 from bottom to top, near Door) */}
          <div className="space-y-2">
            <div className="space-y-2">
              {layout.rightColumn.map(renderBenchBox)}
            </div>
            <div className="flex items-center justify-between px-3 pt-1 text-[11px] font-black tracking-wider text-cyan-300">
              <span>{layout.leftLabel}</span>
              <span className="text-amber-300">{layout.rightLabel}</span>
            </div>
          </div>
        </div>

        {/* Door Marker at Bottom-Right (matches sketch "door") */}
        <div className="absolute -bottom-3 right-6 flex items-center gap-1.5 bg-[#07132a] border-2 border-emerald-400 px-3 py-0.5 rounded-lg shadow-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300">Door</span>
        </div>
      </div>

      {/* Legend & Clicked Seat Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-300 inline-block" />
            <span>{layout.leftLabel} Student Seat</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300 inline-block" />
            <span>{layout.rightLabel} Student Seat</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-slate-500 inline-block" />
            <span>Empty Seat</span>
          </span>
        </div>
        <span className="text-[10px] text-slate-400">Click any dot (•) on a bench to check student USN</span>
      </div>

      {selectedSeat && (
        <div className="p-2.5 rounded-xl bg-[#061229] border border-cyan-400/40 text-xs flex items-center justify-between gap-2">
          <div>
            <span className="font-bold text-cyan-300">Bench #{selectedSeat.benchNo} ({selectedSeat.side}):</span>{' '}
            <span className="text-white font-mono">
              {selectedSeat.occupied ? `${selectedSeat.usn} (${selectedSeat.branch})` : 'Vacant Seat'}
            </span>
          </div>
          <button type="button" onClick={() => setSelectedSeat(null)} className="text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function ExamSystem({ currentUser, onNavigate, onBack }) {
  // Navigation & Role State
  const role = currentUser?.role || 'student';
  const isMainAdmin = role === 'admin' || role === 'main_admin';

  // State: Schedules & Admin Info
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminInfo, setAdminInfo] = useState({ currentAdmin: null, eligibleUsers: [], activityLogs: [] });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Active View Tabs: 'timetable', 'my-room', 'admin-panel', 'notifications', 'documents'
  const [activeTab, setActiveTab] = useState('timetable');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedSem, setSelectedSem] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedSession, setSelectedSession] = useState('All');

  // Student USN Detection (auto-detected from session, or manually typed)
  const autoUsn = currentUser?.usn || currentUser?.usnOrId || currentUser?.usn_or_emp_id || (role === 'student' ? '4HG24CS015' : '');
  const [studentUsn, setStudentUsn] = useState(autoUsn);

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [diagramModalData, setDiagramModalData] = useState(null);
  const [previewRoomIdx, setPreviewRoomIdx] = useState(null);
  const [editingSchedule, setEditingSchedule] = useState(null);

  // Form State for Create / Edit Schedule (Supports up to 3 Subject Codes, Multi-Semester & Multi-Branch Checkboxes)
  const [formSubjectCodes, setFormSubjectCodes] = useState(['', '', '']);
  const [formSubjectName, setFormSubjectName] = useState('');
  const [formSemesters, setFormSemesters] = useState([]);
  const [formDepartments, setFormDepartments] = useState([]);
  const [formExamType, setFormExamType] = useState('Semester End Exam (SEE)');

  // Helper toggle functions for checkboxes (Freely toggle to check or uncheck, no forced auto-select)
  const toggleSemester = (sem) => {
    setFormSemesters((prev) =>
      prev.includes(sem) ? prev.filter((s) => s !== sem) : [...prev, sem]
    );
  };

  const toggleDepartment = (dept) => {
    setFormDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const handleSubjectCodeChange = (index, value) => {
    const val = value.toUpperCase();
    setFormSubjectCodes((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };
  const [formExamDate, setFormExamDate] = useState('2026-11-26');
  const [formSession, setFormSession] = useState('Morning');
  const [formStartTime, setFormStartTime] = useState('09:30 AM');
  const [formEndTime, setFormEndTime] = useState('12:00 PM');
  const [formDuration, setFormDuration] = useState('2 Hours 30 Minutes');
  const [formInstructions, setFormInstructions] = useState('');
  const [formRooms, setFormRooms] = useState([
    { buildingName: 'CSE Block', roomNumber: 'Room 101', labNumber: '', floor: 'First Floor', startUsn: '4HG24CS001', endUsn: '4HG24CS037', capacity: 37, additionalInstructions: '' }
  ]);
  const [formDocType, setFormDocType] = useState('Timetable & Room Allocation PDF');
  const [formAttachmentUrl, setFormAttachmentUrl] = useState('');
  const [formAttachmentName, setFormAttachmentName] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Assign Admin Form State
  const [assignUserId, setAssignUserId] = useState('');
  const [assignError, setAssignError] = useState('');
  const [assignSuccess, setAssignSuccess] = useState('');

  // Quick Announcement / News Form State (For Allotted Exam Admin)
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState('OFFICIAL VTU EXAMINATION CIRCULAR');
  const [announceMessage, setAnnounceMessage] = useState('');
  const [announceAttachmentUrl, setAnnounceAttachmentUrl] = useState('');
  const [announceAttachmentName, setAnnounceAttachmentName] = useState('');
  const [uploadingAnnounceDoc, setUploadingAnnounceDoc] = useState(false);
  const [announceLoading, setAnnounceLoading] = useState(false);
  const [announceError, setAnnounceError] = useState('');
  const [announceSuccess, setAnnounceSuccess] = useState('');

  // Class Timetable PDF State (Branch + Current Semester Upload & Download)
  const [classTimetables, setClassTimetables] = useState([]);
  const [ctLoading, setCtLoading] = useState(false);
  const [ctBranchFilter, setCtBranchFilter] = useState('All');
  const [ctSemFilter, setCtSemFilter] = useState('All');
  const [ctSearch, setCtSearch] = useState('');
  const [showClassTimetableModal, setShowClassTimetableModal] = useState(false);
  const [ctTitle, setCtTitle] = useState('');
  const [ctDepartment, setCtDepartment] = useState(DEPARTMENTS[0]);
  const [ctSemester, setCtSemester] = useState(SEMESTERS[4] || '5th Semester');
  const [ctSection, setCtSection] = useState('');
  const [ctAcademicYear, setCtAcademicYear] = useState('2026-2027');
  const [ctClassRoom, setCtClassRoom] = useState('');
  const [ctEffectiveFrom, setCtEffectiveFrom] = useState('');
  const [ctNotes, setCtNotes] = useState('');
  const [ctAttachmentUrl, setCtAttachmentUrl] = useState('');
  const [ctAttachmentName, setCtAttachmentName] = useState('');
  const [ctUploadingFile, setCtUploadingFile] = useState(false);
  const [ctSubmitting, setCtSubmitting] = useState(false);
  const [ctError, setCtError] = useState('');
  const [ctSuccess, setCtSuccess] = useState('');

  // Check if current user is the assigned Exam Admin or Main Admin
  const isAssignedExamAdmin = useMemo(() => {
    if (isMainAdmin) return true;
    if (currentUser?.admin_modules?.some(m => (m.key === 'exam' || m.slug === 'exam' || m.module_slug === 'exam') && m.status !== 'revoked')) {
      return true;
    }
    if (!adminInfo.currentAdmin) return false;
    const adminUser = adminInfo.currentAdmin;
    return (
      (currentUser?.id && Number(adminUser.userId) === Number(currentUser.id)) ||
      (currentUser?.email && adminUser.email?.toLowerCase() === currentUser.email?.toLowerCase())
    );
  }, [isMainAdmin, adminInfo.currentAdmin, currentUser]);

  // Dual-mode toggle for Allotted Admins: 'admin' (edit, upload) vs 'student' (behave like student)
  const [adminViewMode, setAdminViewMode] = useState('admin');
  const effectiveIsAdmin = isAssignedExamAdmin && adminViewMode === 'admin';

  // Fetch Schedules from API
  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('campus360_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`/api/exams/schedules?usn=${encodeURIComponent(studentUsn || '')}`, { headers });
      const data = await res.json();
      if (data.success && Array.isArray(data.schedules)) {
        setSchedules(data.schedules);
      }
    } catch (err) {
      console.error('Error loading exam schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Admin Info & Notifications
  const fetchAdminAndNotifications = async () => {
    try {
      const [adminRes, notifRes] = await Promise.all([
        fetch('/api/exams/admin-info'),
        fetch(`/api/exams/notifications?role=${encodeURIComponent(role)}&userId=${encodeURIComponent(currentUser?.id || '')}`)
      ]);
      const adminData = await adminRes.json();
      const notifData = await notifRes.json();
      if (adminData.success) {
        setAdminInfo({
          currentAdmin: adminData.currentAdmin || null,
          eligibleUsers: adminData.eligibleUsers || [],
          activityLogs: adminData.activityLogs || []
        });
      }
      if (notifData.success) {
        setNotifications(notifData.notifications || []);
        setUnreadCount(notifData.unreadCount || 0);
      }
    } catch (err) {
      console.error('Error fetching admin or notifications:', err);
    }
  };

  const fetchClassTimetables = async () => {
    try {
      setCtLoading(true);
      const res = await fetch('/api/exams/class-timetables');
      const data = await res.json();
      if (data.success && Array.isArray(data.timetables)) {
        setClassTimetables(data.timetables);
      }
    } catch (err) {
      console.error('Error fetching class timetables:', err);
    } finally {
      setCtLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
    fetchAdminAndNotifications();
    fetchClassTimetables();
  }, [studentUsn]);

  // Auto-calculate day of week and duration when date/time changes
  useEffect(() => {
    if (formExamDate) {
      const d = new Date(formExamDate);
      // Auto-set duration based on start and end time
      try {
        const parseTime = (t) => {
          if (!t) return 0;
          let [time, ampm] = t.split(' ');
          let [h, m] = time.split(':').map(Number);
          if (ampm === 'PM' && h !== 12) h += 12;
          if (ampm === 'AM' && h === 12) h = 0;
          return h * 60 + m;
        };
        const sMins = parseTime(formStartTime);
        const eMins = parseTime(formEndTime);
        if (eMins > sMins) {
          const diff = eMins - sMins;
          const h = Math.floor(diff / 60);
          const m = diff % 60;
          setFormDuration(`${h} Hours ${m > 0 ? m + ' Minutes' : '00 Minutes'}`);
        }
      } catch {}
    }
  }, [formExamDate, formStartTime, formEndTime]);

  // Handle Multi-Room additions & deletions
  const handleAddRoom = () => {
    setFormRooms(prev => [
      ...prev,
      {
        buildingName: 'Academic Block A',
        roomNumber: `Room ${prev.length + 2}01`,
        labNumber: '',
        floor: 'Ground Floor',
        startUsn: '',
        endUsn: '',
        capacity: 40,
        additionalInstructions: ''
      }
    ]);
  };

  const handleRemoveRoom = (index) => {
    if (formRooms.length <= 1) return;
    setFormRooms(prev => prev.filter((_, i) => i !== index));
  };

  const handleRoomChange = (index, field, value) => {
    setFormRooms(prev => prev.map((r, i) => i === index ? { ...r, [field]: value } : r));
  };

  // Handle Document Upload (PDF, JPG, PNG)
  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setFormError('Document file size must be less than 15 MB.');
      return;
    }

    setUploadingFile(true);
    setFormError('');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result;
        const res = await fetch('/api/exams/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            fileData: base64Data,
            documentType: formDocType
          })
        });
        const data = await res.json();
        if (data.success) {
          setFormAttachmentUrl(data.url);
          setFormAttachmentName(data.filename);
          setFormSuccess(`File uploaded successfully: ${file.name}`);
        } else {
          setFormError(data.message || 'File upload failed.');
        }
        setUploadingFile(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setFormError('Failed to read file: ' + err.message);
      setUploadingFile(false);
    }
  };

  // Publish / Create Examination Schedule
  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const combinedSubjectCode = formSubjectCodes.map(c => c.trim()).filter(Boolean).join(', ');
    const combinedSemester = formSemesters.join(', ');
    const combinedDepartment = formDepartments.join(', ');

    // Validate USN ranges format only if both bounds are entered
    for (let i = 0; i < formRooms.length; i++) {
      const r = formRooms[i];
      if (r.startUsn && r.endUsn && r.startUsn > r.endUsn) {
        setFormError(`Allocation #${i + 1}: Starting USN (${r.startUsn}) cannot be greater than Ending USN (${r.endUsn}).`);
        return;
      }
    }

    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch('/api/exams/schedules', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          subjectCode: combinedSubjectCode,
          subjectName: formSubjectName,
          semester: combinedSemester,
          department: combinedDepartment,
          examType: formExamType,
          examDate: formExamDate,
          session: formSession,
          startTime: formStartTime,
          endTime: formEndTime,
          duration: formDuration,
          instructions: formInstructions,
          rooms: formRooms,
          documentType: formDocType,
          attachmentUrl: formAttachmentUrl,
          attachmentName: formAttachmentName,
          creatorEmail: currentUser?.email || 'admin@gechassan.ac.in',
          creatorName: currentUser?.name || 'Exam Administrator'
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.message || 'Failed to publish examination schedule.');
        return;
      }

      setFormSuccess('Examination schedule published! Instant notifications broadcast to all registered students & faculty.');
      setTimeout(() => {
        setShowCreateModal(false);
        setFormSuccess('');
        setFormSubjectCodes(['', '', '']);
        setFormSubjectName('');
        fetchSchedules();
        fetchAdminAndNotifications();
      }, 1400);
    } catch (err) {
      setFormError('Network error publishing schedule: ' + err.message);
    }
  };

  // Edit / Update Schedule
  const handleUpdateSchedule = async (e) => {
    e.preventDefault();
    if (!editingSchedule) return;
    setFormError('');

    const combinedSubjectCode = formSubjectCodes.map(c => c.trim()).filter(Boolean).join(', ');
    const combinedSemester = formSemesters.join(', ');
    const combinedDepartment = formDepartments.join(', ');

    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch(`/api/exams/schedules/${editingSchedule.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          subjectCode: combinedSubjectCode,
          subjectName: formSubjectName,
          semester: combinedSemester,
          department: combinedDepartment,
          examType: formExamType,
          examDate: formExamDate,
          session: formSession,
          startTime: formStartTime,
          endTime: formEndTime,
          duration: formDuration,
          instructions: formInstructions,
          rooms: formRooms,
          documentType: formDocType,
          attachmentUrl: formAttachmentUrl,
          attachmentName: formAttachmentName,
          creatorEmail: currentUser?.email || 'admin@gechassan.ac.in'
        })
      });

      const data = await res.json();
      if (data.success) {
        setFormSuccess('Examination schedule updated & update notifications dispatched.');
        setTimeout(() => {
          setShowEditModal(false);
          setEditingSchedule(null);
          setFormSuccess('');
          fetchSchedules();
          fetchAdminAndNotifications();
        }, 1200);
      } else {
        setFormError(data.message || 'Failed to update schedule.');
      }
    } catch (err) {
      setFormError('Update failed: ' + err.message);
    }
  };

  // Cancel Examination
  const handleCancelSchedule = async (id, subjectCode) => {
    if (!window.confirm(`Are you sure you want to cancel the examination for ${subjectCode}? A cancellation alert will be dispatched to all students.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/exams/schedules/${id}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorEmail: currentUser?.email || 'admin@gechassan.ac.in' })
      });
      const data = await res.json();
      if (data.success) {
        fetchSchedules();
        fetchAdminAndNotifications();
      }
    } catch (err) {
      alert('Failed to cancel examination: ' + err.message);
    }
  };

  // Permanently Delete Examination Schedule
  const handleDeleteSchedule = async (id, subjectCode) => {
    if (!window.confirm(`Are you sure you want to PERMANENTLY DELETE the examination schedule for ${subjectCode}? This action cannot be undone.`)) {
      return;
    }
    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch(`/api/exams/schedules/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorId: currentUser?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchSchedules();
        fetchAdminAndNotifications();
      } else {
        alert(data.message || 'Failed to delete examination schedule.');
      }
    } catch (err) {
      alert('Failed to delete examination schedule: ' + err.message);
    }
  };

  // Open Edit Modal with prefilled values
  const openEditModal = (schedule) => {
    setEditingSchedule(schedule);
    const codes = (schedule.subjectCode || '')
      .split(/[,/]+/)
      .map(c => c.trim())
      .filter(Boolean);
    setFormSubjectCodes([codes[0] || '', codes[1] || '', codes[2] || '']);
    setFormSubjectName(schedule.subjectName || '');

    const sems = (schedule.semester || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    setFormSemesters(sems);

    const depts = (schedule.department || '')
      .split(',')
      .map(d => d.trim())
      .filter(Boolean);
    setFormDepartments(depts);

    setFormExamType(schedule.examType || 'Semester End Exam (SEE)');
    setFormExamDate(schedule.examDate);
    setFormSession(schedule.session || 'Morning');
    setFormStartTime(schedule.startTime || '09:30 AM');
    setFormEndTime(schedule.endTime || '12:00 PM');
    setFormDuration(schedule.duration || '2 Hours 30 Minutes');
    setFormInstructions(schedule.instructions || '');
    setFormRooms(schedule.roomAllocations && schedule.roomAllocations.length > 0 ? schedule.roomAllocations : [
      { buildingName: 'CSE Block', roomNumber: 'Room 101', labNumber: '', floor: 'First Floor', startUsn: '', endUsn: '', capacity: 40 }
    ]);
    setFormDocType(schedule.documentType || 'Timetable Document');
    setFormAttachmentUrl(schedule.attachmentUrl || '');
    setFormAttachmentName(schedule.attachmentName || '');
    setFormError('');
    setFormSuccess('');
    setShowEditModal(true);
  };

  // Main Admin: Assign or Change Exam Management Admin
  const handleAssignExamAdmin = async (e) => {
    e.preventDefault();
    setAssignError('');
    setAssignSuccess('');

    if (!assignUserId) {
      setAssignError('Please select a faculty member to designate as Exam Management Admin.');
      return;
    }

    try {
      const res = await fetch('/api/exams/assign-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: assignUserId,
          assignerEmail: currentUser?.email || 'admin@gechassan.ac.in',
          permissions: [
            'schedules:create', 'schedules:edit', 'schedules:delete', 'schedules:publish',
            'rooms:allocate', 'documents:upload', 'notifications:send', 'activity:read'
          ]
        })
      });
      const data = await res.json();
      if (data.success) {
        setAssignSuccess('Designation confirmed! Exam Management Admin assigned successfully.');
        setTimeout(() => {
          setShowAssignModal(false);
          setAssignSuccess('');
          fetchAdminAndNotifications();
        }, 1200);
      } else {
        setAssignError(data.message || 'Failed to assign administrator.');
      }
    } catch (err) {
      setAssignError('Error assigning admin: ' + err.message);
    }
  };

  // Main Admin: Revoke Exam Admin
  const handleRemoveExamAdmin = async () => {
    if (!window.confirm('Are you sure you want to revoke the current Exam Management Admin?')) return;
    try {
      const res = await fetch('/api/exams/remove-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignerEmail: currentUser?.email || 'admin@gechassan.ac.in' })
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminAndNotifications();
      }
    } catch (err) {
      alert('Error revoking admin: ' + err.message);
    }
  };

  // Mark Notification Read
  const handleMarkNotifRead = async (id) => {
    try {
      const ids = notifications.map((n) => n.id).filter(Boolean);
      await markNotificationsRead(
        id === 'all'
          ? { moduleKey: 'exam', ids, userId: currentUser?.id }
          : { id, userId: currentUser?.id }
      );
      fetchAdminAndNotifications();
    } catch {}
  };

  // Permanently Delete One or All Exam Bulletins Everywhere (Admin / Allotted Exam Admin)
  const handleDeleteNotification = async (id, label = 'this exam announcement') => {
    const confirmMsg = id === 'all'
      ? 'Are you sure you want to PERMANENTLY DELETE ALL exam announcements and bulletins for EVERY student, faculty, and admin?'
      : `Are you sure you want to PERMANENTLY DELETE ${label} for EVERY user in the system?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch(`/api/exams/notifications/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorId: currentUser?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminAndNotifications();
      } else {
        alert(data.message || 'Failed to delete notification.');
      }
    } catch (err) {
      alert('Failed to delete notification: ' + err.message);
    }
  };

  // Permanently Delete ALL Exam Schedules, Room Allocations & Bulletins Everywhere
  const handleDeleteAllExamData = async () => {
    if (!window.confirm('WARNING: This will PERMANENTLY DELETE all exam schedules, room allocations, and exam announcements/bulletins everywhere for ALL students, faculty, and admins. Continue?')) {
      return;
    }
    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch('/api/exams/data/all', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorId: currentUser?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        setSchedules([]);
        setClassTimetables([]);
        setNotifications([]);
        setUnreadCount(0);
        fetchSchedules();
        fetchClassTimetables();
        fetchAdminAndNotifications();
      } else {
        alert(data.message || 'Failed to delete exam data.');
      }
    } catch (err) {
      alert('Failed to delete exam data: ' + err.message);
    }
  };

  // Handle Announcement Attachment Upload (Photo, PDF)
  const handleAnnounceFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setAnnounceError('Document file size must be less than 15 MB.');
      return;
    }
    setUploadingAnnounceDoc(true);
    setAnnounceError('');
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result;
        const res = await fetch('/api/exams/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            fileData: base64Data,
            documentType: 'Official Circular Photo / Document'
          })
        });
        const data = await res.json();
        if (data.success) {
          setAnnounceAttachmentUrl(data.url);
          setAnnounceAttachmentName(data.filename);
        } else {
          setAnnounceError(data.message || 'File upload failed.');
        }
        setUploadingAnnounceDoc(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setAnnounceError('Failed to read file: ' + err.message);
      setUploadingAnnounceDoc(false);
    }
  };

  // Broadcast New Exam Announcement / News Bulletin (Allotted Exam Admin only)
  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!announceTitle.trim() || !announceMessage.trim()) {
      setAnnounceError('Please enter both announcement title and details.');
      return;
    }
    setAnnounceLoading(true);
    setAnnounceError('');
    setAnnounceSuccess('');
    try {
      let finalMessage = announceMessage.trim();
      if (announceAttachmentUrl) {
        finalMessage += `\nAttachment: ${announceAttachmentName || 'Official Document'}\nFileUrl: ${announceAttachmentUrl}`;
      }

      const token = localStorage.getItem('campus360_token');
      const res = await fetch('/api/exams/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          title: announceTitle.trim(),
          message: finalMessage,
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorName: currentUser?.name || 'Vinay (Allotted Exam Admin)'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setAnnounceError(data.message || 'Failed to broadcast announcement.');
        return;
      }
      setAnnounceSuccess('Announcement broadcast successfully to all registered students & faculty!');
      setTimeout(() => {
        setShowAnnounceModal(false);
        setAnnounceTitle('OFFICIAL VTU EXAMINATION CIRCULAR');
        setAnnounceMessage('');
        setAnnounceAttachmentUrl('');
        setAnnounceAttachmentName('');
        setAnnounceSuccess('');
        fetchAdminAndNotifications();
      }, 1200);
    } catch (err) {
      setAnnounceError('Network error broadcasting announcement: ' + err.message);
    } finally {
      setAnnounceLoading(false);
    }
  };

  // Helper to parse key-value lines from official announcements into a clean grid
  const renderAnnouncementBody = (message) => {
    const rawLines = (message || '').split('\n').map(l => l.trim()).filter(Boolean);
    const keyVals = [];
    const textLines = [];
    let fileUrl = null;
    let fileName = null;

    rawLines.forEach(line => {
      const idx = line.indexOf(':');
      if (idx > 0 && idx < 28) {
        const label = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (label.toLowerCase() === 'fileurl') {
          fileUrl = val;
        } else if (label.toLowerCase() === 'attachment') {
          fileName = val;
        } else {
          keyVals.push({ label, val });
        }
      } else {
        textLines.push(line);
      }
    });

    const isImage = fileUrl && (
      fileUrl.toLowerCase().endsWith('.png') ||
      fileUrl.toLowerCase().endsWith('.jpg') ||
      fileUrl.toLowerCase().endsWith('.jpeg') ||
      fileUrl.toLowerCase().endsWith('.webp')
    );

    return (
      <div className="space-y-3 mt-1">
        {textLines.length > 0 && (
          <p className="text-xs text-slate-200 leading-relaxed font-medium">
            {textLines.join(' ')}
          </p>
        )}
        {keyVals.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#040d1e] border border-cyan-500/20 text-xs">
            {keyVals.map((item, i) => (
              <div key={i} className="p-2 rounded-lg bg-black/40 border border-cyan-500/15">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">{item.label}</span>
                <span className="text-xs font-black text-white block mt-0.5">{item.val}</span>
              </div>
            ))}
          </div>
        )}
        {fileUrl && (
          <div className="p-3 rounded-xl bg-[#040b19] border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-white">{fileName || 'Official Circular Document'}</span>
              </div>
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black text-xs font-bold hover:bg-cyan-400 transition-all flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download / View</span>
              </a>
            </div>
            {isImage && (
              <div className="rounded-lg overflow-hidden border border-cyan-500/20 max-w-sm mt-2">
                <img src={fileUrl} alt={fileName || 'Circular Attachment'} className="w-full h-auto object-cover" />
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // "Find My Examination Room" Integration with Campus Indoor Navigation
  const handleFindExamRoom = (room, schedule) => {
    if (!onNavigate) return;
    // Map room to navigation node destinationId if available
    let destinationId = 'hod-ece';
    const roomStr = (room.roomNumber || '').toLowerCase();
    const labStr = (room.labNumber || '').toLowerCase();

    if (roomStr.includes('201')) destinationId = 'classroom-201';
    else if (roomStr.includes('204')) destinationId = 'classroom-204';
    else if (labStr.includes('lab 1') || roomStr.includes('lab 1')) destinationId = 'cse-lab1';
    else if (labStr.includes('lab 2') || roomStr.includes('lab 2')) destinationId = 'cse-lab2';
    else if (roomStr.includes('library')) destinationId = 'library';
    else if (roomStr.includes('admin') || roomStr.includes('foyer')) destinationId = 'admin-foyer';
    else if (roomStr.includes('principal')) destinationId = 'principal-office';

    onNavigate('navigation', {
      destinationId,
      roomName: room.roomNumber,
      building: room.buildingName,
      floor: room.floor,
      subject: `${schedule.subjectCode} - ${schedule.subjectName}`
    });
  };

  // Filtered Schedules
  const filteredSchedules = useMemo(() => {
    return schedules.filter(s => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        s.subjectCode.toLowerCase().includes(q) ||
        s.subjectName.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.semester.toLowerCase().includes(q) ||
        s.roomAllocations.some(r =>
          r.roomNumber.toLowerCase().includes(q) ||
          r.buildingName.toLowerCase().includes(q) ||
          r.floor.toLowerCase().includes(q) ||
          r.startUsn.toLowerCase().includes(q) ||
          r.endUsn.toLowerCase().includes(q)
        )
      );

      const matchesDept = selectedDept === 'All' || s.department === selectedDept;
      const matchesSem = selectedSem === 'All' || s.semester === selectedSem;
      const matchesType = selectedType === 'All' || s.examType === selectedType;
      const matchesSession = selectedSession === 'All' || s.session === selectedSession;

      return matchesSearch && matchesDept && matchesSem && matchesType && matchesSession;
    });
  }, [schedules, searchQuery, selectedDept, selectedSem, selectedType, selectedSession]);

  // Next Day Examination highlight detection
  const nextDayExam = useMemo(() => {
    return schedules.find(s => s.isNextDay && s.status !== 'cancelled') || null;
  }, [schedules]);

  const getExamFileUrls = (attachmentUrl, attachmentName) => {
    if (!attachmentUrl) return { viewUrl: '', downloadUrl: '' };
    if (attachmentUrl.startsWith('/static/uploads/exams/')) {
      const storedName = attachmentUrl.split('/').pop();
      const base = `/api/exams/files/${encodeURIComponent(storedName)}`;
      return {
        viewUrl: base,
        downloadUrl: `${base}?download=1&name=${encodeURIComponent(attachmentName || storedName)}`
      };
    }
    return { viewUrl: attachmentUrl, downloadUrl: attachmentUrl };
  };

  const handleClassTimetableFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setCtError('Timetable file size must be less than 15 MB.');
      return;
    }
    setCtUploadingFile(true);
    setCtError('');
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const res = await fetch('/api/exams/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            fileData: reader.result,
            documentType: 'Class Timetable PDF'
          })
        });
        const data = await res.json();
        if (data.success) {
          setCtAttachmentUrl(data.url);
          setCtAttachmentName(data.originalName || data.filename);
        } else {
          setCtError(data.message || 'File upload failed.');
        }
        setCtUploadingFile(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setCtError('Failed to read file: ' + err.message);
      setCtUploadingFile(false);
    }
  };

  const handleCreateClassTimetable = async (e) => {
    e.preventDefault();
    setCtError('');
    setCtSuccess('');
    if (!ctAttachmentUrl) {
      setCtError('Please upload a Class Timetable PDF (or image) first.');
      return;
    }
    setCtSubmitting(true);
    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch('/api/exams/class-timetables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          title: ctTitle.trim(),
          department: ctDepartment,
          semester: ctSemester,
          section: ctSection.trim(),
          academicYear: ctAcademicYear.trim(),
          classRoom: ctClassRoom.trim(),
          effectiveFrom: ctEffectiveFrom,
          notes: ctNotes.trim(),
          attachmentUrl: ctAttachmentUrl,
          attachmentName: ctAttachmentName,
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorName: currentUser?.name || 'Vinay (Allotted Exam Admin)'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setCtError(data.message || 'Failed to publish Class Timetable PDF.');
        return;
      }
      setCtSuccess('Class Timetable PDF uploaded & published for students!');
      fetchClassTimetables();
      fetchAdminAndNotifications();
      setTimeout(() => {
        setShowClassTimetableModal(false);
        setCtTitle('');
        setCtSection('');
        setCtClassRoom('');
        setCtEffectiveFrom('');
        setCtNotes('');
        setCtAttachmentUrl('');
        setCtAttachmentName('');
        setCtSuccess('');
        setActiveTab('class-timetables');
      }, 900);
    } catch (err) {
      setCtError('Network error: ' + err.message);
    } finally {
      setCtSubmitting(false);
    }
  };

  const handleDeleteClassTimetable = async (ct) => {
    if (!window.confirm(`Delete Class Timetable "${ct.title}" (${ct.department} • ${ct.semester})?`)) {
      return;
    }
    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch(`/api/exams/class-timetables/${ct.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorId: currentUser?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchClassTimetables();
        fetchAdminAndNotifications();
      } else {
        alert(data.message || 'Failed to delete class timetable.');
      }
    } catch (err) {
      alert('Failed to delete class timetable: ' + err.message);
    }
  };

  // Filtered Class Timetable PDFs (by Branch Name + Current Semester + Search)
  const filteredClassTimetables = useMemo(() => {
    return classTimetables.filter((ct) => {
      const matchesBranch = ctBranchFilter === 'All' || (ct.department || '').toLowerCase().includes(ctBranchFilter.toLowerCase());
      const matchesSem = ctSemFilter === 'All' || (ct.semester || '').toLowerCase().includes(ctSemFilter.toLowerCase());
      const q = ctSearch.trim().toLowerCase();
      const matchesSearch = !q || (
        (ct.title || '').toLowerCase().includes(q) ||
        (ct.department || '').toLowerCase().includes(q) ||
        (ct.semester || '').toLowerCase().includes(q) ||
        (ct.section || '').toLowerCase().includes(q) ||
        (ct.classRoom || '').toLowerCase().includes(q) ||
        (ct.academicYear || '').toLowerCase().includes(q) ||
        (ct.attachmentName || '').toLowerCase().includes(q)
      );
      return matchesBranch && matchesSem && matchesSearch;
    });
  }, [classTimetables, ctBranchFilter, ctSemFilter, ctSearch]);

  // Student's personalized examinations list
  const studentAllocatedExams = useMemo(() => {
    if (!studentUsn) return [];
    return schedules.filter(s => s.studentAllocatedRoom && s.status !== 'cancelled');
  }, [schedules, studentUsn]);

  return (
    <div className="min-h-screen bg-[#040b19] text-slate-100 p-4 sm:p-6 lg:p-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* -------------------------------------------------------------
            HEADER & CAMPUS EXAM CELL BANNER
        ------------------------------------------------------------- */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#091838] via-[#0d224d] to-[#0a1a3d] border border-cyan-500/30 shadow-[0_0_30px_rgba(0,242,254,0.15)]">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(0,242,254,0.4)]">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div className="text-left">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  Campus Navigation › Sub-Feature
                </span>
                <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> VTU Center: 4HG
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                Exam Management System
              </h1>
              <p className="text-xs text-slate-300 font-medium">
                Government Engineering College, Mosalehosahalli • Timetables, Room Allocations & Indoor Navigation
              </p>
            </div>
          </div>

          {/* Quick Actions & Role Badge */}
          <div className="flex flex-wrap items-center gap-2.5 self-stretch sm:self-auto justify-end">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('navigation')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-bold text-xs transition-all cursor-pointer"
                title="Switch back to Campus Indoor Blueprint Map"
              >
                <Compass className="w-3.5 h-3.5 text-cyan-300" />
                <span>Indoor Map</span>
              </button>
            )}
            {/* Student USN Quick Identifier */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#061025] border border-cyan-500/30 text-xs">
              <span className="text-slate-400 text-[11px] font-semibold">Active USN:</span>
              <input
                type="text"
                value={studentUsn}
                onChange={(e) => setStudentUsn(e.target.value.toUpperCase())}
                placeholder="e.g. 4HG24CS015"
                className="w-28 bg-transparent text-cyan-300 font-mono font-bold text-xs uppercase outline-none focus:border-b border-cyan-400"
                title="Type your USN to automatically discover your exam room"
              />
            </div>

            {/* Notification Badge */}
            <button
              onClick={() => setActiveTab('notifications')}
              className="relative p-2.5 rounded-xl bg-[#0a1733] border border-cyan-500/30 hover:border-cyan-400 text-slate-200 hover:text-white transition-all cursor-pointer"
              title="Exam Notifications"
            >
              <Bell className="w-4 h-4 text-cyan-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white font-black text-[10px] flex items-center justify-center animate-pulse shadow-md">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Exam Admin: Publish Schedule & Upload Class Timetable Buttons */}
            {effectiveIsAdmin && (
              <>
                <button
                  onClick={() => {
                    setCtError('');
                    setCtSuccess('');
                    setShowClassTimetableModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-bold text-xs transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Class Timetable PDF</span>
                </button>
                <button
                  onClick={() => {
                    setFormSubjectCodes(['', '', '']);
                    setFormSubjectName('');
                    setFormSemesters([]);
                    setFormDepartments([]);
                    setFormError('');
                    setFormSuccess('');
                    setShowCreateModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-[0_0_20px_rgba(0,242,254,0.4)] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publish Exam Schedule</span>
                </button>
              </>
            )}

            {/* Main Admin: Assign Exam Admin Button */}
            {isMainAdmin && (
              <button
                onClick={() => setShowAssignModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-bold text-xs transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Manage Exam Admin</span>
              </button>
            )}
          </div>
        </div>

        {/* -------------------------------------------------------------
            ROLE & PERMISSION STATUS BANNER
        ------------------------------------------------------------- */}
        <div className={`p-3.5 px-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs border ${
          isMainAdmin
            ? 'bg-amber-950/40 border-amber-500/30 text-amber-200'
            : isAssignedExamAdmin
              ? adminViewMode === 'admin'
                ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-200'
                : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
              : 'bg-blue-950/40 border-blue-500/25 text-slate-300'
        }`}>
          <div className="flex items-center gap-2.5 text-left">
            <div className={`p-1.5 rounded-lg shrink-0 ${
              isMainAdmin ? 'bg-amber-500/20 text-amber-300' : isAssignedExamAdmin ? (adminViewMode === 'admin' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-emerald-500/20 text-emerald-300') : 'bg-blue-500/20 text-blue-300'
            }`}>
              {isMainAdmin ? <ShieldCheck className="w-4 h-4" /> : isAssignedExamAdmin ? (adminViewMode === 'admin' ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />) : <Shield className="w-4 h-4" />}
            </div>
            <div>
              {isMainAdmin ? (
                <span>
                  <strong className="text-white">Main Admin Oversight:</strong> Allotted Exam Admin is <strong className="text-amber-300">{adminInfo.currentAdmin ? `${adminInfo.currentAdmin.name} (${adminInfo.currentAdmin.email})` : 'Vinay (vinay2026@gmail.com)'}</strong>. You can change, reassign, or revoke admin permissions anytime using the Manage Exam Admin button.
                </span>
              ) : isAssignedExamAdmin ? (
                adminViewMode === 'admin' ? (
                  <span>
                    <strong className="text-white">Allotted Exam Administrator:</strong> You have permissions from Main Admin to <span className="text-cyan-300 font-bold">create schedules, edit details, allocate rooms & labs, and broadcast notices</span>. Switch to Student View to test student seating.
                  </span>
                ) : (
                  <span>
                    <strong className="text-emerald-300 font-bold">Student View Simulation:</strong> You are previewing the portal exactly as students experience it. Test student USNs to inspect personalized room allocations and routes.
                  </span>
                )
              ) : (
                <span>
                  <strong className="text-white">Student View (Protected):</strong> Displaying official examination schedules published by Allotted Exam Admin (<span className="text-cyan-300 font-semibold">{adminInfo.currentAdmin?.name || 'Vinay (Allotted Exam Admin)'}</span>). Room assignments are automatically matched to your USN.
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 text-[11px] self-stretch sm:self-auto justify-end">
            {/* Allotted Admin Dual Mode Switcher */}
            {isAssignedExamAdmin && (
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#040b19] border border-cyan-500/30">
                <button
                  type="button"
                  onClick={() => setAdminViewMode('admin')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    adminViewMode === 'admin'
                      ? 'bg-cyan-500 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Switch to Admin Editing & Publishing Mode"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Admin Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminViewMode('student-view');
                    if (!studentUsn || studentUsn.startsWith('EMP')) {
                      setStudentUsn('4HG24CS037');
                    }
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    adminViewMode === 'student-view'
                      ? 'bg-emerald-500 text-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Simulate and test the exact student experience"
                >
                  <Eye className="w-3 h-3" />
                  <span>Student View</span>
                </button>
              </div>
            )}

            {isMainAdmin ? (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 font-bold">
                Main System Admin
              </span>
            ) : isAssignedExamAdmin ? (
              <span className={`px-2.5 py-1 rounded-full border font-bold ${
                adminViewMode === 'admin'
                  ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300'
                  : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
              }`}>
                {adminViewMode === 'admin' ? 'Allotted Exam Admin' : 'Testing as Student'}
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 font-semibold">
                Student View Only
              </span>
            )}
          </div>
        </div>

        {/* -------------------------------------------------------------
            NEXT-DAY EXAMINATION HIGHLIGHT CARD (Requirement 6)
        ------------------------------------------------------------- */}
        {nextDayExam && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/70 via-[#1f1708]/90 to-amber-950/70 border border-amber-500/40 shadow-[0_0_25px_rgba(245,158,11,0.25)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-amber-500 text-black font-black animate-pulse shadow-md">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/40">
                    TOMORROW'S EXAMINATION
                  </span>
                  <span className="text-xs text-amber-300 font-bold">{nextDayExam.dateDisplay} ({nextDayExam.dayOfWeek})</span>
                </div>
                <h3 className="text-lg font-black text-white mt-0.5">
                  {nextDayExam.subjectCode} — {nextDayExam.subjectName}
                </h3>
                <p className="text-xs text-amber-100/90 flex flex-wrap items-center gap-3 mt-1 font-medium">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-300" /> {nextDayExam.startTime} – {nextDayExam.endTime} ({nextDayExam.session})</span>
                  <span>•</span>
                  <span>Duration: {nextDayExam.duration}</span>
                  <span>•</span>
                  <span>{nextDayExam.department}</span>
                </p>
              </div>
            </div>

            {/* If Student has room allocated for tomorrow's exam */}
            {nextDayExam.studentAllocatedRoom ? (
              <div className="flex items-center gap-3 bg-[#110d04] p-3 rounded-xl border border-amber-400/30">
                <div className="text-left">
                  <div className="text-[10px] font-bold text-amber-300 uppercase">Your Assigned Room:</div>
                  <div className="text-sm font-black text-white">{nextDayExam.studentAllocatedRoom.roomNumber} ({nextDayExam.studentAllocatedRoom.floor})</div>
                  <div className="text-[10px] text-slate-300">{nextDayExam.studentAllocatedRoom.buildingName} • Range: {nextDayExam.studentAllocatedRoom.usnRange}</div>
                </div>
                <button
                  onClick={() => handleFindExamRoom(nextDayExam.studentAllocatedRoom, nextDayExam)}
                  className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Route
                </button>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab('timetable')}
                className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold transition-all cursor-pointer"
              >
                View Room Matrix
              </button>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------
            STUDENT'S PERSONALIZED ROOM ALLOCATION BANNER (Requirement 6)
        ------------------------------------------------------------- */}
        {studentUsn && studentAllocatedExams.length > 0 && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#06241b] to-cyan-950/80 border border-emerald-500/30 shadow-[0_0_25px_rgba(16,185,129,0.2)] text-left">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-500/20">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <span>Targeted Seating for USN:</span>
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-400/20 text-emerald-200 font-mono tracking-wider">{studentUsn}</span>
                  </h3>
                  <p className="text-[11px] text-emerald-200/80">
                    Rooms automatically identified from the official room allocation matrix. No manual sheet searching needed.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {studentAllocatedExams.length} Assigned Exams
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {studentAllocatedExams.map(s => {
                const room = s.studentAllocatedRoom;
                return (
                  <div key={s.id} className="p-3.5 rounded-xl bg-[#051815]/90 border border-emerald-500/30 flex flex-col justify-between gap-3 text-left hover:border-emerald-400/60 transition-all">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300 mb-1">
                        <span>{s.subjectCode}</span>
                        <span className="text-slate-300">{s.dateDisplay} ({s.session})</span>
                      </div>
                      <div className="text-xs font-black text-white line-clamp-1">{s.subjectName}</div>
                      <div className="text-[11px] text-slate-300 flex items-center gap-1.5 mt-1 font-medium">
                        <Clock className="w-3 h-3 text-cyan-300" />
                        <span>{s.startTime} – {s.endTime}</span>
                        <span>•</span>
                        <span>{s.duration}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-emerald-500/20 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-slate-400 font-semibold uppercase">Assigned Room:</div>
                        <div className="text-xs font-black text-emerald-200">{room.roomNumber} ({room.floor})</div>
                        <div className="text-[10px] text-slate-400">{room.buildingName} • Range: {room.usnRange}</div>
                      </div>
                      <button
                        onClick={() => handleFindExamRoom(room, s)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs flex items-center gap-1 shadow-md cursor-pointer transition-all"
                        title="Open Campus Indoor Navigation route to this room"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        Find Room
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            NAVIGATION TABS (Timetable, My Room, Admin Info, Notifications)
        ------------------------------------------------------------- */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-cyan-500/20">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('timetable')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'timetable'
                  ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(0,242,254,0.4)]'
                  : 'bg-[#08152e] text-slate-300 hover:text-white border border-cyan-500/20'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Complete Timetable</span>
            </button>

            <button
              onClick={() => setActiveTab('class-timetables')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'class-timetables'
                  ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                  : 'bg-[#08152e] text-slate-300 hover:text-white border border-cyan-500/20'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Class Timetable PDFs</span>
              {classTimetables.length > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  activeTab === 'class-timetables' ? 'bg-black/20 text-black' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {classTimetables.length}
                </span>
              )}
            </button>

            {studentUsn && (
              <button
                onClick={() => setActiveTab('my-room')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'my-room'
                    ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                    : 'bg-[#08152e] text-slate-300 hover:text-white border border-cyan-500/20'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>My Allocated Room</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('notifications')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'notifications'
                  ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(0,242,254,0.4)]'
                  : 'bg-[#08152e] text-slate-300 hover:text-white border border-cyan-500/20'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Exam News & Announcements</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px] font-black">
                  {unreadCount}
                </span>
              )}
            </button>

            {(isMainAdmin || isAssignedExamAdmin) && (
              <button
                onClick={() => setActiveTab('admin-panel')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'admin-panel'
                    ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                    : 'bg-[#08152e] text-slate-300 hover:text-white border border-cyan-500/20'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin & Audit Center</span>
              </button>
            )}
          </div>

          {/* Quick Print Button */}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0c1830] border border-cyan-500/20 hover:border-cyan-400 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-cyan-400" />
            <span>Print Timetable</span>
          </button>
        </div>

        {/* -------------------------------------------------------------
            TAB 1: COMPLETE TIMETABLE & ROOM ALLOCATION MATRIX
        ------------------------------------------------------------- */}
        {activeTab === 'timetable' && (
          <div className="space-y-4 text-left">
            {/* Search & Filter Bar (Requirement 7) */}
            <div className="p-4 rounded-2xl bg-[#08152e] border border-cyan-500/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Text Search */}
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by code, subject, room, USN..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white placeholder-slate-500 text-xs outline-none focus:border-cyan-400"
                />
              </div>

              {/* Department Filter */}
              <div>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-slate-200 text-xs outline-none focus:border-cyan-400"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {/* Semester Filter */}
              <div>
                <select
                  value={selectedSem}
                  onChange={(e) => setSelectedSem(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-slate-200 text-xs outline-none focus:border-cyan-400"
                >
                  <option value="All">All Semesters</option>
                  {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Exam Type Filter */}
              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-slate-200 text-xs outline-none focus:border-cyan-400"
                >
                  <option value="All">All Exam Types</option>
                  {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            {/* Timetable Schedule Cards */}
            {loading ? (
              <div className="py-16 text-center text-slate-400 text-xs">Loading examination schedules...</div>
            ) : schedules.length === 0 ? (
              <div className="p-12 sm:p-16 rounded-3xl bg-[#08152e]/90 border border-cyan-500/20 text-center space-y-4 shadow-xl">
                <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center mx-auto text-cyan-400">
                  <Calendar className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">No Examination Schedules Published Yet</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                    {isAssignedExamAdmin
                      ? "As the Allotted Exam Administrator, you have full authority to create examination timetables, allocate classrooms and labs, and broadcast notifications."
                      : "The Allotted Exam Administrator has not published any examination schedules yet. When official schedules are entered and uploaded, they will appear here automatically."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {effectiveIsAdmin && (
                    <>
                      <button
                        onClick={() => {
                          resetForm();
                          setShowCreateModal(true);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-[0_0_20px_rgba(0,242,254,0.3)] transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Publish First Examination Schedule</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCtError('');
                          setCtSuccess('');
                          setShowClassTimetableModal(true);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-black font-black text-xs shadow-lg transition-all cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Class Timetable PDF</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab('class-timetables')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-bold text-xs transition-all cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Browse Class Timetable PDFs ({classTimetables.length})</span>
                  </button>
                </div>
              </div>
            ) : filteredSchedules.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#08152e] border border-cyan-500/20 text-center text-slate-400 text-xs space-y-2">
                <HelpCircle className="w-8 h-8 text-cyan-400 mx-auto" />
                <p>No examinations match your current search and filter parameters.</p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedDept('All'); setSelectedSem('All'); setSelectedType('All'); }}
                  className="text-cyan-400 hover:underline font-bold text-xs"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSchedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className={`p-5 rounded-2xl border transition-all text-left ${
                      schedule.status === 'cancelled'
                        ? 'bg-red-950/20 border-red-500/30 opacity-75'
                        : schedule.isNextDay
                          ? 'bg-gradient-to-br from-[#0c1e3d] via-[#091838] to-[#07132e] border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                          : 'bg-[#08152e] border-cyan-500/20 hover:border-cyan-400/40'
                    }`}
                  >
                    {/* Top Row: Date, Subject Code, Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cyan-500/20">
                      <div className="flex flex-wrap items-center gap-2">
                        {(schedule.subjectCode || '').split(/[,/]+/).map(c => c.trim()).filter(Boolean).map((code, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 font-mono font-black text-xs border border-cyan-400/30">
                            {code}
                          </span>
                        ))}
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          {schedule.examType}
                        </span>
                        {(schedule.semester || '').split(',').map(s => s.trim()).filter(Boolean).map((sem, idx) => (
                          <span key={idx} className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                            {sem}
                          </span>
                        ))}
                        {(schedule.department || '').split(',').map(d => d.trim()).filter(Boolean).map((dept, idx) => (
                          <span key={idx} className="text-[11px] font-semibold text-slate-400">
                            {dept}
                          </span>
                        ))}
                        {schedule.status === 'cancelled' && (
                          <span className="px-2 py-0.5 rounded-full bg-red-500 text-white font-black text-[10px]">
                            CANCELLED
                          </span>
                        )}
                        {schedule.isNextDay && schedule.status !== 'cancelled' && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black font-black text-[10px] animate-pulse">
                            TOMORROW
                          </span>
                        )}
                      </div>

                      {/* Admin Actions (Edit / Cancel / Delete) */}
                      {effectiveIsAdmin ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(schedule)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-bold transition-all cursor-pointer"
                            title="Edit Exam Schedule & Room Allocations"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          {schedule.status !== 'cancelled' && (
                            <button
                              onClick={() => handleCancelSchedule(schedule.id, schedule.subjectCode)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold transition-all cursor-pointer"
                              title="Broadcast cancellation alert"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteSchedule(schedule.id, schedule.subjectCode)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-bold transition-all cursor-pointer"
                            title="Permanently Delete Schedule"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Shield className="w-3.5 h-3.5 text-cyan-400/70" />
                          <span>Official Timetable • Published by Exam Admin ({adminInfo.currentAdmin?.name || 'Vinay (Allotted Exam Admin)'})</span>
                        </div>
                      )}
                    </div>

                    {/* Subject Title & Timings */}
                    <div className="my-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-black text-white tracking-tight">{schedule.subjectName}</h2>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mt-1 font-medium">
                          <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
                            <Calendar className="w-3.5 h-3.5" /> {schedule.dateDisplay} ({schedule.dayOfWeek})
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                            <Clock className="w-3.5 h-3.5" /> {schedule.startTime} – {schedule.endTime} ({schedule.session})
                          </span>
                          <span>•</span>
                          <span>Duration: <strong>{schedule.duration}</strong></span>
                        </div>
                      </div>

                      {/* Attached Document Download / Preview */}
                      {schedule.attachmentUrl && (() => {
                        const urls = getExamFileUrls(schedule.attachmentUrl, schedule.attachmentName);
                        return (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewDoc({
                                title: `${schedule.subjectCode} • ${schedule.documentType || 'Timetable Document'}`,
                                url: urls.viewUrl,
                                downloadUrl: urls.downloadUrl,
                                name: schedule.attachmentName || 'Timetable.pdf'
                              })}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-cyan-500/20 text-slate-200 font-bold text-xs transition-all cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Preview</span>
                            </button>
                            <a
                              href={urls.downloadUrl}
                              download={schedule.attachmentName || 'Timetable.pdf'}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-bold text-xs transition-all cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download {schedule.documentType || 'Timetable'}</span>
                            </a>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Room & Laboratory Allocation Matrix (Requirement 3 & 6) */}
                    <div className="mt-4 pt-3 border-t border-cyan-500/10 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                        <span>Allocated Rooms & USN Ranges ({schedule.roomAllocations.length} Hall{schedule.roomAllocations.length !== 1 ? 's' : ''}):</span>
                        <span className="text-[10px] text-cyan-300 font-normal">Click 'Find Room' for indoor navigation</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {schedule.roomAllocations.map((room) => {
                          const isAllocatedToUser = schedule.studentAllocatedRoom && schedule.studentAllocatedRoom.id === room.id;
                          return (
                            <div
                              key={room.id}
                              className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-all ${
                                isAllocatedToUser
                                  ? 'bg-emerald-950/70 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                                  : 'bg-[#061025] border-cyan-500/20 hover:border-cyan-400/40'
                              }`}
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-black text-white">{room.roomNumber}</span>
                                  {room.labNumber && (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                                      {room.labNumber}
                                    </span>
                                  )}
                                  {isAllocatedToUser && (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500 text-black font-black">
                                      YOUR ROOM
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-300 font-medium">
                                  {room.buildingName} • {room.floor}
                                </div>
                                <div className="text-[11px] font-mono font-bold text-cyan-300 mt-0.5">
                                  Range: {room.usnRange}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setDiagramModalData({ room, schedule })}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-400/30 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                                  title="View Room Bench & Student Seating Diagram"
                                >
                                  <Layers className="w-3.5 h-3.5" />
                                  <span>Diagram</span>
                                </button>
                                <button
                                  onClick={() => handleFindExamRoom(room, schedule)}
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                    isAllocatedToUser
                                      ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-md'
                                      : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/30'
                                  }`}
                                  title="Open Campus Indoor Navigation"
                                >
                                  <Compass className="w-3.5 h-3.5" />
                                  <span>Find</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {schedule.instructions && (
                        <div className="p-2.5 rounded-xl bg-[#061025]/60 border border-cyan-500/10 text-[11px] text-slate-300 flex items-start gap-2 mt-2">
                          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span><strong>Instructions:</strong> {schedule.instructions}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 1B: CLASS TIMETABLE PDFs (Branch + Current Semester)
        ------------------------------------------------------------- */}
        {activeTab === 'class-timetables' && (
          <div className="space-y-4 text-left">
            {/* Header & Admin Upload Callout */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#08152e] border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-400" />
                  <span>Class Timetable PDFs (Branch &amp; Semester Wise)</span>
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Students can select their <strong>Branch Name</strong> and <strong>Current Semester</strong> below to view and download their official class timetable PDF.
                </p>
              </div>
              {effectiveIsAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setCtError('');
                    setCtSuccess('');
                    setShowClassTimetableModal(true);
                  }}
                  className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-black font-black text-xs shadow-md transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>+ Upload Class Timetable PDF</span>
                </button>
              )}
            </div>

            {/* Filter Bar: Branch Name + Current Semester + Quick Search */}
            <div className="p-4 rounded-2xl bg-[#08152e] border border-cyan-500/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Branch Name</label>
                <select
                  value={ctBranchFilter}
                  onChange={(e) => setCtBranchFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-slate-200 text-xs outline-none focus:border-emerald-400"
                >
                  <option value="All">All Branches</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Current Semester</label>
                <select
                  value={ctSemFilter}
                  onChange={(e) => setCtSemFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-slate-200 text-xs outline-none focus:border-emerald-400"
                >
                  <option value="All">All Semesters</option>
                  {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Search Section / Room / Title</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={ctSearch}
                      onChange={(e) => setCtSearch(e.target.value)}
                      placeholder="e.g. Section A, Room 204, filename..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white placeholder-slate-500 text-xs outline-none focus:border-emerald-400"
                    />
                  </div>
                  {(ctBranchFilter !== 'All' || ctSemFilter !== 'All' || ctSearch) && (
                    <button
                      type="button"
                      onClick={() => { setCtBranchFilter('All'); setCtSemFilter('All'); setCtSearch(''); }}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Results List */}
            {ctLoading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading uploaded class timetable PDFs...</div>
            ) : filteredClassTimetables.length === 0 ? (
              <div className="p-12 rounded-3xl bg-[#08152e]/90 border border-cyan-500/20 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center mx-auto text-emerald-400">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    {classTimetables.length === 0
                      ? 'No Class Timetable PDFs Uploaded Yet'
                      : 'No Class Timetable Matches This Branch & Semester'}
                  </h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                    {classTimetables.length === 0
                      ? (effectiveIsAdmin
                        ? 'Click "+ Upload Class Timetable PDF" above to select Branch Name, Current Semester, Section/Room details, and upload the official timetable PDF.'
                        : 'Once the Allotted Admin uploads your branch and semester class timetable PDF, you can filter and download it right here.')
                      : 'Try selecting a different Branch Name or Semester above, or reset filters to view all uploaded class timetables.'}
                  </p>
                </div>
                {effectiveIsAdmin && classTimetables.length === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCtError('');
                      setCtSuccess('');
                      setShowClassTimetableModal(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-black font-black text-xs shadow-lg cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload First Class Timetable PDF</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredClassTimetables.map((ct) => {
                  const urls = getExamFileUrls(ct.attachmentUrl, ct.attachmentName);
                  return (
                    <div
                      key={ct.id}
                      className="p-5 rounded-2xl bg-[#08152e] border border-emerald-500/25 hover:border-emerald-400/50 transition-all flex flex-col justify-between gap-4 shadow-lg"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-black">
                              {ct.semester}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-[10px] font-bold">
                              {ct.department}
                            </span>
                            {ct.section && (
                              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 text-[10px] font-bold">
                                Sec: {ct.section}
                              </span>
                            )}
                          </div>
                          {effectiveIsAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteClassTimetable(ct)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition-colors cursor-pointer"
                              title="Delete Class Timetable PDF"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div>
                          <h3 className="text-base font-black text-white">{ct.title}</h3>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300 mt-1">
                            {ct.academicYear && <span>Academic Year: <strong className="text-white">{ct.academicYear}</strong></span>}
                            {ct.classRoom && <span>Room: <strong className="text-cyan-300">{ct.classRoom}</strong></span>}
                            {ct.effectiveFrom && <span>Effective: <strong className="text-amber-300">{ct.effectiveFrom}</strong></span>}
                          </div>
                          {ct.notes && (
                            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{ct.notes}</p>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-cyan-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="text-[10px] text-slate-400 min-w-0">
                          <div className="truncate font-mono text-slate-300">{ct.attachmentName}</div>
                          <div>Uploaded by <strong className="text-white">{ct.uploadedByName}</strong> • {formatSystemDateTime(ct.createdAt)}</div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc({
                              title: `${ct.title} (${ct.semester})`,
                              url: urls.viewUrl,
                              downloadUrl: urls.downloadUrl,
                              name: ct.attachmentName || 'Class_Timetable.pdf'
                            })}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-cyan-500/20 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-cyan-400" />
                            <span>View PDF</span>
                          </button>
                          <a
                            href={urls.downloadUrl}
                            download={ct.attachmentName || 'Class_Timetable.pdf'}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black shadow-md transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download PDF</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 2: MY ALLOCATED ROOM (Personalized Student View)
        ------------------------------------------------------------- */}
        {activeTab === 'my-room' && (
          <div className="space-y-4 text-left">
            <div className="p-5 rounded-2xl bg-[#08152e] border border-cyan-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-white">My Examination Room Allocations</h2>
                <p className="text-xs text-slate-300">
                  Showing exam halls allocated specifically to student USN: <strong className="text-cyan-300 font-mono">{studentUsn || 'Not Provided'}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Change USN:</span>
                <input
                  type="text"
                  value={studentUsn}
                  onChange={(e) => setStudentUsn(e.target.value.toUpperCase())}
                  placeholder="Enter USN"
                  className="px-3 py-1.5 rounded-xl bg-[#040b19] border border-cyan-500/30 text-cyan-300 font-mono text-xs outline-none"
                />
              </div>
            </div>

            {schedules.length === 0 ? (
              <div className="p-12 sm:p-16 rounded-3xl bg-[#08152e]/90 border border-cyan-500/20 text-center space-y-3">
                <MapPin className="w-10 h-10 text-cyan-400/50 mx-auto" />
                <h3 className="text-base font-bold text-white">No Exam Room Allocations Published</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  The Allotted Exam Administrator has not published room allocations yet. Once hall allocations are configured for your USN ({studentUsn || 'your USN'}), your designated classroom and indoor navigation route will appear here.
                </p>
              </div>
            ) : studentAllocatedExams.length === 0 ? (
              <div className="p-12 rounded-2xl bg-[#08152e] border border-cyan-500/20 text-center text-slate-400 text-xs space-y-2">
                <MapPin className="w-8 h-8 text-cyan-400 mx-auto" />
                <p>No room allocations matched for USN "{studentUsn}".</p>
                <p className="text-slate-500 text-[11px]">Please verify your USN or check the Complete Timetable tab.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studentAllocatedExams.map(s => {
                  const room = s.studentAllocatedRoom;
                  return (
                    <div key={s.id} className="p-5 rounded-2xl bg-gradient-to-br from-[#081b38] to-[#051326] border border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold text-emerald-300 mb-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 font-mono">{s.subjectCode}</span>
                          <span className="text-slate-300">{s.dateDisplay} ({s.session})</span>
                        </div>
                        <h3 className="text-base font-black text-white">{s.subjectName}</h3>
                        <div className="text-xs text-slate-300 flex items-center gap-2 mt-1.5">
                          <Clock className="w-3.5 h-3.5 text-cyan-300" />
                          <span>{s.startTime} – {s.endTime}</span>
                          <span>•</span>
                          <span>{s.duration}</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#030d1c] border border-emerald-500/30 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Your Hall:</div>
                            <div className="text-sm font-black text-white">{room.roomNumber} ({room.floor})</div>
                            <div className="text-xs text-slate-400">{room.buildingName}</div>
                            <div className="text-[11px] font-mono text-cyan-300 mt-1">Allocation Range: {room.usnRange}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setDiagramModalData({ room, schedule: s })}
                              className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Layers className="w-4 h-4" />
                              Bench Diagram
                            </button>
                            <button
                              onClick={() => handleFindExamRoom(room, s)}
                              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs flex items-center gap-1.5 shadow-lg transition-all cursor-pointer"
                            >
                              <Compass className="w-4 h-4" />
                              Find Room
                            </button>
                          </div>
                        </div>
                        <ExamRoomBenchDiagram room={room} schedule={s} studentUsn={studentUsn} compact />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 3: EXAM NEWS & ANNOUNCEMENTS CENTER (Requirement 5)
        ------------------------------------------------------------- */}
        {activeTab === 'notifications' && (
          <div className="space-y-4 text-left">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#08152e] border border-cyan-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-cyan-400" />
                  <span>Official Exam Cell Announcements & News</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black">
                      {unreadCount} Unread
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Official news releases, timetable updates & circulars broadcast by Allotted Exam Admin (<strong className="text-cyan-300">{adminInfo.currentAdmin?.name || 'Vinay (Allotted Exam Admin)'}</strong>).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto">
                {effectiveIsAdmin && (
                  <button
                    onClick={() => {
                      setAnnounceError('');
                      setAnnounceSuccess('');
                      setShowAnnounceModal(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md cursor-pointer transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Post Exam Notice</span>
                  </button>
                )}

                {effectiveIsAdmin && notifications.length > 0 && (
                  <button
                    onClick={() => handleDeleteNotification('all')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 border border-red-500/40 text-red-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete All Notices</span>
                  </button>
                )}

                {unreadCount > 0 && (
                  <button
                    onClick={() => handleMarkNotifRead('all')}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    Mark All Read
                  </button>
                )}
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="p-12 sm:p-16 rounded-3xl bg-[#08152e]/90 border border-cyan-500/20 text-center space-y-4 shadow-xl">
                <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center mx-auto text-cyan-400">
                  <Megaphone className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">No Exam Announcements Posted Yet</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                    {isAssignedExamAdmin
                      ? "No official exam circulars have been published yet. Click '+ Post Exam Notice' above to broadcast circulars, hall ticket advisories, or urgent updates."
                      : "No official circulars have been published by the Exam Administration yet. Official news bulletins and circulars will appear here once posted."}
                  </p>
                </div>
                {isAssignedExamAdmin && (
                  <div>
                    <button
                      onClick={() => {
                        setAnnounceError('');
                        setAnnounceSuccess('');
                        setShowAnnounceModal(true);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-[0_0_20px_rgba(0,242,254,0.3)] transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Post First Exam Notice</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                      !notif.isRead
                        ? 'bg-[#0a1c3b] border-cyan-400/50 shadow-[0_0_20px_rgba(0,242,254,0.15)]'
                        : 'bg-[#08152e] border-cyan-500/15'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-cyan-500/15">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          notif.title.includes('CANCEL')
                            ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                            : notif.title.includes('MODIFIED')
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        }`}>
                          {notif.title}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold border border-blue-400/20">
                          Official Exam Cell Bulletin
                        </span>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-slate-400">
                          {notif.createdAt
                            ? `${formatSystemDate(notif.createdAt)} • ${formatSystemTime(notif.createdAt)}`
                            : `${notif.date} • ${notif.time}`}
                        </span>
                        {!notif.isRead && (
                          <button
                            onClick={() => handleMarkNotifRead(notif.id)}
                            className="text-[10px] font-bold text-cyan-400 hover:underline cursor-pointer"
                          >
                            Mark Read
                          </button>
                        )}
                        {effectiveIsAdmin && (
                          <button
                            onClick={() => handleDeleteNotification(notif.id, `"${notif.title}"`)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-500/30 text-red-300 text-[10px] font-bold transition-all cursor-pointer"
                            title="Delete permanently for all users"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-left">
                      <div className="text-[11px] text-slate-400 mb-2 font-medium flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Broadcast by Allotted Exam Admin: <strong className="text-white">{adminInfo.currentAdmin?.name || 'Vinay (Allotted Exam Admin)'}</strong></span>
                      </div>
                      {renderAnnouncementBody(notif.message)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 4: ADMIN & AUDIT CENTER (Requirement 2 & 9)
        ------------------------------------------------------------- */}
        {activeTab === 'admin-panel' && (isMainAdmin || isAssignedExamAdmin) && (
          <div className="space-y-6 text-left">
            {/* Current Exam Admin Status Card */}
            <div className="p-5 rounded-2xl bg-[#08152e] border border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-amber-500/20">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-400/40">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      Module Administrator Status
                    </span>
                    <h3 className="text-lg font-black text-white">
                      {adminInfo.currentAdmin ? adminInfo.currentAdmin.name : 'No Exam Admin Designated'}
                    </h3>
                    <p className="text-xs text-slate-300">
                      {adminInfo.currentAdmin ? (
                        <>Email: <strong className="text-cyan-300">{adminInfo.currentAdmin.email}</strong> • Dept: {adminInfo.currentAdmin.department} • Assigned: {formatSystemDateTime(adminInfo.currentAdmin.assignedAt)}</>
                      ) : (
                        'Main Admin currently maintains direct authority over the Exam Management System.'
                      )}
                    </p>
                  </div>
                </div>

                {isMainAdmin && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAssignModal(true)}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs transition-all cursor-pointer shadow-md"
                    >
                      {adminInfo.currentAdmin ? 'Change Exam Admin' : 'Assign Exam Admin'}
                    </button>
                    {adminInfo.currentAdmin && (
                      <button
                        onClick={handleRemoveExamAdmin}
                        className="px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 font-bold text-xs transition-all cursor-pointer"
                      >
                        Revoke Privileges
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Granted Permissions List */}
              {adminInfo.currentAdmin && (
                <div className="pt-3">
                  <div className="text-[11px] font-bold text-slate-400 mb-2">Granted Permissions:</div>
                  <div className="flex flex-wrap gap-2">
                    {adminInfo.currentAdmin.permissions.map((p) => (
                      <span key={p} className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-[#040b19] border border-cyan-500/20 text-cyan-300">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Danger Zone: Permanently Delete Entire Exam Data Everywhere */}
            {effectiveIsAdmin && (
              <div className="p-5 rounded-2xl bg-[#160b14] border border-red-500/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-black text-red-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span>Clear Entire Exam Management Data (Everywhere)</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Permanently deletes all published exam schedules, room allocations, and exam bulletin notifications across all Student, Faculty, and Admin views.
                  </p>
                </div>
                <button
                  onClick={handleDeleteAllExamData}
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs shadow-lg transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Entire Exam Data</span>
                </button>
              </div>
            )}

            {/* Audit & Activity Logs (Requirement 2 & 9) */}
            <div className="p-5 rounded-2xl bg-[#08152e] border border-cyan-500/20">
              <h3 className="text-sm font-black text-white mb-1">Exam Administration Activity Trail</h3>
              <p className="text-xs text-slate-400 mb-4">Live security audit logs monitoring schedule creation, room allocations, and admin delegations.</p>

              {adminInfo.activityLogs.length === 0 ? (
                <div className="text-xs text-slate-500 py-4">No recent activity logs.</div>
              ) : (
                <div className="space-y-2">
                  {adminInfo.activityLogs.map((log) => (
                    <div key={log.id} className="p-2.5 rounded-xl bg-[#040b19] border border-cyan-500/10 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-cyan-300 mr-2">{log.action}:</span>
                        <span className="text-slate-200">{log.details}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-3">{formatSystemDateTime(log.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            MODAL 1: CREATE / PUBLISH EXAMINATION SCHEDULE (Requirement 3)
        ------------------------------------------------------------- */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fade-in">
            <form onSubmit={handleCreateSchedule} className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-[#07132a] border border-cyan-400/50 shadow-[0_0_50px_rgba(0,242,254,0.3)] text-left overflow-hidden">
              {/* Sticky Top Header (Always Visible) */}
              <div className="flex items-center justify-between p-5 pb-4 border-b border-cyan-500/20 bg-[#07132a] shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white">Publish Examination Schedule</h2>
                    <p className="text-xs text-slate-400">Configure subject info, multi-room seating allocation, and official timetable documents.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Body (Starts from top without hiding any data) */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-red-950/80 border border-red-500 text-red-200 text-xs">
                    {formError}
                  </div>
                )}
                {formSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold">
                    {formSuccess}
                  </div>
                )}

                {/* 1. Subject Information */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">1. Subject &amp; Department Information</div>
                    <span className="text-[10px] text-cyan-400/80 font-mono">Multi-Code &amp; Multi-Branch Support</span>
                  </div>

                  {/* Subject Code Slots (Up to 3 Subject Codes) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Subject Code(s) <span className="text-[10px] text-cyan-400 font-normal">(Optional — enter up to 3 subject codes if applicable)</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <div className="text-[10px] text-slate-400 mb-1 flex items-center justify-between">
                          <span>Subject Code 1</span>
                          <span className="text-slate-500 font-mono text-[9px]">Slot 1</span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. BCS501"
                          value={formSubjectCodes[0]}
                          onChange={(e) => handleSubjectCodeChange(0, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs font-mono uppercase outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 mb-1 flex items-center justify-between">
                          <span>Subject Code 2 (Optional)</span>
                          <span className="text-slate-500 font-mono text-[9px]">Slot 2</span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. BCS502"
                          value={formSubjectCodes[1]}
                          onChange={(e) => handleSubjectCodeChange(1, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/20 hover:border-cyan-500/40 text-white text-xs font-mono uppercase outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 mb-1 flex items-center justify-between">
                          <span>Subject Code 3 (Optional)</span>
                          <span className="text-slate-500 font-mono text-[9px]">Slot 3</span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. BCS503"
                          value={formSubjectCodes[2]}
                          onChange={(e) => handleSubjectCodeChange(2, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/20 hover:border-cyan-500/40 text-white text-xs font-mono uppercase outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                    {formSubjectCodes.filter(c => c && c.trim()).length > 0 && (
                      <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                        <span>Active Subject Codes:</span>
                        <div className="flex flex-wrap gap-1">
                          {formSubjectCodes.filter(c => c && c.trim()).map((code, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-mono font-bold text-[10px] border border-cyan-400/30">
                              {code}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Subject Name & Examination Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Subject Name(s)</label>
                      <input
                        type="text"
                        placeholder="e.g. Computer Networks / Database Management"
                        value={formSubjectName}
                        onChange={(e) => setFormSubjectName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Examination Type</label>
                      <select
                        value={formExamType}
                        onChange={(e) => setFormExamType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      >
                        {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Semester Check Mark Boxes (No auto-selection, user clicks freely) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Semester <span className="text-[10px] text-cyan-400 font-normal">(Click check mark boxes to select or deselect)</span>
                      </label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                        formSemesters.length > 0
                          ? 'text-cyan-300 bg-cyan-950/80 border-cyan-400/40'
                          : 'text-slate-400 bg-slate-900 border-slate-700'
                      }`}>
                        {formSemesters.length > 0 ? `${formSemesters.length} Selected` : 'None Selected'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SEMESTERS.map((sem) => {
                        const isChecked = formSemesters.includes(sem);
                        return (
                          <button
                            key={sem}
                            type="button"
                            onClick={() => toggleSemester(sem)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left cursor-pointer select-none ${
                              isChecked
                                ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                                : 'bg-[#08152e] border-cyan-500/20 text-slate-400 hover:border-cyan-500/40 hover:text-slate-200'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                              isChecked ? 'bg-cyan-400 border-cyan-300 text-black' : 'border-slate-600 bg-slate-900/80'
                            }`}>
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="truncate">{sem}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Department / Branch Check Mark Boxes (No auto-selection, user clicks freely) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Department / Branch <span className="text-[10px] text-cyan-400 font-normal">(Click check mark boxes to select or deselect branches)</span>
                      </label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                        formDepartments.length > 0
                          ? 'text-cyan-300 bg-cyan-950/80 border-cyan-400/40'
                          : 'text-slate-400 bg-slate-900 border-slate-700'
                      }`}>
                        {formDepartments.length > 0 ? `${formDepartments.length} Branches Selected` : 'None Selected'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {DEPARTMENTS.map((dept) => {
                        const isChecked = formDepartments.includes(dept);
                        return (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => toggleDepartment(dept)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left cursor-pointer select-none ${
                              isChecked
                                ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border-cyan-400 text-white shadow-[0_0_14px_rgba(6,182,212,0.25)]'
                                : 'bg-[#08152e] border-cyan-500/20 text-slate-400 hover:border-cyan-500/40 hover:text-slate-200'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                              isChecked ? 'bg-cyan-400 border-cyan-300 text-black' : 'border-slate-600 bg-slate-900/80'
                            }`}>
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="truncate">{dept}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 2. Examination Date & Timing */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">2. Date, Timings & Duration</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Exam Date</label>
                      <input
                        type="date"
                        value={formExamDate}
                        onChange={(e) => setFormExamDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Session</label>
                      <select
                        value={formSession}
                        onChange={(e) => setFormSession(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      >
                        {SESSIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Start Time (AM/PM)</label>
                      <input
                        type="text"
                        placeholder="09:30 AM"
                        value={formStartTime}
                        onChange={(e) => setFormStartTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">End Time (AM/PM)</label>
                      <input
                        type="text"
                        placeholder="12:00 PM"
                        value={formEndTime}
                        onChange={(e) => setFormEndTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Calculated Duration</label>
                      <input
                        type="text"
                        value={formDuration}
                        onChange={(e) => setFormDuration(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-cyan-300 font-bold text-xs outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Special Instructions (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Scientific calculators allowed"
                        value={formInstructions}
                        onChange={(e) => setFormInstructions(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Multi-Room & USN Range Allocation (Requirement 3) */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                        3. Room & Laboratory Allocations (Multiple Rooms)
                      </div>
                      <p className="text-[10px] text-slate-400">Each room has its own USN range. Students will automatically see only their room.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddRoom}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Room
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formRooms.map((room, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-[#08152e] border border-cyan-500/20 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                          <span>Room Allocation #{idx + 1}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewRoomIdx(previewRoomIdx === idx ? null : idx)}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
                                previewRoomIdx === idx
                                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                                  : 'bg-[#040b19] border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10'
                              }`}
                            >
                              <LayoutGrid className="w-3 h-3" />
                              {previewRoomIdx === idx ? 'Hide Diagram' : 'Diagram Preview'}
                            </button>
                            {formRooms.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveRoom(idx)}
                                className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Building Name</label>
                            <input
                              type="text"
                              placeholder="e.g. CSE Block"
                              value={room.buildingName}
                              onChange={(e) => handleRoomChange(idx, 'buildingName', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Room Number</label>
                            <input
                              type="text"
                              placeholder="e.g. Room 101"
                              value={room.roomNumber}
                              onChange={(e) => handleRoomChange(idx, 'roomNumber', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Floor</label>
                            <select
                              value={room.floor}
                              onChange={(e) => handleRoomChange(idx, 'floor', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                            >
                              {FLOORS.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Laboratory Number (Optional)</label>
                            <input
                              type="text"
                              placeholder="e.g. Lab 1"
                              value={room.labNumber}
                              onChange={(e) => handleRoomChange(idx, 'labNumber', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Starting USN</label>
                            <input
                              type="text"
                              placeholder="e.g. 4HG24CS001"
                              value={room.startUsn}
                              onChange={(e) => handleRoomChange(idx, 'startUsn', e.target.value.toUpperCase())}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Ending USN</label>
                            <input
                              type="text"
                              placeholder="e.g. 4HG24CS037"
                              value={room.endUsn}
                              onChange={(e) => handleRoomChange(idx, 'endUsn', e.target.value.toUpperCase())}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase outline-none"
                            />
                          </div>
                        </div>

                        {previewRoomIdx === idx && (
                          <div className="pt-2">
                            <ExamRoomBenchDiagram
                              room={room}
                              schedule={{ department: formDepartments.join(', ') }}
                              compact
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Upload Examination Confirmation Documents (Requirement 4) */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">4. Confirmation Documents (PDF, JPG, PNG)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Document Category</label>
                      <select
                        value={formDocType}
                        onChange={(e) => setFormDocType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      >
                        <option value="Examination Timetable PDF">Examination Timetable PDF</option>
                        <option value="Room Allocation PDF">Room Allocation PDF</option>
                        <option value="Official Examination Notice">Official Examination Notice</option>
                        <option value="Image of Examination Allocation Sheet">Image of Allocation Sheet</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Upload File (Max 15 MB)</label>
                      <label className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-dashed border-cyan-500/40 text-cyan-300 hover:text-white hover:border-cyan-400 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                        <Upload className="w-4 h-4" />
                        <span>{uploadingFile ? 'Uploading...' : formAttachmentName || 'Choose PDF or Image'}</span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Instant Automatic Notification Warning */}
                <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-[11px] text-cyan-200 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span><strong>Automatic Broadcast:</strong> Publishing will immediately send high-priority alerts to all registered students, faculty, and administrators.</span>
                </div>

              </div>

              {/* Sticky Bottom Actions Footer */}
              <div className="p-4 border-t border-cyan-500/20 bg-[#061024] shrink-0 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-lg transition-all cursor-pointer"
                >
                  Publish Schedule & Notify Campus
                </button>
              </div>
            </form>
          </div>
        )}

        {/* -------------------------------------------------------------
            MODAL 2: EDIT SCHEDULE MODAL
        ------------------------------------------------------------- */}
        {showEditModal && editingSchedule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fade-in">
            <form onSubmit={handleUpdateSchedule} className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-[#07132a] border border-cyan-400/50 shadow-[0_0_50px_rgba(0,242,254,0.3)] text-left overflow-hidden">
              {/* Sticky Top Header (Always Visible) */}
              <div className="flex items-center justify-between p-5 pb-4 border-b border-cyan-500/20 bg-[#07132a] shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white">Edit Schedule: {editingSchedule.subjectCode}</h2>
                    <p className="text-xs text-slate-400">Update subject info, allocated rooms, or timetable document.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {formError && <div className="p-3 rounded-xl bg-red-950/80 border border-red-500 text-red-200 text-xs">{formError}</div>}
                {formSuccess && <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold">{formSuccess}</div>}

                {/* 1. Subject Information */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">1. Subject &amp; Department Information</div>
                    <span className="text-[10px] text-cyan-400/80 font-mono">Multi-Code &amp; Multi-Branch Support</span>
                  </div>

                  {/* Subject Code Slots (Up to 3 Subject Codes) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Subject Code(s) <span className="text-[10px] text-cyan-400 font-normal">(Optional — enter up to 3 subject codes if applicable)</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <div className="text-[10px] text-slate-400 mb-1 flex items-center justify-between">
                          <span>Subject Code 1</span>
                          <span className="text-slate-500 font-mono text-[9px]">Slot 1</span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. BCS501"
                          value={formSubjectCodes[0]}
                          onChange={(e) => handleSubjectCodeChange(0, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs font-mono uppercase outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 mb-1 flex items-center justify-between">
                          <span>Subject Code 2 (Optional)</span>
                          <span className="text-slate-500 font-mono text-[9px]">Slot 2</span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. BCS502"
                          value={formSubjectCodes[1]}
                          onChange={(e) => handleSubjectCodeChange(1, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/20 hover:border-cyan-500/40 text-white text-xs font-mono uppercase outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 mb-1 flex items-center justify-between">
                          <span>Subject Code 3 (Optional)</span>
                          <span className="text-slate-500 font-mono text-[9px]">Slot 3</span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. BCS503"
                          value={formSubjectCodes[2]}
                          onChange={(e) => handleSubjectCodeChange(2, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/20 hover:border-cyan-500/40 text-white text-xs font-mono uppercase outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                    {formSubjectCodes.filter(c => c && c.trim()).length > 0 && (
                      <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                        <span>Active Subject Codes:</span>
                        <div className="flex flex-wrap gap-1">
                          {formSubjectCodes.filter(c => c && c.trim()).map((code, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-mono font-bold text-[10px] border border-cyan-400/30">
                              {code}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Subject Name & Examination Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Subject Name(s)</label>
                      <input
                        type="text"
                        placeholder="e.g. Computer Networks / Database Management"
                        value={formSubjectName}
                        onChange={(e) => setFormSubjectName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Examination Type</label>
                      <select
                        value={formExamType}
                        onChange={(e) => setFormExamType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      >
                        {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Semester Check Mark Boxes (No auto-selection, user clicks freely) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Semester <span className="text-[10px] text-cyan-400 font-normal">(Click check mark boxes to select or deselect)</span>
                      </label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                        formSemesters.length > 0
                          ? 'text-cyan-300 bg-cyan-950/80 border-cyan-400/40'
                          : 'text-slate-400 bg-slate-900 border-slate-700'
                      }`}>
                        {formSemesters.length > 0 ? `${formSemesters.length} Selected` : 'None Selected'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SEMESTERS.map((sem) => {
                        const isChecked = formSemesters.includes(sem);
                        return (
                          <button
                            key={sem}
                            type="button"
                            onClick={() => toggleSemester(sem)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left cursor-pointer select-none ${
                              isChecked
                                ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                                : 'bg-[#08152e] border-cyan-500/20 text-slate-400 hover:border-cyan-500/40 hover:text-slate-200'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                              isChecked ? 'bg-cyan-400 border-cyan-300 text-black' : 'border-slate-600 bg-slate-900/80'
                            }`}>
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="truncate">{sem}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Department / Branch Check Mark Boxes (No auto-selection, user clicks freely) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Department / Branch <span className="text-[10px] text-cyan-400 font-normal">(Click check mark boxes to select or deselect branches)</span>
                      </label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                        formDepartments.length > 0
                          ? 'text-cyan-300 bg-cyan-950/80 border-cyan-400/40'
                          : 'text-slate-400 bg-slate-900 border-slate-700'
                      }`}>
                        {formDepartments.length > 0 ? `${formDepartments.length} Branches Selected` : 'None Selected'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {DEPARTMENTS.map((dept) => {
                        const isChecked = formDepartments.includes(dept);
                        return (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => toggleDepartment(dept)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left cursor-pointer select-none ${
                              isChecked
                                ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border-cyan-400 text-white shadow-[0_0_14px_rgba(6,182,212,0.25)]'
                                : 'bg-[#08152e] border-cyan-500/20 text-slate-400 hover:border-cyan-500/40 hover:text-slate-200'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                              isChecked ? 'bg-cyan-400 border-cyan-300 text-black' : 'border-slate-600 bg-slate-900/80'
                            }`}>
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="truncate">{dept}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 2. Date, Timings & Duration */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">2. Date, Timings & Duration</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Exam Date</label>
                      <input
                        type="date"
                        value={formExamDate}
                        onChange={(e) => setFormExamDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Session</label>
                      <select
                        value={formSession}
                        onChange={(e) => setFormSession(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      >
                        {SESSIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Start Time</label>
                      <input
                        type="text"
                        value={formStartTime}
                        onChange={(e) => setFormStartTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">End Time</label>
                      <input
                        type="text"
                        value={formEndTime}
                        onChange={(e) => setFormEndTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Calculated Duration</label>
                      <input
                        type="text"
                        value={formDuration}
                        onChange={(e) => setFormDuration(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-cyan-300 font-bold text-xs outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Special Instructions</label>
                      <input
                        type="text"
                        value={formInstructions}
                        onChange={(e) => setFormInstructions(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Room & Laboratory Allocations */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                        3. Room & Laboratory Allocations (Multiple Rooms)
                      </div>
                      <p className="text-[10px] text-slate-400">Modify room numbers, floors, or USN ranges.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddRoom}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-300 font-bold text-xs transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Room</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formRooms.map((room, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-[#08152e] border border-cyan-500/20 space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-white">
                          <span className="flex items-center gap-1.5 text-cyan-300">
                            <Building2 className="w-3.5 h-3.5" />
                            Room Allocation #{idx + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewRoomIdx(previewRoomIdx === `edit-${idx}` ? null : `edit-${idx}`)}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
                                previewRoomIdx === `edit-${idx}`
                                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                                  : 'bg-[#040b19] border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10'
                              }`}
                            >
                              <LayoutGrid className="w-3 h-3" />
                              {previewRoomIdx === `edit-${idx}` ? 'Hide Diagram' : 'Diagram Preview'}
                            </button>
                            {formRooms.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveRoom(idx)}
                                className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                                title="Remove this room"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Building Block</label>
                            <input
                              type="text"
                              value={room.buildingName}
                              onChange={(e) => handleRoomChange(idx, 'buildingName', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Room / Hall</label>
                            <input
                              type="text"
                              value={room.roomNumber}
                              onChange={(e) => handleRoomChange(idx, 'roomNumber', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Floor</label>
                            <select
                              value={room.floor}
                              onChange={(e) => handleRoomChange(idx, 'floor', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                            >
                              {FLOORS.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Starting USN</label>
                            <input
                              type="text"
                              value={room.startUsn}
                              onChange={(e) => handleRoomChange(idx, 'startUsn', e.target.value.toUpperCase())}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-0.5">Ending USN</label>
                            <input
                              type="text"
                              value={room.endUsn}
                              onChange={(e) => handleRoomChange(idx, 'endUsn', e.target.value.toUpperCase())}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase outline-none"
                            />
                          </div>
                        </div>

                        {previewRoomIdx === `edit-${idx}` && (
                          <div className="pt-2">
                            <ExamRoomBenchDiagram
                              room={room}
                              schedule={{ department: formDepartments.join(', ') }}
                              compact
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Confirmation Documents & Images */}
                <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">4. Update Confirmation Document / Photo</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Document Category</label>
                      <select
                        value={formDocType}
                        onChange={(e) => setFormDocType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                      >
                        <option value="Examination Timetable PDF">Examination Timetable PDF</option>
                        <option value="Room Allocation PDF">Room Allocation PDF</option>
                        <option value="Official Examination Notice">Official Examination Notice</option>
                        <option value="Image of Examination Allocation Sheet">Image of Allocation Sheet</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Upload New File or Photo (Optional)</label>
                      <label className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-dashed border-cyan-500/40 text-cyan-300 hover:text-white hover:border-cyan-400 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                        <Upload className="w-4 h-4" />
                        <span>{uploadingFile ? 'Uploading...' : formAttachmentName || 'Choose New PDF or Photo'}</span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

              </div>

              {/* Sticky Bottom Actions Footer */}
              <div className="p-4 border-t border-cyan-500/20 bg-[#061024] shrink-0 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs shadow-md transition-all cursor-pointer"
                >
                  Save Changes & Broadcast Updates
                </button>
              </div>
            </form>
          </div>
        )}

        {/* -------------------------------------------------------------
            MODAL 2B: POST OFFICIAL EXAM NOTICE / CIRCULAR (Allotted Admin)
        ------------------------------------------------------------- */}
        {showAnnounceModal && (isAssignedExamAdmin || isMainAdmin) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-lg p-6 rounded-3xl bg-[#07132a] border border-cyan-500/50 shadow-[0_0_50px_rgba(0,242,254,0.3)] text-left space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20">
                <div className="flex items-center gap-2.5">
                  <Megaphone className="w-6 h-6 text-cyan-400" />
                  <div>
                    <h2 className="text-base font-black text-white">Post Official Exam Notice</h2>
                    <p className="text-[11px] text-slate-400">Broadcast circular to all students and faculty across Campus 360.</p>
                  </div>
                </div>
                <button onClick={() => setShowAnnounceModal(false)} className="text-slate-400 hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {announceError && <div className="p-3 rounded-xl bg-red-950/80 border border-red-500 text-red-200 text-xs">{announceError}</div>}
              {announceSuccess && <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold">{announceSuccess}</div>}

              {/* Quick Template Fill Buttons */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Notice Templates</label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAnnounceTitle('VTU SEE Examination Hall Ticket Verification');
                      setAnnounceMessage('All students are strictly instructed to bring their official VTU Hall Ticket and College ID Card. Entry into examination halls closes 15 minutes before exam commencement.');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/30 text-cyan-300 text-[10px] transition-all"
                  >
                    + Hall Ticket Circular
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnounceTitle('Approved Scientific Calculators & Material Notice');
                      setAnnounceMessage('Subject: BCS501 – Computer Networks\nInstructions: Non-programmable calculators only (fx-82, fx-991 series). Digital smart watches and mobile phones strictly prohibited.');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/30 text-cyan-300 text-[10px] transition-all"
                  >
                    + Permitted Materials
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnounceTitle('Urgent Seating & Room Allotment Advisory');
                      setAnnounceMessage('All candidates must check their designated room allocation 30 minutes before session commencement. Use the Campus Navigation tab to reach your assigned classroom.');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/30 text-cyan-300 text-[10px] transition-all"
                  >
                    + Seating Advisory
                  </button>
                </div>
              </div>

              <form onSubmit={handlePostAnnouncement} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Notice Headline / Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., VTU Semester End Examination Guidelines"
                    value={announceTitle}
                    onChange={(e) => setAnnounceTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Notice Details & Instructions</label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Enter notice details. Key-value lines such as 'Room: Room 101' or 'Date: 26 Nov 2026' will format as badges."
                    value={announceMessage}
                    onChange={(e) => setAnnounceMessage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-cyan-400 font-mono resize-y"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Attach Circular Image / Timetable Photo / PDF Document (Optional)
                  </label>
                  <label className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-dashed border-cyan-500/40 text-cyan-300 hover:text-white hover:border-cyan-400 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingAnnounceDoc ? 'Uploading...' : announceAttachmentName || 'Choose Circular Photo (PNG/JPG) or PDF'}</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp"
                      onChange={handleAnnounceFileUpload}
                      className="hidden"
                    />
                  </label>
                  {announceAttachmentName && (
                    <div className="flex items-center justify-between text-[11px] text-emerald-400 mt-1 px-1">
                      <span>Attached: {announceAttachmentName}</span>
                      <button
                        type="button"
                        onClick={() => { setAnnounceAttachmentUrl(''); setAnnounceAttachmentName(''); }}
                        className="text-rose-400 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/20 text-[11px] text-cyan-200 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    Authorized Faculty Broadcast:
                  </div>
                  <p className="text-[10px] text-slate-300">
                    Broadcasting as: <strong className="text-white">{adminInfo.currentAdmin?.name || currentUser?.name || 'Allotted Exam Administrator'}</strong>. This notice will be visible in the students' Exam News feed and top notification bell.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowAnnounceModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={announceLoading}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>{announceLoading ? 'Broadcasting...' : 'Publish Announcement'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            MODAL 3: MAIN ADMIN ASSIGN EXAM ADMIN (Requirement 2)
        ------------------------------------------------------------- */}
        {showAssignModal && isMainAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-md p-6 rounded-3xl bg-[#07132a] border border-amber-400/50 shadow-[0_0_50px_rgba(245,158,11,0.3)] text-left space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-6 h-6 text-amber-400" />
                  <div>
                    <h2 className="text-base font-black text-white">Assign Exam Admin</h2>
                    <p className="text-[11px] text-slate-400">Designate a faculty member with official exam admin powers.</p>
                  </div>
                </div>
                <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {assignError && <div className="p-3 rounded-xl bg-red-950/80 border border-red-500 text-red-200 text-xs">{assignError}</div>}
              {assignSuccess && <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold">{assignSuccess}</div>}

              <form onSubmit={handleAssignExamAdmin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Select Faculty / Administrator</label>
                  <select
                    value={assignUserId}
                    onChange={(e) => setAssignUserId(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-amber-400"
                  >
                    <option value="">-- Choose Registered Faculty --</option>
                    {adminInfo.eligibleUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email}) — {u.department || u.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/20 text-[11px] text-amber-200 space-y-1">
                  <div className="font-bold">Role-Based Privileges Granted:</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-amber-300/90">
                    <li>Publish, edit, and cancel examination schedules</li>
                    <li>Allocate classrooms, laboratories, and USN ranges</li>
                    <li>Upload official timetable and room allotment documents</li>
                    <li>Broadcast high-priority alerts to students and faculty</li>
                  </ul>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowAssignModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs shadow-md">
                    Confirm Designation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: EXAM ROOM BENCH & SEATING DIAGRAM */}
        {diagramModalData && (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setDiagramModalData(null)}
          >
            <div
              className="w-full max-w-2xl bg-[#0b1936] border border-cyan-400/40 rounded-2xl shadow-2xl overflow-hidden my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 bg-[#061024] border-b border-cyan-500/20 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-cyan-400 shrink-0" />
                    <h3 className="text-sm font-black text-white truncate">
                      {diagramModalData.room?.roomNumber || 'Exam Hall'} Seating & Bench Layout
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {diagramModalData.schedule?.subjectCode ? `${diagramModalData.schedule.subjectCode} • ` : ''}
                    {diagramModalData.schedule?.subjectName || 'Examination Seating Plan'}
                    {diagramModalData.room?.buildingName ? ` • ${diagramModalData.room.buildingName}` : ''}
                    {diagramModalData.room?.floor ? ` (${diagramModalData.room.floor})` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDiagramModalData(null)}
                  className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                  title="Close Diagram"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-5 max-h-[78vh] overflow-y-auto">
                <ExamRoomBenchDiagram
                  room={diagramModalData.room}
                  schedule={diagramModalData.schedule}
                  studentUsn={studentUsn}
                />
              </div>

              <div className="px-5 py-3 bg-[#061024] border-t border-cyan-500/20 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const { room, schedule } = diagramModalData;
                    setDiagramModalData(null);
                    handleFindExamRoom(room, schedule);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Find Room on Campus Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDiagramModalData(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: UPLOAD CLASS TIMETABLE PDF (ALLOTTED ADMIN / MAIN ADMIN) */}
        {showClassTimetableModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
            onClick={() => setShowClassTimetableModal(false)}
          >
            <form
              onSubmit={handleCreateClassTimetable}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl bg-[#07132a] border border-emerald-400/50 shadow-[0_0_50px_rgba(16,185,129,0.25)] p-6 space-y-4 text-left my-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-white">Upload Class Timetable PDF</h2>
                    <p className="text-[11px] text-slate-400">
                      Students filter by <strong>Branch Name</strong> and <strong>Current Semester</strong> to view and download this PDF.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowClassTimetableModal(false)}
                  className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {ctError && (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs">{ctError}</div>
              )}
              {ctSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs">{ctSuccess}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Branch Name</label>
                  <select
                    value={ctDepartment}
                    onChange={(e) => setCtDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  >
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Current Semester</label>
                  <select
                    value={ctSemester}
                    onChange={(e) => setCtSemester(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  >
                    {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Timetable Title (Optional)</label>
                  <input
                    type="text"
                    value={ctTitle}
                    onChange={(e) => setCtTitle(e.target.value)}
                    placeholder={`e.g. ${ctSemester} ${ctDepartment.split('&')[0].trim()} Timetable`}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Section / Batch (Optional)</label>
                  <input
                    type="text"
                    value={ctSection}
                    onChange={(e) => setCtSection(e.target.value)}
                    placeholder="e.g. Section A, All Sections"
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Academic Year (Optional)</label>
                  <input
                    type="text"
                    value={ctAcademicYear}
                    onChange={(e) => setCtAcademicYear(e.target.value)}
                    placeholder="e.g. 2026-2027"
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Classroom / Hall (Optional)</label>
                  <input
                    type="text"
                    value={ctClassRoom}
                    onChange={(e) => setCtClassRoom(e.target.value)}
                    placeholder="e.g. CSE Block Room 204"
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Effective From Date (Optional)</label>
                  <input
                    type="date"
                    value={ctEffectiveFrom}
                    onChange={(e) => setCtEffectiveFrom(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Additional Notes / Credentials (Optional)</label>
                  <input
                    type="text"
                    value={ctNotes}
                    onChange={(e) => setCtNotes(e.target.value)}
                    placeholder="e.g. Class Advisor / HOD Approved"
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#040b19] border border-emerald-500/30 space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Select Class Timetable PDF File (Max 15 MB)
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#08152e] border border-dashed border-emerald-400/50 hover:bg-emerald-500/10 text-emerald-200 text-xs font-bold cursor-pointer transition-all">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span>
                    {ctUploadingFile
                      ? 'Uploading file...'
                      : ctAttachmentName
                        ? `Uploaded: ${ctAttachmentName}`
                        : 'Click to Upload Timetable PDF (PDF, PNG, JPG)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    onChange={handleClassTimetableFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClassTimetableModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={ctSubmitting || ctUploadingFile || !ctAttachmentUrl}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-black font-black text-xs shadow-lg disabled:opacity-50 cursor-pointer"
                >
                  {ctSubmitting ? 'Publishing...' : 'Publish Class Timetable PDF'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL: PDF & DOCUMENT PREVIEW / DOWNLOAD */}
        {previewDoc && (
          <div
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPreviewDoc(null)}
          >
            <div
              className="w-full max-w-4xl h-[86vh] bg-[#0b1936] border border-cyan-400/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 bg-[#061024] border-b border-cyan-500/20 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                  <h3 className="text-sm font-black text-white truncate">{previewDoc.title}</h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={previewDoc.downloadUrl || previewDoc.url}
                    download={previewDoc.name || 'Timetable.pdf'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(null)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 bg-[#040b19] p-2 overflow-hidden flex items-center justify-center">
                {/\.(png|jpg|jpeg|webp)$/i.test(previewDoc.name || previewDoc.url || '') ? (
                  <img
                    src={previewDoc.url}
                    alt={previewDoc.title}
                    className="max-w-full max-h-full object-contain rounded-xl"
                  />
                ) : (
                  <iframe
                    src={previewDoc.url}
                    title={previewDoc.title}
                    className="w-full h-full rounded-xl border border-cyan-500/20 bg-white"
                  />
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

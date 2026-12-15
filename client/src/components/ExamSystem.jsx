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
  FileSpreadsheet,
  HelpCircle
} from 'lucide-react';
import { formatSystemDate, formatSystemDateTime, formatSystemTime } from '../utils/dateTime';
import { markNotificationsRead } from '../utils/notifications';
import { ALL_BLUEPRINT_LOCATIONS } from './CampusNavigation';
import ExamRoomBenchDiagram from './ExamRoomBenchDiagram';
import ExamScheduleModal from './ExamScheduleModal';
import ExamSeatingSheetModal, { triggerCsvDownload } from './ExamSeatingSheetModal';
import { triggerPdfDownload } from '../utils/examPdfGenerator';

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
const SESSIONS = ['Morning', 'Afternoon', 'Evening'];
const EXAM_TYPES = ['Semester End Exam (SEE)', 'Internal Assessment (IA)', 'Practical / Laboratory Exam'];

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

  // Student USN Detection (auto-detected from session, or manually typed)
  const autoUsn = currentUser?.usn || currentUser?.usnOrId || currentUser?.usn_or_emp_id || (role === 'student' ? '4HG24CS015' : '');
  const [studentUsn, setStudentUsn] = useState(autoUsn);

  // Active View Tabs: 'my-room', 'notifications', 'admin-panel'
  const [activeTab, setActiveTab] = useState(() => (autoUsn ? 'my-room' : 'notifications'));
  const [tabTouched, setTabTouched] = useState(false);

  const selectTab = (tab) => {
    setTabTouched(true);
    setActiveTab(tab);
  };

  useEffect(() => {
    if (!studentUsn && activeTab === 'my-room') {
      setActiveTab('notifications');
    }
  }, [studentUsn, activeTab]);

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [diagramModalData, setDiagramModalData] = useState(null);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [seatingSheetSchedule, setSeatingSheetSchedule] = useState(null);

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

  // Separate Upload & Broadcast AI-Generated PDF Modal State (Step 2 for Allotted Admin)
  const [showBroadcastPdfModal, setShowBroadcastPdfModal] = useState(false);
  const [broadcastScheduleId, setBroadcastScheduleId] = useState('');
  const [broadcastPdfTitle, setBroadcastPdfTitle] = useState('');
  const [broadcastPdfMessage, setBroadcastPdfMessage] = useState('');
  const [broadcastPdfFileUrl, setBroadcastPdfFileUrl] = useState('');
  const [broadcastPdfFileName, setBroadcastPdfFileName] = useState('');
  const [uploadingBroadcastPdf, setUploadingBroadcastPdf] = useState(false);
  const [sendingBroadcastPdf, setSendingBroadcastPdf] = useState(false);
  const [broadcastPdfError, setBroadcastPdfError] = useState('');
  const [broadcastPdfSuccess, setBroadcastPdfSuccess] = useState('');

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

  useEffect(() => {
    if (!autoUsn && !tabTouched && effectiveIsAdmin) {
      setActiveTab('admin-panel');
    }
  }, [autoUsn, tabTouched, effectiveIsAdmin]);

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

  useEffect(() => {
    fetchSchedules();
    fetchAdminAndNotifications();
  }, [studentUsn]);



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
        setNotifications([]);
        setUnreadCount(0);
        fetchSchedules();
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

  // Open Step 2: Separate Upload Downloaded AI PDF & Send to All Registered Persons Modal
  const openBroadcastPdfModal = (schedule = null) => {
    setBroadcastPdfError('');
    setBroadcastPdfSuccess('');
    setBroadcastPdfFileUrl('');
    setBroadcastPdfFileName('');
    if (schedule && schedule.id && schedule.id !== 'preview') {
      setBroadcastScheduleId(String(schedule.id));
      setBroadcastPdfTitle(`OFFICIAL AI SEATING ALLOCATION PDF — ${schedule.subjectCode || 'EXAM'}`);
      setBroadcastPdfMessage(
        `Please find attached the official AI-generated examination hall seating sheet for ${schedule.subjectCode || ''} (${schedule.subjectName || ''}). Check your Desk # and Room using the attached PDF.`
      );
    } else {
      setBroadcastScheduleId('');
      setBroadcastPdfTitle('OFFICIAL AI SEATING ALLOCATION PDF');
      setBroadcastPdfMessage(
        'Please find attached the official examination hall & bench seating allocation PDF verified by the Allotted Exam Administrator.'
      );
    }
    setShowBroadcastPdfModal(true);
  };

  const handleBroadcastPdfFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setBroadcastPdfError('Uploaded PDF file size must be less than 15 MB.');
      return;
    }
    setUploadingBroadcastPdf(true);
    setBroadcastPdfError('');
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const res = await fetch('/api/exams/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            fileData: reader.result,
            documentType: 'AI-Generated Official Seating PDF'
          })
        });
        const data = await res.json();
        if (data.success) {
          setBroadcastPdfFileUrl(data.url);
          setBroadcastPdfFileName(data.filename);
        } else {
          setBroadcastPdfError(data.message || 'PDF upload failed.');
        }
        setUploadingBroadcastPdf(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setBroadcastPdfError('Failed to read selected PDF: ' + err.message);
      setUploadingBroadcastPdf(false);
    }
  };

  const handleSendBroadcastPdf = async (e) => {
    e.preventDefault();
    if (!broadcastPdfFileUrl) {
      setBroadcastPdfError('Please select and upload the downloaded AI-generated PDF file first.');
      return;
    }
    setSendingBroadcastPdf(true);
    setBroadcastPdfError('');
    setBroadcastPdfSuccess('');
    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch('/api/exams/broadcast-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          scheduleId: broadcastScheduleId ? Number(broadcastScheduleId) : null,
          attachmentUrl: broadcastPdfFileUrl,
          attachmentName: broadcastPdfFileName,
          title: broadcastPdfTitle.trim(),
          message: broadcastPdfMessage.trim(),
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorName: currentUser?.name || 'Allotted Exam Administrator',
          creatorId: currentUser?.id
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBroadcastPdfError(data.message || 'Failed to broadcast PDF to registered users.');
        return;
      }
      setBroadcastPdfSuccess(
        `Uploaded PDF sent successfully to ${data.count || 'all'} registered students, faculty & administrators!`
      );
      fetchSchedules();
      fetchAdminAndNotifications();
      setTimeout(() => {
        setShowBroadcastPdfModal(false);
        setBroadcastPdfSuccess('');
      }, 1400);
    } catch (err) {
      setBroadcastPdfError('Network error sending PDF: ' + err.message);
    } finally {
      setSendingBroadcastPdf(false);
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
        {fileUrl && (() => {
          const urls = getExamFileUrls(fileUrl, fileName);
          return (
            <div className="p-3 rounded-xl bg-[#040b19] border border-cyan-500/30 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-white">{fileName || 'Official Circular Document'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc({
                      title: fileName || 'Official Exam PDF Document',
                      url: urls.viewUrl,
                      downloadUrl: urls.downloadUrl,
                      name: fileName
                    })}
                    className="px-2.5 py-1.5 rounded-lg bg-[#08152e] border border-cyan-500/30 text-cyan-300 text-xs font-bold hover:border-cyan-400 transition-all cursor-pointer"
                  >
                    View
                  </button>
                  <a
                    href={urls.downloadUrl}
                    download={fileName || 'Official_Exam_Document.pdf'}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black text-xs font-bold hover:bg-cyan-400 transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
              {isImage && (
                <div className="rounded-lg overflow-hidden border border-cyan-500/20 max-w-sm mt-2">
                  <img src={urls.viewUrl} alt={fileName || 'Circular Attachment'} className="w-full h-auto object-cover" />
                </div>
              )}
            </div>
          );
        })()}
      </div>
    );
  };

  // "Find My Examination Room" Integration with Campus Indoor Navigation
  const handleFindExamRoom = (room, schedule) => {
    if (!onNavigate) return;
    const nodeCode = (room.blueprintNodeCode || '').trim().toUpperCase();
    const roomStr = (room.roomNumber || '').trim().toLowerCase();
    const labStr = (room.labNumber || '').trim().toLowerCase();

    const matchedLoc = ALL_BLUEPRINT_LOCATIONS.find((loc) =>
      (nodeCode && (loc.node_code || '').toUpperCase() === nodeCode) ||
      (roomStr && (
        (loc.name || '').toLowerCase() === roomStr ||
        (loc.room_number || '').toLowerCase() === roomStr
      ))
    );

    let destinationId = matchedLoc?.node_code || nodeCode || room.roomNumber || 'GF_CSE_LAB_1';
    if (!matchedLoc && !nodeCode) {
      if (roomStr.includes('201')) destinationId = 'ff-room-201';
      else if (roomStr.includes('204')) destinationId = 'gf-room-204';
      else if (labStr.includes('lab 1') || roomStr.includes('lab 1')) destinationId = 'gf-cse-lab-1';
      else if (labStr.includes('lab 2') || roomStr.includes('lab 2')) destinationId = 'gf-cse-lab-2';
      else if (roomStr.includes('library')) destinationId = 'gf-library';
    }

    onNavigate('navigation', {
      destinationId,
      roomName: room.roomNumber,
      building: room.buildingName,
      floor: room.floor,
      subject: `${schedule.subjectCode} - ${schedule.subjectName}`
    });
  };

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
                Government Engineering College, Mosalehosahalli • Exam Schedules, Room Allocations &amp; Indoor Navigation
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
              onClick={() => selectTab('notifications')}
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

            {/* Exam Admin: Publish Exam Schedule Button */}
            {effectiveIsAdmin && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-[0_0_20px_rgba(0,242,254,0.4)] transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Exam Schedule</span>
              </button>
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
                    selectTab('my-room');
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
                onClick={() => selectTab(studentUsn ? 'my-room' : 'notifications')}
                className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold transition-all cursor-pointer"
              >
                {studentUsn ? 'View My Room' : 'View Announcements'}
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
                        <span>{room.studentSubjectCode || s.subjectCode}</span>
                        <span className="text-slate-300">{s.dateDisplay} ({s.session})</span>
                      </div>
                      <div className="text-xs font-black text-white line-clamp-1">{room.studentSubjectName || s.subjectName}</div>
                      <div className="text-[11px] text-slate-300 flex items-center gap-1.5 mt-1 font-medium">
                        <Clock className="w-3 h-3 text-cyan-300" />
                        <span>{s.startTime} – {s.endTime}</span>
                        <span>•</span>
                        <span>{s.duration}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-emerald-500/20 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] text-slate-400 font-semibold uppercase">Assigned Room:</div>
                        <div className="text-xs font-black text-emerald-200">{room.roomNumber} ({room.floor})</div>
                        {room.studentSeat ? (
                          <div className="text-[10px] text-cyan-300 font-semibold">
                            Desk #{room.studentSeat.deskNo} • {room.studentSeat.side}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400">{room.buildingName} • Range: {room.usnRange}</div>
                        )}
                      </div>
                      <button
                        onClick={() => handleFindExamRoom(room, s)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs flex items-center gap-1 shadow-md cursor-pointer transition-all shrink-0"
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
            NAVIGATION TABS (My Room, Announcements, Admin Center)
        ------------------------------------------------------------- */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-cyan-500/20">
          <div className="flex items-center gap-2">
            {studentUsn && (
              <button
                onClick={() => selectTab('my-room')}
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
              onClick={() => selectTab('notifications')}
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
                onClick={() => selectTab('admin-panel')}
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
            <span>Print Schedule</span>
          </button>
        </div>

        {/* -------------------------------------------------------------
            TAB 1: MY ALLOCATED ROOM (Personalized Student View)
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
                <p className="text-slate-500 text-[11px]">Please verify your USN above.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studentAllocatedExams.map(s => {
                  const room = s.studentAllocatedRoom;
                  return (
                    <div key={s.id} className="p-5 rounded-2xl bg-gradient-to-br from-[#081b38] to-[#051326] border border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold text-emerald-300 mb-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 font-mono">{room.studentSubjectCode || s.subjectCode}</span>
                          <span className="text-slate-300">{s.dateDisplay} ({s.session})</span>
                        </div>
                        <h3 className="text-base font-black text-white">{room.studentSubjectName || s.subjectName}</h3>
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
                            <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Your Hall &amp; Desk:</div>
                            <div className="text-sm font-black text-white">{room.roomNumber} ({room.floor})</div>
                            <div className="text-xs text-slate-400">
                              {room.buildingName}
                            </div>
                            {room.studentSeat && (
                              <div className="text-xs font-bold text-emerald-300 mt-1">
                                Desk #{room.studentSeat.deskNo} • {room.studentSeat.side} ({room.studentSeat.branch})
                              </div>
                            )}
                            <div className="text-[11px] font-mono text-cyan-300 mt-0.5">
                              {Array.isArray(room.branchUsnRanges) && room.branchUsnRanges.length > 0
                                ? room.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay}`).join(' | ')
                                : `Allocation Range: ${room.usnRange}`}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {s.attachmentUrl && (() => {
                              const urls = getExamFileUrls(s.attachmentUrl, s.attachmentName);
                              return (
                                <button
                                  type="button"
                                  onClick={() => setPreviewDoc({
                                    title: `${s.subjectCode} - Official Seating PDF`,
                                    url: urls.viewUrl,
                                    downloadUrl: urls.downloadUrl,
                                    name: s.attachmentName
                                  })}
                                  className="px-3 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                                >
                                  <FileText className="w-4 h-4" />
                                  <span>Official PDF</span>
                                </button>
                              );
                            })()}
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

            {/* Published Exam Schedules & AI Seating Sheets (Allotted Exam Admin Control Center) */}
            <div className="p-5 rounded-2xl bg-[#08152e] border border-cyan-500/25 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cyan-500/20">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Published Exam Schedules &amp; AI Seating Sheets ({schedules.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Step 1: Let AI generate CSV &amp; Official PDF sheets for download. Step 2: Separately upload the verified PDF to send it to all registered users.
                  </p>
                </div>
                {effectiveIsAdmin && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openBroadcastPdfModal(schedules[0] || null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs shadow-md cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload AI PDF &amp; Send to All Users</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Publish Exam Schedule</span>
                    </button>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="text-xs text-slate-400 py-6 text-center">Loading published examination schedules...</div>
              ) : schedules.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#040b19] border border-cyan-500/15 text-center space-y-3">
                  <Calendar className="w-8 h-8 text-cyan-400/50 mx-auto" />
                  <div className="text-xs text-slate-300 font-semibold">No examination schedules published yet.</div>
                  {effectiveIsAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-bold text-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create First AI Seating Schedule</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {schedules.map((s) => {
                    const fileUrls = getExamFileUrls(s.attachmentUrl, s.attachmentName);
                    const totalSeated = (s.roomAllocations || []).reduce((sum, r) => sum + (Number(r.capacity) || 0), 0);
                    return (
                      <div
                        key={s.id}
                        className={`p-4 rounded-2xl border space-y-3 ${
                          s.status === 'cancelled'
                            ? 'bg-[#160b10] border-red-500/30'
                            : 'bg-[#040b19] border-cyan-500/25'
                        }`}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-mono font-black text-xs">
                                {s.subjectCode || 'EXAM'}
                              </span>
                              <span className="text-sm font-black text-white">{s.subjectName}</span>
                              {s.scheme && (
                                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[10px] font-bold">
                                  {s.scheme} Scheme
                                </span>
                              )}
                              {s.examMode && (
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  s.examMode === 'Arrears'
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                                }`}>
                                  {s.examMode}
                                </span>
                              )}
                              {s.status === 'cancelled' && (
                                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-400/30 text-[10px] font-black uppercase">
                                  Cancelled
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
                              <span><strong className="text-cyan-300">{s.dateDisplay}</strong> ({s.session})</span>
                              <span>•</span>
                              <span>{s.startTime} – {s.endTime} ({s.duration})</span>
                              <span>•</span>
                              <span>Sem: <strong className="text-white">{s.semester || 'All'}</strong></span>
                              {s.sections && (
                                <>
                                  <span>•</span>
                                  <span>Sec: <strong className="text-white">{s.sections}</strong></span>
                                </>
                              )}
                              <span>•</span>
                              <span>{(s.roomAllocations || []).length} Halls • <strong className="text-emerald-300">{totalSeated} Seated</strong></span>
                            </div>

                            {Array.isArray(s.branchConfigs) && s.branchConfigs.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                {s.branchConfigs.map((bc, bi) => (
                                  <span key={bi} className="px-2 py-0.5 rounded bg-[#08152e] border border-cyan-500/20 text-[10px] font-mono text-slate-200">
                                    {bc.shortCode}{bc.branchSubjectCode ? ` (${bc.branchSubjectCode}${bc.branchSubjectName ? ` - ${bc.branchSubjectName}` : ''})` : ''}: {bc.studentCount} students ({bc.startUsn || 'Custom'}){bc.benchSide && bc.benchSide !== 'auto' ? ` [${bc.benchSide.toUpperCase()}]` : ''}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => triggerPdfDownload(s, { includeBenchDiagrams: true })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-[11px] cursor-pointer"
                              title="Generate & Download AI Official PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download AI PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => triggerCsvDownload(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[11px] cursor-pointer"
                              title="Download AI Seating CSV"
                            >
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                              <span>Download CSV</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSeatingSheetSchedule(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#08152e] hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-200 font-bold text-[11px] cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Sheet</span>
                            </button>
                            {effectiveIsAdmin && (
                              <button
                                type="button"
                                onClick={() => openBroadcastPdfModal(s)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/50 text-amber-200 font-black text-[11px] cursor-pointer"
                                title="Separately upload downloaded AI PDF to send to all registered persons"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload &amp; Send PDF</span>
                              </button>
                            )}
                            {s.attachmentUrl && (
                              <button
                                type="button"
                                onClick={() => setPreviewDoc({
                                  title: `${s.subjectCode} - ${s.documentType || 'Sent PDF'}`,
                                  url: fileUrls.viewUrl,
                                  downloadUrl: fileUrls.downloadUrl,
                                  name: s.attachmentName
                                })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#08152e] border border-emerald-500/30 text-emerald-300 font-bold text-[11px] cursor-pointer"
                              >
                                <FileCheck className="w-3.5 h-3.5" />
                                <span>Sent PDF</span>
                              </button>
                            )}
                            {effectiveIsAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(s)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-bold text-[11px] cursor-pointer"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                {s.status !== 'cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() => handleCancelSchedule(s.id, s.subjectCode)}
                                    className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-bold text-[11px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSchedule(s.id, s.subjectCode)}
                                  className="p-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/30 border border-red-500/30 text-red-300 cursor-pointer"
                                  title="Delete Schedule"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {Array.isArray(s.roomAllocations) && s.roomAllocations.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-cyan-500/15">
                            {s.roomAllocations.map((room, rIdx) => (
                              <div key={room.id || rIdx} className="p-3 rounded-xl bg-[#08152e] border border-cyan-500/20 flex flex-col justify-between gap-2">
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-black text-white">{room.roomNumber}</span>
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/25 font-bold">
                                      {room.desksCount || 20} Desks • {room.capacity || 0} Seats
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    {room.floor}
                                  </div>
                                  <div className="text-[10px] font-mono text-cyan-300 mt-1 break-all">
                                    {Array.isArray(room.branchUsnRanges) && room.branchUsnRanges.length > 0
                                      ? room.branchUsnRanges.map((b) => `${b.branch}: ${b.rangeDisplay}`).join(' | ')
                                      : room.usnRange}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setDiagramModalData({ room, schedule: s })}
                                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-bold text-[10px] cursor-pointer"
                                  >
                                    <LayoutGrid className="w-3 h-3" />
                                    <span>Diagram</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleFindExamRoom(room, s)}
                                    className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-300 font-bold text-[10px] cursor-pointer"
                                  >
                                    <Compass className="w-3 h-3" />
                                    <span>Find</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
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
            MODAL 1 & 2: CREATE / EDIT EXAMINATION SCHEDULE + AI SEATING ENGINE
        ------------------------------------------------------------- */}
        {showCreateModal && (
          <ExamScheduleModal
            mode="create"
            currentUser={currentUser}
            eligibleUsers={adminInfo.eligibleUsers}
            departments={DEPARTMENTS}
            semesters={SEMESTERS}
            sessions={SESSIONS}
            examTypes={EXAM_TYPES}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              fetchSchedules();
              fetchAdminAndNotifications();
            }}
            onProceedToUploadPdf={(savedSched) => {
              setShowCreateModal(false);
              openBroadcastPdfModal(savedSched);
            }}
          />
        )}

        {editingSchedule && (
          <ExamScheduleModal
            mode="edit"
            initialSchedule={editingSchedule}
            currentUser={currentUser}
            eligibleUsers={adminInfo.eligibleUsers}
            departments={DEPARTMENTS}
            semesters={SEMESTERS}
            sessions={SESSIONS}
            examTypes={EXAM_TYPES}
            onClose={() => setEditingSchedule(null)}
            onSuccess={() => {
              fetchSchedules();
              fetchAdminAndNotifications();
            }}
            onProceedToUploadPdf={(savedSched) => {
              setEditingSchedule(null);
              openBroadcastPdfModal(savedSched);
            }}
          />
        )}

        {seatingSheetSchedule && (
          <ExamSeatingSheetModal
            schedule={seatingSheetSchedule}
            onClose={() => setSeatingSheetSchedule(null)}
          />
        )}

        {/* -------------------------------------------------------------
            MODAL 2A: SEPARATE UPLOAD OF DOWNLOADED AI PDF TO ALL REGISTERED USERS
        ------------------------------------------------------------- */}
        {showBroadcastPdfModal && effectiveIsAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-lg p-6 rounded-3xl bg-[#07132a] border border-amber-400/50 shadow-[0_0_50px_rgba(245,158,11,0.25)] text-left space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-white">Upload AI-Generated PDF &amp; Send to All</h2>
                    <p className="text-[11px] text-slate-400">
                      Step 2: Separately upload your downloaded AI seating PDF to broadcast it to all registered students &amp; faculty.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBroadcastPdfModal(false)}
                  className="text-slate-400 hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {broadcastPdfError && (
                <div className="p-3 rounded-xl bg-red-950/80 border border-red-500 text-red-200 text-xs">
                  {broadcastPdfError}
                </div>
              )}
              {broadcastPdfSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold">
                  {broadcastPdfSuccess}
                </div>
              )}

              <form onSubmit={handleSendBroadcastPdf} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Link to Published Exam Schedule (Optional)</label>
                  <select
                    value={broadcastScheduleId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBroadcastScheduleId(val);
                      const picked = schedules.find((item) => String(item.id) === val);
                      if (picked) {
                        setBroadcastPdfTitle(`OFFICIAL AI SEATING ALLOCATION PDF — ${picked.subjectCode}`);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-amber-400"
                  >
                    <option value="">-- General Broadcast (All Registered Users) --</option>
                    {schedules.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.subjectCode} — {s.subjectName} ({s.dateDisplay})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Select Downloaded AI Seating PDF File *
                  </label>
                  <label className="w-full px-3 py-3 rounded-xl bg-[#08152e] border border-dashed border-amber-400/50 text-amber-200 hover:text-white hover:border-amber-300 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                    <Upload className="w-4 h-4 text-amber-300" />
                    <span>
                      {uploadingBroadcastPdf
                        ? 'Uploading PDF...'
                        : broadcastPdfFileName || 'Choose Downloaded AI PDF (.pdf)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp"
                      onChange={handleBroadcastPdfFileUpload}
                      className="hidden"
                    />
                  </label>
                  {broadcastPdfFileName && (
                    <div className="mt-1.5 text-[11px] text-emerald-300 font-semibold flex items-center justify-between px-1">
                      <span>Ready to send: {broadcastPdfFileName}</span>
                      <button
                        type="button"
                        onClick={() => { setBroadcastPdfFileUrl(''); setBroadcastPdfFileName(''); }}
                        className="text-rose-400 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Notification Title</label>
                  <input
                    type="text"
                    required
                    value={broadcastPdfTitle}
                    onChange={(e) => setBroadcastPdfTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Message to All Registered Students &amp; Faculty</label>
                  <textarea
                    rows={3}
                    value={broadcastPdfMessage}
                    onChange={(e) => setBroadcastPdfMessage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none focus:border-amber-400 resize-y"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowBroadcastPdfModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sendingBroadcastPdf || uploadingBroadcastPdf}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-black text-xs shadow-lg disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>{sendingBroadcastPdf ? 'Sending...' : 'Upload & Send PDF to All Registered Persons'}</span>
                  </button>
                </div>
              </form>
            </div>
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

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  MapPin,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
  AlertTriangle,
} from 'lucide-react';
import { ALL_BLUEPRINT_LOCATIONS } from './CampusNavigation';
import ExamRoomBenchDiagram from './ExamRoomBenchDiagram';
import {
  analyzeAndAllocateExamSeats,
  buildDefaultStartUsn,
  formatUsnFromStart,
  getBranchShortCode,
  parseUsnComponents,
} from '../utils/examAllocator';
import { triggerPdfDownload } from '../utils/examPdfGenerator';
import { printOfficialSeatingSheet, triggerCsvDownload } from './ExamSeatingSheetModal';

const EXAM_BLUEPRINT_ROOMS = ALL_BLUEPRINT_LOCATIONS.filter((loc) =>
  ['Classroom', 'Laboratory', 'Auditorium'].includes(loc.category)
);

const DEFAULT_DESKS_FOR_ROOM = (loc) => {
  if (!loc) return 20;
  if (loc.category === 'Auditorium') return 40;
  if (loc.category === 'Laboratory') return 16;
  return 20;
};

const SCHEMES = ['2022', '2025'];
const EXAM_MODES = ['Regular', 'Arrears'];
const QUICK_SECTIONS = ['A', 'B', 'C', 'D'];

export default function ExamScheduleModal({
  mode = 'create', // 'create' | 'edit'
  initialSchedule = null,
  currentUser,
  eligibleUsers = [],
  departments = [],
  semesters = [],
  sessions = [],
  examTypes = [],
  onClose,
  onSuccess,
  onProceedToUploadPdf,
}) {
  const isEdit = mode === 'edit' && Boolean(initialSchedule);

  const [scheme, setScheme] = useState('2022');
  const [examMode, setExamMode] = useState('Regular');
  const [examType, setExamType] = useState(examTypes[0] || 'Semester End Exam (SEE)');
  const [selectedSemesters, setSelectedSemesters] = useState([]);
  const [selectedDepts, setSelectedDepts] = useState([]);
  const [sections, setSections] = useState('');

  // Per-branch { department, shortCode, studentCount, startUsn, endUsn, customUsns }
  const [branchConfigMap, setBranchConfigMap] = useState({});
  const [singleBranchMode, setSingleBranchMode] = useState('one-per-desk');
  const [distributionMode, setDistributionMode] = useState('balanced');
  const [standardDesksPerRoom, setStandardDesksPerRoom] = useState(20);
  const [showCustomUsnsMap, setShowCustomUsnsMap] = useState({});

  const [examDate, setExamDate] = useState('2026-11-26');
  const [session, setSession] = useState(sessions[0] || 'Morning');
  const [startTime, setStartTime] = useState('09:30 AM');
  const [endTime, setEndTime] = useState('12:00 PM');
  const [duration, setDuration] = useState('2 Hours 30 Minutes');
  const [examSeason, setExamSeason] = useState('Dec/Jan 2026');
  const [pdfTitle, setPdfTitle] = useState('');
  const [instructions, setInstructions] = useState('');

  // Selected Blueprint Exam Rooms
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [roomSearch, setRoomSearch] = useState('');
  const [roomFloorFilter, setRoomFloorFilter] = useState('All');
  const [previewRoomIdx, setPreviewRoomIdx] = useState(null);

  // Server clash check state
  const [bookedRooms, setBookedRooms] = useState([]);
  const [serverConflicts, setServerConflicts] = useState([]);
  const [checkingServer, setCheckingServer] = useState(false);

  const [publishedResult, setPublishedResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Prefill when editing existing schedule
  useEffect(() => {
    if (!isEdit || !initialSchedule) return;
    const legacyCodes = String(initialSchedule.subjectCode || '')
      .split(/[,/]+/)
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);
    const legacySubjectName = String(initialSchedule.subjectName || '').trim();
    const parsedNameMap = {};
    if (legacySubjectName.includes('|')) {
      for (const part of legacySubjectName.split('|')) {
        const m = part.trim().match(/^([A-Z0-9]{2,6})\s*:\s*(.+)$/);
        if (m) parsedNameMap[m[1]] = m[2].trim();
      }
    }
    setScheme(initialSchedule.scheme || '2022');
    setExamMode(initialSchedule.examMode || 'Regular');
    setExamType(initialSchedule.examType || examTypes[0] || 'Semester End Exam (SEE)');
    setSections(initialSchedule.sections || '');

    const sems = String(initialSchedule.semester || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && s !== 'All Semesters');
    setSelectedSemesters(sems);

    const depts = String(initialSchedule.department || '')
      .split(',')
      .map((d) => d.trim())
      .filter((d) => d && d !== 'All Departments');
    setSelectedDepts(depts);

    const nextBranchMap = {};
    if (Array.isArray(initialSchedule.branchConfigs) && initialSchedule.branchConfigs.length > 0) {
      initialSchedule.branchConfigs.forEach((b, idx) => {
        if (b?.department) {
          const sc = (b.shortCode || getBranchShortCode(b.department)).toUpperCase();
          nextBranchMap[b.department] = {
            department: b.department,
            shortCode: sc,
            branchSubjectCode: b.branchSubjectCode || legacyCodes[idx] || legacyCodes[0] || '',
            branchSubjectName: b.branchSubjectName || parsedNameMap[sc] || (!legacySubjectName.includes('|') ? legacySubjectName : ''),
            benchSide: b.benchSide || 'auto',
            studentCount: b.baseCount ?? b.studentCount ?? 0,
            startUsn: b.startUsn || buildDefaultStartUsn(b.department, sems[0] || '', initialSchedule.scheme || '2022', initialSchedule.examDate),
            skipUsns: b.skipUsns || (Array.isArray(b.skippedUsns) ? b.skippedUsns.join(', ') : ''),
            addUsns: b.addUsns || (Array.isArray(b.addedUsns) ? b.addedUsns.join(', ') : ''),
            addPosition: b.addPosition || 'after',
            customUsns: b.customUsns || '',
          };
        }
      });
    }
    depts.forEach((d, idx) => {
      if (!nextBranchMap[d]) {
        const sc = getBranchShortCode(d).toUpperCase();
        nextBranchMap[d] = {
          department: d,
          shortCode: sc,
          branchSubjectCode: legacyCodes[idx] || legacyCodes[0] || '',
          branchSubjectName: parsedNameMap[sc] || (!legacySubjectName.includes('|') ? legacySubjectName : ''),
          benchSide: 'auto',
          studentCount: '',
          startUsn: '',
          endUsn: '',
          customUsns: '',
        };
      }
    });
    setBranchConfigMap(nextBranchMap);

    setExamDate(initialSchedule.examDate || '2026-11-26');
    setSession(initialSchedule.session || sessions[0] || 'Morning');
    setStartTime(initialSchedule.startTime || '09:30 AM');
    setEndTime(initialSchedule.endTime || '12:00 PM');
    setDuration(initialSchedule.duration || '2 Hours 30 Minutes');
    setExamSeason(initialSchedule.aiAnalysis?.examSeason || initialSchedule.examSeason || 'Dec/Jan 2026');
    setPdfTitle(initialSchedule.aiAnalysis?.pdfTitle || initialSchedule.pdfTitle || '');
    setInstructions(initialSchedule.instructions || '');

    const hydratedRooms = Array.isArray(initialSchedule.roomAllocations)
      ? initialSchedule.roomAllocations.map((r) => ({
          blueprintNodeCode: r.blueprintNodeCode || '',
          roomNumber: r.roomNumber,
          labNumber: r.labNumber || '',
          buildingName: r.buildingName || 'Main Engineering Block',
          floor: r.floor || 'Ground Floor',
          category: r.labNumber ? 'Laboratory' : 'Classroom',
          desksCount: r.desksCount || Math.max(4, Math.ceil((r.capacity || 40) / 2)),
          benchColumns: r.benchColumns || 2,
          invigilatorName: r.invigilatorName || '',
        }))
      : [];
    setSelectedRooms(hydratedRooms);
  }, [isEdit, initialSchedule]);

  // Auto-calculate duration string
  useEffect(() => {
    try {
      const parseTime = (t) => {
        if (!t) return 0;
        const parts = String(t).trim().split(' ');
        const [time, ampm] = parts;
        const [rawH, rawM] = time.split(':').map(Number);
        let h = rawH;
        const m = rawM || 0;
        if (ampm === 'PM' && h !== 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        return h * 60 + m;
      };
      const sMins = parseTime(startTime);
      const eMins = parseTime(endTime);
      if (eMins > sMins) {
        const diff = eMins - sMins;
        const h = Math.floor(diff / 60);
        const m = diff % 60;
        setDuration(`${h} Hours ${m > 0 ? `${m} Minutes` : '00 Minutes'}`);
      }
    } catch {}
  }, [examDate, startTime, endTime]);

  const toggleSemester = (sem) => {
    setSelectedSemesters((prev) =>
      prev.includes(sem) ? prev.filter((s) => s !== sem) : [...prev, sem]
    );
  };

  const toggleSectionPill = (sec) => {
    const current = sections
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const next = current.includes(sec)
      ? current.filter((s) => s !== sec)
      : [...current, sec];
    setSections(next.join(', '));
  };

  const toggleDepartment = (dept) => {
    setSelectedDepts((prev) => {
      const exists = prev.includes(dept);
      if (exists) return prev.filter((d) => d !== dept);
      setBranchConfigMap((cfg) => {
        if (cfg[dept]) return cfg;
        return {
          ...cfg,
          [dept]: {
            department: dept,
            shortCode: getBranchShortCode(dept),
            branchSubjectCode: '',
            branchSubjectName: '',
            benchSide: 'auto',
            studentCount: '',
            startUsn: '',
            endUsn: '',
            skipUsns: '',
            addUsns: '',
            addPosition: 'after',
            customUsns: '',
          },
        };
      });
      return [...prev, dept];
    });
  };

  const swapTwoBranchSides = () => {
    if (selectedDepts.length !== 2) return;
    const [d1, d2] = selectedDepts;
    const currentLeft = aiAnalysis.leftLabel;
    const d1Short = getBranchShortCode(d1);
    const putD2Left = currentLeft === d1Short;
    setBranchConfigMap((prev) => ({
      ...prev,
      [d1]: { ...(prev[d1] || { department: d1, shortCode: d1Short }), benchSide: putD2Left ? 'right' : 'left' },
      [d2]: { ...(prev[d2] || { department: d2, shortCode: getBranchShortCode(d2) }), benchSide: putD2Left ? 'left' : 'right' },
    }));
  };

  const updateBranchConfig = (dept, field, value) => {
    setBranchConfigMap((prev) => ({
      ...prev,
      [dept]: {
        ...(prev[dept] || {
          department: dept,
          shortCode: getBranchShortCode(dept),
          branchSubjectCode: '',
          branchSubjectName: '',
          benchSide: 'auto',
          studentCount: '',
          startUsn: '',
          endUsn: '',
          customUsns: '',
        }),
        [field]: value,
      },
    }));
  };

  const activeBranchConfigs = useMemo(
    () =>
      selectedDepts.map((dept) => {
        const cfg = branchConfigMap[dept] || {};
        const parsedCount = Math.max(0, parseInt(cfg.studentCount, 10) || 0);
        return {
          department: dept,
          shortCode: getBranchShortCode(dept),
          branchSubjectCode: String(cfg.branchSubjectCode || '').trim().toUpperCase(),
          branchSubjectName: String(cfg.branchSubjectName || '').trim(),
          benchSide: cfg.benchSide || 'auto',
          customUsns: '',
          ...cfg,
          studentCount: parsedCount,
          startUsn: String(cfg.startUsn || '').trim().toUpperCase(),
          endUsn: String(cfg.endUsn || '').trim().toUpperCase(),
          sections,
        };
      }),
    [selectedDepts, branchConfigMap, sections]
  );

  const resolvedScheduleSubjectCode = useMemo(() => {
    const branchCodes = activeBranchConfigs
      .map((b) => String(b.branchSubjectCode || '').trim().toUpperCase())
      .filter(Boolean);
    const combined = Array.from(new Set(branchCodes));
    return combined.join(', ') || (isEdit ? String(initialSchedule?.subjectCode || '').trim().toUpperCase() : '');
  }, [activeBranchConfigs, isEdit, initialSchedule]);

  const resolvedScheduleSubjectName = useMemo(() => {
    const rawNames = activeBranchConfigs
      .map((b) => String(b.branchSubjectName || '').trim())
      .filter(Boolean);
    const uniqueRawNames = Array.from(new Set(rawNames));
    if (uniqueRawNames.length === 1) return uniqueRawNames[0];

    const branchNames = activeBranchConfigs
      .map((b) => {
        const name = String(b.branchSubjectName || '').trim();
        if (!name) return '';
        return activeBranchConfigs.length > 1 ? `${b.shortCode}: ${name}` : name;
      })
      .filter(Boolean);
    if (branchNames.length > 0) return branchNames.join(' | ');
    return isEdit ? String(initialSchedule?.subjectName || '').trim() : '';
  }, [activeBranchConfigs, isEdit, initialSchedule]);

  // Live AI Analysis & Bench Allocation preview
  const aiAnalysis = useMemo(
    () =>
      analyzeAndAllocateExamSeats({
        branchConfigs: activeBranchConfigs,
        selectedRooms,
        singleBranchMode,
        distributionMode,
      }),
    [activeBranchConfigs, selectedRooms, singleBranchMode, distributionMode]
  );

  const handleStudentCountChange = (dept, rawValue) => {
    const trimmed = String(rawValue ?? '').trim();
    const count = trimmed === '' ? '' : Math.max(0, parseInt(trimmed, 10) || 0);
    setBranchConfigMap((prev) => {
      const current = prev[dept] || {
        department: dept,
        shortCode: getBranchShortCode(dept),
        studentCount: count,
        startUsn: '',
        endUsn: '',
        customUsns: '',
      };
      const numCount = count === '' ? 0 : count;
      return {
        ...prev,
        [dept]: {
          ...current,
          studentCount: count,
          endUsn: numCount > 0 && current.startUsn ? formatUsnFromStart(current.startUsn, numCount - 1) : '',
          customUsns: '',
        },
      };
    });
  };

  const handleStartUsnChange = (dept, rawStartUsn) => {
    const start = rawStartUsn.toUpperCase();
    setBranchConfigMap((prev) => {
      const current = prev[dept] || {
        department: dept,
        shortCode: getBranchShortCode(dept),
        studentCount: '',
        startUsn: start,
        endUsn: '',
        customUsns: '',
      };
      const cnt = Math.max(0, parseInt(current.studentCount, 10) || 0);
      const startParsed = parseUsnComponents(start);
      const existingEndParsed = parseUsnComponents(current.endUsn || '');

      let nextCount = current.studentCount;
      let nextEndUsn = current.endUsn || '';
      if (cnt > 0 && startParsed.valid) {
        nextEndUsn = formatUsnFromStart(start, cnt - 1);
      } else if (cnt === 0 && startParsed.valid && existingEndParsed.valid && startParsed.prefix === existingEndParsed.prefix && existingEndParsed.number >= startParsed.number) {
        nextCount = existingEndParsed.number - startParsed.number + 1;
      }

      return {
        ...prev,
        [dept]: {
          ...current,
          startUsn: start,
          studentCount: nextCount,
          endUsn: nextEndUsn,
          customUsns: '',
        },
      };
    });
  };

  const handleEndingUsnChange = (dept, rawEndUsn) => {
    const endVal = rawEndUsn.toUpperCase();
    setBranchConfigMap((prev) => {
      const current = prev[dept] || {
        department: dept,
        shortCode: getBranchShortCode(dept),
        studentCount: '',
        startUsn: '',
        endUsn: '',
        customUsns: '',
      };
      const startParsed = parseUsnComponents(current.startUsn || '');
      const endParsed = parseUsnComponents(endVal);
      let nextCount = current.studentCount;
      if (startParsed.valid && endParsed.valid && startParsed.prefix === endParsed.prefix && endParsed.number >= startParsed.number) {
        nextCount = endParsed.number - startParsed.number + 1;
      }
      return {
        ...prev,
        [dept]: {
          ...current,
          studentCount: nextCount,
          endUsn: endVal,
          customUsns: '',
        },
      };
    });
  };

  const applyStandardDesksToSelectedRooms = (desksOverride = standardDesksPerRoom) => {
    const cleanDesks = Math.max(2, Math.min(80, parseInt(desksOverride, 10) || 20));
    setSelectedRooms((prev) => prev.map((r) => ({ ...r, desksCount: cleanDesks })));
  };

  const autoFitDesksAcrossSelectedRooms = () => {
    if (selectedRooms.length === 0 || aiAnalysis.requiredDesks <= 0) return;
    const perRoom = Math.max(2, Math.ceil(aiAnalysis.requiredDesks / selectedRooms.length));
    setStandardDesksPerRoom(perRoom);
    setSelectedRooms((prev) => prev.map((r) => ({ ...r, desksCount: perRoom })));
  };

  const runServerRoomCheck = async () => {
    setCheckingServer(true);
    try {
      const token = localStorage.getItem('campus360_token');
      const res = await fetch('/api/exams/analyze-allocation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          branchConfigs: activeBranchConfigs,
          selectedRooms,
          singleBranchMode,
          distributionMode,
          examDate,
          session,
          excludeScheduleId: isEdit ? initialSchedule.id : null,
          creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
          creatorId: currentUser?.id,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBookedRooms(data.bookedRooms || []);
        setServerConflicts(data.conflicts || []);
      }
    } catch {
      // Offline / local fallback keeps client analysis intact
    } finally {
      setCheckingServer(false);
    }
  };

  // Check room availability when date/session/rooms change
  useEffect(() => {
    if (examDate && session) {
      runServerRoomCheck();
    }
  }, [examDate, session, selectedRooms.length]);

  const toggleBlueprintRoom = (loc) => {
    const exists = selectedRooms.some(
      (r) => r.blueprintNodeCode === loc.node_code || r.roomNumber === loc.name
    );
    if (exists) {
      setSelectedRooms((prev) =>
        prev.filter((r) => r.blueprintNodeCode !== loc.node_code && r.roomNumber !== loc.name)
      );
      setPreviewRoomIdx(null);
    } else {
      setSelectedRooms((prev) => [
        ...prev,
        {
          blueprintNodeCode: loc.node_code,
          roomNumber: loc.name,
          labNumber: loc.category === 'Laboratory' ? loc.name : '',
          buildingName: loc.building || 'Main Engineering Block',
          floor: loc.floor || 'Ground Floor',
          category: loc.category,
          desksCount: DEFAULT_DESKS_FOR_ROOM(loc),
          benchColumns: 2,
          invigilatorName: '',
        },
      ]);
    }
  };

  const removeSelectedRoom = (idx) => {
    setSelectedRooms((prev) => prev.filter((_, i) => i !== idx));
    setPreviewRoomIdx(null);
  };

  const handleAutoSuggestNextRoom = () => {
    const usedCodes = new Set(selectedRooms.map((r) => r.blueprintNodeCode));
    const bookedSet = new Set(
      bookedRooms.map((b) => (b.blueprintNodeCode || b.roomNumber || '').toLowerCase())
    );
    const candidate = EXAM_BLUEPRINT_ROOMS.find(
      (loc) =>
        !usedCodes.has(loc.node_code) &&
        !bookedSet.has(loc.node_code.toLowerCase()) &&
        !bookedSet.has(loc.name.toLowerCase())
    );
    if (!candidate) {
      setFormError('All blueprint classrooms and labs are already selected or booked for this date/session.');
      return;
    }
    setFormError('');
    toggleBlueprintRoom(candidate);
  };

  const updateSelectedRoom = (index, field, value) => {
    setSelectedRooms((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    );
  };

  const filteredBlueprintRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    return EXAM_BLUEPRINT_ROOMS.filter((loc) => {
      const floorOk = roomFloorFilter === 'All' || (loc.floor || 'Ground Floor') === roomFloorFilter;
      const queryOk =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        loc.room_number.toLowerCase().includes(q) ||
        loc.category.toLowerCase().includes(q) ||
        loc.floor.toLowerCase().includes(q);
      return floorOk && queryOk;
    });
  }, [roomSearch, roomFloorFilter]);

  const buildPreviewScheduleObject = (overrideId = null) => ({
    id: overrideId || initialSchedule?.id || 'preview',
    subjectCode: resolvedScheduleSubjectCode || 'EXAM',
    subjectName: resolvedScheduleSubjectName || 'Examination Schedule',
    semester: selectedSemesters.join(', '),
    department: selectedDepts.join(', '),
    scheme,
    sections,
    examMode,
    examType,
    examDate,
    session,
    startTime,
    endTime,
    duration,
    examSeason,
    pdfTitle: pdfTitle.trim(),
    aiAnalysis: {
      ...aiAnalysis,
      pdfTitle: pdfTitle.trim(),
    },
    roomAllocations: aiAnalysis.allocatedRooms,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (selectedDepts.length > 0 && aiAnalysis.totalStudents <= 0) {
      setFormError('Enter Base Students, Starting–Ending USN range, or Extra/Explicit USNs for at least one selected branch before generating seating.');
      return;
    }
    if (selectedDepts.length > 0 && aiAnalysis.totalStudents > 0 && selectedRooms.length === 0) {
      setFormError('Select at least one Campus Blueprint Exam Room before publishing.');
      return;
    }
    if (serverConflicts.length > 0) {
      setFormError(
        `Room conflict: ${serverConflicts[0].roomNumber} is already booked by ${serverConflicts[0].existingSubjectCode} for ${examDate} (${session}).`
      );
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('campus360_token');
      const payload = {
        subjectCode: resolvedScheduleSubjectCode,
        subjectName: resolvedScheduleSubjectName,
        semester: selectedSemesters.join(', '),
        department: selectedDepts.join(', '),
        scheme,
        sections,
        examMode,
        branchConfigs: activeBranchConfigs,
        singleBranchMode,
        distributionMode,
        aiAnalysis: {
          mode: aiAnalysis.mode,
          leftLabel: aiAnalysis.leftLabel,
          rightLabel: aiAnalysis.rightLabel,
          examSeason,
          pdfTitle: pdfTitle.trim(),
          totalBaseStudents: aiAnalysis.totalBaseStudents,
          totalSkipped: aiAnalysis.totalSkipped,
          totalAdded: aiAnalysis.totalAdded,
          skippedUsns: aiAnalysis.skippedUsns,
          addedUsns: aiAnalysis.addedUsns,
          totalStudents: aiAnalysis.totalStudents,
          assignedStudentsTotal: aiAnalysis.assignedStudentsTotal,
          unassignedCount: aiAnalysis.unassignedCount,
          totalDesksConfigured: aiAnalysis.totalDesksConfigured,
          requiredDesks: aiAnalysis.requiredDesks,
          deficitDesks: aiAnalysis.deficitDesks,
          totalSeatCapacity: aiAnalysis.totalSeatCapacity,
          utilizationPercent: aiAnalysis.utilizationPercent,
          branchSummary: aiAnalysis.branchSummary,
        },
        examType,
        examDate,
        session,
        startTime,
        endTime,
        duration,
        instructions,
        rooms: aiAnalysis.allocatedRooms,
        documentType: initialSchedule?.documentType || 'AI-Generated Official Seating PDF',
        attachmentUrl: initialSchedule?.attachmentUrl || '',
        attachmentName: initialSchedule?.attachmentName || '',
        creatorEmail: currentUser?.email || 'vinay2026@gmail.com',
        creatorName: currentUser?.name || 'Exam Administrator',
        creatorId: currentUser?.id,
      };

      const endpoint = isEdit ? `/api/exams/schedules/${initialSchedule.id}` : '/api/exams/schedules';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.message || `Failed to ${isEdit ? 'update' : 'publish'} examination schedule.`);
        return;
      }

      const finalScheduleId = data.scheduleId || initialSchedule?.id;
      const savedSchedule = buildPreviewScheduleObject(finalScheduleId);
      setFormSuccess(
        isEdit
          ? 'AI analysis complete & schedule updated! Download your generated PDF/CSV files below.'
          : 'AI analysis complete & schedule published! Download your AI-generated PDF or CSV below.'
      );
      setPublishedResult({
        scheduleId: finalScheduleId,
        schedule: savedSchedule,
        isEdit,
      });
      onSuccess?.({ scheduleId: finalScheduleId, schedule: savedSchedule });
    } catch (err) {
      setFormError('Network error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fade-in">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl bg-[#07132a] border border-cyan-400/50 shadow-[0_0_50px_rgba(0,242,254,0.3)] text-left overflow-hidden"
      >
        {/* Sticky Top Header */}
        <div className="flex items-center justify-between p-5 pb-4 border-b border-cyan-500/20 bg-[#07132a] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300">
              {isEdit ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-black text-white">
                {isEdit ? `Edit Schedule: ${initialSchedule.subjectCode}` : 'Publish Examination Schedule & AI Bench Allocator'}
              </h2>
              <p className="text-xs text-slate-400">
                Enter branch counts, scheme, exam rooms from Campus Blueprint — AI pairs vertical benches and generates official CSV/PDF seating sheets.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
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

          {/* 1. SCHEME, EXAM MODE, SEMESTERS, TYPE & BRANCHES */}
          <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                1. Scheme, Exam Mode, Semester, Sections &amp; Branches
              </span>
              <span className="text-[10px] text-cyan-400/80 font-mono">Allotted Admin Entry</span>
            </div>

            {/* Scheme & Exam Mode (Regular / Arrears) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Scheme</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {SCHEMES.map((sch) => (
                    <button
                      key={sch}
                      type="button"
                      onClick={() => setScheme(sch)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        scheme === sch
                          ? 'bg-cyan-500 text-white border-cyan-400 shadow-md'
                          : 'bg-[#08152e] text-slate-300 border-cyan-500/20 hover:border-cyan-400/50'
                      }`}
                    >
                      {sch}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Exam Mode (Regular / Arrears)</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {EXAM_MODES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setExamMode(m)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        examMode === m
                          ? 'bg-amber-400 text-black border-amber-300 shadow-md'
                          : 'bg-[#08152e] text-slate-300 border-cyan-500/20 hover:border-cyan-400/50'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Examination Category & Sections */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Examination Type</label>
                <select
                  value={examType}
                  onChange={(e) => setExamType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                >
                  {examTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Sections (Click or type e.g. A, B, C)
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 shrink-0">
                    {QUICK_SECTIONS.map((sec) => {
                      const active = sections.split(',').map((s) => s.trim().toUpperCase()).includes(sec);
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => toggleSectionPill(sec)}
                          className={`px-2.5 py-2 rounded-lg text-xs font-black border cursor-pointer ${
                            active
                              ? 'bg-emerald-500 text-black border-emerald-400'
                              : 'bg-[#08152e] text-slate-300 border-cyan-500/20'
                          }`}
                        >
                          {sec}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. A, B"
                    value={sections}
                    onChange={(e) => setSections(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Current Semester Multi-Select */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-slate-300">Current Semester (I–VIII)</label>
                <span className="text-[10px] font-bold text-cyan-300">
                  {selectedSemesters.length > 0 ? `${selectedSemesters.length} Selected` : 'Select semester(s)'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {semesters.map((sem) => {
                  const checked = selectedSemesters.includes(sem);
                  return (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => toggleSemester(sem)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left cursor-pointer ${
                        checked
                          ? 'bg-cyan-500/20 border-cyan-400 text-white'
                          : 'bg-[#08152e] border-cyan-500/20 text-slate-400 hover:border-cyan-500/40'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        checked ? 'bg-cyan-400 border-cyan-300 text-black' : 'border-slate-600 bg-slate-900/80'
                      }`}>
                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="truncate">{sem}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branches Attending Exam */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-slate-300">
                  All Branches / Departments Attending (Select 1, 2 or more e.g. CSE &amp; ECE)
                </label>
                <span className="text-[10px] font-bold text-cyan-300">
                  {selectedDepts.length > 0 ? `${selectedDepts.length} Selected` : 'None Selected'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {departments.map((dept) => {
                  const checked = selectedDepts.includes(dept);
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => toggleDepartment(dept)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left cursor-pointer ${
                        checked
                          ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border-cyan-400 text-white'
                          : 'bg-[#08152e] border-cyan-500/20 text-slate-400 hover:border-cyan-500/40'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        checked ? 'bg-cyan-400 border-cyan-300 text-black' : 'border-slate-600 bg-slate-900/80'
                      }`}>
                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="truncate">{dept}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. PER-BRANCH STUDENT COUNTS & USN CONFIG */}
          {selectedDepts.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#040b19] border border-emerald-500/30 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    2. Per-Branch Subject Paper, Bench Side &amp; USN Ranges
                  </span>
                  <p className="text-[10px] text-slate-400">
                    For multi-subject exams in the same hall &amp; time (e.g. CSE BCS503 vs ECE BEC502), enter each branch&apos;s Subject Code, Subject Name &amp; Desk Side.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedDepts.length >= 2 && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[10px] font-mono">
                      <span>
                        Desks: <strong>{aiAnalysis.leftLabel}</strong> (L) vs <strong>{aiAnalysis.rightLabel}</strong> (R)
                      </span>
                      {selectedDepts.length === 2 && (
                        <button
                          type="button"
                          onClick={swapTwoBranchSides}
                          className="ml-1 px-1.5 py-0.5 rounded bg-cyan-500 text-black font-sans font-black hover:bg-cyan-400 cursor-pointer"
                          title="Swap Left and Right bench columns (e.g. CSE vs ECE <-> ECE vs CSE)"
                        >
                          Swap L/R
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(aiAnalysis.totalBaseStudents > 0 || aiAnalysis.totalSkipped > 0 || aiAnalysis.totalAdded > 0) && (
                      <span className="px-2 py-1 rounded-full bg-[#08152e] border border-cyan-500/30 text-[10px] font-mono text-slate-300">
                        Base: <strong className="text-cyan-200">{aiAnalysis.totalBaseStudents}</strong>
                        {aiAnalysis.totalSkipped > 0 && <span className="text-rose-300"> − Skip: {aiAnalysis.totalSkipped}</span>}
                        {aiAnalysis.totalAdded > 0 && <span className="text-emerald-300"> + Add: {aiAnalysis.totalAdded}</span>}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
                      Total Active Students: {aiAnalysis.totalStudents}
                    </span>
                  </div>
                </div>
              </div>

              {selectedDepts.length === 1 && (
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-slate-300 font-semibold">Single-Branch Desk Policy:</span>
                  {[
                    { id: 'one-per-desk', label: '1 Student per Desk (Vertical Anti-Copy)' },
                    { id: 'two-per-desk', label: '2 Students per Desk' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSingleBranchMode(opt.id)}
                      className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                        singleBranchMode === opt.id
                          ? 'bg-emerald-500 text-black border-emerald-400'
                          : 'bg-[#08152e] text-slate-300 border-cyan-500/20'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2.5">
                {activeBranchConfigs.map((cfg) => {
                  const rawCfg = branchConfigMap[cfg.department] || {};
                  const exampleStart = buildDefaultStartUsn(cfg.department, selectedSemesters[0] || '3rd Semester', scheme, examDate);
                  const exampleEnd = formatUsnFromStart(exampleStart, 59);
                  const computedEndUsn = cfg.studentCount > 0 && cfg.startUsn
                    ? formatUsnFromStart(cfg.startUsn, cfg.studentCount - 1)
                    : '';
                  const displayEndUsn = rawCfg.endUsn !== undefined ? rawCfg.endUsn : computedEndUsn;
                  const branchStats = aiAnalysis.branchSummary.find((b) => b.department === cfg.department);
                  const customOpen = Boolean(showCustomUsnsMap[cfg.department] || examMode === 'Arrears' || (cfg.customUsns && cfg.customUsns.includes(',')));
                  return (
                    <div
                      key={cfg.department}
                      className="p-3 rounded-xl bg-[#08152e] border border-cyan-500/20 space-y-2.5"
                    >
                      {/* Row 1: Branch + Per-Branch Subject Code + Subject Name + Bench Side */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        <div className="sm:col-span-3">
                          <div className="text-[10px] text-slate-400">Branch</div>
                          <div className="text-xs font-black text-white flex items-center gap-1.5 mt-0.5">
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[10px]">
                              {cfg.shortCode}
                            </span>
                            <span className="truncate">{cfg.department}</span>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-cyan-300 font-semibold mb-0.5">Subject Code</label>
                          <input
                            type="text"
                            placeholder={`e.g. ${cfg.shortCode === 'EC' ? 'BEC502' : 'BCS503'}`}
                            value={rawCfg.branchSubjectCode ?? ''}
                            onChange={(e) => updateBranchConfig(cfg.department, 'branchSubjectCode', e.target.value.toUpperCase())}
                            className="w-full px-2 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white font-mono text-xs uppercase outline-none"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[10px] text-cyan-300 font-semibold mb-0.5">Subject Name (For This Branch)</label>
                          <input
                            type="text"
                            placeholder={cfg.shortCode === 'EC' ? 'e.g. Digital Signal Processing' : 'e.g. Theory of Computation'}
                            value={rawCfg.branchSubjectName ?? ''}
                            onChange={(e) => updateBranchConfig(cfg.department, 'branchSubjectName', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white text-xs outline-none"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[10px] text-slate-400 mb-0.5">Desk Pairing Side</label>
                          <select
                            value={cfg.benchSide || 'auto'}
                            onChange={(e) => updateBranchConfig(cfg.department, 'benchSide', e.target.value)}
                            disabled={selectedDepts.length <= 1}
                            className="w-full px-2 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/25 text-white text-[11px] outline-none disabled:opacity-50"
                          >
                            <option value="auto">Auto Anti-Copy</option>
                            <option value="left">Left Bench Column</option>
                            <option value="right">Right Bench Column</option>
                          </select>
                        </div>
                      </div>

                      {/* Row 2: Base Students + Starting USN + Ending USN */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] text-slate-400 mb-0.5">Base Students</label>
                          <input
                            type="number"
                            min="0"
                            max="600"
                            placeholder="e.g. 60"
                            value={rawCfg.studentCount ?? ''}
                            onChange={(e) => handleStudentCountChange(cfg.department, e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white font-bold text-xs outline-none"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[10px] text-slate-400 mb-0.5">Starting USN</label>
                          <input
                            type="text"
                            placeholder={`e.g. ${exampleStart}`}
                            value={rawCfg.startUsn ?? ''}
                            onChange={(e) => handleStartUsnChange(cfg.department, e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-cyan-300 font-mono text-xs uppercase outline-none"
                          />
                        </div>

                        <div className="sm:col-span-5">
                          <label className="block text-[10px] text-slate-400 mb-0.5">Ending USN (Inclusive)</label>
                          <input
                            type="text"
                            placeholder={computedEndUsn || `e.g. ${exampleEnd}`}
                            value={displayEndUsn}
                            onChange={(e) => handleEndingUsnChange(cfg.department, e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-emerald-500/30 text-emerald-300 font-mono text-xs uppercase outline-none"
                          />
                        </div>
                      </div>

                      {/* Skip & Additional Extra USNs Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        <div className="sm:col-span-5">
                          <label className="block text-[10px] text-rose-300 font-semibold mb-0.5">
                            Skip USNs (Absent / Non-Existing — Invisible on Sheet)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 4HG23CS004, 4HG23CS007, 017, 020"
                            value={cfg.skipUsns || ''}
                            onChange={(e) => updateBranchConfig(cfg.department, 'skipUsns', e.target.value.toUpperCase())}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-rose-500/30 text-rose-200 font-mono text-xs uppercase outline-none"
                          />
                        </div>

                        <div className="sm:col-span-5">
                          <label className="block text-[10px] text-emerald-300 font-semibold mb-0.5">
                            Add Extra USNs (Backlog Year-Wise &amp; Laterals After Regulars)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 4HG22CV004, 4HG24CS400-4HG24CS402"
                            value={cfg.addUsns || ''}
                            onChange={(e) => updateBranchConfig(cfg.department, 'addUsns', e.target.value.toUpperCase())}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-emerald-500/30 text-emerald-200 font-mono text-xs uppercase outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-slate-400 mb-0.5">Add Order</label>
                          <select
                            value={cfg.addPosition || 'after'}
                            onChange={(e) => updateBranchConfig(cfg.department, 'addPosition', e.target.value)}
                            className="w-full px-2 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/20 text-white text-[11px] outline-none"
                            title="After Batch: regulars then extras/laterals. Before Batch: older years ascending -> regulars -> laterals last."
                          >
                            <option value="after">After Batch</option>
                            <option value="before">Before Batch (Year-Wise)</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-cyan-500/10 text-[10px]">
                        <div className="flex flex-wrap items-center gap-2 font-mono">
                          <span className="text-slate-300">
                            Base: <strong className="text-cyan-200">{branchStats?.baseCount ?? cfg.studentCount}</strong>
                          </span>
                          {branchStats?.skippedCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                              Skipped {branchStats.skippedCount}: {branchStats.skippedUsns.join(', ')}
                            </span>
                          )}
                          {branchStats?.addedCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              Added {branchStats.addedCount}: {branchStats.addedUsns.slice(0, 5).join(', ')}{branchStats.addedCount > 5 ? ` +${branchStats.addedCount - 5} more` : ''}
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-white font-black">
                            Active Students: {branchStats?.studentCount ?? cfg.studentCount}
                            {branchStats?.studentCount > 0 && branchStats?.startUsn ? (
                              <span className="font-normal text-cyan-200 ml-1">
                                ({branchStats.startUsn}{branchStats.endUsn && branchStats.endUsn !== branchStats.startUsn ? ` → ${branchStats.endUsn}` : ''})
                              </span>
                            ) : null}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowCustomUsnsMap((prev) => ({ ...prev, [cfg.department]: !prev[cfg.department] }))}
                          className="text-[10px] text-amber-300 hover:underline font-semibold cursor-pointer"
                        >
                          {customOpen ? 'Hide Explicit USN Override' : '+ Replace Batch With Explicit List'}
                        </button>
                      </div>

                      {customOpen && (
                        <div>
                          <label className="block text-[10px] text-amber-300 mb-0.5">
                            Explicit Comma-Separated USNs (Optional — enter 2+ USNs to replace entire sequential base range)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 4HG22CS012, 4HG23CS041, 4HG23CS055"
                            value={cfg.customUsns || ''}
                            onChange={(e) => updateBranchConfig(cfg.department, 'customUsns', e.target.value.toUpperCase())}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-amber-500/30 text-white font-mono text-xs uppercase outline-none"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Consolidated Live AI Student Summary after Base/Range/Skip/Add inputs */}
              <div className="p-3 rounded-xl bg-[#08152e]/90 border border-emerald-500/25 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-3 font-mono">
                  <span className="text-slate-400">
                    Base: <strong className="text-white">{aiAnalysis.totalBaseStudents}</strong>
                  </span>
                  <span className="text-rose-300">
                    Skipped: <strong>{aiAnalysis.totalSkipped}</strong>
                  </span>
                  <span className="text-emerald-300">
                    Added: <strong>{aiAnalysis.totalAdded}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 font-black">
                    Final Total Active Students: {aiAnalysis.totalStudents}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  {aiAnalysis.totalStudents > 0
                    ? `${aiAnalysis.requiredDesks} desks needed (${aiAnalysis.mode === 'single' ? 'Single-branch' : `${aiAnalysis.leftLabel} vs ${aiAnalysis.rightLabel}`})`
                    : 'Enter Base Students, USN range, or Extra USNs above to calculate Total Active Students.'}
                </div>
              </div>
            </div>
          )}

          {/* 3. DATE, TIMINGS & DURATION */}
          <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                3. Exam Date, Timings &amp; Duration
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                {[
                  { label: '09:30 AM – 12:30 PM (3 Hrs)', ses: 'Morning', st: '09:30 AM', et: '12:30 PM', dur: '3 Hours 00 Minutes' },
                  { label: '09:30 AM – 12:00 PM (2.5 Hrs)', ses: 'Morning', st: '09:30 AM', et: '12:00 PM', dur: '2 Hours 30 Minutes' },
                  { label: '02:00 PM – 05:00 PM (3 Hrs)', ses: 'Afternoon', st: '02:00 PM', et: '05:00 PM', dur: '3 Hours 00 Minutes' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setSession(preset.ses);
                      setStartTime(preset.st);
                      setEndTime(preset.et);
                      setDuration(preset.dur);
                    }}
                    className={`px-2 py-1 rounded-lg border font-bold cursor-pointer ${
                      startTime === preset.st && endTime === preset.et
                        ? 'bg-cyan-500 text-white border-cyan-400'
                        : 'bg-[#08152e] text-slate-300 border-cyan-500/20 hover:border-cyan-400/50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Exam Date</label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Session</label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                >
                  {sessions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Start Time (AM/PM)</label>
                <input
                  type="text"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">End Time (AM/PM)</label>
                <input
                  type="text"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Exam Duration</label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-cyan-300 font-bold text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Exam Season Banner</label>
                <input
                  type="text"
                  placeholder="e.g. Dec/Jan 2026"
                  value={examSeason}
                  onChange={(e) => setExamSeason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Special Instructions (Opt)</label>
                <input
                  type="text"
                  placeholder="e.g. Calculators permitted"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-[11px] font-semibold text-cyan-300 mb-1">
                  PDF Title / File Name <span className="text-[10px] text-slate-400 font-normal">(Optional — custom name for your AI-generated PDF)</span>
                </label>
                <input
                  type="text"
                  placeholder={resolvedScheduleSubjectCode ? `e.g. GEC_Seating_${resolvedScheduleSubjectCode.replace(/[^A-Z0-9]+/gi, '_')}_${examDate}` : 'e.g. 5th_Sem_Morning_Seating (leave blank for auto-name)'}
                  value={pdfTitle}
                  onChange={(e) => setPdfTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>

          {/* 4. CAMPUS BLUEPRINT EXAM ROOMS PICKER + DESKS */}
          <div className="p-4 rounded-2xl bg-[#040b19] border border-cyan-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  4. Select Exam Rooms from Campus Blueprint ({selectedRooms.length} Selected)
                </span>
                <p className="text-[10px] text-slate-400">
                  Rooms pull directly from Ground &amp; 1st Floor Blueprint Navigation so students can route directly to their hall.
                </p>
              </div>
              <button
                type="button"
                onClick={runServerRoomCheck}
                className="px-3 py-1.5 rounded-xl bg-[#08152e] border border-cyan-500/30 text-cyan-300 text-[11px] font-bold hover:border-cyan-400 cursor-pointer"
              >
                {checkingServer ? 'Checking Conflicts...' : 'Refresh Blueprint Availability'}
              </button>
            </div>

            {/* Filter Blueprint Rooms */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={roomSearch}
                  onChange={(e) => setRoomSearch(e.target.value)}
                  placeholder="Search blueprint rooms (e.g. 103, 204, CSE LAB 1)..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none"
                />
              </div>
              {['All', 'Ground Floor', 'First Floor'].map((flr) => (
                <button
                  key={flr}
                  type="button"
                  onClick={() => setRoomFloorFilter(flr)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
                    roomFloorFilter === flr
                      ? 'bg-cyan-500 text-white border-cyan-400'
                      : 'bg-[#08152e] text-slate-300 border-cyan-500/20'
                  }`}
                >
                  {flr === 'All' ? 'All Floors' : flr}
                </button>
              ))}
            </div>

            {/* Blueprint Room Catalog Grid */}
            <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
              {filteredBlueprintRooms.map((loc) => {
                const isSelected = selectedRooms.some(
                  (r) => r.blueprintNodeCode === loc.node_code || r.roomNumber === loc.name
                );
                const conflictInfo = bookedRooms.find(
                  (b) =>
                    (b.blueprintNodeCode && b.blueprintNodeCode.toLowerCase() === loc.node_code.toLowerCase()) ||
                    (b.roomNumber && b.roomNumber.toLowerCase() === loc.name.toLowerCase())
                );
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => toggleBlueprintRoom(loc)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-400 text-white'
                        : conflictInfo
                          ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                          : 'bg-[#08152e] border-cyan-500/20 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 shrink-0 text-cyan-400" />
                        <span>{loc.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {loc.floor} • {loc.category} • ~{DEFAULT_DESKS_FOR_ROOM(loc)} Desks
                      </div>
                      {conflictInfo && (
                        <div className="text-[9px] font-bold text-rose-300 mt-0.5">
                          Booked: {conflictInfo.subjectCode}
                        </div>
                      )}
                    </div>
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-emerald-400 border-emerald-300 text-black' : 'border-slate-600'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Rooms Quick Distribution & Desks Bar */}
            {selectedRooms.length > 0 && (
              <div className="p-3 rounded-xl bg-[#08152e] border border-cyan-500/25 flex flex-wrap items-center justify-between gap-3 text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-300 font-bold">Distribution:</span>
                  {[
                    { id: 'balanced', label: 'Divide Equally Across Rooms' },
                    { id: 'sequential', label: 'Fill Room-by-Room' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDistributionMode(opt.id)}
                      className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                        distributionMode === opt.id
                          ? 'bg-cyan-500 text-white border-cyan-400'
                          : 'bg-[#040b19] text-slate-300 border-cyan-500/20'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-400 font-semibold">Benches / Room:</span>
                  <input
                    type="number"
                    min="2"
                    max="80"
                    value={standardDesksPerRoom}
                    onChange={(e) => setStandardDesksPerRoom(Math.max(2, parseInt(e.target.value, 10) || 10))}
                    className="w-16 px-2 py-1 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white font-bold text-xs text-center outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => applyStandardDesksToSelectedRooms(standardDesksPerRoom)}
                    className="px-2.5 py-1 rounded-lg bg-[#040b19] border border-cyan-500/35 hover:border-cyan-400 text-cyan-300 font-bold cursor-pointer"
                  >
                    Apply to All {selectedRooms.length} Rooms
                  </button>
                  {aiAnalysis.requiredDesks > 0 && (
                    <button
                      type="button"
                      onClick={autoFitDesksAcrossSelectedRooms}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 hover:bg-emerald-500/30 text-emerald-300 font-bold cursor-pointer"
                      title={`Sets ${Math.max(2, Math.ceil(aiAnalysis.requiredDesks / selectedRooms.length))} desks/room so all ${aiAnalysis.totalStudents} students fit equally`}
                    >
                      AI Auto-Fit ({Math.max(2, Math.ceil(aiAnalysis.requiredDesks / selectedRooms.length))} desks/room)
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Selected Rooms Configuration Table */}
            {selectedRooms.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-cyan-500/15">
                <div className="text-[11px] font-bold text-cyan-200">
                  Selected Hall Bench / Desk Counts
                </div>
                {selectedRooms.map((room, idx) => {
                  const allocatedPreview = aiAnalysis.allocatedRooms[idx];
                  const isConflict = serverConflicts.some(
                    (c) =>
                      (c.blueprintNodeCode && c.blueprintNodeCode === room.blueprintNodeCode) ||
                      c.roomNumber === room.roomNumber
                  );

                  return (
                    <div
                      key={`${room.blueprintNodeCode}-${idx}`}
                      className={`p-3 rounded-xl border space-y-2.5 ${
                        isConflict
                          ? 'bg-rose-950/30 border-rose-500/60'
                          : 'bg-[#08152e] border-cyan-500/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                            Hall #{idx + 1}
                          </span>
                          <span className="text-xs font-black text-white">{room.roomNumber}</span>
                          <span className="text-[10px] text-slate-400">({room.floor})</span>
                          {allocatedPreview && (
                            <span className="text-[10px] font-mono text-emerald-300">
                              • {allocatedPreview.assignedCount} seated ({allocatedPreview.usnRangeSummary})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewRoomIdx(previewRoomIdx === idx ? null : idx)}
                            className="px-2.5 py-1 rounded-lg bg-[#040b19] border border-cyan-500/30 text-cyan-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <LayoutGrid className="w-3 h-3" />
                            <span>{previewRoomIdx === idx ? 'Hide Diagram' : 'Vertical Diagram'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSelectedRoom(idx)}
                            className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                            title="Remove room"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="w-48">
                          <label className="block text-[10px] text-slate-400 mb-0.5">Number of Desks in Room</label>
                          <input
                            type="number"
                            min="2"
                            max="80"
                            value={room.desksCount}
                            onChange={(e) => updateSelectedRoom(idx, 'desksCount', Math.max(2, parseInt(e.target.value, 10) || 2))}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 text-white font-bold text-xs outline-none"
                          />
                        </div>
                        <div className="text-[11px] text-slate-400 pt-4">
                          Capacity: <strong className="text-cyan-300">{selectedDepts.length <= 1 && singleBranchMode === 'one-per-desk' ? room.desksCount : room.desksCount * 2} seats</strong>
                        </div>
                      </div>

                      {previewRoomIdx === idx && allocatedPreview && (
                        <div className="pt-2">
                          <ExamRoomBenchDiagram
                            room={allocatedPreview}
                            schedule={buildPreviewScheduleObject()}
                            compact
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 5. AI SEATING ANALYSIS SUMMARY & LIVE EXPORT PREVIEW */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            aiAnalysis.feasible && serverConflicts.length === 0
              ? 'bg-emerald-950/35 border-emerald-500/40'
              : 'bg-amber-950/30 border-amber-500/40'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  5. AI Capacity &amp; Vertical Bench Analysis
                </span>
              </div>
              {aiAnalysis.allocatedRooms.length > 0 && aiAnalysis.assignedStudentsTotal > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerPdfDownload(buildPreviewScheduleObject(), { includeBenchDiagrams: true })}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download AI PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerCsvDownload(buildPreviewScheduleObject())}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Download AI CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => printOfficialSeatingSheet(buildPreviewScheduleObject(), true)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#040b19] border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Sheet</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2 rounded-xl bg-[#040b19] border border-cyan-500/20">
                <div className="text-[10px] text-slate-400">Total Students</div>
                <div className="text-sm font-black text-white">{aiAnalysis.totalStudents}</div>
              </div>
              <div className="p-2 rounded-xl bg-[#040b19] border border-cyan-500/20">
                <div className="text-[10px] text-slate-400">Desks Required</div>
                <div className="text-sm font-black text-amber-300">{aiAnalysis.requiredDesks}</div>
              </div>
              <div className="p-2 rounded-xl bg-[#040b19] border border-cyan-500/20">
                <div className="text-[10px] text-slate-400">Desks Selected</div>
                <div className="text-sm font-black text-cyan-300">{aiAnalysis.totalDesksConfigured}</div>
              </div>
              <div className="p-2 rounded-xl bg-[#040b19] border border-cyan-500/20">
                <div className="text-[10px] text-slate-400">Seated / Unassigned</div>
                <div className="text-sm font-black text-emerald-300">
                  {aiAnalysis.assignedStudentsTotal} / <span className={aiAnalysis.unassignedCount > 0 ? 'text-rose-400' : ''}>{aiAnalysis.unassignedCount}</span>
                </div>
              </div>
            </div>

            {/* AI Math Formula & Equal Room-Wise Division Preview */}
            {aiAnalysis.totalStudents > 0 && (
              <div className="p-3 rounded-xl bg-[#040b19] border border-cyan-500/25 space-y-2 text-[11px]">
                {(aiAnalysis.totalSkipped > 0 || aiAnalysis.totalAdded > 0) && (
                  <div className="p-2.5 rounded-lg bg-[#08152e] border border-cyan-500/20 flex flex-wrap items-center gap-3 text-[11px]">
                    <span>
                      Base Pool: <strong className="text-white">{aiAnalysis.totalBaseStudents}</strong>
                    </span>
                    {aiAnalysis.totalSkipped > 0 && (
                      <span className="text-rose-300">
                        <strong>Skipped ({aiAnalysis.totalSkipped}):</strong>{' '}
                        <span className="font-mono">{aiAnalysis.skippedUsns.join(', ')}</span>
                      </span>
                    )}
                    {aiAnalysis.totalAdded > 0 && (
                      <span className="text-emerald-300">
                        <strong>Added ({aiAnalysis.totalAdded}):</strong>{' '}
                        <span className="font-mono">{aiAnalysis.addedUsns.join(', ')}</span>
                      </span>
                    )}
                    <span className="ml-auto font-black text-cyan-300">
                      Net Students: {aiAnalysis.totalStudents}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-cyan-200 font-bold">
                  <span>
                    AI Room Division Summary ({distributionMode === 'balanced' ? 'Equal Split' : 'Sequential'}):
                  </span>
                  <span className="font-mono text-amber-300">
                    Need {aiAnalysis.requiredDesks} desk(s) total
                    {standardDesksPerRoom > 0
                      ? ` ≈ ${Math.ceil(aiAnalysis.requiredDesks / standardDesksPerRoom)} room(s) @ ${standardDesksPerRoom} desks/room`
                      : ''}
                  </span>
                </div>

                {aiAnalysis.allocatedRooms.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {aiAnalysis.allocatedRooms.map((r, ri) => (
                      <div key={ri} className="p-2 rounded-lg bg-[#08152e] border border-cyan-500/20 space-y-0.5">
                        <div className="flex items-center justify-between font-bold text-white">
                          <span>{r.roomNumber}</span>
                          <span className="text-emerald-300">{r.assignedCount} seated / {r.desksCount} desks</span>
                        </div>
                        <div className="font-mono text-[10px] text-cyan-300 truncate">
                          {r.usnRangeSummary}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(aiAnalysis.deficitDesks > 0 || aiAnalysis.unassignedCount > 0) && (
              <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-400/50 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Need <strong>{Math.max(1, aiAnalysis.deficitDesks)}</strong> more desk(s) across exam rooms to seat all {aiAnalysis.totalStudents} students vertically ({aiAnalysis.unassignedCount} remaining).
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedRooms.length > 0 && (
                    <button
                      type="button"
                      onClick={autoFitDesksAcrossSelectedRooms}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black font-black text-[11px] cursor-pointer"
                    >
                      Set {Math.max(2, Math.ceil(aiAnalysis.requiredDesks / selectedRooms.length))} Desks in Each Selected Room
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleAutoSuggestNextRoom}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-black text-[11px] cursor-pointer"
                  >
                    + Suggest Next Available Blueprint Room
                  </button>
                </div>
              </div>
            )}

            {serverConflicts.length > 0 && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-xs text-rose-200">
                Room clash detected on {examDate} ({session}):{' '}
                <strong>{serverConflicts.map((c) => `${c.roomNumber} (${c.existingSubjectCode})`).join(', ')}</strong>
              </div>
            )}
          </div>

          {/* 6. AI FILE DOWNLOAD READY (No manual PDF upload during input) */}
          {publishedResult ? (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#071f2e] to-cyan-950/60 border-2 border-emerald-400/60 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-white">
                    Step 1 Complete: AI Generated Your CSV &amp; Official PDF Seating Sheet!
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    The AI assistant analysed {aiAnalysis.totalStudents} students across {aiAnalysis.allocatedRooms.length} room(s). Download the generated PDF or CSV file below, verify it, and then use Step 2 to upload the downloaded PDF separately to send to all registered users.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 bg-[#040b19]/80 p-2.5 rounded-xl border border-cyan-500/25">
                <label className="text-[11px] font-bold text-cyan-300 shrink-0">Generated PDF Title:</label>
                <input
                  type="text"
                  value={pdfTitle}
                  onChange={(e) => setPdfTitle(e.target.value)}
                  placeholder="Enter custom PDF name (leave blank for default)..."
                  className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-[#08152e] border border-cyan-500/30 text-white text-xs outline-none focus:border-cyan-400"
                />
                <span className="text-[10px] font-mono text-emerald-300">.pdf</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => triggerPdfDownload(publishedResult.schedule, { includeBenchDiagrams: true, pdfTitle })}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download AI-Generated PDF (.pdf)</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCsvDownload(publishedResult.schedule)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Download AI-Generated CSV (.csv)</span>
                </button>
                <button
                  type="button"
                  onClick={() => printOfficialSeatingSheet(publishedResult.schedule, { pdfTitle })}
                  className="px-3.5 py-2.5 rounded-xl bg-[#040b19] border border-cyan-500/35 hover:border-cyan-400 text-cyan-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Sheet</span>
                </button>
              </div>

              {onProceedToUploadPdf && (
                <div className="pt-2 border-t border-emerald-500/25 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-emerald-200">
                    <strong>Next (Step 2):</strong> After downloading the AI PDF, separately upload it to broadcast to all registered students &amp; faculty.
                  </span>
                  <button
                    type="button"
                    onClick={() => onProceedToUploadPdf(publishedResult.schedule)}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Downloaded PDF &amp; Send to All Users</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-[11px] text-cyan-200 flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong>AI Auto-Generation Workflow:</strong> No manual PDF upload is needed here. When you click <strong>{isEdit ? 'Save & Generate Files' : 'Analyze & Generate AI PDF / CSV'}</strong> below, AI creates your official CSV and PDF seating sheet for download. After downloading and verifying the PDF, upload it separately in <strong>Admin &amp; Audit Center</strong> to send to all registered persons.
              </span>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="p-4 border-t border-cyan-500/20 bg-[#061024] shrink-0 flex items-center justify-end gap-3">
          {publishedResult ? (
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs shadow-lg cursor-pointer"
            >
              Done &amp; Close
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-lg disabled:opacity-60 transition-all cursor-pointer"
              >
                {submitting
                  ? (isEdit ? 'Analyzing & Saving...' : 'Analyzing & Generating...')
                  : (isEdit ? 'Save & Regenerate AI PDF / CSV' : 'Analyze & Generate AI PDF / CSV')}
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}

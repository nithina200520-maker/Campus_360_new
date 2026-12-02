import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  GraduationCap, 
  FlaskConical, 
  Utensils, 
  Compass, 
  Box, 
  ArrowRight, 
  ArrowLeft,
  Clock, 
  Bell, 
  User, 
  BookOpen, 
  Calendar,
  Sparkles,
  HelpCircle,
  LogOut,
  LayoutDashboard,
  Megaphone,
  CheckCircle2,
  FileText,
  X,
  Phone,
  Shield,
  Activity,
  Settings,
  Info
} from 'lucide-react';

function Tilt3DCard({ children, className = '', onClick, reducedMotion = false }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={reducedMotion ? undefined : {
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0px)`,
        transition: 'transform 0.15s ease-out, box-shadow 0.2s ease',
        transformStyle: 'preserve-3d'
      }}
      className={className}
    >
      {children}
    </div>
  );
}

export default function StudentDashboard({ currentUser, onNavigate, onLogout, onBack }) {
  const [activeSidebar, setActiveSidebar] = useState('overview');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');
  const [appSettings, setAppSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('campus360_student_settings');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      campusAlerts: true,
      examAlerts: true,
      lostFoundAlerts: true,
      canteenAlerts: true,
      reducedMotion: false,
      showQuickBadges: true,
    };
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [unreadNotifs, setUnreadNotifs] = useState(3);
  const navRef = useRef(null);

  const moduleNotifications = [
    {
      id: 'campus',
      name: 'Campus Indoor Navigation',
      icon: Compass,
      unread: 2,
      status: 'new',
      latestTitle: 'Campus route refresh published',
      latestMessage: 'New indoor navigation guidance for the admin block and library wing is live for all students.',
      latestTime: '10 mins ago',
      sender: 'Admin',
      category: 'Campus Update',
      isRead: false,
    },
    {
      id: 'exam',
      name: 'Exam System',
      icon: Calendar,
      unread: 0,
      status: 'clear',
      latestTitle: 'No new exam alerts',
      latestMessage: 'Your exam schedule is current and there are no new timetable updates to review right now.',
      latestTime: 'Today',
      sender: 'System',
      category: 'Exam Notice',
      isRead: true,
    },
    {
      id: 'lost-found',
      name: 'Lost and Found',
      icon: Box,
      unread: 3,
      status: 'new',
      latestTitle: 'Recovered item match update',
      latestMessage: 'A verified match for a reported smart watch has been added to your claims review queue.',
      latestTime: '32 mins ago',
      sender: 'Admin',
      category: 'Recovery Update',
      isRead: false,
    },
    {
      id: 'canteen',
      name: 'Smart Canteen',
      icon: Utensils,
      unread: 1,
      status: 'new',
      latestTitle: 'Meal pickup reminder',
      latestMessage: 'Your lunch order is ready for pickup at the priority counter and has been queued for dispatch.',
      latestTime: '2 hours ago',
      sender: 'Admin',
      category: 'Order Update',
      isRead: false,
    },
  ];

  const [notificationCards, setNotificationCards] = useState(moduleNotifications);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setNotificationCards((current) => {
        const next = [...current];
        const index = Math.floor(Math.random() * next.length);
        const target = next[index];
        const increment = Math.random() > 0.6 ? 1 : 0;
        if (increment === 0) return current;

        next[index] = {
          ...target,
          unread: target.unread + 1,
          status: 'new',
          isRead: false,
          latestTitle: `${target.name} update received`,
          latestMessage: target.name === 'Campus Indoor Navigation'
            ? 'A live campus update was published by the admin team and added to your alerts.'
            : target.name === 'Exam System'
              ? 'A new exam advisory has been published for your academic cohort.'
              : target.name === 'Lost and Found'
                ? 'A new report or claim update has arrived in your module queue.'
                : 'A new canteen status update has been posted for your order tracking.',
          latestTime: 'Just now',
          sender: 'Admin',
          category: target.name === 'Smart Canteen' ? 'Order Update' : 'System Update',
        };
        return next;
      });
    }, 18000);

    return () => clearInterval(interval);
  }, []);

  const totalUnreadNotifications = notificationCards.reduce((sum, item) => sum + item.unread, 0);

  useEffect(() => {
    setUnreadNotifs(totalUnreadNotifications);
  }, [totalUnreadNotifications]);

  const openModuleDetails = (card) => {
    setSelectedModule({
      ...card,
      containedMessage: card.latestMessage,
      readStatus: card.unread === 0 ? 'Read' : 'Unread',
    });
  };

  const markModuleRead = (cardId) => {
    setNotificationCards((current) => current.map((card) => (
      card.id === cardId
        ? { ...card, unread: 0, status: 'clear', isRead: true }
        : card
    )));
    setSelectedModule((current) => (
      current && current.id === cardId
        ? { ...current, unread: 0, status: 'clear', readStatus: 'Read' }
        : current
    ));
  };

  const markAllModuleReads = () => {
    setNotificationCards((current) => current.map((card) => ({
      ...card,
      unread: 0,
      status: 'clear',
      isRead: true,
    })));
    setSelectedModule((current) => current ? { ...current, unread: 0, status: 'clear', readStatus: 'Read' } : current);
  };

  const handleSidebarAction = (target) => {
    setSidebarOpen(false);

    if (target === 'overview') {
      setActiveSidebar('overview');
      return;
    }

    if (target === 'campus') {
      onNavigate('navigation');
      return;
    }

    if (target === 'exam') {
      onNavigate('exams');
      return;
    }

    if (target === 'lost-found') {
      onNavigate('lost-found');
      return;
    }

    if (target === 'canteen') {
      onNavigate('canteen');
      return;
    }

    if (target === 'notifications') {
      setShowNotifModal(true);
      return;
    }

    if (target === 'profile') {
      setShowProfileModal(true);
      return;
    }

    if (target === 'settings') {
      setSettingsSavedMsg('');
      setShowSettingsModal(true);
      return;
    }

    if (target === 'help') {
      setShowHelpModal(true);
      return;
    }

    if (target === 'about') {
      setShowAboutModal(true);
      return;
    }

    if (target === 'logout' && onLogout) {
      onLogout();
    }
  };

  useEffect(() => {
    fetch('/api/announcements')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.announcements) setAnnouncements(d.announcements);
      })
      .catch(() => {});
  }, []);

  const stats = [
    { label: "Buildings", count: 12, icon: Building2, color: "text-cyan-400", border: "border-cyan-500/40" },
    { label: "Classrooms", count: 48, icon: GraduationCap, color: "text-blue-400", border: "border-blue-500/40" },
    { label: "Labs", count: 6, icon: FlaskConical, color: "text-cyan-300", border: "border-cyan-400/40" },
    { label: "Canteen", count: 1, icon: Utensils, color: "text-sky-400", border: "border-sky-500/40" },
  ];

  const studentActivities = [
    { id: 1, title: "Canteen Fast-Track Pre-Booking", detail: "Token #CAN-4821 Confirmed (12:30 PM slot)", time: "25 mins ago", status: "Active" },
    { id: 2, title: "Navigation to CSE Lab - 1", detail: "Ground Floor route completed (120 m)", time: "2 hours ago", status: "Completed" },
    { id: 3, title: "Lost Item Claim Submitted", detail: "Noise ColorFit Smart Watch verification in progress", time: "Yesterday", status: "Pending" }
  ];

  const notificationsList = [
    { id: 1, title: "Canteen Token #CAN-4821 Ready", text: "Your lunch order is now being dispatched at Counter 1.", time: "10m ago" },
    { id: 2, title: "Lab 1 Equipment Calibrated", text: "CSE Department GPU clusters are online for afternoon lab sessions.", time: "1h ago" },
    { id: 3, title: "VTU Exam Seating Matrix", text: "Examination hall allocation has been synced to your profile.", time: "3h ago" }
  ];

  const ActiveNotificationIcon = selectedModule?.icon || Compass;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      
      {/* Top Action Bar: 3-Lines Menu Drawer + Notifications Bar + Active Session */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-4 sm:mb-6">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div ref={navRef} className="relative">
            <button
              type="button"
              aria-label="Open dashboard menu"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-[#09162e]/90 text-cyan-300 shadow-[0_0_15px_rgba(0,242,254,0.3)] transition-all hover:bg-cyan-500/25 hover:text-white cursor-pointer"
            >
              <span className="flex flex-col gap-1.5">
                <span className="block h-0.5 w-5 rounded-full bg-current"></span>
                <span className="block h-0.5 w-5 rounded-full bg-current"></span>
                <span className="block h-0.5 w-5 rounded-full bg-current"></span>
              </span>
            </button>

            {sidebarOpen && (
              <div className="absolute left-0 top-12 z-50 w-72 sm:w-80 max-h-[82vh] overflow-y-auto rounded-3xl border border-cyan-400/40 bg-[#09152b]/95 p-4 shadow-[0_0_35px_rgba(0,242,254,0.28)] backdrop-blur-xl">
                <div className="flex items-center justify-between gap-3 pb-3.5 mb-3 border-b border-cyan-500/20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-700 border border-cyan-400 flex items-center justify-center text-white font-extrabold shadow-[0_0_15px_rgba(0,242,254,0.5)]">
                      360°
                    </div>
                    <div>
                      <div className="text-xs font-black text-white tracking-wide">STUDENT HUB</div>
                      <div className="text-[10px] text-cyan-400/90 font-mono">USN: {currentUser?.usn || currentUser?.usnOrId || "4HG22CS045"}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close dashboard menu"
                    onClick={() => setSidebarOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleSidebarAction('overview')}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeSidebar === 'overview'
                        ? 'bg-gradient-to-r from-cyan-500/30 to-blue-600/25 border border-cyan-400 text-white shadow-[0_0_15px_rgba(0,242,254,0.3)]'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                    <span>Overview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('campus')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                      <span>Campus Navigation</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-300">3D</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('lost-found')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Box className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                      <span>Lost &amp; Found</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-300">Hub</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('canteen')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Utensils className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                      <span>Smart Canteen</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-300">Fast</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('exam')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <GraduationCap className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                      <span>Exam Management</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-400/40 text-cyan-300 font-bold">VTU</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('profile')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <User className="w-4 h-4 text-cyan-400" />
                    <span>My Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('notifications')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Bell className="w-4 h-4 text-cyan-400" />
                      <span>Notifications</span>
                    </div>
                    {unreadNotifs > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-500 text-black font-bold">
                        {unreadNotifs}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('settings')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-cyan-400" />
                    <span>Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('help')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-cyan-400" />
                    <span>Help &amp; Support</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarAction('about')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <Info className="w-4 h-4 text-cyan-400" />
                    <span>About App</span>
                  </button>

                  <div className="pt-2 mt-2 border-t border-cyan-500/20">
                    <button
                      type="button"
                      onClick={() => handleSidebarAction('logout')}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-all cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout Session</span>
                    </button>
                  </div>
                </nav>

                <div className="mt-3 pt-3 border-t border-cyan-500/20 text-[10px] space-y-1 text-slate-400">
                  <div className="font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-3 h-3" />
                    <span>Campus Security Desk</span>
                  </div>
                  <div>Main Gate: +91 8172 245001</div>
                  <div>IT Support: itdesk@gechassan.ac.in</div>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Bar Button inside the 3-Lines Top Bar */}
          <button
            type="button"
            onClick={() => setShowNotifModal(true)}
            className="flex items-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-3.5 rounded-xl border border-cyan-400/40 bg-[#09162e]/90 text-xs font-bold text-white shadow-[0_0_15px_rgba(0,242,254,0.2)] transition-all hover:border-cyan-400 hover:bg-cyan-500/20 cursor-pointer"
          >
            <Bell className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>Notifications</span>
            <span className="rounded-full bg-cyan-500 px-1.5 sm:px-2 py-0.5 text-[10px] font-extrabold text-black">
              {totalUnreadNotifications}<span className="hidden sm:inline"> unread</span>
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="text-[11px] text-cyan-300 font-semibold flex items-center gap-1.5 bg-cyan-950/80 px-2.5 sm:px-3.5 py-1.5 rounded-full border border-cyan-400/30">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0"></span>
            <span><span className="hidden sm:inline">Student </span>Active Session</span>
          </div>
        </div>
      </div>

      {/* Main Dashboard Content (Starts immediately with Welcome Banner for Mobile & Desktop) */}
      <div className="space-y-6">
        <div className="space-y-6">

          {/* Welcome Banner Card */}
          <div className="relative overflow-hidden rounded-3xl bg-[#0a1835]/90 backdrop-blur-xl border border-cyan-400/40 p-6 sm:p-8 shadow-[0_0_35px_rgba(6,182,212,0.25)]">
            <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10 text-left">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Government Engineering College, Mosalehosahalli, Hassan</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
                  Welcome, {currentUser?.name || "Nithin A"} 👋
                </h1>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-4">
                  Explore your campus with Campus 360 — 3D spatial turn-by-turn navigation, direct lost &amp; found item recovery alerts, and zero-wait priority canteen pre-booking.
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-cyan-300 font-medium">
                  <span className="flex items-center gap-1.5 bg-[#060e20] px-3 py-1.5 rounded-lg border border-cyan-500/20">
                    <GraduationCap className="w-4 h-4 text-cyan-400" />
                    {currentUser?.department || "Computer Science & Engineering"}
                  </span>
                  <span className="flex items-center gap-1.5 bg-[#060e20] px-3 py-1.5 rounded-lg border border-cyan-500/20">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    {currentUser?.semester || "5th Semester"} • USN: <strong className="text-white font-mono">{currentUser?.usn || currentUser?.usnOrId || "4HG22CS045"}</strong>
                  </span>
                </div>
              </div>

              {/* Embedded Campus Photo */}
              <div className="relative w-full md:w-72 h-44 rounded-2xl overflow-hidden border border-cyan-400/40 shadow-[0_0_20px_rgba(0,242,254,0.3)] group flex-shrink-0">
                <img 
                  src="/images/campus_bg.jpg" 
                  alt="GEC Mosalehosahalli Campus" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060b18] via-transparent to-transparent"></div>
                <div className="absolute bottom-2 left-3 right-3 text-[11px] font-semibold text-white truncate drop-shadow">
                  Main Academic Block &amp; Quadrangle
                </div>
              </div>
            </div>
          </div>

          {/* 4 Stat Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stats.map((s, idx) => {
              const Icon = s.icon;
              return (
                <Tilt3DCard 
                  key={idx}
                  reducedMotion={appSettings.reducedMotion}
                  className={`p-4 rounded-2xl bg-[#09152b]/80 backdrop-blur-md border ${s.border} shadow-[0_0_15px_rgba(6,182,212,0.15)] flex items-center justify-between text-left`}
                >
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-0.5">
                      {s.count}
                    </div>
                    <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      {s.label}
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/60 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                    <Icon className="w-5 h-5" />
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>

          {/* 6 Main 3D Dashboard Cards (Master Prompt Requirement 11) */}
          <div className="space-y-4">
            <div className="flex justify-between items-center text-left">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                <span>Core Smart Campus Services</span>
              </h2>
              <span className="text-xs text-slate-400">Select any card to launch module</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Campus Navigation */}
              <Tilt3DCard
                reducedMotion={appSettings.reducedMotion}
                onClick={() => onNavigate('navigation')}
                className="group cursor-pointer p-5 rounded-3xl bg-[#09162e]/85 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(0,242,254,0.45)] transition-all flex flex-col justify-between text-left"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600/30 to-blue-500/30 border border-cyan-400/60 flex items-center justify-center text-cyan-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] transition-all">
                      <Compass className="w-6 h-6 text-cyan-300" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-950/80 border border-cyan-400/30 text-cyan-300">
                      3D WebGL
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                    1. Campus Navigation
                  </h3>
                  <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                    Interactive 3D building models, turn-by-turn routing to CSE Labs, Principal Office, and Library.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-cyan-500/15 text-xs font-bold text-cyan-400">
                  <span>Open 3D Map</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Tilt3DCard>

              {/* Card 2: Lost & Found */}
              <Tilt3DCard
                reducedMotion={appSettings.reducedMotion}
                onClick={() => onNavigate('lost-found')}
                className="group cursor-pointer p-5 rounded-3xl bg-[#09162e]/85 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(0,242,254,0.45)] transition-all flex flex-col justify-between text-left"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600/30 to-blue-500/30 border border-cyan-400/60 flex items-center justify-center text-cyan-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] transition-all">
                      <Box className="w-6 h-6 text-cyan-300" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-950/80 border border-cyan-400/30 text-cyan-300">
                      Community Hub
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                    2. Lost &amp; Found
                  </h3>
                  <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                    Report misplaced valuables, upload photos, search recovered IDs, and claim items with ownership proof.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-cyan-500/15 text-xs font-bold text-cyan-400">
                  <span>Report / Claim Item</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Tilt3DCard>

              {/* Card 3: Smart Canteen */}
              <Tilt3DCard
                reducedMotion={appSettings.reducedMotion}
                onClick={() => onNavigate('canteen')}
                className="group cursor-pointer p-5 rounded-3xl bg-[#09162e]/85 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(0,242,254,0.45)] transition-all flex flex-col justify-between text-left"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600/30 to-blue-500/30 border border-cyan-400/60 flex items-center justify-center text-cyan-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] transition-all">
                      <Utensils className="w-6 h-6 text-cyan-300" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-950/80 border border-cyan-400/30 text-cyan-300">
                      Pre-Booking
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                    3. Smart Canteen
                  </h3>
                  <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                    Online meal booking, breakfast/lunch ordering, time-slot selection, and QR priority counter queue.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-cyan-500/15 text-xs font-bold text-cyan-400">
                  <span>Order Food Now</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Tilt3DCard>

              {/* Card 4: Exam System & Seating */}
              <Tilt3DCard
                reducedMotion={appSettings.reducedMotion}
                onClick={() => onNavigate('exams')}
                className="group cursor-pointer p-5 rounded-3xl bg-[#09162e]/85 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(0,242,254,0.45)] transition-all flex flex-col justify-between text-left"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600/30 to-blue-500/30 border border-cyan-400/60 flex items-center justify-center text-cyan-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] transition-all">
                      <GraduationCap className="w-6 h-6 text-cyan-300" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-950/80 border border-cyan-400/30 text-cyan-300">
                      VTU / IA
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                    4. Exam Management System
                  </h3>
                  <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                    VTU timetable updates, instant hall seating matrix, USN room locator, and digital timetable documents.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-cyan-500/15 text-xs font-bold text-cyan-400">
                  <span>Open Exam System</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Tilt3DCard>
            </div>

            {/* Row 2: Activities & Campus Announcements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Card 4: My Activities */}
              <div className="p-5 rounded-3xl bg-[#09152b]/85 backdrop-blur-md border border-cyan-500/30 text-left">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-cyan-500/20">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>5. My Activities</span>
                  </div>
                  <span className="text-[10px] text-cyan-400 font-mono">Live Sync</span>
                </div>
                <div className="space-y-3">
                  {studentActivities.map((act) => (
                    <div key={act.id} className="p-2.5 rounded-xl bg-[#060e20] border border-cyan-500/10 text-xs">
                      <div className="flex items-center justify-between font-semibold text-slate-200">
                        <span>{act.title}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">{act.status}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{act.detail}</div>
                      <div className="text-[9px] text-slate-500 mt-1">{act.time}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 5: Campus Announcements */}
              <div className="p-5 rounded-3xl bg-[#09152b]/85 backdrop-blur-md border border-cyan-500/30 text-left">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-cyan-500/20">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Megaphone className="w-4 h-4 text-cyan-400" />
                    <span>6. Campus Notices</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Institutional</span>
                </div>
                <div className="space-y-2.5 overflow-y-auto max-h-[220px] pr-1">
                  {announcements.map((ann) => (
                    <div key={ann.id} className="p-2.5 rounded-xl bg-[#060e20] border border-cyan-500/10 text-xs">
                      <div className="flex items-center justify-between text-[11px] font-bold text-white mb-0.5">
                        <span className="truncate">{ann.title}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 line-clamp-2">{ann.summary}</div>
                      <div className="flex items-center justify-between text-[9px] text-cyan-400/80 mt-1">
                        <span>{ann.author}</span>
                        <span>{ann.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {selectedModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg rounded-3xl border border-cyan-400/50 bg-[#09152b] p-6 text-left shadow-[0_0_40px_rgba(0,242,254,0.4)]">
            <button
              type="button"
              onClick={() => setSelectedModule(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400 bg-cyan-500/20 text-cyan-300">
                <ActiveNotificationIcon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300">Notification Details</div>
                <h3 className="text-xl font-bold text-white">{selectedModule.name}</h3>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Title</div>
                <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] px-3 py-2 text-sm font-semibold text-cyan-300">
                  {selectedModule.latestTitle}
                </div>
              </div>

              <div>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Message</div>
                <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] px-3 py-3 text-sm leading-relaxed text-slate-200">
                  {selectedModule.containedMessage || selectedModule.latestMessage}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
                <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Date &amp; Time</div>
                  <div className="mt-1 font-medium text-white">{selectedModule.latestTime}</div>
                </div>
                <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Sender</div>
                  <div className="mt-1 font-medium text-white">{selectedModule.sender || 'Admin'}</div>
                </div>
                <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Category</div>
                  <div className="mt-1 font-medium text-white">{selectedModule.category || 'System Update'}</div>
                </div>
                <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Status</div>
                  <div className="mt-1 font-medium text-white">{selectedModule.readStatus || (selectedModule.unread > 0 ? 'Unread' : 'Read')}</div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => markModuleRead(selectedModule.id)}
                className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-black transition hover:bg-cyan-400"
              >
                Mark as Read
              </button>
              <button
                type="button"
                onClick={markAllModuleReads}
                className="rounded-xl border border-cyan-400/40 bg-[#0d1e33] px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-[#112844]"
              >
                Mark All as Read
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedModule(null);
                  setShowNotifModal(true);
                }}
                className="rounded-xl border border-cyan-400/40 bg-[#0d1e33] px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-[#112844]"
              >
                View All Notifications
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedModule(null);
                  handleSidebarAction(selectedModule.id);
                }}
                className="rounded-xl border border-cyan-400/40 bg-[#0d1e33] px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-[#112844]"
              >
                Open Related Module
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Student Profile Details */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-[#09152b] border border-cyan-400/50 shadow-[0_0_40px_rgba(0,242,254,0.4)] text-left">
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 font-bold text-lg">
                {currentUser?.name?.charAt(0) || "S"}
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{currentUser?.name || "Nithin A"}</h3>
                <p className="text-xs text-cyan-400 font-mono">USN: {currentUser?.usn || currentUser?.usnOrId || "4HG22CS045"}</p>
              </div>
            </div>
            <div className="space-y-2.5 text-xs text-slate-300 border-t border-cyan-500/20 pt-3">
              <div className="flex justify-between py-1 border-b border-cyan-500/10">
                <span className="text-slate-400">Institutional Email:</span>
                <span className="text-white font-mono">{currentUser?.email || "nithin@gechassan.ac.in"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-500/10">
                <span className="text-slate-400">Registered Department:</span>
                <span className="text-white">{currentUser?.department || "Computer Science & Engineering"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-500/10">
                <span className="text-slate-400">Academic Semester:</span>
                <span className="text-white">{currentUser?.semester || "5th Semester"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-500/10">
                <span className="text-slate-400">Campus Verification:</span>
                <span className="text-green-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  VTU Authorized Record
                </span>
              </div>
            </div>
            <div className="mt-5 text-center">
              <button
                onClick={() => setShowProfileModal(false)}
                className="px-5 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs hover:bg-cyan-400"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Help & Support */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-[#09152b] border border-cyan-400/50 shadow-[0_0_40px_rgba(0,242,254,0.4)] text-left">
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Help &amp; Campus Assistance</h3>
                <p className="text-[11px] text-slate-400">Government Engineering College, Hassan</p>
              </div>
            </div>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-[#060e20] border border-cyan-500/20">
                <div className="font-bold text-cyan-300">Campus Emergency Hotline</div>
                <div className="text-[11px] text-slate-400 mt-0.5">+91 8172 245001 (Available 24x7)</div>
              </div>
              <div className="p-3 rounded-xl bg-[#060e20] border border-cyan-500/20">
                <div className="font-bold text-cyan-300">IT &amp; Smart Portal Helpdesk</div>
                <div className="text-[11px] text-slate-400 mt-0.5">support.campus360@gechassan.ac.in</div>
              </div>
              <div className="p-3 rounded-xl bg-[#060e20] border border-cyan-500/20">
                <div className="font-bold text-cyan-300">Student Welfare &amp; Proctorial Board</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Main Administrative Block, Room 104</div>
              </div>
            </div>
            <div className="mt-5 text-center">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs hover:bg-cyan-400"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Notifications Bar Overlay */}
      {showNotifModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setShowNotifModal(false)}
        >
          <div
            className="relative w-full max-w-3xl p-5 sm:p-6 rounded-3xl bg-[#09152b] border border-cyan-400/50 shadow-[0_0_40px_rgba(0,242,254,0.4)] text-left max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-cyan-500/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Notifications</h2>
                  <p className="text-[11px] text-slate-400">Module alerts and live campus updates</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="rounded-full border border-cyan-400/30 bg-cyan-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">
                  {totalUnreadNotifications} unread
                </div>
                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setShowNotifModal(false)}
                  className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {notificationCards.map((card) => {
                const Icon = card.icon;
                const isNew = card.status === 'new' && card.unread > 0;

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setShowNotifModal(false);
                      openModuleDetails(card);
                    }}
                    className="group rounded-2xl border border-cyan-500/20 bg-[#060e20] p-4 text-left shadow-[0_0_15px_rgba(6,182,212,0.12)] transition-all hover:border-cyan-400 hover:shadow-[0_0_25px_rgba(0,242,254,0.3)] cursor-pointer"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-950/60 text-cyan-300">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Module</div>
                          <div className="text-sm font-bold text-white">{card.name}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-2.5 w-2.5 rounded-full ${isNew ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]' : 'bg-slate-600'}`}
                        ></span>
                        {card.unread > 0 && (
                          <span className="rounded-full bg-cyan-500 px-1.5 py-0.5 text-[10px] font-bold text-black">
                            {card.unread}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mb-2 text-[11px] font-semibold text-cyan-300">{card.latestTitle}</div>
                    <div className="line-clamp-2 text-[11px] leading-relaxed text-slate-300">{card.latestMessage}</div>

                    <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{card.sender}</span>
                      <span>{card.latestTime}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-3 border-t border-cyan-500/20 flex justify-between items-center text-xs">
              <button
                type="button"
                onClick={markAllModuleReads}
                className="text-cyan-400 hover:underline font-semibold cursor-pointer"
              >
                Mark all as read
              </button>
              <button
                type="button"
                onClick={() => setShowNotifModal(false)}
                className="px-4 py-1.5 rounded-xl bg-cyan-500 text-black font-bold hover:bg-cyan-400 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Settings */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="relative w-full max-w-md p-6 rounded-3xl bg-[#09152b] border border-cyan-400/50 shadow-[0_0_40px_rgba(0,242,254,0.4)] text-left max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close settings"
              onClick={() => setShowSettingsModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">App Settings</h3>
                <p className="text-[11px] text-slate-400">Customize notifications and display preferences</p>
              </div>
            </div>

            {settingsSavedMsg && (
              <div className="mb-3 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{settingsSavedMsg}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Notification Modules</div>
              {[
                { key: 'campusAlerts', label: 'Campus Navigation Updates', desc: 'Blueprint route and facility alerts' },
                { key: 'examAlerts', label: 'Exam System Notices', desc: 'VTU / IA schedule and hall allocation' },
                { key: 'lostFoundAlerts', label: 'Lost & Found Matches', desc: 'Item recovery and claim status updates' },
                { key: 'canteenAlerts', label: 'Smart Canteen Orders', desc: 'Token dispatch and pickup reminders' },
              ].map((pref) => (
                <label
                  key={pref.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#060e20] border border-cyan-500/20 cursor-pointer hover:border-cyan-400/40"
                >
                  <div>
                    <div className="font-bold text-white">{pref.label}</div>
                    <div className="text-[10px] text-slate-400">{pref.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!appSettings[pref.key]}
                    onChange={(e) => setAppSettings((prev) => ({ ...prev, [pref.key]: e.target.checked }))}
                    className="h-4 w-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </label>
              ))}

              <div className="pt-2 text-[10px] font-bold uppercase tracking-wider text-cyan-300">Interface Preferences</div>
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#060e20] border border-cyan-500/20 cursor-pointer hover:border-cyan-400/40">
                <div>
                  <div className="font-bold text-white">Reduced Card Motion</div>
                  <div className="text-[10px] text-slate-400">Minimize 3D tilt animations on cards</div>
                </div>
                <input
                  type="checkbox"
                  checked={!!appSettings.reducedMotion}
                  onChange={(e) => setAppSettings((prev) => ({ ...prev, reducedMotion: e.target.checked }))}
                  className="h-4 w-4 accent-cyan-400 rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="mt-5 pt-3 border-t border-cyan-500/20 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  const defaults = {
                    campusAlerts: true,
                    examAlerts: true,
                    lostFoundAlerts: true,
                    canteenAlerts: true,
                    reducedMotion: false,
                    showQuickBadges: true,
                  };
                  setAppSettings(defaults);
                  localStorage.setItem('campus360_student_settings', JSON.stringify(defaults));
                  setSettingsSavedMsg('Settings restored to defaults.');
                }}
                className="text-slate-400 hover:text-white font-semibold cursor-pointer"
              >
                Reset Defaults
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-cyan-500/30 text-slate-300 hover:text-white font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('campus360_student_settings', JSON.stringify(appSettings));
                    setSettingsSavedMsg('Preferences saved successfully.');
                  }}
                  className="px-4 py-1.5 rounded-xl bg-cyan-500 text-black font-bold hover:bg-cyan-400 cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: About App */}
      {showAboutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setShowAboutModal(false)}
        >
          <div
            className="relative w-full max-w-md p-6 rounded-3xl bg-[#09152b] border border-cyan-400/50 shadow-[0_0_40px_rgba(0,242,254,0.4)] text-left max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close about app"
              onClick={() => setShowAboutModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-700 border border-cyan-400 flex items-center justify-center text-white font-extrabold shadow-[0_0_15px_rgba(0,242,254,0.5)]">
                360°
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">Campus 360°</h3>
                <p className="text-[11px] text-cyan-300 font-semibold">Smart Campus Management System • v2.6</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-[#060e20] border border-cyan-500/20">
                <div className="font-bold text-cyan-300 mb-1">Institution</div>
                <div className="text-white font-semibold">Government Engineering College, Mosalehosahalli</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Hassan District - 573212, Karnataka, India</div>
              </div>

              <div className="p-3 rounded-xl bg-[#060e20] border border-cyan-500/20">
                <div className="font-bold text-cyan-300 mb-1.5">Integrated Campus Modules</div>
                <ul className="space-y-1 text-[11px] text-slate-300 list-disc pl-4">
                  <li>Blueprint-Based Indoor Corridor Navigation &amp; Photo Guide</li>
                  <li>Community-Verified Lost &amp; Found Recovery Registry</li>
                  <li>Smart Canteen Pre-Booking &amp; Priority Pickup Queue</li>
                  <li>VTU / IA Exam Timetable &amp; Room Seating Locator</li>
                </ul>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-[#060e20] border border-cyan-500/20 text-[11px]">
                <span className="text-slate-400">Logged-in Account Role</span>
                <span className="font-bold text-cyan-300 uppercase">{currentUser?.role || 'Student'}</span>
              </div>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setShowAboutModal(false)}
                className="px-5 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs hover:bg-cyan-400 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

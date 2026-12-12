import React, { useState, useRef, useEffect } from 'react';
import { Compass, Box, Bell, User, LogOut, Shield, ChevronRight, ArrowLeft, LayoutDashboard, Briefcase, X, Check, CheckCircle2, MapPin, Trash2, GraduationCap, Menu } from 'lucide-react';
import { formatSystemDateTime, formatSystemTime } from '../utils/dateTime';
import { fetchModuleNotifications, markNotificationsRead, parseNotificationPayload } from '../utils/notifications';

function SwipeableNotificationItem({ notification, onDelete, onMarkRead, onOpen }) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, isDragging: false, lock: null });

  const THRESHOLD = 60; // Pixels to drag left before committing to delete
  const MAX_REVEAL = 85;

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      isDragging: true,
      lock: null,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    if (!dragRef.current.lock) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // Vertical scroll - disengage horizontal swipe
        dragRef.current.isDragging = false;
        setIsDragging(false);
        setOffsetX(0);
        return;
      }
      dragRef.current.lock = 'h';
      setIsDragging(true);
    }

    if (dragRef.current.lock === 'h') {
      // Allow dragging left only (negative values)
      const clamped = Math.min(0, Math.max(-MAX_REVEAL - 25, dx));
      setOffsetX(clamped);
    }
  };

  const executeDelete = () => {
    setIsRemoving(true);
    setOffsetX(-350);
    setTimeout(() => {
      onDelete(notification.id);
    }, 220);
  };

  const handlePointerEnd = () => {
    if (!dragRef.current.isDragging) return;
    dragRef.current.isDragging = false;
    setIsDragging(false);

    if (offsetX <= -THRESHOLD) {
      executeDelete();
    } else {
      setOffsetX(0);
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl transition-all duration-200 select-none ${
        isRemoving ? 'max-h-0 opacity-0 my-0 py-0' : 'max-h-28 opacity-100'
      }`}
      style={{ touchAction: 'pan-y' }}
    >
      {/* Background Revealed Red Delete Action */}
      <div
        onClick={executeDelete}
        className="absolute inset-y-0 right-0 w-[85px] bg-gradient-to-l from-rose-600 to-rose-700 flex items-center justify-center gap-1.5 text-white font-bold text-xs cursor-pointer hover:bg-rose-500 transition-colors z-0"
        title="Delete Notification"
      >
        <Trash2 className="w-3.5 h-3.5 text-white" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Delete</span>
      </div>

      {/* Front Card that translates on swipe */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={() => {
          if (Math.abs(offsetX) < 5 && onOpen) onOpen(notification);
        }}
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.2, 0.9, 0.3, 1)',
        }}
        className={`campus-notification-item relative z-10 p-2.5 rounded-xl bg-[#040e22] border transition-colors cursor-pointer group shadow-sm ${
          notification.isRead
            ? 'border-slate-700/40 opacity-75 hover:border-cyan-500/30'
            : 'border-cyan-400/50 hover:border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.12)]'
        }`}
      >
        <div className="flex items-center justify-between text-[11px] font-bold text-white mb-0.5">
          <div className="flex items-center gap-1.5 truncate pr-2">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              notification.isRead ? 'bg-slate-500' : 'bg-cyan-400 animate-pulse'
            }`}></span>
            <span className="truncate">{notification.title}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[9px] text-cyan-400 font-normal" title={notification.fullTime || notification.time}>{notification.time}</span>
            {!notification.isRead && onMarkRead && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkRead(notification.id);
                }}
                className="p-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/15 rounded transition-colors"
                title="Mark as read"
              >
                <Check className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                executeDelete();
              }}
              className="p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
              title="Delete Notification"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
        <p className="text-[10px] text-slate-300 leading-relaxed pl-3 line-clamp-2">{notification.body}</p>
      </div>
    </div>
  );
}

export default function Navbar({ currentPage, setCurrentPage, currentUser, visualTheme, onVisualThemeChange, onLogout, onLandingStart, onBack, canGoBack }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCollegeLocation, setShowCollegeLocation] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const pollSeqRef = useRef(0);

  const dismissedStorageKey = `campus360_dismissed_notifs_${currentUser?.id || 'guest'}`;
  const getDismissedIds = () => {
    try {
      const raw = localStorage.getItem(dismissedStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const addDismissedIds = (idsToAdd) => {
    try {
      const merged = Array.from(new Set([...getDismissedIds(), ...idsToAdd]));
      localStorage.setItem(dismissedStorageKey, JSON.stringify(merged.slice(-200)));
    } catch {}
  };

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const fetchLiveNotifications = async () => {
      const seq = ++pollSeqRef.current;
      try {
        const data = await fetchModuleNotifications(currentUser);
        if (seq !== pollSeqRef.current) return;
        if (data.success && Array.isArray(data.notifications)) {
          const dismissedSet = new Set(getDismissedIds());
          const visible = data.notifications
            .filter((n) => !dismissedSet.has(n.id))
            .map((n) => ({
              id: n.id,
              title: n.title,
              body: parseNotificationPayload(n.message || n.body).bodyText,
              time: n.createdAt ? formatSystemTime(n.createdAt) : (n.time || 'Recently'),
              fullTime: n.createdAt ? formatSystemDateTime(n.createdAt) : (n.time || ''),
              isRead: Boolean(n.isRead),
              linkUrl: n.linkUrl || '/exams',
              moduleKey: n.moduleKey || 'campus',
            }));
          setNotifications(visible);
          setUnreadCount(visible.filter((n) => !n.isRead).length);
        }
      } catch {}
    };
    fetchLiveNotifications();
    const interval = setInterval(fetchLiveNotifications, 6000);
    window.addEventListener('campus360:notifications-updated', fetchLiveNotifications);
    window.addEventListener('focus', fetchLiveNotifications);
    return () => {
      clearInterval(interval);
      window.removeEventListener('campus360:notifications-updated', fetchLiveNotifications);
      window.removeEventListener('focus', fetchLiveNotifications);
    };
  }, [currentUser]);

  const handleMarkSingleRead = async (id) => {
    pollSeqRef.current += 1;
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(next.filter((n) => !n.isRead).length);
      return next;
    });
    try {
      await markNotificationsRead({ id, userId: currentUser?.id });
    } catch {}
  };

  const handleDeleteNotification = async (id) => {
    pollSeqRef.current += 1;
    addDismissedIds([id]);
    setNotifications((prev) => {
      const next = prev.filter((n) => n.id !== id);
      setUnreadCount(next.filter((n) => !n.isRead).length);
      return next;
    });
    try {
      await markNotificationsRead({ id, userId: currentUser?.id });
    } catch {}
  };

  const handleMarkAllRead = async () => {
    pollSeqRef.current += 1;
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      const ids = notifications.map((n) => n.id).filter(Boolean);
      await markNotificationsRead({ id: 'all', ids, userId: currentUser?.id });
    } catch {}
  };

  const handleClearAll = async () => {
    pollSeqRef.current += 1;
    const ids = notifications.map((n) => n.id).filter(Boolean);
    addDismissedIds(ids);
    setNotifications([]);
    setUnreadCount(0);
    try {
      await markNotificationsRead({ id: 'all', ids, userId: currentUser?.id });
    } catch {}
  };

  const handleOpenNotification = async (notif) => {
    if (!notif.isRead) {
      await handleMarkSingleRead(notif.id);
    }
    setShowNotifications(false);
    if (notif.moduleKey === 'exam' || String(notif.linkUrl || '').includes('exam')) {
      setCurrentPage('exams');
    } else if (notif.moduleKey === 'lost-found' || String(notif.linkUrl || '').includes('lost-found')) {
      setCurrentPage('lost-found');
    } else if (notif.moduleKey === 'campus' || String(notif.linkUrl || '').includes('navigation')) {
      setCurrentPage('navigation');
    }
  };
  const adminModules = currentUser?.admin_modules || currentUser?.adminModules || [];
  const adminModuleSlugs = adminModules.map((module) => (
    typeof module === 'string' ? module : module.slug || module.module_slug
  ));
  const isScopedAdmin = adminModuleSlugs.length > 0;
  const isMainAdmin = currentUser?.role === 'admin' || currentUser?.role === 'main_admin' || currentUser?.is_main_admin === true;
  const getDashboardTarget = () => {
    if (!currentUser) return 'landing';
    if (isMainAdmin) return 'admin-dashboard';
    if (currentUser.role === 'faculty' || currentUser.role === 'teacher') return 'faculty-dashboard';
    return 'dashboard';
  };

  const getDashboardLabel = () => {
    if (isMainAdmin) return 'Main Admin Dashboard';
    if (currentUser?.role === 'faculty' || currentUser?.role === 'teacher') return 'Faculty Dashboard';
    return 'Student Dashboard';
  };

  const getRoleBadgeStyle = (role) => {
    if (isMainAdmin) return 'bg-blue-950/80 border-blue-400/50 text-blue-300';
    if (isScopedAdmin) return 'bg-violet-950/80 border-violet-400/50 text-violet-300';
    if (role === 'faculty' || role === 'teacher') return 'bg-amber-950/80 border-amber-400/50 text-amber-300';
    return 'bg-cyan-950/80 border-cyan-400/50 text-cyan-300';
  };

  const dashboardTarget = getDashboardTarget();
  const isDashboardActive = currentPage === 'dashboard'
    || currentPage === 'faculty-dashboard'
    || currentPage === 'admin-dashboard';
  const canAccessModule = () => true;

  return (
    <header className={`sticky top-0 z-50 bg-[#060b18]/85 backdrop-blur-md border-b border-cyan-500/20 ${currentPage === 'landing' ? 'gov-navbar' : ''}`}>
      {/* Top institutional strip */}
      <div className="bg-[#040814] px-4 py-1 border-b border-cyan-500/10 text-xs flex justify-between items-center text-slate-400">
        {currentPage === 'landing' ? (
          <div className="gov-institution-strip">
            <div className="gov-strip-dept"><img className="gov-state-seal" src="/images/navigation/karanataka%20logo.jpeg" alt="Government of Karnataka emblem" /><span><strong>GOVT. OF KARNATAKA</strong><small>Department of Technical Education</small></span></div>
            <div className="gov-strip-college"><strong>Government Engineering College, Mosalehosahalli, Hassan</strong><small>Affiliated to VTU, Belagavi &middot; Established 2019</small><small>Smart Campus 360&deg; Unified System</small></div>
            <div className="gov-strip-system"><span className="gov-vtu-lockup"><span><strong>VTU AFFILIATED</strong><small>Belagavi &middot; Karnataka</small></span><img className="gov-header-vtu-seal" src="/images/navigation/karanataka%20logo.jpeg" alt="Government of Karnataka emblem" /></span><small>QR-secured official campus services</small></div>
          </div>
        ) : <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-[9px] text-cyan-300 font-bold">
            G
          </div>
          <span className="tracking-wide uppercase font-semibold text-slate-300">
            Government Engineering College, Mosalehosahalli, Hassan
          </span>
          <span className="hidden md:inline text-cyan-500/60">• Smart Campus 360 Unified System</span>
        </div>}
        <div className="flex items-center gap-3">
          {currentUser && currentPage !== 'landing' && (
            <span className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] border uppercase font-bold tracking-wider ${getRoleBadgeStyle(currentUser.role)}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
              {isMainAdmin ? 'Main Admin' : isScopedAdmin ? 'Allotted Admin' : ((currentUser.role === 'faculty' || currentUser.role === 'teacher') ? 'Faculty' : currentUser.role)}
            </span>
          )}
        </div>
      </div>

      {/* Main navigation header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Left side: Back Button + Brand logo */}
        <div className="gov-navbar-brand-cluster flex items-center gap-3">
          {canGoBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-400/60 text-cyan-300 hover:text-white hover:bg-cyan-500/30 hover:border-cyan-300 shadow-[0_0_18px_rgba(0,242,254,0.35)] transition-all text-xs font-bold group cursor-pointer"
              title="Go Back to previous page"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-1 transition-transform" />
              <span>Back</span>
            </button>
          )}

          {currentPage === 'landing' && (
            <img className="gov-vtu-seal" src="/images/navigation/vtu-seal-campus360.jpeg" alt="Visvesvaraya Technological University seal" />
          )}
          <div 
            onClick={() => setCurrentPage(currentUser ? dashboardTarget : 'landing')}
            className="gov-navbar-brand flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-700 flex items-center justify-center border border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)] group-hover:shadow-[0_0_25px_rgba(6,182,212,0.7)] transition-all">
              <span className="font-extrabold text-white text-base tracking-tighter">360°</span>
              <span className="gov-brand-orbit" aria-hidden="true"></span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="gov-navbar-brand-title text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent italic">
                  Campus 360°
                </span>
              </div>
              <div className="gov-navbar-brand-subtitle text-[10px] tracking-wider text-cyan-400/80 uppercase font-medium -mt-0.5">
                Smart Campus Management
              </div>
            </div>
          </div>
        </div>

        {/* Center navigation links */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {currentUser && (
            <>
              <button
                onClick={() => setCurrentPage(dashboardTarget)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                  isDashboardActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                <span>{getDashboardLabel()}</span>
              </button>

              {/* If Allotted Module Admin, also provide direct link to Module Admin Workspace */}
              {isScopedAdmin && !isMainAdmin && (
                <button
                  onClick={() => setCurrentPage('module-admin-dashboard')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                    currentPage === 'module-admin-dashboard'
                      ? 'bg-violet-500/25 text-violet-300 border border-violet-400/50 shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                      : 'text-violet-300 hover:text-white hover:bg-violet-500/10 border border-violet-500/20'
                  }`}
                  title="Allotted Admin Management Workspace"
                >
                  <Shield className="w-4 h-4 text-violet-400" />
                  <span>Module Admin</span>
                </button>
              )}

              <div className="relative group">
                <button
                  onClick={() => setCurrentPage('navigation')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                    currentPage === 'navigation' || currentPage === 'exams'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Compass className="w-4 h-4 text-cyan-400" />
                  <span>Campus Navigation</span>
                </button>
                {/* Hover/Focus sub-menu placing Exam Management under Campus Navigation */}
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all duration-150 absolute left-0 top-full pt-1.5 z-50 w-56">
                  <div className="rounded-2xl border border-cyan-400/35 bg-[#08152e]/95 p-1.5 shadow-[0_0_25px_rgba(0,242,254,0.2)] backdrop-blur-xl space-y-1">
                    <button
                      onClick={() => setCurrentPage('navigation')}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition ${
                        currentPage === 'navigation' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Indoor Blueprint Map</span>
                    </button>
                    <button
                      onClick={() => setCurrentPage('exams')}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition ${
                        currentPage === 'exams' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                      <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Exam Management</span>
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setCurrentPage('lost-found')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                  currentPage === 'lost-found'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Box className="w-4 h-4 text-cyan-400" />
                Lost & Found
              </button>
            </>
          )}
          {!currentUser && currentPage === 'landing' && (
            <>
              {[
                ['navigation', 'Indoor Navigation'],
                ['lost-found', 'Lost & Found'],
                ['exams', 'Exam Management'],
              ].map(([target, label], index) => (
                <button key={`${target}-${index}`} onClick={() => onLandingStart?.(target)} className="gov-nav-link">
                  {label}
                </button>
              ))}
            </>
          )}
          {!currentUser && currentPage !== 'landing' && (
            <>
              <button
                onClick={() => onLandingStart?.('navigation')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                  currentPage === 'navigation'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Indoor Navigation</span>
              </button>
              <button
                onClick={() => onLandingStart?.('exams')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
              >
                <GraduationCap className="w-4 h-4 text-cyan-400" />
                <span>Exam Management</span>
              </button>
              <button
                onClick={() => onLandingStart?.('lost-found')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
              >
                <Box className="w-4 h-4 text-cyan-400" />
                <span>Lost &amp; Found</span>
              </button>
            </>
          )}
        </nav>

        {/* Right side user / login action */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative">
            <button
              onClick={() => {
                setShowCollegeLocation(!showCollegeLocation);
                setShowNotifications(false);
                setShowMobileMenu(false);
              }}
              className="flex items-center justify-center p-2 rounded-xl bg-[#0c1830] border border-cyan-500/20 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-950/60 transition-all cursor-pointer"
              title="College location"
              aria-label="Show college location"
              aria-expanded={showCollegeLocation}
            >
              <MapPin className="w-4 h-4" />
            </button>

            {showCollegeLocation && (
              <div
                role="dialog"
                aria-label="College location"
                className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[4.5rem] sm:top-12 sm:w-[22rem] overflow-hidden rounded-2xl bg-[#08152e] border border-cyan-400/40 shadow-[0_0_35px_rgba(0,242,254,0.25)] z-50"
              >
                <img
                  src="/images/gec-campus-location.png"
                  alt="Government Engineering College, Mosalehosahalli campus entrance"
                  className="h-40 w-full object-cover"
                />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Government Engineering College
                      </h2>
                      <p className="mt-1 text-xs text-slate-300">
                        Mosalehosahalli, Hassan District - 573212, Karnataka, India
                      </p>
                    </div>
                    <button
                      onClick={() => setShowCollegeLocation(false)}
                      className="p-1 text-slate-400 hover:text-white"
                      aria-label="Close college location"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <a
                    href="https://maps.app.goo.gl/JJK7ZtEin9gwYk7V8"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white hover:brightness-110 transition"
                  >
                    <MapPin className="w-4 h-4" />
                    Open exact location in Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2 sm:gap-3 relative">
              {/* Notification Bell Button */}
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowCollegeLocation(false);
                  setShowMobileMenu(false);
                }}
                className="relative p-2 rounded-xl bg-[#0c1830] border border-cyan-500/20 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/40 transition-all cursor-pointer"
                title="View Campus Notifications"
                aria-label="View Campus Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 text-[10px] text-black font-bold flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {showNotifications && (
                <div className="campus-notifications-popover fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[4.5rem] sm:top-12 sm:w-96 rounded-2xl bg-[#08152e]/98 backdrop-blur-xl border border-cyan-400/50 shadow-[0_0_35px_rgba(0,242,254,0.35)] p-4 z-50 text-left animate-fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20 mb-3">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-black text-white uppercase tracking-wider">Campus Notifications</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkAllRead}
                          className="text-[10px] text-cyan-300 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                      <button 
                        onClick={() => setShowNotifications(false)}
                        className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/10"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="py-6 text-center">
                      <div className="w-10 h-10 mx-auto rounded-full bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center text-cyan-300 mb-2">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-bold text-white mb-1">All Caught Up!</div>
                      <p className="text-[10px] text-slate-400">No active alerts in your notification tray.</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                        {notifications.map((n) => (
                          <SwipeableNotificationItem
                            key={n.id}
                            notification={n}
                            onDelete={handleDeleteNotification}
                            onMarkRead={handleMarkSingleRead}
                            onOpen={handleOpenNotification}
                          />
                        ))}
                      </div>

                      {/* Swipe-to-delete instruction footer */}
                      <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-cyan-500/20 text-[10px] text-slate-400">
                        <div className="flex items-center gap-1.5 text-cyan-400">
                          <ArrowLeft className="w-3 h-3 animate-pulse" />
                          <span>Swipe or drag left to delete</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleClearAll}
                          className="text-rose-400 hover:text-rose-300 hover:underline cursor-pointer font-medium"
                        >
                          Clear all
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Single Source of Truth for Logged-in User Pill */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0c1a35] border border-cyan-400/30 text-sm">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs border ${
                  currentUser.role === 'faculty' || currentUser.role === 'teacher' 
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' 
                    : currentUser.role === 'admin'
                    ? 'bg-blue-500/20 text-blue-300 border-blue-400/40'
                    : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
                }`}>
                  {currentUser.name ? currentUser.name.charAt(0) : 'U'}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="font-semibold text-xs text-white leading-tight">{currentUser.name}</div>
                  <div className="text-[10px] text-cyan-400/80 leading-tight font-mono">{currentUser.usn || currentUser.usnOrId}</div>
                </div>
              </div>

              {/* Secure Session Logout */}
              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 hover:bg-red-900/60 transition-all cursor-pointer"
                title="Logout from Account"
              >
                <LogOut className="w-4 h-4" />
              </button>

              {/* Mobile 3 Horizontal Lines Menu beside Location & Notifications */}
              <button
                type="button"
                onClick={() => {
                  setShowMobileMenu((prev) => !prev);
                  setShowNotifications(false);
                  setShowCollegeLocation(false);
                }}
                className="lg:hidden p-2 rounded-xl bg-[#0c1830] border border-cyan-500/20 text-cyan-300 hover:border-cyan-400/50 transition-all cursor-pointer"
                aria-label="Toggle navigation menu"
                aria-expanded={showMobileMenu}
              >
                {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          ) : null}
          {currentPage === 'landing' && (
            <div className="gov-header-actions gov-header-auth-independent">
              <button onClick={() => setCurrentPage('auth-login')} className="gov-header-admin"><User className="w-4 h-4" /> Login</button>
              <button onClick={() => setCurrentPage('auth-register')} className="gov-header-student"><User className="w-4 h-4" /> Sign Up</button>
            </div>
          )}
          {!currentUser && currentPage !== 'landing' && !['auth', 'auth-register', 'auth-login', 'main-admin-auth'].includes(currentPage) && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage('auth-login')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:brightness-110 transition cursor-pointer"
              >
                <User className="w-3.5 h-3.5" /> Login
              </button>
              <button
                onClick={() => setCurrentPage('auth-register')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyan-500/35 bg-[#0c1830] text-xs font-bold text-cyan-200 hover:border-cyan-400 transition cursor-pointer"
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMobileMenu((prev) => !prev);
                  setShowNotifications(false);
                  setShowCollegeLocation(false);
                }}
                className="lg:hidden p-2 rounded-xl bg-[#0c1830] border border-cyan-500/20 text-cyan-300 hover:border-cyan-400/50 transition-all cursor-pointer"
                aria-label="Toggle navigation menu"
                aria-expanded={showMobileMenu}
              >
                {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {showMobileMenu && !currentUser && currentPage !== 'landing' && (
        <div className="lg:hidden border-t border-cyan-500/20 bg-[#060d1f] px-4 py-3 space-y-1.5">
          <button
            onClick={() => { onLandingStart?.('navigation'); setShowMobileMenu(false); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
              currentPage === 'navigation' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Indoor Navigation</span>
          </button>
          <button
            onClick={() => { onLandingStart?.('exams'); setShowMobileMenu(false); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 transition"
          >
            <GraduationCap className="w-4 h-4 text-cyan-400" />
            <span>Exam Management</span>
          </button>
          <button
            onClick={() => { onLandingStart?.('lost-found'); setShowMobileMenu(false); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 transition"
          >
            <Box className="w-4 h-4 text-cyan-400" />
            <span>Lost &amp; Found</span>
          </button>
          <button
            onClick={() => { setCurrentPage('auth-register'); setShowMobileMenu(false); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-cyan-200 hover:bg-white/5 transition"
          >
            <User className="w-4 h-4 text-cyan-400" />
            <span>Register / Sign Up</span>
          </button>
        </div>
      )}
      {showMobileMenu && currentUser && (
        <div className="lg:hidden border-t border-cyan-500/20 bg-[#060d1f] px-4 py-3 space-y-1.5">
          <button
            onClick={() => { setCurrentPage(dashboardTarget); setShowMobileMenu(false); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
              isDashboardActive ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-cyan-400" />
            <span>{getDashboardLabel()}</span>
          </button>

          {isScopedAdmin && !isMainAdmin && (
            <button
              onClick={() => { setCurrentPage('module-admin-dashboard'); setShowMobileMenu(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                currentPage === 'module-admin-dashboard' ? 'bg-violet-500/25 text-violet-300 border border-violet-400/50' : 'text-violet-300 hover:bg-violet-500/10'
              }`}
            >
              <Shield className="w-4 h-4 text-violet-400" />
              <span>Module Admin</span>
            </button>
          )}

          <button
            onClick={() => { setCurrentPage('navigation'); setShowMobileMenu(false); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
              currentPage === 'navigation' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Campus Navigation</span>
          </button>

          <button
            onClick={() => { setCurrentPage('exams'); setShowMobileMenu(false); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
              currentPage === 'exams' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <GraduationCap className="w-4 h-4 text-cyan-400" />
            <span>Exam Management</span>
          </button>

          <button
            onClick={() => { setCurrentPage('lost-found'); setShowMobileMenu(false); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
              currentPage === 'lost-found' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Box className="w-4 h-4 text-cyan-400" />
            <span>Lost &amp; Found</span>
          </button>
        </div>
      )}
    </header>
  );
}

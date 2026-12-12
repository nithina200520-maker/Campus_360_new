import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthPortal from './components/AuthPortal';
import StudentDashboard from './components/StudentDashboard';
import FacultyDashboard from './components/FacultyDashboard';
import AdminDashboard from './components/AdminDashboard';
import CampusNavigation from './components/CampusNavigation';
import LostFound from './components/LostFound';
import ExamSystem from './components/ExamSystem';
import ThreeCanvasBackground from './components/ThreeCanvasBackground';
import ModuleAdminDashboard from './components/ModuleAdminDashboard';

const hasModuleAdminAccess = (user) => (
  Array.isArray(user?.admin_modules) && user.admin_modules.length > 0
);
const isMainAdmin = (user) => user?.role === 'admin' || user?.role === 'main_admin' || user?.is_main_admin === true;

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('Campus 360 UI Exception:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto my-12 p-8 rounded-3xl bg-[#07132a] border border-cyan-500/40 shadow-[0_0_40px_rgba(0,242,254,0.2)] text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-2xl">
            ⚠️
          </div>
          <h2 className="text-xl font-black text-white">Something went wrong displaying this module</h2>
          <p className="text-xs text-slate-300 leading-relaxed font-mono">
            {this.state.error?.message || 'An unexpected rendering error occurred.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition-all shadow-md cursor-pointer"
            >
              Reload View
            </button>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.hash = '#landing';
                window.location.reload();
              }}
              className="px-4 py-2 rounded-xl bg-[#0b1b36] border border-cyan-500/30 text-white font-bold text-xs hover:border-cyan-400 transition-all cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [intendedDestination, setIntendedDestination] = useState(() => {
    try {
      return sessionStorage.getItem('campus360_intended_module') || null;
    } catch {
      return null;
    }
  });
  const rememberIntendedDestination = (target) => {
    setIntendedDestination(target || null);
    try {
      if (target) sessionStorage.setItem('campus360_intended_module', target);
      else sessionStorage.removeItem('campus360_intended_module');
    } catch {}
  };
  const [visualTheme, setVisualTheme] = useState(() => {
    try {
      return localStorage.getItem('campus360_visual_theme') === 'bright' ? 'bright' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.campusTheme = visualTheme;
    try {
      localStorage.setItem('campus360_visual_theme', visualTheme);
    } catch {}
  }, [visualTheme]);

  const [currentPage, setCurrentPage] = useState(() => {
    try {
      const stored = localStorage.getItem('campus360_user');
      const token = localStorage.getItem('campus360_token');
      const hasAuth = !!(stored && token);
      const hash = window.location.hash.replace('#', '');
      
      const protectedPages = [
        'lost-found', 'exams',
        'dashboard', 'faculty-dashboard', 'admin-dashboard', 'module-admin-dashboard'
      ];

      if (hash) {
        if (protectedPages.includes(hash) && !hasAuth) {
          if (hash === 'lost-found' || hash === 'exams') {
            try { sessionStorage.setItem('campus360_intended_module', hash); } catch {}
          }
          return 'auth-register';
        }
        return hash;
      }
      if (hasAuth) {
        const u = JSON.parse(stored);
        if (isMainAdmin(u)) return 'admin-dashboard';
        if (u.role === 'faculty' || u.role === 'teacher') return 'faculty-dashboard';
        if (hasModuleAdminAccess(u)) return 'module-admin-dashboard';
        return 'dashboard';
      }
    } catch {}
    return 'landing';
  });
  const [history, setHistory] = useState(['landing']);
  const [logoutError, setLogoutError] = useState('');

  // Unauthenticated by default for security: new users must register/login to access dashboards
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('campus360_user');
      return stored && localStorage.getItem('campus360_token') ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [navParams, setNavParams] = useState(null);

  const protectedTargets = [
    'dashboard',
    'faculty-dashboard',
    'admin-dashboard',
    'module-admin-dashboard',
    'lost-found',
    'exams',
  ];

  // Navigate to a new page with history tracking
  const navigateTo = (pageId, params = null, { authenticated = false } = {}) => {
    setNavParams(params);
    if (!authenticated && !currentUser && protectedTargets.includes(pageId)) {
      if (['lost-found', 'exams'].includes(pageId)) {
        rememberIntendedDestination(pageId);
      }
      if (currentPage !== 'auth-register') {
        setHistory((prev) => [...prev, 'auth-register']);
        setCurrentPage('auth-register');
        window.history.pushState({ page: 'auth-register' }, '', '#auth-register');
      }
      return;
    }
    if (pageId === currentPage) return;
    setHistory((prev) => [...prev, pageId]);
    setCurrentPage(pageId);
    window.history.pushState({ page: pageId }, '', '#' + pageId);
  };

  // Dedicated back action
  const goBack = () => {
    if (history.length > 1) {
      const nextHistory = [...history];
      nextHistory.pop(); // remove current page
      const prevPage = nextHistory[nextHistory.length - 1];
      if (
        !['auth', 'auth-register', 'auth-login'].includes(prevPage)
        && ['auth', 'auth-register', 'auth-login'].includes(currentPage)
      ) {
        rememberIntendedDestination(null);
      }
      setHistory(nextHistory);
      setCurrentPage(prevPage);
      window.history.pushState({ page: prevPage }, '', '#' + prevPage);
    } else {
      if (['auth', 'auth-register', 'auth-login'].includes(currentPage)) {
        rememberIntendedDestination(null);
      }
      // Fallback if directly opened via URL / hash: return to role dashboard if on a module, or landing
      const userDashboard = currentUser 
        ? (isMainAdmin(currentUser)
          ? 'admin-dashboard'
          : (currentUser.role === 'faculty' || currentUser.role === 'teacher')
            ? 'faculty-dashboard'
            : hasModuleAdminAccess(currentUser)
              ? 'module-admin-dashboard'
              : 'dashboard')
        : 'landing';
      
      const target = currentPage === userDashboard ? 'landing' : userDashboard;
      setHistory([target]);
      setCurrentPage(target);
      window.history.pushState({ page: target }, '', '#' + target);
    }
  };

  // Sync with browser's native back/forward buttons
  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state && e.state.page) {
        setCurrentPage(e.state.page);
      } else {
        const hash = window.location.hash.replace('#', '');
        if (hash) {
          setCurrentPage(hash);
        } else {
          setCurrentPage('landing');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle successful login with role-based dashboard redirection
  const handleAuthSuccess = (userData) => {
    setLogoutError('');
    const user = {
      ...userData,
      admin_modules: userData.admin_modules || userData.adminModules || [],
    };
    setCurrentUser(user);
    localStorage.setItem('campus360_user', JSON.stringify(user));

    // If the user previously selected a protected module (Lost & Found / Exam Management) before registering/logging in, take them directly there
    const storedTarget = (() => {
      try {
        return sessionStorage.getItem('campus360_intended_module');
      } catch {
        return null;
      }
    })();
    const pendingTarget = intendedDestination || storedTarget;
    if (pendingTarget && ['lost-found', 'exams', 'navigation'].includes(pendingTarget)) {
      rememberIntendedDestination(null);
      navigateTo(pendingTarget, null, { authenticated: true });
      return;
    }

    // STEP 4: Dashboard Redirection based on verified role
    if (isMainAdmin(user)) {
      navigateTo('admin-dashboard', null, { authenticated: true });
    } else if (user.role === 'faculty' || user.role === 'teacher') {
      navigateTo('faculty-dashboard', null, { authenticated: true });
    } else if (hasModuleAdminAccess(user)) {
      navigateTo('module-admin-dashboard', null, { authenticated: true });
    } else {
      navigateTo('dashboard', null, { authenticated: true });
    }
  };

  const handleLandingStart = (targetModule = null) => {
    // Indoor Navigation is open directly without compulsory login or registration
    if (targetModule === 'navigation') {
      rememberIntendedDestination(null);
      navigateTo('navigation');
      return;
    }
    if (currentUser) {
      rememberIntendedDestination(null);
      if (targetModule) {
        navigateTo(targetModule);
        return;
      }
      const dashboardPage = isMainAdmin(currentUser)
        ? 'admin-dashboard'
        : currentUser.role === 'faculty' || currentUser.role === 'teacher'
          ? 'faculty-dashboard'
          : hasModuleAdminAccess(currentUser)
            ? 'module-admin-dashboard'
            : 'dashboard';
      navigateTo(dashboardPage);
      return;
    }

    // New users clicking Lost & Found or Exam Management go to the Registration page first
    rememberIntendedDestination(targetModule);
    navigateTo('auth-register');
  };

  const handleMainAdminLogin = () => {
    if (isMainAdmin(currentUser)) {
      navigateTo('admin-dashboard');
      return;
    }
    navigateTo('main-admin-auth');
  };

  // Secure logout
  const handleLogout = async () => {
    let logoutFailure = '';
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          ...(localStorage.getItem('campus360_token')
            ? { Authorization: `Bearer ${localStorage.getItem('campus360_token')}` }
            : {}),
        },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || `Logout failed (${response.status}).`);
      }
    } catch (error) {
      logoutFailure = error.message || 'Could not confirm server-side logout.';
    }

    localStorage.removeItem('campus360_token');
    localStorage.removeItem('campus360_user');
    setCurrentUser(null);
    rememberIntendedDestination(null);
    setLogoutError(logoutFailure);
    navigateTo('landing');
  };

  const canGoBack = currentPage !== 'landing';

  // Guard for protected pages: Indoor Navigation is open directly; Lost & Found, Exam Management, and dashboards require login
  const isProtectedPage = protectedTargets.includes(currentPage);

  useEffect(() => {
    if (isProtectedPage && !currentUser) {
      if (['lost-found', 'exams'].includes(currentPage)) {
        rememberIntendedDestination(currentPage);
      }
      setNavParams(null);
      setHistory((prev) => {
        const cleaned = prev.filter((p, idx) => !(idx === prev.length - 1 && protectedTargets.includes(p)));
        return cleaned[cleaned.length - 1] === 'auth-register' ? cleaned : [...cleaned, 'auth-register'];
      });
      setCurrentPage('auth-register');
      window.history.replaceState({ page: 'auth-register' }, '', '#auth-register');
    } else if (currentPage === 'module-admin-dashboard' && !hasModuleAdminAccess(currentUser)) {
      navigateTo(currentUser?.role === 'faculty' || currentUser?.role === 'teacher' ? 'faculty-dashboard' : 'dashboard');
    } else if (currentUser?.role === 'faculty' && currentPage === 'dashboard' && !hasModuleAdminAccess(currentUser)) {
      navigateTo('faculty-dashboard');
    } else if (
      currentPage === 'faculty-dashboard'
      && currentUser?.role !== 'faculty'
      && currentUser?.role !== 'teacher'
      && !isMainAdmin(currentUser)
    ) {
      navigateTo('dashboard');
    } else if (currentPage === 'admin-dashboard' && !isMainAdmin(currentUser)) {
      navigateTo(currentUser?.role === 'faculty' || currentUser?.role === 'teacher' ? 'faculty-dashboard' : 'dashboard');
    }
  }, [currentPage, currentUser, isProtectedPage]);

  return (
    <div className={`min-h-screen flex flex-col font-sans relative ${currentPage === 'landing' ? 'gov-app' : 'bg-[#050824] text-slate-100 selection:bg-cyan-500 selection:text-white'}`}>
      {/* Subtle 3D Ambient WebGL Particle & Constellation Background */}
      {currentPage !== 'landing' && <ThreeCanvasBackground />}

      {/* Top Navbar with integrated Back button */}
      <Navbar 
        currentPage={currentPage}
        setCurrentPage={(pageId, params) => {
          if ((currentPage === 'landing' || currentPage === 'navigation') && (pageId === 'auth-login' || pageId === 'auth-register')) {
            rememberIntendedDestination(null);
          }
          navigateTo(pageId, params);
        }}
        currentUser={currentUser}
        visualTheme={visualTheme}
        onVisualThemeChange={setVisualTheme}
        onLogout={handleLogout}
        onLandingStart={handleLandingStart}
        onBack={goBack}
        canGoBack={canGoBack}
      />

      {/* Main Page Content */}
      <ErrorBoundary>
        <main className="flex-1 pb-6">
        {logoutError && (
          <div role="alert" className="mx-auto mt-3 max-w-7xl rounded-xl border border-amber-400/30 bg-amber-950/30 px-4 py-2 text-xs text-amber-200">
            Your browser session was cleared, but the server could not confirm logout: {logoutError}
          </div>
        )}
        {/* LANDING PAGE: Indoor Navigation opens directly; Lost & Found and Exam Management route guests through Registration -> Login */}
        {currentPage === 'landing' && (
          <LandingPage 
            currentUser={currentUser}
            onGetStarted={handleLandingStart}
            onMainAdminLogin={handleMainAdminLogin}
            onNavigate={(mod) => handleLandingStart(mod)}
          />
        )}

        {/* STEP 1 & 2 & 3: WELCOME, REGISTRATION, OR LOGIN PORTAL */}
        {(currentPage === 'auth' || currentPage === 'auth-register' || currentPage === 'auth-login') && (
          <AuthPortal 
            initialMode={currentPage === 'auth-login' ? 'login' : currentPage === 'auth-register' ? 'register' : 'welcome'}
            intendedModule={intendedDestination}
            onAuthSuccess={handleAuthSuccess}
            onBack={goBack}
          />
        )}
        {currentPage === 'main-admin-auth' && (
          <AuthPortal
            mainAdminOnly
            initialMode="login"
            onAuthSuccess={handleAuthSuccess}
            onBack={goBack}
          />
        )}

        {/* STEP 4: STUDENT DASHBOARD (Protected) */}
        {currentPage === 'dashboard' && currentUser && (
          <StudentDashboard 
            currentUser={currentUser}
            onNavigate={(pageId) => navigateTo(pageId)}
            onLogout={handleLogout}
            onBack={goBack}
          />
        )}

        {/* STEP 4: FACULTY DASHBOARD (Protected) */}
        {currentPage === 'faculty-dashboard' && currentUser && (
          <FacultyDashboard 
            currentUser={currentUser}
            onNavigate={(pageId) => navigateTo(pageId)}
            onLogout={handleLogout}
            onBack={goBack}
          />
        )}

        {/* STEP 4: ADMIN DASHBOARD (Protected) */}
        {currentPage === 'admin-dashboard' && currentUser && (
          <AdminDashboard 
            currentUser={currentUser}
            onNavigate={(pageId) => navigateTo(pageId)}
            onLogout={handleLogout}
            onBack={goBack}
          />
        )}

        {currentPage === 'module-admin-dashboard' && currentUser && hasModuleAdminAccess(currentUser) && (
          <ModuleAdminDashboard
            currentUser={currentUser}
            onLogout={handleLogout}
            onBack={goBack}
            onNavigate={navigateTo}
          />
        )}

        {/* CAMPUS NAVIGATION */}
        {currentPage === 'navigation' && (
          <CampusNavigation 
            currentUser={currentUser}
            onNavigate={(pageId, params) => navigateTo(pageId, params)}
            onBack={goBack}
            initialDestination={navParams?.destinationId}
            initialQuery={navParams?.roomName}
            initialFloor={navParams?.floor}
            initialBuilding={navParams?.building}
          />
        )}

        {/* LOST & FOUND */}
        {currentPage === 'lost-found' && currentUser && (
          <LostFound 
            currentUser={currentUser}
            onBack={goBack}
          />
        )}

        {/* EXAM SYSTEM / EXAM UPDATES */}
        {currentPage === 'exams' && currentUser && (
          <ExamSystem 
            currentUser={currentUser}
            onNavigate={(pageId, params) => navigateTo(pageId, params)}
            onBack={goBack}
          />
        )}
        </main>
      </ErrorBoundary>
    </div>
  );
}

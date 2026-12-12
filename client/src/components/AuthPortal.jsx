import React, { useState, useEffect, useRef } from 'react';
import { 
  GraduationCap, 
  Briefcase, 
  ShieldCheck, 
  CheckCircle, 
  Lock, 
  Eye, 
  EyeOff, 
  User, 
  Mail, 
  Key, 
  Building,
  Layers,
  ArrowRight, 
  Sparkles, 
  AlertCircle,
  LogIn,
  UserPlus,
  HelpCircle,
  X,
  Clock
} from 'lucide-react';

function OtpDigitBoxes({ value = '', onChange, disabled = false, autoFocus = false, idPrefix = 'otp' }) {
  const inputRefs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, idx) => (value[idx] || ''));

  const focusBox = (idx) => {
    const el = inputRefs.current[idx];
    if (el) {
      el.focus();
      el.select();
    }
  };

  const handleDigitChange = (idx, raw) => {
    const onlyDigits = String(raw || '').replace(/\D/g, '');
    if (!onlyDigits) {
      const next = digits.map((d, i) => (i === idx ? '' : d)).join('');
      onChange(next);
      return;
    }

    const nextArr = [...digits];
    let cursor = idx;
    for (const ch of onlyDigits) {
      if (cursor >= 6) break;
      nextArr[cursor] = ch;
      cursor += 1;
    }
    onChange(nextArr.join(''));
    focusBox(Math.min(5, cursor));
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (digits[idx]) {
        const next = digits.map((d, i) => (i === idx ? '' : d)).join('');
        onChange(next);
      } else if (idx > 0) {
        const next = digits.map((d, i) => (i === idx - 1 ? '' : d)).join('');
        onChange(next);
        focusBox(idx - 1);
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      focusBox(idx - 1);
    } else if (e.key === 'ArrowRight' && idx < 5) {
      e.preventDefault();
      focusBox(idx + 1);
    }
  };

  const handlePaste = (idx, e) => {
    e.preventDefault();
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const nextArr = [...digits];
    if (pasted.length === 6) {
      for (let i = 0; i < 6; i += 1) nextArr[i] = pasted[i];
      onChange(nextArr.join(''));
      focusBox(5);
      return;
    }
    let cursor = idx;
    for (const ch of pasted) {
      if (cursor >= 6) break;
      nextArr[cursor] = ch;
      cursor += 1;
    }
    onChange(nextArr.join(''));
    focusBox(Math.min(5, cursor));
  };

  return (
    <div className="grid grid-cols-6 gap-2" role="group" aria-label="6-digit Email OTP">
      {digits.map((digit, idx) => (
        <input
          key={`${idPrefix}-${idx}`}
          ref={(el) => { inputRefs.current[idx] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          autoFocus={autoFocus && idx === 0}
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          aria-label={`OTP digit ${idx + 1}`}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleDigitChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={(e) => handlePaste(idx, e)}
          className="h-11 w-full rounded-xl border-2 border-cyan-500/40 bg-[#060e20] text-center font-mono text-base font-extrabold text-white focus:border-cyan-300 focus:outline-none disabled:opacity-60"
        />
      ))}
    </div>
  );
}

const EMAIL_REGEX = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

const COMMON_EMAIL_DOMAIN_TYPOS = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'outloo.com': 'outlook.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
};

function validateEmailClient(rawEmail) {
  const cleaned = String(rawEmail || '').trim().toLowerCase();
  if (!cleaned) {
    return { valid: false, normalized: '', message: 'Email address is required.' };
  }
  if (cleaned.length > 120) {
    return { valid: false, normalized: cleaned, message: 'Email address must be 120 characters or fewer.' };
  }
  if (/\s/.test(cleaned) || cleaned.includes('..') || cleaned.startsWith('.') || cleaned.includes('@.') || cleaned.includes('.@')) {
    return { valid: false, normalized: cleaned, message: 'Please enter a valid email address.' };
  }
  if (!EMAIL_REGEX.test(cleaned)) {
    return { valid: false, normalized: cleaned, message: 'Enter a valid email address (e.g. name@gmail.com).' };
  }
  const [localPart, domain] = cleaned.split('@');
  if (COMMON_EMAIL_DOMAIN_TYPOS[domain]) {
    const suggestedDomain = COMMON_EMAIL_DOMAIN_TYPOS[domain];
    return {
      valid: false,
      normalized: cleaned,
      suggestedEmail: `${localPart}@${suggestedDomain}`,
      suggestedDomain,
      message: `Invalid email domain '@${domain}'. Did you mean '@${suggestedDomain}'?`,
    };
  }
  const tld = domain.split('.').pop() || '';
  if (!/^[a-z]{2,24}$/.test(tld)) {
    return { valid: false, normalized: cleaned, message: 'Use a valid email domain extension (e.g. .com, .edu, .in).' };
  }
  return { valid: true, normalized: cleaned, message: 'Valid email confirmed' };
}

function EmailValidationFeedback({ email, onApplySuggestion }) {
  if (!String(email || '').trim()) return null;
  const check = validateEmailClient(email);
  if (check.valid) {
    return (
      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
        <span>{check.message}</span>
      </div>
    );
  }
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-rose-300">
      <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
      <span>{check.message}</span>
      {check.suggestedEmail && onApplySuggestion && (
        <button
          type="button"
          onClick={() => onApplySuggestion(check.suggestedEmail)}
          className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer text-[10px]"
        >
          Use @{check.suggestedDomain}
        </button>
      )}
    </div>
  );
}

export default function AuthPortal({
  initialTab,
  initialMode = 'register',
  intendedModule = null,
  mainAdminOnly = false,
  onAuthSuccess,
  onBack,
}) {
  // Tabs: 'login' or 'register' - defaults based on initialTab or initialMode
  const [activeTab, setActiveTab] = useState(() => {
    if (mainAdminOnly) return 'login';
    if (initialTab) return initialTab;
    if (initialMode === 'login') return 'login';
    return 'register';
  });

  useEffect(() => {
    if (mainAdminOnly) {
      setActiveTab('login');
    } else if (initialMode === 'login') {
      setActiveTab('login');
    } else if (initialMode === 'register') {
      setActiveTab('register');
    }
  }, [initialMode, mainAdminOnly]);

  // Common Selected Role: 'student', 'faculty', 'admin' (persists across tab switches)
  const [selectedRole, setSelectedRole] = useState(mainAdminOnly ? 'admin' : 'student');

  // Form Fields State - initialized blank for a clean authentication experience (no demo prefill)
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState(''); // Email for student/admin, Faculty ID or email for faculty
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [semester, setSemester] = useState('1st Semester');
  const [academicDesignation, setAcademicDesignation] = useState('Assistant Professor');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [setupAvailable, setSetupAvailable] = useState(false);
  const [setupConfigured, setSetupConfigured] = useState(false);
  const [setupCompleted, setSetupCompleted] = useState(false);
  const [setupStatusError, setSetupStatusError] = useState('');
  const [registrationMode, setRegistrationMode] = useState('setup');
  const [handoffCode, setHandoffCode] = useState('');

  // Password Visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Remember Me & Forgot Password State
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('campus360_remember') === 'true';
  });

  // Forgot Password Free Email OTP State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotChallengeId, setForgotChallengeId] = useState('');
  const [forgotMaskedEmail, setForgotMaskedEmail] = useState('');
  const [forgotExpiresAtMs, setForgotExpiresAtMs] = useState(0);
  const [forgotSecondsLeft, setForgotSecondsLeft] = useState(0);
  const [forgotResendAtMs, setForgotResendAtMs] = useState(0);
  const [forgotResendCooldownLeft, setForgotResendCooldownLeft] = useState(0);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotEmailConfigHint, setForgotEmailConfigHint] = useState(null);
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotResetToken, setForgotResetToken] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotNewPw, setShowForgotNewPw] = useState(false);
  const [showForgotConfirmPw, setShowForgotConfirmPw] = useState(false);
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'verify' | 'new_password' | 'done'
  const [forgotLoading, setForgotLoading] = useState(false);

  // UI Feedback
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Prevent browsers and password managers from silently filling credentials.
  // Keep login fields blank on page load, then unlock the username/password pair
  // together so choosing a saved password can also populate its matching email.
  const unlockPasswordField = (event) => {
    const form = event.currentTarget.form;
    form?.querySelectorAll(
      'input[autocomplete="username"], input[autocomplete="current-password"]'
    ).forEach((field) => field.removeAttribute('readonly'));
    event.currentTarget.removeAttribute('readonly');
  };

  useEffect(() => {
    let active = true;
    fetch('/api/campus-admin/setup-status')
      .then(async (response) => {
        const data = await parseJsonResponse(response);
        if (!response.ok) {
          const error = new Error(data.message || `Setup status request failed (${response.status}).`);
          error.status = response.status;
          throw error;
        }
        return data;
      })
      .then((data) => {
        if (active) setSetupAvailable(data.setup_available === true);
        if (active) setSetupConfigured(data.setup_configured === true);
        if (active) setSetupCompleted(data.setup_completed === true);
        if (active) setRegistrationMode(data.setup_available === true ? 'setup' : 'handoff');
      })
      .catch((requestError) => {
        if (active) {
          setSetupStatusError(
            requestError.status === 404
              ? 'Main Admin setup API is unavailable. Restart the Flask service to load the latest setup routes.'
              : requestError.message || 'Could not check Main Admin setup status.',
          );
        }
      });
    return () => { active = false; };
  }, []);

  // Countdown tick for Forgot Password OTP (120s validity + 45s resend cooldown)
  useEffect(() => {
    if (!showForgotModal || forgotStep !== 'verify') return undefined;
    const syncTimers = () => {
      const now = Date.now();
      setForgotSecondsLeft(Math.max(0, Math.ceil((forgotExpiresAtMs - now) / 1000)));
      setForgotResendCooldownLeft(Math.max(0, Math.ceil((forgotResendAtMs - now) / 1000)));
    };
    syncTimers();
    const timerId = window.setInterval(syncTimers, 1000);
    return () => window.clearInterval(timerId);
  }, [showForgotModal, forgotStep, forgotExpiresAtMs, forgotResendAtMs]);

  const formatCountdown = (secs) => {
    const safe = Math.max(0, Number(secs) || 0);
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Update values when switching roles - keep inputs clean without demo credentials
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setSetupToken('');
    setErrorMessage('');
    setSuccessMessage('');
    setIdentifier('');
    setPassword('');
    setFullName('');
    setEmail('');
    setPhone('');
    setConfirmPassword('');
    setSemester('1st Semester');
    setAcademicDesignation('Assistant Professor');
  };

  // Switch Tab while keeping selected role
  const handleTabSwitch = (tab) => {
    setSetupToken('');
    setHandoffCode('');
    setIdentifier('');
    setPassword('');
    setConfirmPassword('');
    if (mainAdminOnly && tab === 'register') {
      setRegistrationMode(setupAvailable ? 'setup' : 'handoff');
    }
    if (!mainAdminOnly && tab === 'register' && selectedRole === 'admin') {
      setSelectedRole('student');
    }
    setActiveTab(tab);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleRegistrationModeSwitch = (mode) => {
    setPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setSuccessMessage('');
    setRegistrationMode(mode);
  };

  const parseJsonResponse = async (response) => {
    const text = await response.text();
    if (!text) {
      return {};
    }

    try {
      return JSON.parse(text);
    } catch {
      if (/<\s*(?:!doctype|html|head|body|title|meta|script|div|span)/i.test(text)) {
        return {
          success: false,
          message: 'The registration service is unavailable or rejected the request. Please try again.'
        };
      }

      return {
        success: false,
        message: text
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 200) || 'The server returned an unexpected response.'
      };
    }
  };

  const postAuthJsonWithFallback = async (primaryEndpoint, directEndpoint, payload) => {
    let res = null;
    let data = {};
    try {
      res = await fetch(primaryEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      data = await parseJsonResponse(res);
    } catch {
      res = null;
    }

    const expressUnavailable = !res || res.status >= 502 || (res.status === 500 && !data?.message);
    if (expressUnavailable && directEndpoint) {
      res = await fetch(directEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      data = await parseJsonResponse(res);
    }
    return { res, data };
  };

  // Handle Student & Faculty Registration (valid email confirmation -> direct signup -> Login)
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (selectedRole !== 'student' && selectedRole !== 'faculty') {
      setErrorMessage('Only student and faculty accounts can be registered here.');
      return;
    }

    const emailCheck = validateEmailClient(email);
    if (!emailCheck.valid) {
      setErrorMessage(emailCheck.message);
      return;
    }

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setErrorMessage('Password must contain at least 8 characters, one letter, and one number.');
      return;
    }

    if (!confirmPassword || password !== confirmPassword) {
      setErrorMessage('Password and Confirm Password must match.');
      return;
    }

    if (!fullName.trim() || !identifier.trim() || !department) {
      setErrorMessage('Please complete all required registration fields.');
      return;
    }

    if (selectedRole === 'student' && !semester) {
      setErrorMessage('Please select your current semester.');
      return;
    }

    if (selectedRole === 'faculty' && !academicDesignation) {
      setErrorMessage('Please select your academic designation.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        role: selectedRole,
        fullName: fullName.trim(),
        email: emailCheck.normalized,
        phoneNumber: phone.trim(),
        department,
        universityUSN: selectedRole === 'student' ? identifier.trim().toUpperCase() : undefined,
        currentSemester: selectedRole === 'student' ? semester : undefined,
        employeeId: selectedRole === 'faculty' ? identifier.trim().toUpperCase() : undefined,
        academicDesignation: selectedRole === 'faculty' ? academicDesignation : undefined,
        password,
        confirmPassword
      };

      const directEndpoint = selectedRole === 'student'
        ? '/api/students/register'
        : '/api/faculty/register';

      const { res, data } = await postAuthJsonWithFallback(
        '/api/auth/register',
        directEndpoint,
        payload
      );

      if (!res || !res.ok || !data.success) {
        setErrorMessage(data?.message || 'Registration failed. Please verify your details and try again.');
        return;
      }

      setActiveTab('login');
      setIdentifier('');
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      setSuccessMessage(
        data.message || `Registration complete! Sign in below using ${emailCheck.normalized} and your password.`
      );
    } catch {
      setErrorMessage('Could not reach the registration service. Please ensure "python run.py" is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Read the actual form controls as well as React state so browser password
    // managers that fill without firing React's change event still submit correctly.
    const formValues = new FormData(e.currentTarget);
    const submittedIdentifier = String(formValues.get('username') || identifier);
    const submittedPassword = String(formValues.get('password') || password);

    if (!submittedIdentifier || !submittedPassword) {
      setErrorMessage('Please provide your registered USN/ID or email and password.');
      return;
    }

    if (rememberMe) {
      localStorage.setItem('campus360_remember', 'true');
    } else {
      localStorage.removeItem('campus360_remember');
    }
    // Never persist or restore login identifiers automatically.
    localStorage.removeItem('campus360_saved_id');

    setLoading(true);

    try {
      const loginPayload = {
        role: selectedRole,
        identifier: submittedIdentifier.trim(),
        password: submittedPassword
      };

      let res = null;
      let data = {};
      try {
        res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(loginPayload)
        });
        data = await parseJsonResponse(res);
      } catch {
        res = null;
      }

      // If Express (5001) was unavailable/restarting, fall back directly to Flask auth (5000).
      const expressUnavailable = !res || res.status >= 502 || (res.status === 500 && !data?.message);
      const needsDirectAuthFallback = expressUnavailable && (
        selectedRole === 'student' || selectedRole === 'faculty' || selectedRole === 'admin'
      );

      if (needsDirectAuthFallback) {
        const directEndpoint = selectedRole === 'student'
          ? '/api/students/login'
          : selectedRole === 'faculty'
            ? '/api/faculty/login'
            : '/api/campus-admin/login';
        res = await fetch(directEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password
          })
        });
        data = await parseJsonResponse(res);
      }

      if (!res || !res.ok || !data.success) {
        setErrorMessage(data.message || 'Invalid credentials. Access denied.');
        return;
      }
      if (data.token) {
        localStorage.setItem('campus360_token', data.token);
        localStorage.setItem('campus360_user', JSON.stringify(data.user));
      }
      onAuthSuccess(data.user);
    } catch {
      setErrorMessage('Could not reach the sign-in service. Make sure "python run.py" is running in your terminal and refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleMainAdminSetup = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    if (password !== confirmPassword) {
      setErrorMessage('Password and confirmation must match.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/campus-admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setup_token: setupToken,
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          confirm_password: confirmPassword,
        }),
      });
      const data = await parseJsonResponse(response);
      if (!response.ok || !data.success || !data.user || !data.token) {
        setErrorMessage(data.message || 'Main Admin initialization failed.');
        return;
      }
      localStorage.setItem('campus360_token', data.token);
      localStorage.setItem('campus360_user', JSON.stringify(data.user));
      setSetupAvailable(false);
      setSetupCompleted(true);
      onAuthSuccess(data.user);
    } catch (requestError) {
      setErrorMessage(requestError.message || 'Could not reach the Main Admin setup service.');
    } finally {
      setLoading(false);
    }
  };

  const handleMainAdminHandoffClaim = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    if (password !== confirmPassword) {
      setErrorMessage('Password and confirmation must match.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/campus-admin/handoff/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: handoffCode.trim(),
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          confirm_password: confirmPassword,
        }),
      });
      const data = await parseJsonResponse(response);
      if (!response.ok || !data.success || !data.user || !data.token) {
        setErrorMessage(data.message || 'Main Admin transfer could not be claimed.');
        return;
      }
      localStorage.setItem('campus360_token', data.token);
      localStorage.setItem('campus360_user', JSON.stringify(data.user));
      setSetupAvailable(false);
      setSetupCompleted(true);
      onAuthSuccess(data.user);
    } catch (requestError) {
      setErrorMessage(requestError.message || 'Could not reach the Main Admin transfer service.');
    } finally {
      setLoading(false);
    }
  };

  const applyForgotOtpChallenge = (data) => {
    const now = Date.now();
    const expirySecs = Math.min(120, Math.max(30, Number(data.expiresInSeconds || 120)));
    const cooldownSecs = Math.min(60, Math.max(30, Number(data.resendCooldownSeconds || 45)));
    setForgotChallengeId(data.challengeId || '');
    setForgotMaskedEmail(data.maskedEmail || '');
    setForgotExpiresAtMs(now + expirySecs * 1000);
    setForgotSecondsLeft(expirySecs);
    setForgotResendAtMs(now + cooldownSecs * 1000);
    setForgotResendCooldownLeft(cooldownSecs);
    setForgotOtp('');
    setForgotResetToken('');
    setForgotMessage(data.message || 'Verification OTP sent to your email inbox.');
    setForgotStep('verify');
  };

  // Handle Forgot Password Step 1: Verify Registered Email -> Send Free Email OTP
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const emailCheck = validateEmailClient(forgotEmail);
    if (!emailCheck.valid) {
      setForgotError(emailCheck.message);
      return;
    }
    setForgotLoading(true);
    setForgotMessage('');
    setForgotError('');
    setForgotEmailConfigHint(null);

    try {
      const res = await fetch('/api/auth/forgot-password/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailCheck.normalized,
        })
      });
      const data = await parseJsonResponse(res);
      if (!res.ok || !data.success || !data.challengeId) {
        if (data?.errorCode === 'EMAIL_GATEWAY_NOT_CONFIGURED') {
          setForgotEmailConfigHint(data.missingVars || []);
        }
        setForgotError(data.message || 'No active Student or Faculty account is registered with that email address.');
        return;
      }
      applyForgotOtpChallenge(data);
    } catch {
      setForgotError('Could not reach the password reset service. Please ensure "python run.py" is running and try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  // Forgot Password Step 2: Verify Email OTP on Backend -> Issue Single-Use Reset Token
  const handleForgotVerifyOtp = async (e) => {
    e.preventDefault();
    setForgotError('');
    const cleanOtp = forgotOtp.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setForgotError('Please enter the 6-digit OTP received in your email inbox.');
      return;
    }
    if (forgotSecondsLeft <= 0) {
      setForgotError('OTP has expired (120 seconds limit). Please click Resend OTP.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: forgotChallengeId,
          otp: cleanOtp,
        })
      });
      const data = await parseJsonResponse(res);
      if (!res.ok || !data.success || !data.resetToken) {
        setForgotError(data.message || 'OTP verification failed.');
        return;
      }
      setForgotResetToken(data.resetToken);
      setForgotMessage(data.message || 'OTP verified! Please enter and confirm your new password.');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setForgotStep('new_password');
    } catch {
      setForgotError('Could not verify OTP. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  // Forgot Password Step 2B: Resend OTP
  const handleForgotResendOtp = async () => {
    if (!forgotChallengeId || forgotResendCooldownLeft > 0 || forgotLoading) return;
    setForgotError('');
    setForgotLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId: forgotChallengeId })
      });
      const data = await parseJsonResponse(res);
      if (!res.ok || !data.success || !data.challengeId) {
        if (data?.retryAfterSeconds) {
          setForgotResendAtMs(Date.now() + Number(data.retryAfterSeconds) * 1000);
        }
        setForgotError(data.message || 'Could not resend OTP right now.');
        return;
      }
      applyForgotOtpChallenge(data);
    } catch {
      setForgotError('Could not resend OTP. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  // Forgot Password Step 3: Set New Password (Authorized Only After Verified OTP)
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (forgotNewPassword.length < 8 || !/[A-Za-z]/.test(forgotNewPassword) || !/\d/.test(forgotNewPassword)) {
      setForgotError('New Password must be at least 8 characters with letters and numbers.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError('New Password and Confirm New Password must match.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: forgotChallengeId,
          resetToken: forgotResetToken,
          newPassword: forgotNewPassword,
          confirmPassword: forgotConfirmPassword,
        })
      });
      const data = await parseJsonResponse(res);
      if (!res.ok || !data.success) {
        setForgotError(data.message || 'Failed to update password.');
        return;
      }
      setForgotMessage(data.message || 'Password Reset Successful!');
      setForgotResetToken('');
      setForgotOtp('');
      setForgotStep('done');
      setIdentifier(forgotEmail.trim().toLowerCase());
      setPassword('');
    } catch {
      setForgotError('Could not reach the password reset service. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  const passwordLengthValid = password.length >= 8;
  const passwordLettersAndNumbersValid = /[A-Za-z]/.test(password) && /\d/.test(password);
  const passwordConfirmationEntered = confirmPassword.length > 0;
  const passwordsMatch = passwordConfirmationEntered && password === confirmPassword;
  const renderPasswordIndicator = (valid, active) => {
    if (valid) return <CheckCircle className="w-4 h-4 text-emerald-400 transition-colors" />;
    if (active) return <X className="w-4 h-4 text-red-400 transition-colors" />;
    return <span className="w-3.5 h-3.5 rounded-full border border-slate-500 transition-colors" aria-hidden="true" />;
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Background with real campus photography and deep cyan glow */}
      <div 
        className="absolute inset-0 bg-cover bg-center -z-10 scale-105 transition-transform duration-1000"
        style={{ backgroundImage: `url('/images/campus_bg.jpg')` }}
      >
        <div className="absolute inset-0 bg-[#060b18]/85 backdrop-blur-[3px]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#060b18] via-transparent to-[#060b18]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none"></div>
      </div>

      {/* Main Glassmorphic Card (Hosting Tabs, Role Cards, and Dynamic Form) */}
      <div className="relative w-full max-w-xl p-6 sm:p-10 rounded-3xl bg-[#09152b]/95 backdrop-blur-2xl border border-cyan-400/40 shadow-[0_0_50px_rgba(0,242,254,0.35)] animate-fade-in my-8">
        
        {/* Subtle neon corner accents */}
        <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-cyan-300 rounded-tl-xl pointer-events-none"></div>
        <div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-cyan-300 rounded-tr-xl pointer-events-none"></div>
        <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-cyan-300 rounded-bl-xl pointer-events-none"></div>
        <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-cyan-300 rounded-br-xl pointer-events-none"></div>

        {/* 1. Header Section */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-700 border-2 border-cyan-400 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.6)]">
            <span className="font-black text-white text-2xl tracking-tighter">360°</span>
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
            Welcome to Campus 360
          </h1>
          <p className="text-xs uppercase font-extrabold tracking-widest text-cyan-400 mt-1">
            Smart Campus Management System
          </p>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Government Engineering College, Mosalehosahalli, Hassan
          </div>
          {intendedModule && !mainAdminOnly && (
            <div className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-950/35 px-3 py-1.5 text-[11px] font-medium text-cyan-200">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300 flex-shrink-0" />
              <span>
                Register &amp; login to access{' '}
                <strong className="text-white">
                  {intendedModule === 'lost-found' ? 'Lost & Found' : 'Exam Management System'}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* 2. Two Separate Tabs: LOGIN & REGISTER (On the same page) */}
        <div className="grid grid-cols-2 gap-2 p-1.5 mb-6 rounded-2xl bg-[#060e1f] border border-cyan-500/30">
          <button
            type="button"
            onClick={() => handleTabSwitch('login')}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${
              activeTab === 'login'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(0,242,254,0.6)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>{mainAdminOnly ? 'MAIN ADMIN LOGIN' : 'LOGIN'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('register')}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${
              activeTab === 'register'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(0,242,254,0.6)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>{mainAdminOnly ? 'REGISTER MAIN ADMIN' : 'REGISTER'}</span>
          </button>
        </div>

        {/* Main Admin stays on its dedicated portal; public auth only offers Student and Faculty. */}
        <div className="mb-6">
          <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2 text-left flex items-center justify-between">
            <span>{mainAdminOnly ? 'SECURE ADMINISTRATOR ACCESS:' : 'Select Your Campus Role:'}</span>
            <span className="text-cyan-400 text-[10px] font-normal">Active: {selectedRole.toUpperCase()}</span>
          </div>

          <div className={`grid gap-3 ${mainAdminOnly ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {/* Card 1: Student */}
            {!mainAdminOnly && (
            <div
              onClick={() => handleRoleSelect('student')}
              className={`relative cursor-pointer p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 flex flex-col items-center justify-center gap-1.5 ${
                selectedRole === 'student'
                  ? 'bg-gradient-to-tr from-cyan-950/80 to-blue-900/40 border-cyan-400 shadow-[0_0_25px_rgba(0,242,254,0.4)] scale-[1.02]'
                  : 'bg-[#060e20] border-cyan-500/20 hover:border-cyan-500/50 hover:bg-[#08152e]'
              }`}
            >
              {selectedRole === 'student' && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                </div>
              )}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                selectedRole === 'student' ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/5 text-slate-400'
              }`}>
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className={`text-xs font-bold ${selectedRole === 'student' ? 'text-white' : 'text-slate-300'}`}>
                Student
              </span>
            </div>
            )}

            {/* Card 2: Faculty */}
            {!mainAdminOnly && (
            <div
              onClick={() => handleRoleSelect('faculty')}
              className={`relative cursor-pointer p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 flex flex-col items-center justify-center gap-1.5 ${
                selectedRole === 'faculty'
                  ? 'bg-gradient-to-tr from-cyan-950/80 to-blue-900/40 border-cyan-400 shadow-[0_0_25px_rgba(0,242,254,0.4)] scale-[1.02]'
                  : 'bg-[#060e20] border-cyan-500/20 hover:border-cyan-500/50 hover:bg-[#08152e]'
              }`}
            >
              {selectedRole === 'faculty' && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                </div>
              )}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                selectedRole === 'faculty' ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/5 text-slate-400'
              }`}>
                <Briefcase className="w-5 h-5" />
              </div>
              <span className={`text-xs font-bold ${selectedRole === 'faculty' ? 'text-white' : 'text-slate-300'}`}>
                Faculty
              </span>
            </div>
            )}

            {activeTab === 'login' && mainAdminOnly && (
              <div
                onClick={() => handleRoleSelect('admin')}
                className={`relative cursor-pointer p-3 sm:p-4 rounded-2xl border text-center transition-all duration-300 flex flex-col items-center justify-center gap-1.5 ${
                  selectedRole === 'admin'
                    ? 'bg-gradient-to-tr from-cyan-950/80 to-blue-900/40 border-cyan-400 shadow-[0_0_25px_rgba(0,242,254,0.4)] scale-[1.02]'
                    : 'bg-[#060e20] border-cyan-500/20 hover:border-cyan-500/50 hover:bg-[#08152e]'
                }`}
              >
                {selectedRole === 'admin' && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                )}
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  selectedRole === 'admin' ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/5 text-slate-400'
                }`}>
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className={`text-xs font-bold ${selectedRole === 'admin' ? 'text-white' : 'text-slate-300'}`}>
                  Main Admin
                </span>
              </div>
            )}
          </div>
        </div>

        {mainAdminOnly && activeTab === 'login' && (
          <div className="mb-4 rounded-xl border border-cyan-400/25 bg-cyan-950/25 px-3.5 py-3 text-[11px] leading-relaxed text-cyan-100">
            {setupAvailable ? (
              'No Main Admin account exists yet. Use the Register Main Admin tab to complete protected first-time setup.'
            ) : setupCompleted ? (
              'One-time setup is complete. Sign in with the existing Main Admin account.'
            ) : setupConfigured ? (
              'Secure initial setup is configured. Refresh the page to recheck availability.'
            ) : (
              'First-time setup is unavailable until the system operator configures a secure setup token.'
            )}
            {setupStatusError && <span className="mt-1 block text-amber-200">{setupStatusError}</span>}
          </div>
        )}
        {mainAdminOnly && activeTab === 'register' && (
          <div className={`grid ${setupAvailable ? 'grid-cols-2' : 'grid-cols-1'} gap-2 p-1 mb-4 rounded-xl bg-[#060e1f] border border-cyan-500/25`}>
            {setupAvailable && (
              <button
                type="button"
                onClick={() => handleRegistrationModeSwitch('setup')}
                className={`rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-wide ${
                  registrationMode === 'setup' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                First Registration
              </button>
            )}
            <button
              type="button"
              onClick={() => handleRegistrationModeSwitch('handoff')}
              className={`rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-wide ${
                registrationMode === 'handoff' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Claim Transfer Code
            </button>
          </div>
        )}
        {mainAdminOnly && activeTab === 'register' && registrationMode === 'setup' && !setupAvailable && (
          <div className="mb-4 rounded-xl border border-cyan-400/25 bg-cyan-950/25 px-3.5 py-3 text-[11px] leading-relaxed text-cyan-100">
            {setupCompleted
              ? 'First Main Admin registration is complete. To change the Main Admin, request a one-time transfer code from the current admin.'
              : setupStatusError || 'Protected Main Admin registration is unavailable until the system operator configures a secure setup token.'}
          </div>
        )}
        {activeTab === 'register' && !mainAdminOnly && (
          <p className="mb-4 rounded-xl border border-slate-500/25 bg-slate-900/40 px-3.5 py-3 text-[11px] leading-relaxed text-slate-300">
            Main Admin access is available on its separate login page. Module administrators are appointed from existing registered student or faculty accounts.
          </p>
        )}

        {/* Feedback Banners */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/60 text-red-200 text-xs flex items-start gap-2 mb-4 text-left animate-shake shadow-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 rounded-xl bg-green-950/70 border border-green-500/60 text-green-200 text-xs flex items-center gap-2 mb-4 text-left animate-fade-in shadow-lg">
            <CheckCircle className="w-4 h-4 flex-shrink-0 text-green-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4. DYNAMIC FORMS: Render ONLY fields for (activeTab + selectedRole)        */}
        {/* ========================================================================= */}

        {/* ----------------- REGISTER TAB FORMS ----------------- */}
        {activeTab === 'register' && !mainAdminOnly && (
          <form onSubmit={handleRegisterSubmit} autoComplete="off" className="space-y-4 text-left animate-fade-in">

            {/* STUDENT REGISTRATION */}
            {selectedRole === 'student' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter student full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      autoComplete="off"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="personal.email@gmail.com"
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border text-white placeholder-slate-500 text-xs focus:outline-none ${
                        !email.trim()
                          ? 'border-cyan-500/30 focus:border-cyan-300'
                          : validateEmailClient(email).valid
                          ? 'border-emerald-400/60 focus:border-emerald-300'
                          : 'border-rose-400/60 focus:border-rose-300'
                      }`}
                    />
                    <EmailValidationFeedback email={email} onApplySuggestion={setEmail} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Department / Branch *</label>
                    <select
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white text-xs focus:outline-none focus:border-cyan-300"
                    >
                      <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                      <option value="Information Science & Engineering">Information Science & Engineering</option>
                      <option value="Electronics & Communication Engineering">Electronics & Communication Engineering</option>
                      <option value="Electrical & Electronics Engineering">Electrical & Electronics Engineering</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Civil Engineering">Civil Engineering</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9845012345"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">University USN *</label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value.toUpperCase())}
                      placeholder="e.g. 4HG22CS010"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs uppercase focus:outline-none focus:border-cyan-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Current Semester *</label>
                    <select
                      required
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white text-xs focus:outline-none focus:border-cyan-300"
                    >
                      <option value="1st Semester">1st Semester</option>
                      <option value="2nd Semester">2nd Semester</option>
                      <option value="3rd Semester">3rd Semester</option>
                      <option value="4th Semester">4th Semester</option>
                      <option value="5th Semester">5th Semester</option>
                      <option value="6th Semester">6th Semester</option>
                      <option value="7th Semester">7th Semester</option>
                      <option value="8th Semester">8th Semester</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* FACULTY REGISTRATION */}
            {selectedRole === 'faculty' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter faculty full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      autoComplete="off"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="faculty@gechassan.ac.in"
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border text-white placeholder-slate-500 text-xs focus:outline-none ${
                        !email.trim()
                          ? 'border-cyan-500/30 focus:border-cyan-300'
                          : validateEmailClient(email).valid
                          ? 'border-emerald-400/60 focus:border-emerald-300'
                          : 'border-rose-400/60 focus:border-rose-300'
                      }`}
                    />
                    <EmailValidationFeedback email={email} onApplySuggestion={setEmail} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Department / Branch *</label>
                    <select
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white text-xs focus:outline-none focus:border-cyan-300"
                    >
                      <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                      <option value="Information Science & Engineering">Information Science & Engineering</option>
                      <option value="Electronics & Communication Engineering">Electronics & Communication Engineering</option>
                      <option value="Electrical & Electronics Engineering">Electrical & Electronics Engineering</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Civil Engineering">Civil Engineering</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9845054321"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Official Employee ID *</label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value.toUpperCase())}
                      placeholder="EMP-CSE-042"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs uppercase focus:outline-none focus:border-cyan-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Academic Designation *</label>
                    <select
                      required
                      value={academicDesignation}
                      onChange={(e) => setAcademicDesignation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white text-xs focus:outline-none focus:border-cyan-300"
                    >
                      <option>Assistant Professor</option>
                      <option>Associate Professor</option>
                      <option>Professor</option>
                      <option>Head of Department (HOD)</option>
                      <option>Lecturer</option>
                      <option>Senior Assistant Professor</option>
                      <option>Visiting Faculty</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Common Password & Confirm Password (Shared across register roles) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    readOnly
                    onFocus={unlockPasswordField}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Confirm Password *</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    readOnly
                    onFocus={unlockPasswordField}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-cyan-500/25 bg-[#060e20]/80 px-3.5 py-3 text-[11px]" aria-live="polite">
              <span className={`inline-flex items-center gap-2 ${passwordLengthValid ? 'text-emerald-300' : password ? 'text-red-300' : 'text-slate-400'}`}>
                {renderPasswordIndicator(passwordLengthValid, password.length > 0)}
                8+ chars
              </span>
              <span className={`inline-flex items-center gap-2 ${passwordLettersAndNumbersValid ? 'text-emerald-300' : password ? 'text-red-300' : 'text-slate-400'}`}>
                {renderPasswordIndicator(passwordLettersAndNumbersValid, password.length > 0)}
                Letters &amp; numbers
              </span>
              <span className={`inline-flex items-center gap-2 ${passwordsMatch ? 'text-emerald-300' : passwordConfirmationEntered ? 'text-red-300' : 'text-slate-400'}`}>
                {renderPasswordIndicator(passwordsMatch, passwordConfirmationEntered)}
                {passwordConfirmationEntered && !passwordsMatch ? 'Passwords do not match' : 'Passwords match'}
              </span>
            </div>

            {/* Dynamic Register Button per Role */}
            <button
              type="submit"
              disabled={loading || !passwordLengthValid || !passwordLettersAndNumbersValid || !passwordsMatch}
              className="w-full py-3.5 mt-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 text-white font-extrabold text-xs tracking-wider shadow-[0_0_25px_rgba(0,242,254,0.6)] hover:shadow-[0_0_35px_rgba(0,242,254,0.9)] hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-50 uppercase"
            >
              {loading
                ? 'Verifying College Records...'
                : selectedRole === 'student'
                ? 'CREATE STUDENT ACCOUNT'
                : selectedRole === 'faculty'
                ? 'CREATE FACULTY ACCOUNT'
                : 'CREATE ADMINISTRATOR ACCOUNT'}
            </button>
          </form>
        )}

        {activeTab === 'register' && mainAdminOnly && registrationMode === 'setup' && setupAvailable && (
          <form onSubmit={handleMainAdminSetup} autoComplete="off" className="space-y-4 text-left animate-fade-in">
            <h2 className="text-sm font-bold text-white">One-Time Main Admin Initialization</h2>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Enter the exact MAIN_ADMIN_SETUP_TOKEN configured on the server. It is separate from your account password.
            </p>
            <input
              type="password"
              required
              autoComplete="off"
              readOnly
              onFocus={unlockPasswordField}
              value={setupToken}
              onChange={(event) => setSetupToken(event.target.value)}
              placeholder="One-time setup token"
              aria-label="One-time setup token"
              className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
            />
            <input
              type="text"
              required
              maxLength={120}
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Main Admin full name"
              aria-label="Main Admin full name"
              className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
            />
            <input
              type="email"
              required
              maxLength={120}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Main Admin email"
              aria-label="Main Admin email"
              className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
            />
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
                readOnly
                onFocus={unlockPasswordField}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password (at least 12 characters)"
                aria-label="Main Admin password"
                className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
                readOnly
                onFocus={unlockPasswordField}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm password"
                aria-label="Confirm Main Admin password"
                className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
              />
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_0_25px_rgba(0,242,254,0.6)] disabled:opacity-50"
            >
              {loading ? 'Initializing Secure Account…' : 'Create Main Admin Account'}
            </button>
            <button
              type="button"
              onClick={() => {
                handleTabSwitch('login');
              }}
              className="w-full py-2 text-xs font-bold text-cyan-300 hover:text-white"
            >
              Return to Main Admin Login
            </button>
          </form>
        )}

        {activeTab === 'register' && mainAdminOnly && registrationMode === 'handoff' && (
          <form onSubmit={handleMainAdminHandoffClaim} autoComplete="off" className="space-y-4 text-left animate-fade-in">
            <h2 className="text-sm font-bold text-white">Claim Main Admin Transfer</h2>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Enter the one-time code from the current Main Admin. Claiming it transfers the role and signs out the previous admin.
            </p>
            <input
              type="text"
              required
              maxLength={128}
              autoComplete="off"
              value={handoffCode}
              onChange={(event) => setHandoffCode(event.target.value)}
              placeholder="One-time transfer code"
              aria-label="One-time Main Admin transfer code"
              className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
            />
            <input
              type="text"
              required
              maxLength={120}
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Main Admin full name"
              aria-label="Main Admin full name"
              className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
            />
            <input
              type="email"
              required
              maxLength={120}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="New Main Admin email"
              aria-label="New Main Admin email"
              className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
            />
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
                readOnly
                onFocus={unlockPasswordField}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password (at least 12 characters)"
                aria-label="New Main Admin password"
                className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
                readOnly
                onFocus={unlockPasswordField}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm password"
                aria-label="Confirm new Main Admin password"
                className="w-full rounded-xl border border-cyan-500/30 bg-[#060e20] px-3.5 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
              />
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_0_25px_rgba(0,242,254,0.6)] disabled:opacity-50"
            >
              {loading ? 'Claiming Main Admin…' : 'Claim Main Admin Role'}
            </button>
          </form>
        )}

        {/* ----------------- LOGIN TAB FORMS ----------------- */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit} autoComplete="on" className="space-y-4 text-left animate-fade-in">

            {/* STUDENT LOGIN */}
            {selectedRole === 'student' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex justify-between">
                  <span>University USN or Email Address</span>
                  <span className="text-[10px] text-cyan-400">Government Engineering College</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="username"
                    required
                    autoComplete="username"
                    readOnly
                    onFocus={unlockPasswordField}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter your registered USN or email"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                  />
                </div>
              </div>
            )}

            {/* FACULTY LOGIN */}
            {selectedRole === 'faculty' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex justify-between">
                  <span>Employee ID or Email</span>
                  <span className="text-[10px] text-cyan-400">Institutional Faculty ID</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="username"
                    required
                    autoComplete="username"
                    readOnly
                    onFocus={unlockPasswordField}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. EMP-CSE-042 or faculty email"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                  />
                </div>
              </div>
            )}

            {/* ADMIN LOGIN */}
            {selectedRole === 'admin' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex justify-between">
                  <span>Main Admin Email</span>
                  <span className="text-[10px] text-blue-400">Main Admin Sign-In</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="username"
                    required
                    autoComplete="username"
                    readOnly
                    onFocus={unlockPasswordField}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter registered Main Admin email"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                  />
                </div>
              </div>
            )}

            {/* Common Password Field */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  autoComplete="current-password"
                  readOnly
                  onFocus={unlockPasswordField}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Remember Me and Forgot Password (Matching Reference Image) */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded bg-[#060e20] border-cyan-500/40 text-cyan-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-[11px]">Remember Me</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setForgotEmail(identifier.includes('@') ? identifier : '');
                  setForgotChallengeId('');
                  setForgotMaskedEmail('');
                  setForgotMessage('');
                  setForgotError('');
                  setForgotEmailConfigHint(null);
                  setForgotOtp('');
                  setForgotResetToken('');
                  setForgotNewPassword('');
                  setForgotConfirmPassword('');
                  setShowForgotNewPw(false);
                  setShowForgotConfirmPw(false);
                  setForgotStep('request');
                  setShowForgotModal(true);
                }}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer font-medium"
              >
                Forgot Password?
              </button>
            </div>

            {/* Dynamic Login Button per Role */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 text-white font-extrabold text-xs tracking-wider shadow-[0_0_25px_rgba(0,242,254,0.6)] hover:shadow-[0_0_35px_rgba(0,242,254,0.9)] hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-50 uppercase"
            >
              {loading
                ? 'Authenticating Credentials...'
                : selectedRole === 'student'
                ? 'LOGIN AS STUDENT'
                : selectedRole === 'faculty'
                ? 'LOGIN AS FACULTY'
                : 'LOGIN AS MAIN ADMIN'}
            </button>
          </form>
        )}

        {/* Footer switch prompt */}
        <div className="mt-6 pt-4 border-t border-cyan-500/20 text-center text-xs text-slate-400">
          {mainAdminOnly ? (
            <button
              type="button"
              onClick={onBack}
              className="text-cyan-400 font-bold hover:underline cursor-pointer"
            >
              Return to Campus 360
            </button>
          ) : activeTab === 'login' ? (
            <span>
              New User?{' '}
              <button
                type="button"
                onClick={() => handleTabSwitch('register')}
                className="text-cyan-400 font-bold hover:underline cursor-pointer"
              >
                Register Here
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => handleTabSwitch('login')}
                className="text-cyan-400 font-bold hover:underline cursor-pointer"
              >
                Login Here
              </button>
            </span>
          )}
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-[#09152b] border border-cyan-400/50 shadow-[0_0_40px_rgba(0,242,254,0.4)] text-left">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Reset Account Password</h3>
                <p className="text-[11px] text-slate-400">Campus 360 Institutional Verification</p>
              </div>
            </div>

            {forgotError && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs mb-3 space-y-1">
                <div>{forgotError}</div>
                {forgotEmailConfigHint && forgotEmailConfigHint.length > 0 && (
                  <div className="text-[11px] text-amber-200/90 pt-1">
                    Required backend <code className="px-1 py-0.5 rounded bg-black/30">.env</code> settings: {forgotEmailConfigHint.join(', ')}
                  </div>
                )}
              </div>
            )}

            {forgotStep === 'done' ? (
              <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-400/60 text-emerald-200 text-xs space-y-3 mb-2">
                <div className="flex items-center gap-2 font-bold text-emerald-300 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span>Password Reset Successful</span>
                </div>
                <p>{forgotMessage}</p>
                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-5 py-2 rounded-xl bg-cyan-500 text-white font-bold text-xs shadow-lg hover:bg-cyan-400 cursor-pointer"
                  >
                    Back to Login
                  </button>
                </div>
              </div>
            ) : forgotStep === 'new_password' ? (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-3">
                <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-400/50 text-emerald-200 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{forgotMessage || `OTP Verified (${forgotMaskedEmail}). Set your new password below.`}</span>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">New Password *</label>
                  <div className="relative">
                    <input
                      type={showForgotNewPw ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full pl-3.5 pr-9 py-2 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white text-xs focus:outline-none focus:border-cyan-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotNewPw(!showForgotNewPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showForgotNewPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Confirm New Password *</label>
                  <div className="relative">
                    <input
                      type={showForgotConfirmPw ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full pl-3.5 pr-9 py-2 rounded-xl bg-[#060e20] border border-cyan-500/30 text-white text-xs focus:outline-none focus:border-cyan-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotConfirmPw(!showForgotConfirmPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showForgotConfirmPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-cyan-500/20 bg-[#060e20]/80 px-3 py-2 text-[11px]">
                  <span className={`inline-flex items-center gap-1.5 ${forgotNewPassword.length >= 8 ? 'text-emerald-300' : forgotNewPassword ? 'text-red-300' : 'text-slate-400'}`}>
                    {renderPasswordIndicator(forgotNewPassword.length >= 8, forgotNewPassword.length > 0)}
                    8+ chars
                  </span>
                  <span className={`inline-flex items-center gap-1.5 ${(/[A-Za-z]/.test(forgotNewPassword) && /\d/.test(forgotNewPassword)) ? 'text-emerald-300' : forgotNewPassword ? 'text-red-300' : 'text-slate-400'}`}>
                    {renderPasswordIndicator(/[A-Za-z]/.test(forgotNewPassword) && /\d/.test(forgotNewPassword), forgotNewPassword.length > 0)}
                    Letters &amp; numbers
                  </span>
                  <span className={`inline-flex items-center gap-1.5 ${(forgotConfirmPassword.length > 0 && forgotNewPassword === forgotConfirmPassword) ? 'text-emerald-300' : forgotConfirmPassword.length > 0 ? 'text-red-300' : 'text-slate-400'}`}>
                    {renderPasswordIndicator(forgotConfirmPassword.length > 0 && forgotNewPassword === forgotConfirmPassword, forgotConfirmPassword.length > 0)}
                    Match
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      forgotLoading
                      || forgotNewPassword.length < 8
                      || !/[A-Za-z]/.test(forgotNewPassword)
                      || !/\d/.test(forgotNewPassword)
                      || forgotNewPassword !== forgotConfirmPassword
                    }
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 text-white font-bold text-xs shadow-lg hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    {forgotLoading ? 'Updating...' : 'Reset Password'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={forgotStep === 'verify' ? handleForgotVerifyOtp : handleForgotSubmit} className="space-y-3.5">
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Enter your Registered Email Address. A free 6-digit verification OTP will be sent to your email inbox.
                </p>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-semibold text-slate-300">
                      Registered Email Address *
                    </label>
                    {forgotStep === 'verify' && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotStep('request');
                          setForgotOtp('');
                          setForgotError('');
                        }}
                        className="text-[10px] font-semibold text-cyan-400 hover:underline cursor-pointer"
                      >
                        Change Email
                      </button>
                    )}
                  </div>
                  <input
                    type="email"
                    required
                    readOnly={forgotStep === 'verify'}
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="e.g. student@gmail.com"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#060e20] border text-white placeholder-slate-500 text-xs focus:outline-none ${
                      !forgotEmail.trim()
                        ? 'border-cyan-500/30 focus:border-cyan-300'
                        : validateEmailClient(forgotEmail).valid
                        ? 'border-emerald-400/60 focus:border-emerald-300'
                        : 'border-rose-400/60 focus:border-rose-300'
                    }`}
                  />
                  {forgotStep === 'request' && (
                    <EmailValidationFeedback email={forgotEmail} onApplySuggestion={setForgotEmail} />
                  )}
                </div>

                {forgotStep === 'verify' && (
                  <div className="pt-2 border-t border-cyan-500/25 space-y-3 animate-fade-in">
                    <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-400/50 text-cyan-100 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-cyan-200">
                          OTP sent to <span className="font-mono">{forgotMaskedEmail || forgotEmail}</span>
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold font-mono ${
                          forgotSecondsLeft > 20
                            ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                            : forgotSecondsLeft > 0
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                            : 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                        }`}>
                          <Clock className="w-3 h-3" />
                          {forgotSecondsLeft > 0 ? formatCountdown(forgotSecondsLeft) : 'EXPIRED'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300">
                        Check your email inbox (or Spam folder). Valid for 2 minutes.
                      </p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-2">
                        Enter 6-Digit Email OTP *
                      </label>
                      <OtpDigitBoxes
                        value={forgotOtp}
                        onChange={setForgotOtp}
                        disabled={forgotLoading}
                        autoFocus
                        idPrefix="forgot-otp"
                      />
                    </div>
                  </div>
                )}

                {forgotStep === 'verify' ? (
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(false)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={forgotLoading || forgotResendCooldownLeft > 0}
                      onClick={handleForgotResendOtp}
                      className="px-3.5 py-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold hover:bg-cyan-900/60 disabled:opacity-50 cursor-pointer"
                    >
                      {forgotResendCooldownLeft > 0 ? `Resend (${forgotResendCooldownLeft}s)` : 'Resend OTP'}
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading || forgotOtp.length !== 6 || forgotSecondsLeft <= 0}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 text-white font-bold text-xs shadow-lg hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      {forgotLoading ? 'Verifying...' : 'Verify OTP'}
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(false)}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 text-white font-bold text-xs shadow-lg hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      {forgotLoading ? 'Sending Email...' : 'Send Email OTP'}
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

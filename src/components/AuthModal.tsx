import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { api } from '../services/api';
import { WebsiteLogo } from './WebsiteLogo';
import { 
  X, User, Mail, Phone, Lock, LogIn, UserPlus, CheckCircle, KeyRound, 
  ArrowLeft, Send, MailCheck, Copy, Check, Eye, EyeOff, ShieldCheck, 
  RefreshCw, AtSign, Clock, AlertTriangle, Smartphone, ShieldAlert
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
  initialMode?: 'login' | 'register' | 'forgot';
}

type LoginMethod = 'EMAIL_PASSWORD' | 'MOBILE_PASSWORD' | 'MOBILE_OTP' | 'EMAIL_OTP' | 'GOOGLE';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  
  // Login State
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('EMAIL_PASSWORD');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  // Login OTP State
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtpCode, setLoginOtpCode] = useState('');
  const [loginOtpTimer, setLoginOtpTimer] = useState(300); // 5 mins
  const [loginOtpTimerActive, setLoginOtpTimerActive] = useState(false);

  // CAPTCHA State
  const [captchaCode, setCaptchaCode] = useState<{ num1: number; num2: number; answer: string }>({ num1: 7, num2: 5, answer: '12' });
  const [captchaInput, setCaptchaInput] = useState('');

  // Registration State
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+91 ');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [regState, setRegState] = useState('Uttar Pradesh');
  const [regCity, setRegCity] = useState('');
  const [regPreferredExam, setRegPreferredExam] = useState('SSC CGL');
  const [regRole, setRegRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN' | 'SUPER_ADMIN'>('STUDENT');
  const [regAvatar, setRegAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [acceptPrivacy, setAcceptPrivacy] = useState(true);

  // Forgot Password State
  const [forgotChannel, setForgotChannel] = useState<'EMAIL' | 'MOBILE'>('EMAIL');
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);
  const [generatedToken, setGeneratedToken] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [passwordResetDone, setPasswordResetDone] = useState(false);
  
  // Forgot Password Timer (5 mins = 300 sec)
  const [forgotOtpTimer, setForgotOtpTimer] = useState(300);
  const [forgotOtpTimerActive, setForgotOtpTimerActive] = useState(false);

  // Common UI State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Helper functions
  const refreshCaptcha = () => {
    const n1 = Math.floor(Math.random() * 9) + 1;
    const n2 = Math.floor(Math.random() * 9) + 1;
    setCaptchaCode({ num1: n1, num2: n2, answer: String(n1 + n2) });
    setCaptchaInput('');
  };

  // Initialize CAPTCHA on mount
  useEffect(() => {
    refreshCaptcha();
  }, []);

  // Login OTP Timer countdown
  useEffect(() => {
    let interval: any = null;
    if (loginOtpTimerActive && loginOtpTimer > 0) {
      interval = setInterval(() => {
        setLoginOtpTimer((prev) => prev - 1);
      }, 1000);
    } else if (loginOtpTimer === 0) {
      setLoginOtpTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [loginOtpTimerActive, loginOtpTimer]);

  // Forgot OTP Timer countdown
  useEffect(() => {
    let interval: any = null;
    if (forgotOtpTimerActive && forgotOtpTimer > 0) {
      interval = setInterval(() => {
        setForgotOtpTimer((prev) => prev - 1);
      }, 1000);
    } else if (forgotOtpTimer === 0) {
      setForgotOtpTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [forgotOtpTimerActive, forgotOtpTimer]);

  if (!isOpen) return null;

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Password rules calculator
  const checkPasswordRules = (pwd: string) => {
    const hasMinLength = pwd.length >= 8;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd);
    const isWeak = ['12345678', 'password', 'qwerty123', 'admin123', 'password123'].some((w) =>
      pwd.toLowerCase().includes(w)
    );

    let score = 0;
    if (hasMinLength) score++;
    if (hasUpper) score++;
    if (hasLower) score++;
    if (hasNumber) score++;
    if (hasSpecial) score++;

    const isValid = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial && !isWeak;

    return { hasMinLength, hasUpper, hasLower, hasNumber, hasSpecial, isWeak, score, isValid };
  };

  const regPwdRules = checkPasswordRules(regPassword);
  const newPwdRules = checkPasswordRules(newPassword);

  // Send Login OTP
  const handleSendLoginOTP = async () => {
    setErrorMsg(null);
    if (!loginIdentifier.trim()) {
      setErrorMsg('Please enter your registered Email ID or Phone Number.');
      return;
    }
    setIsLoading(true);
    try {
      const channel = loginMethod === 'EMAIL_OTP' ? 'EMAIL' : 'MOBILE';
      const res = await api.sendOTP(loginIdentifier, channel);
      setLoginOtpSent(true);
      setLoginOtpCode(res.otpCode); // Pre-fill mock OTP for easy demo testing
      setLoginOtpTimer(300);
      setLoginOtpTimerActive(true);
      setSuccessMsg(res.message);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send login OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  // Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!loginIdentifier.trim()) {
      setErrorMsg('Please enter your registered Email ID or Mobile Phone Number.');
      return;
    }

    // Verify CAPTCHA
    if (captchaInput.trim() !== captchaCode.answer) {
      setErrorMsg(`Incorrect CAPTCHA answer. ${captchaCode.num1} + ${captchaCode.num2} equals ${captchaCode.answer}.`);
      refreshCaptcha();
      return;
    }

    setIsLoading(true);
    try {
      const isOtpMode = loginMethod === 'MOBILE_OTP' || loginMethod === 'EMAIL_OTP';
      const res = await api.loginStudent({
        identifier: loginIdentifier,
        password: isOtpMode ? undefined : loginPassword,
        loginType: isOtpMode ? 'OTP' : 'PASSWORD',
        otpCode: isOtpMode ? loginOtpCode : undefined,
        captchaInput,
        captchaExpected: captchaCode.answer,
        rememberMe,
      });

      onSuccess(res.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
      refreshCaptcha();
    } finally {
      setIsLoading(false);
    }
  };

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await api.loginStudent({
        loginType: 'GOOGLE',
        googleUser: {
          name: 'Awnit Kumar (Google)',
          email: 'awnitkumarjkiapt14@gmail.com',
          picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        },
      });
      onSuccess(res.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Google Sign-In failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Registration Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regName.trim()) {
      setErrorMsg('Please enter your Full Name.');
      return;
    }
    if (!regEmail.trim() && !regPhone.trim()) {
      setErrorMsg('Please provide either an Email Address or Mobile Phone Number.');
      return;
    }
    if (!regPwdRules.isValid) {
      setErrorMsg('Password does not meet all security rules (8+ chars, Uppercase, Lowercase, Number & Special Character).');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Password and Confirm Password do not match.');
      return;
    }
    if (!acceptTerms || !acceptPrivacy) {
      setErrorMsg('You must accept the Terms & Conditions and Privacy Policy to complete registration.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.registerStudent({
        name: regName,
        username: regUsername || `@std_${regName.toLowerCase().replace(/\s+/g, '_')}`,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
        confirmPassword: regConfirmPassword,
        state: regState,
        city: regCity,
        preferredExam: regPreferredExam,
        role: regRole,
        avatar: regAvatar,
        acceptTerms: acceptTerms && acceptPrivacy,
      });

      onSuccess(res.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot Password Submit
  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!forgotIdentifier.trim()) {
      setErrorMsg('Please enter your registered Email ID or Mobile Phone Number.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.requestPasswordReset(forgotIdentifier, forgotChannel);
      setForgotSuccess(true);
      setForgotMessage(res.message);
      if (res.resetToken) setGeneratedToken(res.resetToken);
      if (res.resetUrl) setGeneratedUrl(res.resetUrl);
      if (res.otpCode) setResetCode(res.otpCode); // Pre-fill for demo ease
      
      setForgotOtpTimer(300); // 5 mins countdown
      setForgotOtpTimerActive(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to request password reset.');
    } finally {
      setIsLoading(false);
    }
  };

  // Reset Password Final
  const handleResetPasswordFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!resetCode.trim() && !generatedToken) {
      setErrorMsg('Please enter the 6-digit verification OTP code.');
      return;
    }
    if (!newPwdRules.isValid) {
      setErrorMsg('New password does not meet security rules (8+ chars, Uppercase, Lowercase, Number, Special Char).');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New Password and Confirm New Password do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.resetPasswordWithToken({
        token: generatedToken,
        otpCode: resetCode,
        newPassword,
        confirmNewPassword,
        identifier: forgotIdentifier,
      });

      setPasswordResetDone(true);
      setTimeout(() => {
        onSuccess(res.user);
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Password reset failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 my-8 transition-colors">
        
        {/* Header */}
        <div className="bg-slate-900 dark:bg-slate-950 text-white p-5 relative flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <WebsiteLogo size="sm" />
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">

          {/* Top Mode Segment Switcher */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl mb-5 text-xs font-bold border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                mode === 'login'
                  ? 'bg-indigo-600 text-white font-black shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>1. Student Login (लॉगिन)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                mode === 'register'
                  ? 'bg-emerald-600 text-white font-black shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>2. New Registration (नया पंजीकरण)</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-xl text-xs font-bold text-rose-800 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ==================================================== */}
          {/* LOGIN FORM                                           */}
          {/* ==================================================== */}
          {mode === 'login' && (
            <div className="space-y-4">
              {/* Centered Welcome Header & The Super Study (TSS) Logo */}
              <div className="text-center space-y-1 pb-1 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex justify-center mb-2">
                  <WebsiteLogo size="md" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
                  <span>Welcome Back / Student Portal</span>
                  <span>👋</span>
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Log in with your Email ID or Mobile Number to continue
                </p>
              </div>

              {/* No ID Banner Prompt */}
              <div className="p-3 bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-indigo-500/15 dark:from-amber-950/50 dark:to-indigo-950/50 border border-amber-300 dark:border-amber-700/60 rounded-2xl text-xs flex items-center justify-between gap-2 shadow-xs">
                <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-extrabold">
                  <UserPlus className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Nayi ID nahi hai? Pehle yahan Registration karein:</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black text-[11px] shrink-0 transition-all shadow-xs flex items-center gap-1"
                >
                  <span>Register</span>
                  <UserPlus className="w-3 h-3" />
                </button>
              </div>

              {/* Main Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-3.5 pt-1">
                {/* Email / Mobile Number Input */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1 mb-1">
                    <span>📧</span>
                    <span>Email / Mobile Number</span>
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="Enter Email ID or Mobile Number (+91...)"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400"
                      required
                    />
                  </div>
                </div>

                {/* Password Input (with eye toggle) or OTP Input depending on mode */}
                {!loginMethod.includes('OTP') ? (
                  <div>
                    <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1 mb-1">
                      <span>🔒</span>
                      <span>Password</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                        title={showLoginPassword ? 'Hide Password' : 'Show Password'}
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {!loginOtpSent ? (
                      <button
                        type="button"
                        onClick={handleSendLoginOTP}
                        disabled={isLoading}
                        className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send 6-Digit OTP Code</span>
                      </button>
                    ) : (
                      <div className="space-y-2 animate-fadeIn">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                            Enter 6-Digit Verification OTP
                          </label>
                          <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-500" />
                            <span>{formatTimer(loginOtpTimer)}</span>
                          </span>
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            maxLength={6}
                            value={loginOtpCode}
                            onChange={(e) => setLoginOtpCode(e.target.value)}
                            placeholder="123456"
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono font-bold tracking-widest text-slate-900 dark:text-white"
                            required
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Interactive CAPTCHA Verification */}
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Security CAPTCHA</span>
                    </label>
                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      title="Refresh CAPTCHA"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="bg-slate-900 dark:bg-slate-950 text-amber-400 px-2.5 py-1 rounded-xl font-mono text-xs font-black tracking-wider border border-slate-800 shrink-0 select-none">
                      {captchaCode.num1} + {captchaCode.num2} = ?
                    </div>
                    <input
                      type="text"
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      placeholder="Answer"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400"
                      required
                    />
                  </div>
                </div>

                {/* Remember Me Checkbox on Left & Forgot Password on Right */}
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Remember Me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setErrorMsg(null);
                      setForgotSuccess(false);
                      setForgotIdentifier(loginIdentifier || '');
                    }}
                    className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline flex items-center gap-1 transition-colors"
                  >
                    <span>Forgot Password?</span>
                  </button>
                </div>

                {/* Login Primary Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-md hover:shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  {isLoading ? 'Authenticating...' : 'Login'}
                </button>
              </form>

              {/* ────────── OR ────────── Divider */}
              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
                </div>
                <div className="relative flex justify-center text-[11px] font-black uppercase tracking-widest">
                  <span className="bg-white dark:bg-slate-900 px-3 text-slate-400 dark:text-slate-500">OR</span>
                </div>
              </div>

              {/* Secondary Options: Continue with Google & Login with OTP */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 font-extrabold text-xs transition-all flex items-center justify-center gap-2.5 shadow-xs"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.27 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.73 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (loginMethod.includes('OTP')) {
                      setLoginMethod('EMAIL_PASSWORD');
                    } else {
                      setLoginMethod('MOBILE_OTP');
                    }
                    setLoginOtpSent(false);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-300 font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-xs"
                >
                  <KeyRound className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>{loginMethod.includes('OTP') ? 'Login with Password' : 'Login with OTP'}</span>
                </button>
              </div>

              {/* Bottom Registration Prompt */}
              <div className="pt-3 text-center border-t border-slate-100 dark:border-slate-800/80 space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Don't have an account?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline transition-colors"
                >
                  Create Account
                </button>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* REGISTRATION FORM                                    */}
          {/* ==================================================== */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g., Rohan Sharma"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Username
                </label>
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="@rohan_student"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              {/* Mobile Phone Number */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Mobile Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Create Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-10 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Meter */}
                {regPassword && (
                  <div className="mt-2 space-y-2 p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl animate-fadeIn">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-600 dark:text-slate-300">Password Strength:</span>
                      <span className={`font-black ${
                        regPwdRules.score <= 2 ? 'text-rose-600' : regPwdRules.score <= 4 ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {regPwdRules.score <= 2 ? 'Weak' : regPwdRules.score <= 4 ? 'Medium' : 'Strong Security ✓'}
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden flex">
                      <div
                        className={`h-full transition-all duration-300 ${
                          regPwdRules.score <= 2 ? 'bg-rose-500' : regPwdRules.score <= 4 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${(regPwdRules.score / 5) * 100}%` }}
                      ></div>
                    </div>

                    {/* Password Rules Interactive Checklist */}
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-semibold pt-1">
                      <span className={regPwdRules.hasMinLength ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                        {regPwdRules.hasMinLength ? '✓' : '○'} Min 8 Characters
                      </span>
                      <span className={regPwdRules.hasUpper ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                        {regPwdRules.hasUpper ? '✓' : '○'} 1 Uppercase (A-Z)
                      </span>
                      <span className={regPwdRules.hasLower ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                        {regPwdRules.hasLower ? '✓' : '○'} 1 Lowercase (a-z)
                      </span>
                      <span className={regPwdRules.hasNumber ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                        {regPwdRules.hasNumber ? '✓' : '○'} 1 Number (0-9)
                      </span>
                      <span className={regPwdRules.hasSpecial ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                        {regPwdRules.hasSpecial ? '✓' : '○'} 1 Special Char (!@#)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  {regConfirmPassword && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                      regPassword === regConfirmPassword 
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' 
                        : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                    }`}>
                      {regPassword === regConfirmPassword ? '✓ Passwords Match' : '✗ Passwords Do Not Match'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showRegConfirmPassword ? 'text' : 'password'}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-10 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    {showRegConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* User Role Selection */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Account Type / Role <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-[11px] font-bold">
                  {(['STUDENT', 'TEACHER', 'ADMIN', 'SUPER_ADMIN'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRegRole(r)}
                      className={`py-1.5 px-2 rounded-lg transition-all text-center ${
                        regRole === r
                          ? 'bg-indigo-600 text-white shadow-xs font-black'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                      }`}
                    >
                      {r === 'STUDENT' ? 'Student' : r === 'TEACHER' ? 'Teacher' : r === 'ADMIN' ? 'Admin' : 'Super Admin'}
                    </button>
                  ))}
                </div>
              </div>

              {/* State & City Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* State */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                    State <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={regState}
                    onChange={(e) => setRegState(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Delhi">Delhi NCR</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Haryana">Haryana</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Other">Other State / UT</option>
                  </select>
                </div>

                {/* City */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                    City <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="e.g. Lucknow, Patna, Jaipur"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Preferred Competitive Exam */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Preferred Competitive Exam <span className="text-rose-500">*</span>
                </label>
                <select
                  value={regPreferredExam}
                  onChange={(e) => setRegPreferredExam(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="SSC CGL">SSC CGL / CHSL / CPO</option>
                  <option value="GATE CSE">GATE CSE / ECE / ME</option>
                  <option value="UPSC CSE">UPSC Civil Services (IAS/IPS)</option>
                  <option value="Banking">Banking Exams (IBPS / SBI PO)</option>
                  <option value="Railways">Railway Exams (RRB NTPC/Group D)</option>
                  <option value="Teaching">Teaching Exams (CTET / UPTET)</option>
                  <option value="NEET / JEE">NEET / JEE Mains & Advanced</option>
                  <option value="Defense">Defense (NDA / CDS / AFCAT)</option>
                  <option value="State PSC">State PSC Exams</option>
                </select>
              </div>

              {/* Profile Avatar Selection */}
              <div>
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block mb-1">
                  Choose Profile Avatar <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {[
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
                  ].map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Avatar ${i+1}`}
                      onClick={() => setRegAvatar(url)}
                      className={`w-9 h-9 rounded-full object-cover cursor-pointer border-2 transition-all ${
                        regAvatar === url ? 'border-indigo-600 scale-110 ring-2 ring-indigo-500/30' : 'border-slate-200 dark:border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Accept Terms & Privacy Checkboxes */}
              <div className="space-y-1.5 pt-1">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700"
                    required
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    I accept the <a href="#" onClick={(e) => e.preventDefault()} className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Terms & Conditions</a> of The Super Study (TSS).
                  </span>
                </label>

                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptPrivacy}
                    onChange={(e) => setAcceptPrivacy(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700"
                    required
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    I agree to the <a href="#" onClick={(e) => e.preventDefault()} className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Privacy Policy</a> regarding my student credentials and data encryption.
                  </span>
                </label>
              </div>

              {/* Submit Registration Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-xs transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? 'Creating Account & Hashing Password...' : `Register ${regRole.replace('_', ' ')} Account`}
              </button>
            </form>
          )}

          {/* ==================================================== */}
          {/* FORGOT PASSWORD FORM                                 */}
          {/* ==================================================== */}
          {mode === 'forgot' && (
            <div className="space-y-4">
              {!forgotSuccess ? (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-3.5">
                  <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-700">
                    <button
                      type="button"
                      onClick={() => setForgotChannel('EMAIL')}
                      className={`flex-1 py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                        forgotChannel === 'EMAIL' ? 'bg-white text-indigo-700 shadow-xs font-black' : 'hover:bg-slate-200/60'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Reset via Email OTP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setForgotChannel('MOBILE')}
                      className={`flex-1 py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                        forgotChannel === 'MOBILE' ? 'bg-white text-amber-700 shadow-xs font-black' : 'hover:bg-slate-200/60'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5 text-amber-600" />
                      <span>Reset via Mobile OTP</span>
                    </button>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1">
                      {forgotChannel === 'EMAIL' ? 'Registered Email Address' : 'Registered Mobile Phone Number'}
                    </label>
                    <div className="relative">
                      {forgotChannel === 'EMAIL' ? (
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      ) : (
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      )}
                      <input
                        type={forgotChannel === 'EMAIL' ? 'email' : 'tel'}
                        value={forgotIdentifier}
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        placeholder={forgotChannel === 'EMAIL' ? 'student@example.com' : '+91 98765 43210'}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-xs transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isLoading ? 'Generating OTP...' : 'Send OTP & Password Reset Code'}</span>
                  </button>
                </form>
              ) : (
                <div className="space-y-3.5 animate-fadeIn">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 space-y-1">
                    <div className="flex items-center justify-between font-black text-emerald-800">
                      <span className="flex items-center gap-1.5">
                        <MailCheck className="w-4 h-4 text-emerald-600" />
                        <span>OTP Dispatched Successfully</span>
                      </span>
                      <span className="text-[11px] font-mono font-bold text-amber-700 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimer(forgotOtpTimer)}</span>
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-emerald-800">
                      {forgotMessage || `Verification OTP code and secure reset token generated for ${forgotIdentifier}.`}
                    </p>
                  </div>

                  {/* Generated Link Box */}
                  {generatedUrl && (
                    <div className="p-3 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                        <span className="flex items-center gap-1.5 text-amber-400">
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Generated Secure Reset Link</span>
                        </span>
                        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-400">
                          Expires in 5 mins
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
                        <input
                          type="text"
                          readOnly
                          value={generatedUrl}
                          className="bg-transparent text-[11px] font-mono text-indigo-300 w-full overflow-ellipsis select-all focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(generatedUrl);
                            setCopiedLink(true);
                            setTimeout(() => setCopiedLink(false), 2000);
                          }}
                          className="shrink-0 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-extrabold flex items-center gap-1 transition-colors"
                        >
                          {copiedLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {!passwordResetDone ? (
                    <form onSubmit={handleResetPasswordFinal} className="space-y-3 pt-2 border-t border-slate-200">
                      <div>
                        <label className="text-xs font-extrabold text-slate-700 block mb-1">
                          6-Digit Verification OTP Code <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          value={resetCode}
                          onChange={(e) => setResetCode(e.target.value)}
                          placeholder="123456"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest text-slate-900"
                          required
                        />
                      </div>

                      {/* Create New Password */}
                      <div>
                        <label className="text-xs font-extrabold text-slate-700 block mb-1">
                          Create New Password <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2 text-xs font-semibold text-slate-900"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>

                        {newPassword && (
                          <div className="mt-2 space-y-1.5 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                            <div className="flex items-center justify-between text-[10px] font-bold">
                              <span>Password Strength:</span>
                              <span className={newPwdRules.score <= 2 ? 'text-rose-600' : 'text-emerald-600'}>
                                {newPwdRules.score <= 2 ? 'Weak' : 'Strong'}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-1 text-[10px] font-semibold">
                              <span className={newPwdRules.hasMinLength ? 'text-emerald-700' : 'text-slate-400'}>
                                {newPwdRules.hasMinLength ? '✓' : '○'} Min 8 chars
                              </span>
                              <span className={newPwdRules.hasUpper ? 'text-emerald-700' : 'text-slate-400'}>
                                {newPwdRules.hasUpper ? '✓' : '○'} 1 Uppercase
                              </span>
                              <span className={newPwdRules.hasLower ? 'text-emerald-700' : 'text-slate-400'}>
                                {newPwdRules.hasLower ? '✓' : '○'} 1 Lowercase
                              </span>
                              <span className={newPwdRules.hasNumber ? 'text-emerald-700' : 'text-slate-400'}>
                                {newPwdRules.hasNumber ? '✓' : '○'} 1 Number
                              </span>
                              <span className={newPwdRules.hasSpecial ? 'text-emerald-700' : 'text-slate-400'}>
                                {newPwdRules.hasSpecial ? '✓' : '○'} 1 Special Char
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Confirm New Password */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-extrabold text-slate-700">
                            Confirm New Password <span className="text-rose-500">*</span>
                          </label>
                          {confirmNewPassword && (
                            <span className={`text-[10px] font-bold ${
                              newPassword === confirmNewPassword ? 'text-emerald-700' : 'text-rose-700'
                            }`}>
                              {newPassword === confirmNewPassword ? '✓ Match' : '✗ No Match'}
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type={showConfirmNewPassword ? 'text' : 'password'}
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2 text-xs font-semibold text-slate-900"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            {showConfirmNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs transition-all mt-2"
                      >
                        {isLoading ? 'Updating Password...' : 'Verify OTP & Create New Password'}
                      </button>
                    </form>
                  ) : (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-900 flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>Password Reset Success! Logging in...</span>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className="font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Login</span>
                </button>
              </div>
            </div>
          )}

          {/* Bottom helper link */}
          {mode !== 'forgot' && (
            <div className="mt-4 text-center text-xs text-slate-500">
              {mode === 'login' ? (
                <p>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMsg(null);
                    }}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    Register Now
                  </button>
                </p>
              ) : (
                <p>
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg(null);
                    }}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    Sign In
                  </button>
                </p>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

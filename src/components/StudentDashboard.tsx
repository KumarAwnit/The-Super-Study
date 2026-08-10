import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { LearningAnalyticsChart } from './LearningAnalyticsChart';
import { 
  Course, 
  Enrollment, 
  OrderReceipt, 
  CourseProgress, 
  PDFResource, 
  VideoBookmark, 
  PDFBookmark, 
  Certificate, 
  AdminSettings,
  VideoLesson,
  ValidityType,
  LoginHistoryItem
} from '../types';
import { 
  BookOpen, 
  Download, 
  Video, 
  PlayCircle, 
  CheckCircle, 
  Award, 
  History, 
  Receipt, 
  Bookmark, 
  Heart, 
  Clock, 
  ShieldCheck, 
  FileText, 
  ArrowRight, 
  Lock, 
  ExternalLink,
  Calendar,
  AlertTriangle,
  RotateCcw,
  KeyRound,
  Smartphone,
  Mail,
  Eye,
  EyeOff,
  Send,
  LogOut,
  Globe,
  Laptop,
  ShieldAlert,
  UserCheck,
  BarChart3
} from 'lucide-react';

interface StudentDashboardProps {
  subTab: string;
  setSubTab: (tab: string) => void;
  enrollments: Enrollment[];
  receipts: OrderReceipt[];
  enrolledCourses: Course[];
  progressMap: Record<string, CourseProgress>;
  myPDFs: Array<{
    courseId: string;
    courseTitle: string;
    pdf: PDFResource;
    downloadAllowed: boolean;
    watermarkText: string;
  }>;
  videoBookmarks: VideoBookmark[];
  pdfBookmarks: PDFBookmark[];
  certificates: Certificate[];
  wishlistCourses: Course[];
  adminSettings: AdminSettings;
  onOpenVideoPlayer: (course: Course, lesson: VideoLesson) => void;
  onOpenPdfViewer: (pdf: PDFResource, courseTitle: string, downloadAllowed: boolean) => void;
  onViewReceipt: (receipt: OrderReceipt) => void;
  onViewCertificate: (certificate: Certificate) => void;
  onEnrollFromWishlist: (course: Course) => void;
  onRemoveBookmarkVideo: (id: string) => void;
  onRemoveBookmarkPDF: (id: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  subTab,
  setSubTab,
  enrollments,
  receipts,
  enrolledCourses,
  progressMap,
  myPDFs,
  videoBookmarks,
  pdfBookmarks,
  certificates,
  wishlistCourses,
  adminSettings,
  onOpenVideoPlayer,
  onOpenPdfViewer,
  onViewReceipt,
  onViewCertificate,
  onEnrollFromWishlist,
  onRemoveBookmarkVideo,
  onRemoveBookmarkPDF,
}) => {

  const navItems = [
    { id: 'my-courses', label: 'My Courses', icon: BookOpen, count: enrolledCourses.length },
    { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
    { id: 'my-downloads', label: 'My Downloads', icon: Download, count: myPDFs.length },
    { id: 'my-videos', label: 'My Videos', icon: Video },
    { id: 'continue-learning', label: 'Continue Learning', icon: Clock },
    { id: 'completed-courses', label: 'Completed Courses', icon: CheckCircle, count: certificates.length },
    { id: 'certificates', label: 'Certificates', icon: Award, count: certificates.length },
    { id: 'purchase-history', label: 'Purchase History', icon: History, count: enrollments.length },
    { id: 'payment-receipts', label: 'Payment Receipts', icon: Receipt, count: receipts.length },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, count: videoBookmarks.length + pdfBookmarks.length },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistCourses.length },
    { id: 'security-settings', label: 'Login & Security', icon: ShieldCheck },
  ];

  // Security Tab State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [secLoading, setSecLoading] = useState(false);
  const [secError, setSecError] = useState<string | null>(null);
  const [secSuccess, setSecSuccess] = useState<string | null>(null);

  // Email / Phone Change State
  const [newEmail, setNewEmail] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  
  const [newPhone, setNewPhone] = useState('+91 ');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);

  // Login History State
  const [loginHistory, setLoginHistory] = useState<LoginHistoryItem[]>([]);
  const [activeSessions, setActiveSessions] = useState<any[]>([]);

  useEffect(() => {
    if (subTab === 'security-settings') {
      fetchHistory();
    }
  }, [subTab]);

  const fetchHistory = async () => {
    try {
      const res = await api.getLoginHistory();
      if (res.history) setLoginHistory(res.history);
      if (res.activeSessions) setActiveSessions(res.activeSessions);
    } catch (e) {
      // fallback
    }
  };

  const checkPwdRules = (pwd: string) => {
    const hasMinLength = pwd.length >= 8;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd);
    let score = 0;
    if (hasMinLength) score++;
    if (hasUpper) score++;
    if (hasLower) score++;
    if (hasNumber) score++;
    if (hasSpecial) score++;
    const isValid = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;
    return { hasMinLength, hasUpper, hasLower, hasNumber, hasSpecial, score, isValid };
  };

  const dashboardPwdRules = checkPwdRules(newPassword);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecError(null);
    setSecSuccess(null);

    if (!currentPassword) {
      setSecError('Please enter your current password.');
      return;
    }
    if (!dashboardPwdRules.isValid) {
      setSecError('New password must meet all security rules (8+ chars, Uppercase, Lowercase, Number, Special Character).');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setSecError('New Password and Confirm Password do not match.');
      return;
    }

    setSecLoading(true);
    try {
      const res = await api.changePassword({ currentPassword, newPassword, confirmNewPassword });
      setSecSuccess(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setSecError(err.message || 'Failed to update password.');
    } finally {
      setSecLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    if (!newEmail || !newEmail.includes('@')) {
      setSecError('Please enter a valid new email address.');
      return;
    }
    setSecLoading(true);
    try {
      const res = await api.sendOTP(newEmail, 'EMAIL');
      setEmailOtpSent(true);
      setEmailOtp(res.otpCode);
      setSecSuccess(`Verification OTP sent to ${newEmail}`);
    } catch (err: any) {
      setSecError(err.message || 'Failed to send OTP.');
    } finally {
      setSecLoading(false);
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecError(null);
    setSecSuccess(null);
    setSecLoading(true);
    try {
      const res = await api.changeEmail({ newEmail, otpCode: emailOtp });
      setSecSuccess(res.message);
      setEmailOtpSent(false);
      setNewEmail('');
      setEmailOtp('');
    } catch (err: any) {
      setSecError(err.message || 'Failed to update email address.');
    } finally {
      setSecLoading(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    if (!newPhone || newPhone.trim().length < 10) {
      setSecError('Please enter a valid mobile number.');
      return;
    }
    setSecLoading(true);
    try {
      const res = await api.sendOTP(newPhone, 'MOBILE');
      setPhoneOtpSent(true);
      setPhoneOtp(res.otpCode);
      setSecSuccess(`Verification SMS OTP sent to ${newPhone}`);
    } catch (err: any) {
      setSecError(err.message || 'Failed to send SMS OTP.');
    } finally {
      setSecLoading(false);
    }
  };

  const handleUpdateMobile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecError(null);
    setSecSuccess(null);
    setSecLoading(true);
    try {
      const res = await api.changeMobile({ newPhone, otpCode: phoneOtp });
      setSecSuccess(res.message);
      setPhoneOtpSent(false);
      setNewPhone('');
      setPhoneOtp('');
    } catch (err: any) {
      setSecError(err.message || 'Failed to update mobile number.');
    } finally {
      setSecLoading(false);
    }
  };

  const handleLogoutAll = async () => {
    if (!window.confirm('Are you sure you want to log out from all active sessions across all devices?')) return;
    setSecLoading(true);
    try {
      const res = await api.logoutAllDevices();
      setSecSuccess(res.message);
      setActiveSessions([]);
    } catch (err: any) {
      setSecError(err.message || 'Logout failed.');
    } finally {
      setSecLoading(false);
    }
  };

  // Calculate Last Watched Video for Continue Learning
  let continueLearningData: { course: Course; lesson: VideoLesson; progress: number } | null = null;
  for (const c of enrolledCourses) {
    const prog = progressMap[c.id];
    if (prog && prog.lastWatchedLessonId) {
      for (const m of c.modules) {
        const les = m.lessons.find((l) => l.id === prog.lastWatchedLessonId);
        if (les) {
          continueLearningData = {
            course: c,
            lesson: les,
            progress: prog.overallPercentage || 0,
          };
          break;
        }
      }
    }
    if (continueLearningData) break;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Welcome & Summary Bento Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Active Student Account • LEARN.OS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Student Dashboard & Learning Library</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl font-normal">
            Access purchased video lectures, watermarked PDF study notes, course validity terms, certificates, and order receipts.
          </p>
        </div>

        {/* Quick Metrics Bar */}
        <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
          <div className="text-center px-4 border-r border-slate-200">
            <div className="text-2xl font-extrabold text-indigo-600">{enrolledCourses.length}</div>
            <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Enrolled</div>
          </div>
          <div className="text-center px-4 border-r border-slate-200">
            <div className="text-2xl font-extrabold text-cyan-600">{myPDFs.length}</div>
            <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">PDF Notes</div>
          </div>
          <div className="text-center px-4">
            <div className="text-2xl font-extrabold text-emerald-600">{certificates.length}</div>
            <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Certificates</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200/80 scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = subTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSubTab(item.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isActive ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600 font-bold'
                }`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SUB-TAB CONTENTS */}

      {/* 1. MY COURSES */}
      {subTab === 'my-courses' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Enrolled Courses</h2>
            <span className="text-xs text-slate-500 font-medium">{enrolledCourses.length} active course enrollments</span>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-500 space-y-3 shadow-xs">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No Enrolled Courses Yet</h3>
              <p className="text-xs max-w-md mx-auto text-slate-500">Explore the course catalog to enroll in video courses and access study notes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map((course) => {
                const enrollment = enrollments.find((e) => e.courseId === course.id && e.status === 'ACTIVE');
                const prog = progressMap[course.id] || { overallPercentage: 0 };
                const receipt = receipts.find((r) => r.courseId === course.id);

                return (
                  <div key={course.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-video bg-slate-100">
                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold bg-white/90 text-indigo-700 border border-slate-200 shadow-xs backdrop-blur-md">
                          {enrollment?.validityType === 'LIFETIME' ? 'Lifetime Access' : `Active (${enrollment?.validityType.replace('_', ' ')})`}
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <h3 className="text-base font-extrabold text-slate-900 line-clamp-1">{course.title}</h3>
                        
                        {/* Progress bar */}
                        <div>
                          <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
                            <span className="text-slate-500">Course Completion</span>
                            <span className="text-indigo-600">{prog.overallPercentage || 0}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${prog.overallPercentage || 0}%` }}
                              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                            />
                          </div>
                        </div>

                        <div className="text-xs text-slate-500 space-y-1 pt-3 border-t border-slate-100 font-medium">
                          <div>Purchased: {enrollment?.purchaseDate ? new Date(enrollment.purchaseDate).toLocaleDateString() : 'Active'}</div>
                          <div>Expiry: {enrollment?.expiryDate ? new Date(enrollment.expiryDate).toLocaleDateString() : 'Never (Lifetime)'}</div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                      {receipt && (
                        <button
                          onClick={() => onViewReceipt(receipt)}
                          className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 text-xs font-bold shadow-xs"
                        >
                          Receipt
                        </button>
                      )}

                      <button
                        onClick={() => {
                          const firstLesson = course.modules[0]?.lessons[0];
                          if (firstLesson) onOpenVideoPlayer(course, firstLesson);
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 ml-auto"
                      >
                        <PlayCircle className="w-4 h-4 text-white" />
                        <span>Continue Learning</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* LEARNING ANALYTICS (D3 VISUALIZATION) */}
      {subTab === 'analytics' && (
        <LearningAnalyticsChart />
      )}

      {/* 2. MY DOWNLOADS (PDFs) */}
      {subTab === 'my-downloads' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">My Downloads & PDF Study Notes</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Downloadable PDF study notes watermarked with student identification.
              </p>
            </div>

            {/* Admin status toggle pill */}
            <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              adminSettings.enablePdfDownloads 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {adminSettings.enablePdfDownloads ? 'PDF Downloads Active' : 'PDF Downloads Disabled by Admin'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myPDFs.map(({ courseTitle, pdf, downloadAllowed, watermarkText }) => (
              <div key={pdf.id} className="bg-white border border-slate-200 rounded-3xl p-6 flex items-start justify-between gap-4 shadow-xs hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-extrabold text-indigo-600 tracking-wider block">{courseTitle}</span>
                    <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">{pdf.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{pdf.description}</p>
                    <div className="text-[11px] text-slate-400 mt-2.5 flex items-center gap-3 font-medium">
                      <span>{pdf.pageCount} Pages</span>
                      <span>•</span>
                      <span>{(pdf.fileSizeBytes / 1000000).toFixed(1)} MB</span>
                      <span>•</span>
                      <span className="text-slate-500 font-mono text-[10px]">WM: {watermarkText}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => onOpenPdfViewer(pdf, courseTitle, downloadAllowed)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:text-slate-900 hover:bg-slate-200 text-xs font-bold transition-all"
                  >
                    Read Online
                  </button>

                  <button
                    onClick={() => {
                      if (downloadAllowed) window.open(`/api/pdf/download/${pdf.id}`, '_blank');
                    }}
                    disabled={!downloadAllowed}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                      downloadAllowed
                        ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                    }`}
                  >
                    {downloadAllowed ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>{downloadAllowed ? 'Download' : 'Disabled'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MY VIDEOS */}
      {subTab === 'my-videos' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Video Curriculum & Streaming Player</h2>
            <span className="text-xs text-slate-500">Streamed securely with dynamic student watermarking</span>
          </div>

          <div className="space-y-6">
            {enrolledCourses.map((course) => {
              const prog = progressMap[course.id];
              return (
                <div key={course.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
                  <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{course.title}</h3>
                      <p className="text-xs text-slate-500 font-medium">{course.instructor.name}</p>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-extrabold border border-indigo-100">
                      {prog?.overallPercentage || 0}% Complete
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {course.modules.map((mod) => (
                      <div key={mod.id} className="p-5">
                        <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">{mod.title}</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {mod.lessons.map((lesson) => {
                            const isComp = prog?.completedLessonIds.includes(lesson.id);
                            const lesProg = prog?.videoProgressMap[lesson.id];
                            return (
                              <div
                                key={lesson.id}
                                onClick={() => onOpenVideoPlayer(course, lesson)}
                                className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-2xl hover:border-indigo-400 cursor-pointer transition-all flex items-center justify-between gap-3 group"
                              >
                                <div className="flex items-center gap-3 truncate">
                                  <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <PlayCircle className="w-4 h-4" />
                                  </div>
                                  <div className="truncate">
                                    <div className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 truncate">{lesson.title}</div>
                                    <div className="text-[11px] text-slate-500 mt-0.5 font-medium">
                                      {Math.floor(lesson.durationSeconds / 60)} min
                                      {lesProg && lesProg.lastPositionSeconds > 0 && ` • Resume at ${Math.floor(lesProg.lastPositionSeconds / 60)}:${Math.floor(lesProg.lastPositionSeconds % 60)}`}
                                    </div>
                                  </div>
                                </div>

                                {isComp && (
                                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CONTINUE LEARNING */}
      {subTab === 'continue-learning' && (
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-slate-900">Continue Learning</h2>

          {continueLearningData ? (
            <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row items-center gap-6">
              <img
                src={continueLearningData.course.thumbnail}
                alt={continueLearningData.course.title}
                className="w-full md:w-64 aspect-video rounded-2xl object-cover shadow-md"
              />
              <div className="flex-1 space-y-3">
                <span className="px-3 py-1 rounded-md bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30">
                  Last Watched Video Lesson
                </span>
                <h3 className="text-xl font-extrabold text-white">{continueLearningData.lesson.title}</h3>
                <p className="text-xs text-slate-300">{continueLearningData.course.title}</p>
                
                <div className="flex items-center gap-4 pt-2">
                  <button
                    onClick={() => onOpenVideoPlayer(continueLearningData!.course, continueLearningData!.lesson)}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md flex items-center gap-2"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Resume Playback</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center text-slate-500 shadow-xs">
              Select any course video from "My Courses" or "My Videos" to begin learning.
            </div>
          )}
        </div>
      )}

      {/* 5. COMPLETED COURSES */}
      {subTab === 'completed-courses' && (
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-slate-900">Completed Courses</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrolledCourses
              .filter((c) => progressMap[c.id]?.overallPercentage === 100)
              .map((c) => {
                const cert = certificates.find((cert) => cert.courseId === c.id);
                return (
                  <div key={c.id} className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center justify-between gap-4 shadow-xs">
                    <div>
                      <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                        100% Completed
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{c.title}</h3>
                      <p className="text-xs text-slate-500">{c.instructor.name}</p>
                    </div>
                    {cert && (
                      <button
                        onClick={() => onViewCertificate(cert)}
                        className="px-3.5 py-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold hover:bg-amber-100 flex items-center gap-1.5 shrink-0"
                      >
                        <Award className="w-4 h-4 text-amber-600" />
                        <span>View Certificate</span>
                      </button>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* 6. CERTIFICATES */}
      {subTab === 'certificates' && (
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-slate-900">Certificates of Completion</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <div key={cert.id} className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-3.5">
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{cert.courseTitle}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">Instructor: {cert.instructorName}</div>
                    <div className="text-[11px] font-mono text-slate-400 mt-1">{cert.certificateNumber} • Issued {cert.issueDate}</div>
                  </div>
                </div>

                <button
                  onClick={() => onViewCertificate(cert)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs shrink-0"
                >
                  View & Download
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. PURCHASE HISTORY */}
      {subTab === 'purchase-history' && (
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-slate-900">Purchase & Order History</h2>

          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Course</th>
                  <th className="p-4">Validity</th>
                  <th className="p-4">Purchase Date</th>
                  <th className="p-4">Price Paid</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {enrollments.map((e) => {
                  const receipt = receipts.find((r) => r.orderId === e.orderId);
                  return (
                    <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-700">{e.orderId}</td>
                      <td className="p-4 font-bold text-slate-900 max-w-xs truncate">{e.courseTitle}</td>
                      <td className="p-4 text-indigo-600 font-bold">{e.validityType.replace('_', ' ')}</td>
                      <td className="p-4 text-slate-500">{new Date(e.purchaseDate).toLocaleDateString()}</td>
                      <td className="p-4 font-extrabold text-slate-900">₹{e.pricePaid.toLocaleString('en-IN')}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          e.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {e.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {receipt && (
                          <button
                            onClick={() => onViewReceipt(receipt)}
                            className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 hover:bg-slate-200 font-bold"
                          >
                            Receipt
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8. PAYMENT RECEIPTS */}
      {subTab === 'payment-receipts' && (
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-slate-900">Payment Receipts</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {receipts.map((r) => (
              <div key={r.orderId} className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center justify-between gap-4 shadow-xs">
                <div>
                  <div className="text-xs font-mono font-bold text-indigo-600">{r.orderId}</div>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">{r.courseTitle}</h3>
                  <div className="text-xs text-slate-500 mt-1 font-medium">₹{r.totalPaid.toLocaleString('en-IN')} • {r.paymentMethod}</div>
                </div>

                <button
                  onClick={() => onViewReceipt(r)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <Receipt className="w-4 h-4 text-indigo-600" />
                  <span>View Invoice</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. BOOKMARKS */}
      {subTab === 'bookmarks' && (
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-slate-900">Bookmarked Video Timestamps & PDF Notes</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videoBookmarks.map((bm) => (
              <div key={bm.id} className="bg-white border border-slate-200 rounded-3xl p-5 flex items-start justify-between gap-3 shadow-xs">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-indigo-600 tracking-wider block">Video Timestamp</span>
                  <h4 className="text-xs font-extrabold text-slate-900 mt-0.5">{bm.lessonTitle}</h4>
                  <p className="text-xs text-slate-600 mt-1 italic">"{bm.note}"</p>
                  <div className="text-[11px] text-slate-400 font-mono mt-2">
                    Bookmark Time: {Math.floor(bm.timestampSeconds / 60)}:{Math.floor(bm.timestampSeconds % 60)}
                  </div>
                </div>
                <button
                  onClick={() => onRemoveBookmarkVideo(bm.id)}
                  className="p-1 rounded text-slate-400 hover:text-rose-500 font-medium text-xs"
                >
                  Remove
                </button>
              </div>
            ))}

            {pdfBookmarks.map((bm) => (
              <div key={bm.id} className="bg-white border border-slate-200 rounded-3xl p-5 flex items-start justify-between gap-3 shadow-xs">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-cyan-600 tracking-wider block">PDF Page Reference</span>
                  <h4 className="text-xs font-extrabold text-slate-900 mt-0.5">{bm.pdfTitle}</h4>
                  <p className="text-xs text-slate-600 mt-1 italic">"{bm.note}"</p>
                  <div className="text-[11px] text-slate-400 font-mono mt-2">Page {bm.pageNumber}</div>
                </div>
                <button
                  onClick={() => onRemoveBookmarkPDF(bm.id)}
                  className="p-1 rounded text-slate-400 hover:text-rose-500 font-medium text-xs"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 10. WISHLIST */}
      {subTab === 'wishlist' && (
        <div className="space-y-6">
          <h2 className="text-lg font-extrabold text-slate-900">Saved Wishlist Courses</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistCourses.map((c) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden p-6 space-y-3 shadow-xs">
                <img src={c.thumbnail} alt={c.title} className="w-full aspect-video rounded-2xl object-cover" />
                <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">{c.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{c.subtitle}</p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-indigo-600">₹{c.validityOptions[0].price.toLocaleString('en-IN')}</span>
                  <button
                    onClick={() => onEnrollFromWishlist(c)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs"
                  >
                    Enroll Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 11. LOGIN & SECURITY SETTINGS */}
      {subTab === 'security-settings' && (
        <div className="space-y-8 animate-fadeIn">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>Login & Account Security Settings</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Manage your password credentials, contact phone/email verification, view login history logs, and manage active sessions.
            </p>
          </div>

          {secError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{secError}</span>
            </div>
          )}

          {secSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{secSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Change Password Form */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <KeyRound className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Change Account Password</h3>
                  <p className="text-[11px] text-slate-500">Must meet strict security rules (8+ chars, uppercase, lowercase, number, special char)</p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-10 py-2 text-xs font-semibold text-slate-900"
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
                        <span className={dashboardPwdRules.score <= 2 ? 'text-rose-600' : 'text-emerald-600'}>
                          {dashboardPwdRules.score <= 2 ? 'Weak' : 'Strong Security ✓'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[10px] font-semibold">
                        <span className={dashboardPwdRules.hasMinLength ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                          {dashboardPwdRules.hasMinLength ? '✓' : '○'} Min 8 chars
                        </span>
                        <span className={dashboardPwdRules.hasUpper ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                          {dashboardPwdRules.hasUpper ? '✓' : '○'} 1 Uppercase (A-Z)
                        </span>
                        <span className={dashboardPwdRules.hasLower ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                          {dashboardPwdRules.hasLower ? '✓' : '○'} 1 Lowercase (a-z)
                        </span>
                        <span className={dashboardPwdRules.hasNumber ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                          {dashboardPwdRules.hasNumber ? '✓' : '○'} 1 Number (0-9)
                        </span>
                        <span className={dashboardPwdRules.hasSpecial ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                          {dashboardPwdRules.hasSpecial ? '✓' : '○'} 1 Special Char (!@#)
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmNewPassword ? 'text' : 'password'}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-10 py-2 text-xs font-semibold text-slate-900"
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
                  disabled={secLoading}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs transition-all shadow-xs"
                >
                  {secLoading ? 'Updating Password...' : 'Update Password Credentials'}
                </button>
              </form>
            </div>

            {/* Change Email & Phone with OTP */}
            <div className="space-y-6">
              {/* Change Email Panel */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <Mail className="w-5 h-5 text-indigo-600" />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Update Verified Email</h3>
                    <p className="text-[11px] text-slate-500">Requires 6-digit email OTP verification</p>
                  </div>
                </div>

                <form onSubmit={handleUpdateEmail} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">New Email Address</label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="new.email@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900"
                        required
                      />
                      <button
                        type="button"
                        onClick={handleSendEmailOtp}
                        disabled={secLoading}
                        className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shrink-0 transition-all"
                      >
                        Send OTP
                      </button>
                    </div>
                  </div>

                  {emailOtpSent && (
                    <div className="space-y-2 animate-fadeIn">
                      <label className="text-xs font-bold text-slate-700 block">6-Digit Email OTP</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={emailOtp}
                        onChange={(e) => setEmailOtp(e.target.value)}
                        placeholder="123456"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold tracking-widest text-slate-900"
                        required
                      />
                      <button
                        type="submit"
                        disabled={secLoading}
                        className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                      >
                        Confirm Email Change
                      </button>
                    </div>
                  )}
                </form>
              </div>

              {/* Change Phone Panel */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <Smartphone className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Update Mobile Phone Number</h3>
                    <p className="text-[11px] text-slate-500">Requires 6-digit SMS OTP verification</p>
                  </div>
                </div>

                <form onSubmit={handleUpdateMobile} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">New Phone Number (+91)</label>
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900"
                        required
                      />
                      <button
                        type="button"
                        onClick={handleSendPhoneOtp}
                        disabled={secLoading}
                        className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shrink-0 transition-all"
                      >
                        Send SMS
                      </button>
                    </div>
                  </div>

                  {phoneOtpSent && (
                    <div className="space-y-2 animate-fadeIn">
                      <label className="text-xs font-bold text-slate-700 block">6-Digit SMS OTP</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={phoneOtp}
                        onChange={(e) => setPhoneOtp(e.target.value)}
                        placeholder="123456"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold tracking-widest text-slate-900"
                        required
                      />
                      <button
                        type="submit"
                        disabled={secLoading}
                        className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                      >
                        Confirm Mobile Change
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>

          {/* Active Sessions & Logout All */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Laptop className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Active Login Sessions</h3>
                  <p className="text-[11px] text-slate-500">Manage all authenticated devices logged into your account</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogoutAll}
                disabled={secLoading}
                className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-extrabold text-xs flex items-center gap-1.5 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout All Devices</span>
              </button>
            </div>

            <div className="space-y-3">
              {activeSessions.map((sess) => (
                <div key={sess.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-slate-900 flex items-center gap-2">
                      <span>{sess.device}</span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                        Active Now
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-3">
                      <span>IP: {sess.ip}</span>
                      <span>Token: JWT Verified</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(sess.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Login History Table */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs overflow-hidden">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <History className="w-5 h-5 text-slate-700" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Recent Login History</h3>
                <p className="text-[11px] text-slate-500">Security audit log of all recent login attempts and authentication channels</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-extrabold text-[11px]">
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Device & Browser</th>
                    <th className="p-3">IP & Location</th>
                    <th className="p-3">Auth Method</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {loginHistory.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono text-[11px] text-slate-500">
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 font-bold text-slate-900">{log.device}</td>
                      <td className="p-3 text-slate-600">
                        {log.ip} <span className="text-slate-400">({log.location})</span>
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{log.authMethod}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          log.status === 'SUCCESS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.status === 'LOCKED'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

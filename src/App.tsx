import React, { useState, useEffect } from 'react';
import { 
  UserProfile, 
  AdminSettings, 
  Course, 
  Enrollment, 
  OrderReceipt, 
  CourseProgress, 
  PDFResource, 
  VideoBookmark, 
  PDFBookmark, 
  Certificate, 
  VideoLesson, 
  ValidityType,
  MockTest 
} from './types';
import { api, StudentDashboardResponse } from './services/api';
import { initTheme, applyTheme, ThemeMode } from './utils/theme';
import { Navbar } from './components/Navbar';
import { CourseCard } from './components/CourseCard';
import { CourseDetailModal } from './components/CourseDetailModal';
import { CheckoutModal } from './components/CheckoutModal';
import { ReceiptModal } from './components/ReceiptModal';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { PdfViewerModal } from './components/PdfViewerModal';
import { CertificateModal } from './components/CertificateModal';
import { MockTestModal } from './components/MockTestModal';
import { AuthModal } from './components/AuthModal';
import { DeveloperModal } from './components/DeveloperModal';
import { Footer } from './components/Footer';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ExamHub } from './components/ExamHub';
import { AiAssistantSuite } from './components/AiAssistantSuite';
import { FloatingThemeToggle } from './components/FloatingThemeToggle';
import { BookOpen, Sparkles, Filter, Search, ShieldCheck } from 'lucide-react';

export default function App() {
  // Global State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [adminSettings, setAdminSettings] = useState<AdminSettings | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [dashboardData, setDashboardData] = useState<StudentDashboardResponse | null>(null);
  const [adminEnrollments, setAdminEnrollments] = useState<Enrollment[]>([]);
  const [adminReceipts, setAdminReceipts] = useState<OrderReceipt[]>([]);
  
  // Theme State
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');

  useEffect(() => {
    const initialMode = initTheme();
    setThemeMode(initialMode);
  }, []);

  const handleThemeChange = (mode: ThemeMode) => {
    applyTheme(mode);
    setThemeMode(mode);
  };

  // UI States
  const [activeTab, setActiveTab] = useState<'catalog' | 'library' | 'admin' | 'exam_hub'>('exam_hub');
  const [librarySubTab, setLibrarySubTab] = useState<string>('my-courses');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modal States
  const [authModalState, setAuthModalState] = useState<{ isOpen: boolean; mode: 'login' | 'register' }>({ isOpen: false, mode: 'login' });
  const [isDevModalOpen, setIsDevModalOpen] = useState(false);
  const [isAiSuiteOpen, setIsAiSuiteOpen] = useState(false);
  const [detailCourse, setDetailCourse] = useState<Course | null>(null);
  const [checkoutData, setCheckoutData] = useState<{ course: Course; validity: ValidityType } | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<OrderReceipt | null>(null);
  const [activeVideo, setActiveVideo] = useState<{ course: Course; lesson: VideoLesson } | null>(null);
  const [activePdf, setActivePdf] = useState<{ pdf: PDFResource; courseTitle: string; downloadAllowed: boolean } | null>(null);
  const [activeCert, setActiveCert] = useState<Certificate | null>(null);
  const [activeMockTest, setActiveMockTest] = useState<MockTest | null>(null);

  // Load initial data
  const loadData = async () => {
    try {
      const u = await api.getCurrentUser();
      setUser(u);

      const s = await api.getAdminSettings();
      setAdminSettings(s);

      const c = await api.getCourses();
      setCourses(c);

      const dash = await api.getStudentDashboard();
      setDashboardData(dash);

      const admEnr = await api.getAdminEnrollments();
      setAdminEnrollments(admEnr.enrollments);
      setAdminReceipts(admEnr.orderReceipts);
    } catch (err) {
      console.error('Failed to load application state:', err);
    }
  };

  useEffect(() => {
    loadData();
    // Auto-open Login page modal on website load
    setAuthModalState({ isOpen: true, mode: 'login' });
  }, []);

  // Role Switch Handler
  const handleSwitchRole = async (role: 'STUDENT' | 'ADMIN') => {
    const updatedUser = await api.switchRole(role);
    setUser(updatedUser);
    if (role === 'ADMIN') {
      setActiveTab('admin');
    } else {
      setActiveTab('catalog');
    }
    await loadData();
  };

  // Purchase Course
  const handleConfirmPurchase = async (courseId: string, validityType: ValidityType, paymentMethod: string) => {
    const res = await api.enrollCourse(courseId, validityType, paymentMethod);
    setCheckoutData(null);
    setDetailCourse(null);
    await loadData();
    // Open payment receipt automatically
    setActiveReceipt(res.receipt);
    setActiveTab('library');
    setLibrarySubTab('my-courses');
  };

  // Update Progress
  const handleUpdateVideoProgress = async (lessonId: string, currentTime: number, duration: number, isCompleted?: boolean) => {
    if (!activeVideo) return;
    const res = await api.updateProgress({
      courseId: activeVideo.course.id,
      lessonId,
      lastPositionSeconds: currentTime,
      durationSeconds: duration,
      markCompleted: isCompleted,
    });

    if (res.certificateIssued) {
      setActiveCert(res.certificateIssued);
    }
    // Refresh dashboard state
    const updatedDash = await api.getStudentDashboard();
    setDashboardData(updatedDash);
  };

  // Add Bookmarks
  const handleAddVideoBookmark = async (lesson: VideoLesson, timestamp: number, note: string) => {
    if (!activeVideo) return;
    await api.addVideoBookmark({
      courseId: activeVideo.course.id,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      courseTitle: activeVideo.course.title,
      timestampSeconds: timestamp,
      note,
    });
    const updatedDash = await api.getStudentDashboard();
    setDashboardData(updatedDash);
  };

  const handleAddPDFBookmark = async (pdf: PDFResource, page: number, note: string) => {
    if (!activePdf) return;
    await api.addPDFBookmark({
      courseId: dashboardData?.myPDFs.find((p) => p.pdf.id === pdf.id)?.courseId || '',
      pdfId: pdf.id,
      pdfTitle: pdf.title,
      courseTitle: activePdf.courseTitle,
      pageNumber: page,
      note,
    });
    const updatedDash = await api.getStudentDashboard();
    setDashboardData(updatedDash);
  };

  // Remove Bookmarks
  const handleRemoveBookmarkVideo = async (id: string) => {
    await api.deleteVideoBookmark(id);
    const updatedDash = await api.getStudentDashboard();
    setDashboardData(updatedDash);
  };

  const handleRemoveBookmarkPDF = async (id: string) => {
    await api.deletePDFBookmark(id);
    const updatedDash = await api.getStudentDashboard();
    setDashboardData(updatedDash);
  };

  // Wishlist toggle
  const handleToggleWishlist = async (courseId: string) => {
    const isWishlisted = dashboardData?.wishlistCourses.some((c) => c.id === courseId) || false;
    await api.toggleWishlist(courseId, isWishlisted);
    const updatedDash = await api.getStudentDashboard();
    setDashboardData(updatedDash);
  };

  // Admin Actions
  const handleUpdateAdminSettings = async (newSettings: Partial<AdminSettings>) => {
    const updated = await api.updateAdminSettings(newSettings);
    setAdminSettings(updated);
    await loadData();
  };

  const handleUpdateEnrollmentStatus = async (id: string, status: string, extensionDays?: number) => {
    await api.updateEnrollmentStatus(id, status, extensionDays);
    await loadData();
  };

  const handleProcessRefund = async (orderId: string, reason: string) => {
    await api.processRefund(orderId, reason);
    await loadData();
  };

  const handleSaveCourse = async (course: Course) => {
    await api.saveCourse(course);
    await loadData();
  };

  if (!user || !adminSettings) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-400">Loading EduSphere Platform...</p>
        </div>
      </div>
    );
  }

  // Categories list
  const categories = ['ALL', 'Old Batches (FREE)', 'SSC Exams', 'Railway Exams', 'Banking Exams', 'UPSC & State PSC', 'Police & Defence'];

  // Filtered courses for catalog
  const filteredCourses = courses.filter((c) => {
    const matchesQuery = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || c.category === selectedCategory;
    return matchesQuery && matchesCat;
  });

  const watermarkText = adminSettings.watermarkFormat
    .replace('{name}', user.name)
    .replace('{studentId}', user.studentId);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      
      {/* Top Navbar */}
      <Navbar
        user={user}
        adminSettings={adminSettings}
        activeTab={activeTab}
        librarySubTab={librarySubTab}
        setActiveTab={setActiveTab}
        setLibrarySubTab={setLibrarySubTab}
        onSwitchRole={handleSwitchRole}
        wishlistCount={dashboardData?.wishlistCourses.length || 0}
        enrolledCount={dashboardData?.enrolledCourses.length || 0}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode: mode || 'login' })}
        onOpenAiSuite={() => setIsAiSuiteOpen(true)}
        themeMode={themeMode}
        onThemeChange={handleThemeChange}
      />

      {/* Main Container */}
      <main className="flex-1">
        
        {/* TAB 0: EXAM PREP HUB */}
        {activeTab === 'exam_hub' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <ExamHub 
              courses={courses}
              onEnrollCourse={(course, validity) => setCheckoutData({ course, validity })}
              onOpenPdfViewer={(title, url) => setActivePdf({
                pdf: { id: 'pdf_resource_' + Date.now(), title, fileUrl: url, pageCount: 24 },
                courseTitle: 'The Super Study (TSS) Study Material',
                downloadAllowed: true
              })}
              onStartMockTest={(test) => setActiveMockTest(test)}
              onNavigateToCourses={() => setActiveTab('catalog')}
            />
          </div>
        )}

        {/* TAB 1: COURSE CATALOG / EXPLORE */}
        {activeTab === 'catalog' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            
            {/* Bento Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-xs flex flex-col md:flex-row items-center justify-between gap-8 transition-colors duration-300">
              <div className="max-w-2xl space-y-4">
                <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  The Super Study (TSS) • Founded & Developed by Awnit Sharma
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                  The Super Study (TSS) - Competitive Exam Prep Platform
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  Enroll in expert-led video lectures, download watermarked PDF study notes, solve mock tests, and track your competitive exam preparation in Indian Rupees (₹).
                </p>
              </div>

              {/* Bento Stats Badge Pill */}
              <div className="bg-slate-900 dark:bg-slate-800/90 text-white border border-slate-800 rounded-3xl p-6 shadow-md w-full md:w-72 shrink-0 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">⚡</span>
                  <span className="text-[10px] bg-indigo-500 text-white font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Weekly Activity</span>
                </div>
                <div>
                  <div className="text-3xl font-extrabold">12.5 hrs</div>
                  <div className="text-slate-300 text-xs mt-1">Active student learning • +22%</div>
                </div>
                <div className="grid grid-cols-7 gap-1 h-6 items-end pt-2">
                  <div className="bg-indigo-400/60 h-1/2 rounded-xs"></div>
                  <div className="bg-indigo-400/80 h-3/4 rounded-xs"></div>
                  <div className="bg-white h-full rounded-xs"></div>
                  <div className="bg-indigo-400/60 h-1/3 rounded-xs"></div>
                  <div className="bg-indigo-400/80 h-2/3 rounded-xs"></div>
                  <div className="bg-indigo-400 h-3/4 rounded-xs"></div>
                  <div className="bg-indigo-400/60 h-1/2 rounded-xs"></div>
                </div>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mr-2 hidden sm:inline">Category:</span>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      selectedCategory === cat
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Showing <span className="text-slate-900 dark:text-slate-100 font-bold">{filteredCourses.length}</span> course programs
              </span>
            </div>

            {/* Course Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => {
                const enrollment = dashboardData?.enrollments.find(
                  (e) => e.courseId === course.id && e.status === 'ACTIVE'
                );
                const isWishlisted = dashboardData?.wishlistCourses.some((w) => w.id === course.id) || false;

                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    enrollment={enrollment}
                    isWishlisted={isWishlisted}
                    onSelectCourse={(c) => setDetailCourse(c)}
                    onEnrollClick={(c) => setCheckoutData({ course: c, validity: 'LIFETIME' })}
                    onToggleWishlist={handleToggleWishlist}
                    onOpenLibrary={() => {
                      setActiveTab('library');
                      setLibrarySubTab('my-courses');
                    }}
                  />
                );
              })}
            </div>

          </div>
        )}

        {/* TAB 2: STUDENT LIBRARY */}
        {activeTab === 'library' && dashboardData && (
          <StudentDashboard
            subTab={librarySubTab}
            setSubTab={setLibrarySubTab}
            enrollments={dashboardData.enrollments}
            receipts={dashboardData.receipts}
            enrolledCourses={dashboardData.enrolledCourses}
            progressMap={dashboardData.progressMap}
            myPDFs={dashboardData.myPDFs}
            videoBookmarks={dashboardData.videoBookmarks}
            pdfBookmarks={dashboardData.pdfBookmarks}
            certificates={dashboardData.certificates}
            wishlistCourses={dashboardData.wishlistCourses}
            adminSettings={adminSettings}
            onOpenVideoPlayer={(course, lesson) => setActiveVideo({ course, lesson })}
            onOpenPdfViewer={(pdf, courseTitle, downloadAllowed) => setActivePdf({ pdf, courseTitle, downloadAllowed })}
            onViewReceipt={(receipt) => setActiveReceipt(receipt)}
            onViewCertificate={(certificate) => setActiveCert(certificate)}
            onEnrollFromWishlist={(c) => setCheckoutData({ course: c, validity: 'LIFETIME' })}
            onRemoveBookmarkVideo={handleRemoveBookmarkVideo}
            onRemoveBookmarkPDF={handleRemoveBookmarkPDF}
          />
        )}

        {/* TAB 3: ADMIN CONTROLS */}
        {activeTab === 'admin' && (
          <AdminDashboard
            settings={adminSettings}
            enrollments={adminEnrollments}
            receipts={adminReceipts}
            courses={courses}
            onUpdateSettings={handleUpdateAdminSettings}
            onUpdateEnrollmentStatus={handleUpdateEnrollmentStatus}
            onProcessRefund={handleProcessRefund}
            onSaveCourse={handleSaveCourse}
          />
        )}

      </main>

      {/* Footer */}
      <Footer onOpenDeveloperModal={() => setIsDevModalOpen(true)} />

      {/* MODALS */}
      {detailCourse && (
        <CourseDetailModal
          course={detailCourse}
          onClose={() => setDetailCourse(null)}
          onEnrollNow={(c, v) => {
            setDetailCourse(null);
            setCheckoutData({ course: c, validity: v });
          }}
          isEnrolled={Boolean(dashboardData?.enrollments.some((e) => e.courseId === detailCourse.id && e.status === 'ACTIVE'))}
          onOpenLibrary={() => {
            setDetailCourse(null);
            setActiveTab('library');
            setLibrarySubTab('my-courses');
          }}
        />
      )}

      {checkoutData && (
        <CheckoutModal
          course={checkoutData.course}
          initialValidity={checkoutData.validity}
          onClose={() => setCheckoutData(null)}
          onConfirmPurchase={handleConfirmPurchase}
        />
      )}

      {activeReceipt && (
        <ReceiptModal
          receipt={activeReceipt}
          onClose={() => setActiveReceipt(null)}
        />
      )}

      {activeVideo && (
        <VideoPlayerModal
          course={activeVideo.course}
          lesson={activeVideo.lesson}
          videoProgress={dashboardData?.progressMap[activeVideo.course.id]?.videoProgressMap[activeVideo.lesson.id]}
          watermarkText={watermarkText}
          onClose={() => setActiveVideo(null)}
          onSelectLesson={(les) => setActiveVideo({ course: activeVideo.course, lesson: les })}
          onUpdateProgress={handleUpdateVideoProgress}
          onAddBookmark={handleAddVideoBookmark}
        />
      )}

      {activePdf && (
        <PdfViewerModal
          pdf={activePdf.pdf}
          courseTitle={activePdf.courseTitle}
          watermarkText={watermarkText}
          downloadAllowed={activePdf.downloadAllowed}
          watermarkConfig={adminSettings?.watermark}
          onClose={() => setActivePdf(null)}
          onAddBookmark={handleAddPDFBookmark}
        />
      )}

      {activeCert && (
        <CertificateModal
          certificate={activeCert}
          watermarkConfig={adminSettings?.watermark}
          onClose={() => setActiveCert(null)}
        />
      )}

      {activeMockTest && (
        <MockTestModal
          test={activeMockTest}
          onClose={() => setActiveMockTest(null)}
        />
      )}

      <AuthModal
        isOpen={authModalState.isOpen}
        initialMode={authModalState.mode}
        onClose={() => setAuthModalState({ ...authModalState, isOpen: false })}
        onSuccess={(updatedUser) => {
          setUser(updatedUser);
          loadData();
        }}
      />

      {isAiSuiteOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-5xl my-auto animate-fadeIn">
            <AiAssistantSuite
              initialExamContext="SSC CGL / GATE / UPSC General Studies"
              onClose={() => setIsAiSuiteOpen(false)}
            />
          </div>
        </div>
      )}

      <DeveloperModal
        isOpen={isDevModalOpen}
        onClose={() => setIsDevModalOpen(false)}
      />

      {/* Floating Dark Mode Toggle */}
      <FloatingThemeToggle
        themeMode={themeMode}
        onThemeChange={handleThemeChange}
      />

    </div>
  );
}

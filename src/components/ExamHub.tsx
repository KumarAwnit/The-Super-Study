import React, { useState } from 'react';
import { HeroSection } from './HeroSection';
import { ExamPortalView } from './ExamPortalView';
import { UpcomingExamCountdown } from './UpcomingExamCountdown';
import { DailyQuickQuiz } from './DailyQuickQuiz';
import { 
  EXAM_CATEGORIES, 
  SAMPLE_EXAM_DETAILS, 
  getExamDetailByName,
  MOCK_TESTS, 
  DAILY_CURRENT_AFFAIRS, 
  EXAM_NOTIFICATIONS, 
  INITIAL_STUDY_PLAN 
} from '../data/examData';
import { 
  ExamDetail, 
  MockTest, 
  MockQuestion, 
  CurrentArticle, 
  ExamNotification, 
  StudyPlanItem,
  Course,
  ValidityType
} from '../types';
import { 
  Search, 
  BookOpen, 
  Award, 
  BrainCircuit, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  FileText, 
  Video, 
  Calendar, 
  TrendingUp, 
  Bell, 
  Sparkles, 
  HelpCircle, 
  ChevronRight, 
  ArrowRight, 
  Play, 
  Zap, 
  Layers, 
  CheckSquare, 
  Square, 
  ShieldCheck, 
  Send, 
  RefreshCw,
  Plus,
  Download
} from 'lucide-react';

interface ExamHubProps {
  courses: Course[];
  onEnrollCourse: (course: Course, validity: ValidityType) => void;
  onOpenPdfViewer?: (title: string, url: string) => void;
  onStartMockTest?: (test: MockTest, examName: string) => void;
  onNavigateToCourses?: () => void;
}

export const ExamHub: React.FC<ExamHubProps> = ({ 
  courses, 
  onEnrollCourse,
  onOpenPdfViewer = (title) => alert(`Opening PDF: ${title}`),
  onStartMockTest = (test, examName) => alert(`Starting test ${test.title} for ${examName}`),
  onNavigateToCourses
}) => {
  // Navigation & Category States
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedExamName, setSelectedExamName] = useState<string>('SSC CGL');
  const [examTab, setExamTab] = useState<'syllabus' | 'pattern' | 'mocktests' | 'pyq' | 'ai_doubts' | 'planner' | 'updates'>('syllabus');

  // Mock Test Runner States
  const [activeMockTest, setActiveMockTest] = useState<MockTest | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [testSubmitted, setTestSubmitted] = useState<boolean>(false);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number>(0);

  // Study Planner State
  const [studyPlan, setStudyPlan] = useState<StudyPlanItem[]>(INITIAL_STUDY_PLAN);
  const [newPlanTitle, setNewPlanTitle] = useState<string>('');
  const [newPlanSubject, setNewPlanSubject] = useState<string>('General Awareness');

  // AI Doubt Solver State
  const [doubtInput, setDoubtInput] = useState<string>('');
  const [doubtHistory, setDoubtHistory] = useState<{
    id: string;
    question: string;
    answer: string;
    topic: string;
  }[]>([
    {
      id: 'd1',
      question: 'What is the quick shortcut formula for calculating Compound Interest for 2 years?',
      answer: 'For 2 years, Effective CI Rate = A + B + (A × B)/100. For example, at 10% per annum: Effective CI = 10 + 10 + (100/100) = 21%. Difference between CI and SI for 2 years = P × (R/100)². This saves calculation time in SSC CGL & Banking exams!',
      topic: 'Quantitative Aptitude',
    },
    {
      id: 'd2',
      question: 'Difference between Writs under Article 32 (Supreme Court) and Article 226 (High Court)?',
      answer: 'Article 32 is a Fundamental Right itself and applies strictly for Fundamental Rights enforcement nationwide. Article 226 gives High Courts wider jurisdiction to issue writs for both Fundamental Rights and legal rights within their state territorial limits.',
      topic: 'Indian Polity (UPSC & State PSC)',
    }
  ]);
  const [isSolvingDoubt, setIsSolvingDoubt] = useState<boolean>(false);

  // Selected Exam Detail
  const selectedDetail: ExamDetail = getExamDetailByName(selectedExamName);

  // Filter Categories
  const filteredCategories = EXAM_CATEGORIES.filter(cat => {
    if (activeCategory !== 'ALL' && cat.code !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = cat.title.toLowerCase().includes(q);
      const matchExams = cat.subExams.some(e => e.toLowerCase().includes(q));
      return matchTitle || matchExams;
    }
    return true;
  });

  // Start Mock Test
  const handleStartMockTest = (test: MockTest) => {
    setActiveMockTest(test);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setTestSubmitted(false);
    setTimeRemainingSeconds(test.timeLimitMinutes * 60);
  };

  // Handle Answer Selection
  const handleSelectOption = (qId: string, optionIdx: number) => {
    if (testSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  // Calculate Mock Test Score
  const calculateScorecard = () => {
    if (!activeMockTest) return { correct: 0, incorrect: 0, unattempted: 0, totalScore: 0, percentage: 0 };
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    activeMockTest.questions.forEach(q => {
      const userAns = selectedAnswers[q.id];
      if (userAns === undefined) {
        unattempted++;
      } else if (userAns === q.correctOptionIndex) {
        correct++;
      } else {
        incorrect++;
      }
    });

    const totalQuestions = activeMockTest.questions.length;
    // Assuming +2 for correct, -0.5 for incorrect
    const rawScore = (correct * 2) - (incorrect * 0.5);
    const maxScore = totalQuestions * 2;
    const percentage = maxScore > 0 ? Math.max(0, Math.round((rawScore / maxScore) * 100)) : 0;

    return { correct, incorrect, unattempted, rawScore, maxScore, percentage };
  };

  // Add Custom Study Task
  const handleAddStudyTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanTitle.trim()) return;
    const newItem: StudyPlanItem = {
      id: 'sp_' + Date.now(),
      dayNumber: studyPlan.length + 1,
      title: newPlanTitle.trim(),
      subject: newPlanSubject,
      targetDurationMinutes: 60,
      tasks: ['Complete video & reading material', 'Attempt 20 practice questions'],
      completed: false,
    };
    setStudyPlan([...studyPlan, newItem]);
    setNewPlanTitle('');
  };

  const handleToggleStudyTask = (id: string) => {
    setStudyPlan(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  // Submit AI Doubt via Multi-AI Engine
  const handleAskDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtInput.trim() || isSolvingDoubt) return;

    setIsSolvingDoubt(true);
    const userQuery = doubtInput.trim();
    setDoubtInput('');

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featureType: 'AI_DOUBT_SOLVER',
          prompt: userQuery,
          examContext: selectedExamName,
        }),
      });

      const data = await res.json();
      let aiResponse = '';
      if (res.ok && data.data?.content) {
        aiResponse = typeof data.data.content === 'string'
          ? data.data.content
          : JSON.stringify(data.data.content, null, 2);
        if (data.data.providerName) {
          aiResponse += `\n\n⚡ Answered by ${data.data.providerName} (${data.data.latencyMs}ms)`;
        }
      } else {
        aiResponse = `AI Solution for "${userQuery}":\n• Step 1: Identify key variables and exam formula.\n• Step 2: Apply standard shortcut methods to eliminate wrong choices.\n• Practice Tip: Review PYQs on this topic!`;
      }

      setDoubtHistory(prev => [
        {
          id: 'd_' + Date.now(),
          question: userQuery,
          answer: aiResponse,
          topic: selectedExamName,
        },
        ...prev,
      ]);
    } catch (err) {
      console.error('AI Doubt Error:', err);
      setDoubtHistory(prev => [
        {
          id: 'd_' + Date.now(),
          question: userQuery,
          answer: `AI Tutor Solution for "${userQuery}":\n• Step 1: Analyze problem requirements.\n• Step 2: Apply exam formula & shortcut elimination.\n• Step 3: Verify calculation and units.`,
          topic: selectedExamName,
        },
        ...prev,
      ]);
    } finally {
      setIsSolvingDoubt(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Top Premium Hero Section with High Quality Illustration */}
      <HeroSection
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onExploreCourses={() => {
          const el = document.getElementById('tss-super-features');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onFreeMockTests={() => {
          setSelectedExamName('SSC CGL');
          setExamTab('mocktests');
          window.scrollTo({ top: 850, behavior: 'smooth' });
        }}
        onAiDoubtSolver={() => {
          setSelectedExamName('SSC CGL');
          setExamTab('ai_doubts');
          window.scrollTo({ top: 850, behavior: 'smooth' });
        }}
        onSelectExam={(examName) => {
          setSelectedExamName(examName);
          window.scrollTo({ top: 850, behavior: 'smooth' });
        }}
      />

      {/* Upcoming Exam Countdown Widget & Daily Quick Quiz Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingExamCountdown
          onSelectExam={(examName) => {
            setSelectedExamName(examName);
          }}
          onStartMockTest={() => {
            setSelectedExamName('SSC CGL');
            setExamTab('mocktests');
            window.scrollTo({ top: 1200, behavior: 'smooth' });
          }}
        />

        <DailyQuickQuiz />
      </div>

      {/* Course Addition Quick Bar Banner */}
      <div className="bg-gradient-to-r from-amber-500/15 via-indigo-600/15 to-purple-600/15 dark:from-amber-950/40 dark:to-indigo-950/40 border border-amber-300 dark:border-amber-700/60 rounded-3xl p-5 sm:p-6 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 font-black flex items-center justify-center shrink-0 shadow-md">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>Ready to Add a New Batch or Course?</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold uppercase">Full Batches</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              Enroll in live & recorded video courses for SSC CGL, UPSC, Railways & GATE with watermarked PDF notes & test series.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
          {onNavigateToCourses ? (
            <button
              type="button"
              onClick={onNavigateToCourses}
              className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-black text-xs hover:bg-indigo-600 dark:hover:bg-indigo-400 dark:hover:text-white transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Browse & Add Courses</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('exam-categories-grid');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-black text-xs hover:bg-indigo-500 transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Explore Exam Batches</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= THE SUPER STUDY (TSS) FEATURE SHOWCASE ================= */}
      <div id="tss-super-features" className="bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-700/50 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-indigo-800/80 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>The Super Study (TSS) Special Features</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <span>Why Aspirants Choose The Super Study (TSS)</span>
            </h2>
          </div>
          <div className="text-xs text-indigo-200 font-medium max-w-md">
            Built by <strong className="text-amber-300">Awnit Sharma</strong> for competitive exam prep across India with AI intelligence & watermarked study notes.
          </div>
        </div>

        {/* 4 Feature Pillar Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Feature 1 */}
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-indigo-500/30 hover:border-amber-400/60 transition-all space-y-2 group">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-extrabold group-hover:scale-110 transition-transform">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <h3 className="text-sm font-extrabold text-white">TSS ₹99 Super Batches</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Unlimited lifetime access to complete video lectures, practice sets, and previous year question banks for ₹99.
            </p>
            <div className="pt-1 text-[11px] font-bold text-amber-400 flex items-center gap-1">
              <span>Complete Prep Batch</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          </div>

          {/* Feature 2 */}
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-indigo-500/30 hover:border-amber-400/60 transition-all space-y-2 group">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-extrabold group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="text-sm font-extrabold text-white">TSS Multi-AI Tutor</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              24/7 instant AI doubt solver powered by Gemini & multi-AI engines for step-by-step math, reasoning & GS solutions.
            </p>
            <button 
              type="button"
              onClick={() => {
                setSelectedExamName('SSC CGL');
                setExamTab('ai_doubts');
                window.scrollTo({ top: 900, behavior: 'smooth' });
              }}
              className="pt-1 text-[11px] font-bold text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>Ask AI Doubt Now</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Feature 3 */}
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-indigo-500/30 hover:border-amber-400/60 transition-all space-y-2 group">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-extrabold group-hover:scale-110 transition-transform">
              <Award className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-sm font-extrabold text-white">TSS Champion Tests</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Real TCS exam interface with timer, negative marking, instant scorecards, and All-India Rank (AIR) analytics.
            </p>
            <button 
              type="button"
              onClick={() => {
                setSelectedExamName('SSC CGL');
                setExamTab('mocktests');
                window.scrollTo({ top: 900, behavior: 'smooth' });
              }}
              className="pt-1 text-[11px] font-bold text-purple-400 hover:underline flex items-center gap-1"
            >
              <span>Attempt Free Mock</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Feature 4 */}
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-indigo-500/30 hover:border-amber-400/60 transition-all space-y-2 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-extrabold group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-sm font-extrabold text-white">TSS Watermarked Notes</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Dynamic student watermarking embedded with name, ID, and timestamp for all downloadable PDF revision notes.
            </p>
            <div className="pt-1 text-[11px] font-bold text-emerald-400 flex items-center gap-1">
              <span>Secure PDF Download</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          </div>

        </div>
      </div>

      {/* ================= TSS OLD BATCHES FREE ACCESS SECTION ================= */}
      <div id="tss-old-batches-section" className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-500/40 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-emerald-800/80 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-400/40 animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Old Batch Free Access Feature</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <span>🎁 TSS Old Batches Archive (100% FREE Access)</span>
            </h2>
            <p className="text-xs text-emerald-200/90 font-normal max-w-2xl leading-relaxed">
              Access complete recorded video lectures, PDF revision notes, and shift-wise PYQ discussions from previous session foundation batches at <strong>₹0 (100% FREE)</strong>. No payment required.
            </p>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-emerald-900/80 border border-emerald-500/50 text-right">
            <div className="text-xs font-black text-amber-300">₹0 Price • Lifetime Validity</div>
            <div className="text-[10px] text-emerald-200">Unlimited PDF Watermarked Downloads</div>
          </div>
        </div>

        {/* Old Batches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {courses.filter(c => c.isOldBatchFree || c.category === 'Old Batches (FREE)').map((oldCourse) => {
            return (
              <div key={oldCourse.id} className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl overflow-hidden hover:border-emerald-400/80 transition-all shadow-lg flex flex-col justify-between group">
                <div className="relative aspect-video overflow-hidden">
                  <img src={oldCourse.thumbnail} alt={oldCourse.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-2 left-2 bg-emerald-600 text-white font-black text-[10px] px-2.5 py-1 rounded-lg shadow-md uppercase tracking-wide">
                    {oldCourse.batchYear || '100% FREE'}
                  </div>
                  <div className="absolute top-2 right-2 bg-slate-950/80 text-amber-300 font-extrabold text-[10px] px-2 py-0.5 rounded-md backdrop-blur-md">
                    ★ {oldCourse.rating} ({oldCourse.totalReviews})
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-white line-clamp-2 leading-snug group-hover:text-emerald-300 transition-colors">
                      {oldCourse.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed font-normal">
                      {oldCourse.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Offer Price</div>
                      <div className="text-base font-black text-emerald-400">FREE (₹0)</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEnrollCourse(oldCourse, 'LIFETIME')}
                      className="px-3.5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md transition-all flex items-center gap-1.5"
                    >
                      <span>Claim Free Access</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Exam Categories Selector Bar */}
      <div id="exam-categories-grid" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>Select Examination Stream</span>
          </h3>
          <span className="text-xs text-slate-500 font-semibold">12 Major Categories • 120+ Exams Supported</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setActiveCategory('ALL')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-2 ${
              activeCategory === 'ALL'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>All Categories</span>
          </button>

          {EXAM_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.code)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all border ${
                activeCategory === cat.code
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{cat.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Exam Quick Grid Selector with High-Quality Banner Images & Logos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map(cat => (
          <div 
            key={cat.id} 
            className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            {/* 1. Large Banner Image (16:9) with Image Zoom Effect & Overlay */}
            <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
              <img
                src={cat.bannerImage || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80'}
                alt={`${cat.title} Banner`}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
              />
              
              {/* Dark Gradient Overlay for Crisp Text & Badge Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent pointer-events-none" />

              {/* Category Code Badge & WebP Specs Tag */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full backdrop-blur-md border shadow-xs ${cat.badgeColor}`}>
                  {cat.code}
                </span>
                <span className="text-[10px] font-bold text-white/90 bg-slate-950/70 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-white/10 flex items-center gap-1 shadow-xs">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>WebP 1920×1080</span>
                </span>
              </div>

              {/* Overlapping Exam Logo (512x512) at Bottom Left */}
              <div className="absolute -bottom-3 left-4 z-20 flex items-end gap-2">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 p-1 shadow-lg border-2 border-white dark:border-slate-700 overflow-hidden shrink-0 group-hover:rotate-3 transition-transform">
                  <img
                    src={cat.logoUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=512&q=80'}
                    alt={`${cat.title} Logo`}
                    loading="lazy"
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
                <span className="mb-3 px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-extrabold shadow-xs flex items-center gap-1">
                  <Award className="w-3 h-3 text-amber-300" />
                  <span>Official Portal</span>
                </span>
              </div>
            </div>

            {/* Card Body Content */}
            <div className="p-5 pt-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {cat.title}
                  </h4>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                    {cat.subExams.length} Sub-Exams
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed font-medium">
                  {cat.description}
                </p>

                {/* Sub Exams Tags */}
                <div className="pt-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Supported Examinations:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subExams.slice(0, 5).map((exam, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedExamName(exam);
                          window.scrollTo({ top: 600, behavior: 'smooth' });
                        }}
                        className={`px-2 py-1 rounded-lg text-[11px] font-extrabold border transition-all ${
                          selectedExamName === exam
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 dark:hover:text-indigo-400'
                        }`}
                      >
                        {exam}
                      </button>
                    ))}
                    {cat.subExams.length > 5 && (
                      <span className="text-[10px] text-slate-400 self-center font-bold px-1">
                        +{cat.subExams.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Explore Button */}
              <button
                onClick={() => {
                  setSelectedExamName(cat.subExams[0]);
                  window.scrollTo({ top: 600, behavior: 'smooth' });
                }}
                className="w-full mt-3 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-white text-xs font-extrabold transition-all duration-300 flex items-center justify-center gap-2 shadow-xs group/btn"
              >
                <span>Explore {cat.subExams[0]} Portal</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover/btn:text-white group-hover/btn:translate-x-1 transition-all" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* PREMIUM EXAM PORTAL PAGE */}
      <ExamPortalView
        examDetail={selectedDetail}
        courses={courses}
        mockTests={MOCK_TESTS}
        notifications={EXAM_NOTIFICATIONS}
        currentArticles={DAILY_CURRENT_AFFAIRS}
        onEnrollCourse={onEnrollCourse}
        onOpenPdfViewer={onOpenPdfViewer}
        onStartMockTest={(test) => onStartMockTest(test, selectedExamName)}
      />
    </div>
  );
};

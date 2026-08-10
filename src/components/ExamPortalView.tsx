import React, { useState, useEffect } from 'react';
import { ExamBanner } from './ExamBanner';
import { 
  ExamDetail, 
  SyllabusSubject, 
  SyllabusTopic, 
  MockTest, 
  Course, 
  ValidityType,
  ExamNotification,
  CurrentArticle
} from '../types';
import { 
  BookOpen, 
  Award, 
  BrainCircuit, 
  Clock, 
  CheckCircle2, 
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
  ShieldCheck, 
  Send, 
  Download, 
  ExternalLink, 
  Edit3, 
  Check, 
  Flame, 
  Target, 
  BookMarked, 
  FileCode, 
  CheckSquare, 
  Square, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Save, 
  X, 
  UserCheck, 
  Trophy, 
  Layers, 
  Search, 
  Filter, 
  RefreshCw,
  Cpu,
  GraduationCap,
  Building2,
  Landmark,
  Shield,
  Stethoscope,
  ChevronDown
} from 'lucide-react';

interface ExamPortalViewProps {
  examDetail: ExamDetail;
  courses: Course[];
  mockTests: MockTest[];
  notifications: ExamNotification[];
  currentArticles: CurrentArticle[];
  onEnrollCourse: (course: Course, validity: ValidityType) => void;
  onOpenPdfViewer: (title: string, url: string) => void;
  onStartMockTest: (test: MockTest) => void;
  onUpdateExamDetail?: (updated: ExamDetail) => void;
}

export const ExamPortalView: React.FC<ExamPortalViewProps> = ({
  examDetail: initialExamDetail,
  courses,
  mockTests,
  notifications,
  currentArticles,
  onEnrollCourse,
  onOpenPdfViewer,
  onStartMockTest,
  onUpdateExamDetail
}) => {
  // Live Editable Exam Detail State
  const [exam, setExam] = useState<ExamDetail>(initialExamDetail);

  // Sync state if prop changes
  useEffect(() => {
    setExam(initialExamDetail);
  }, [initialExamDetail]);

  // Active Navigation Tab State (18 Sticky Tabs)
  const [activeTab, setActiveTab] = useState<string>('syllabus');

  // Topic Completion Tracking State (TopicName -> boolean)
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>({});

  // AI Doubt & Tutor State
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Admin Edit Modal State
  const [isAdminEditOpen, setIsAdminEditOpen] = useState<boolean>(false);
  const [editFormData, setEditFormData] = useState<ExamDetail>(initialExamDetail);

  // Subject/Topic Modal AI Explanation State
  const [aiExplanationTopic, setAiExplanationTopic] = useState<string | null>(null);
  const [topicExplanationContent, setTopicExplanationContent] = useState<string | null>(null);

  // Countdown timer for upcoming exam
  const [countdown, setCountdown] = useState({ days: 45, hours: 14, mins: 32, secs: 18 });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        return { ...prev, secs: 59, mins: prev.mins > 0 ? prev.mins - 1 : 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sticky Navigation Tabs Configuration (18 Tabs)
  const portalTabs = [
    { id: 'syllabus', label: 'Complete Syllabus', icon: BookOpen },
    { id: 'videos', label: 'Video Lectures', icon: Video },
    { id: 'pdf_notes', label: 'PDF Notes', icon: FileText },
    { id: 'mock_tests', label: 'Mock Tests', icon: Award },
    { id: 'ai_mock_test', label: 'AI Mock Test', icon: BrainCircuit },
    { id: 'pyqs', label: 'PYQs', icon: FileCode },
    { id: 'ai_doubts', label: 'AI Doubt Solver', icon: Sparkles },
    { id: 'ai_tutor', label: 'AI Tutor', icon: Cpu },
    { id: 'planner', label: 'Study Planner', icon: Calendar },
    { id: 'current_affairs', label: 'Current Affairs', icon: Flame },
    { id: 'cutoff', label: 'Cut-off & Trends', icon: TrendingUp },
    { id: 'prev_papers', label: 'Previous Year Papers', icon: BookMarked },
    { id: 'exam_pattern', label: 'Exam Pattern', icon: Target },
    { id: 'notification', label: 'Official Notification', icon: Bell },
    { id: 'admit_card', label: 'Admit Card', icon: UserCheck },
    { id: 'result', label: 'Result & Merit', icon: Trophy },
    { id: 'books', label: 'Recommended Books', icon: BookOpen },
    { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  ];

  // Calculate Overall Completion Percentage across all topics
  const calculateTotalProgress = () => {
    let totalTopicsCount = 0;
    let completedCount = 0;

    exam.syllabus.forEach(subject => {
      subject.topics.forEach(topic => {
        totalTopicsCount++;
        if (completedTopics[topic.topicName] || topic.completed) {
          completedCount++;
        }
      });
    });

    if (totalTopicsCount === 0) return 25; // default starting baseline
    return Math.round((completedCount / totalTopicsCount) * 100);
  };

  // Toggle Topic Completion Status
  const toggleTopicCompletion = (topicName: string) => {
    setCompletedTopics(prev => ({
      ...prev,
      [topicName]: !prev[topicName]
    }));
  };

  // AI Concept Explainer Handler
  const handleExplainTopic = async (topicName: string) => {
    setAiExplanationTopic(topicName);
    setTopicExplanationContent('Generating AI concept summary and key formulas...');

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featureType: 'AI_ANSWER_EXPLANATION',
          prompt: `Provide a clear, high-yield exam preparation summary and key formulas for the topic: "${topicName}" in ${exam.name}.`,
          examContext: exam.name,
        }),
      });

      const data = await res.json();
      if (res.ok && data.data?.content) {
        setTopicExplanationContent(typeof data.data.content === 'string' ? data.data.content : JSON.stringify(data.data.content, null, 2));
      } else {
        setTopicExplanationContent(`• High-Yield Focus for ${topicName}:\n1. Master core formulas and conceptual definitions.\n2. Practice 20-30 Previous Year Questions (PYQs).\n3. Pay attention to trick conditions and negative marking pitfalls.\n4. Solve mock sectional tests under timed conditions.`);
      }
    } catch (e) {
      setTopicExplanationContent(`• High-Yield Focus for ${topicName}:\n1. Master core formulas and conceptual definitions.\n2. Practice 20-30 Previous Year Questions (PYQs).\n3. Pay attention to trick conditions and negative marking pitfalls.`);
    }
  };

  // AI Doubt / Tutor Handler
  const handleRunAiAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || isAiLoading) return;

    setIsAiLoading(true);
    setAiResponse(null);
    const query = aiPrompt.trim();

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featureType: 'AI_DOUBT_SOLVER',
          prompt: query,
          examContext: exam.name,
        }),
      });

      const data = await res.json();
      if (res.ok && data.data?.content) {
        setAiResponse(typeof data.data.content === 'string' ? data.data.content : JSON.stringify(data.data.content, null, 2));
      } else {
        setAiResponse(`Comprehensive Solution for: "${query}"\n\n• Step 1: Analyze the question parameters and state given values.\n• Step 2: Apply the standard exam formula and short tricks.\n• Step 3: Perform accurate calculation to avoid options trap.\n• Pro-Tip: In ${exam.name}, this question type has a high repeat probability in CBT Tier 1!`);
      }
    } catch (err) {
      setAiResponse(`Comprehensive Solution for: "${query}"\n\n• Step 1: Analyze given parameters.\n• Step 2: Apply exam short trick.\n• Step 3: Check answer accuracy.`);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Save Admin Edits
  const handleSaveAdminEdits = (e: React.FormEvent) => {
    e.preventDefault();
    setExam(editFormData);
    if (onUpdateExamDetail) {
      onUpdateExamDetail(editFormData);
    }
    setIsAdminEditOpen(false);
  };

  // Match corresponding course for enrollment
  const matchedCourse = courses.find(c => 
    c.title.toLowerCase().includes(exam.name.toLowerCase()) || 
    c.category.toLowerCase().includes(exam.name.toLowerCase())
  ) || courses[0];

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900 dark:text-slate-100">
      
      {/* ========================================================= */}
      {/* 1. PREMIUM EXAM BANNER DESIGN */}
      {/* ========================================================= */}
      <ExamBanner
        examCategory={exam.categoryCode || exam.name}
        examDetail={exam}
        matchedCourse={matchedCourse}
        onOpenPdfViewer={onOpenPdfViewer}
        onEnrollCourse={onEnrollCourse}
        onAdminEdit={() => {
          setEditFormData(exam);
          setIsAdminEditOpen(true);
        }}
      />

      {/* ========================================================= */}
      {/* 2. STICKY NAVIGATION TABS (18 Tabs) */}
      {/* ========================================================= */}
      <div className="sticky top-16 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-y border-slate-200 dark:border-slate-800 shadow-md py-1.5 px-2 rounded-2xl overflow-x-auto scrollbar-none flex items-center gap-1.5">
        {portalTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* 3. MAIN CONTENT GRID (Left Main Panel + Right Sidebar) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT MAIN PANEL (8 Columns on desktop) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* TAB 1: COMPLETE SYLLABUS & SUBJECT CARDS */}
          {activeTab === 'syllabus' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Header */}
              <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                    <span>Complete Exam Syllabus & Topic Breakdown</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                    Topic-wise weightage, importance levels, video counts, PDF notes, and MCQs.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Overall Prep</span>
                  <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">{calculateTotalProgress()}% Completed</span>
                </div>
              </div>

              {/* Subject Cards Grid */}
              <div className="space-y-5">
                {exam.syllabus.map((subject) => (
                  <div 
                    key={subject.id} 
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 hover:border-indigo-400/50 transition-colors"
                  >
                    {/* Subject Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-black">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {subject.subjectName}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-0.5">
                            <span>Weightage: <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{subject.weightageMarks} Marks</strong></span>
                            <span>•</span>
                            <span>Est. Time: <strong className="text-amber-600 font-bold">{subject.studyHours || 35} Hours</strong></span>
                            <span>•</span>
                            <span className="text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md text-[10px]">
                              {subject.difficulty || 'Moderate'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Subject Progress Bar */}
                      <div className="w-full sm:w-44 space-y-1">
                        <div className="flex justify-between text-[11px] font-bold text-slate-500">
                          <span>Completion</span>
                          <span>{subject.completionPercentage || 40}%</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${subject.completionPercentage || 40}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Topics List Inside Subject */}
                    <div className="space-y-3 pt-1">
                      <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block">
                        Included Topics & High-Yield Subtopics ({subject.topics.length}):
                      </span>

                      <div className="grid grid-cols-1 gap-2.5">
                        {subject.topics.map((topic, tIdx) => {
                          const isCompleted = completedTopics[topic.topicName] || topic.completed;
                          return (
                            <div 
                              key={tIdx} 
                              className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                                isCompleted 
                                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800' 
                                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {/* Topic Name & Badges */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  {/* Completion Checkbox */}
                                  <button
                                    type="button"
                                    onClick={() => toggleTopicCompletion(topic.topicName)}
                                    className={`p-1 rounded-lg transition-colors ${
                                      isCompleted 
                                        ? 'bg-emerald-500 text-white' 
                                        : 'bg-slate-200 dark:bg-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-white'
                                    }`}
                                    title="Toggle Completion"
                                  >
                                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                                  </button>

                                  <span className={`text-xs font-black ${isCompleted ? 'line-through text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                                    {topic.topicName}
                                  </span>

                                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md ${
                                    topic.importance === 'HIGH' 
                                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' 
                                      : topic.importance === 'MEDIUM' 
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' 
                                      : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                  }`}>
                                    {topic.importance} IMPORTANCE
                                  </span>
                                </div>

                                {/* Counts & Badges */}
                                <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
                                  <span className="flex items-center gap-1 bg-white dark:bg-slate-900 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                                    <Video className="w-3 h-3 text-indigo-500" />
                                    <span>{topic.videosCount || 8} Videos</span>
                                  </span>

                                  <span className="flex items-center gap-1 bg-white dark:bg-slate-900 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                                    <FileText className="w-3 h-3 text-amber-500" />
                                    <span>{topic.pdfsCount || 5} PDFs</span>
                                  </span>

                                  <span className="flex items-center gap-1 bg-white dark:bg-slate-900 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                                    <Award className="w-3 h-3 text-purple-500" />
                                    <span>{topic.mcqsCount || 150} MCQs</span>
                                  </span>

                                  {/* AI Explanation Button */}
                                  <button
                                    type="button"
                                    onClick={() => handleExplainTopic(topic.topicName)}
                                    className="px-2 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-extrabold transition-colors flex items-center gap-1 shadow-xs"
                                  >
                                    <Sparkles className="w-3 h-3 text-amber-300" />
                                    <span>AI Explanation</span>
                                  </button>
                                </div>
                              </div>

                              {/* Subtopics Chips */}
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {topic.subtopics.map((sub, sIdx) => (
                                  <span key={sIdx} className="text-[11px] font-medium bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-700">
                                    • {sub}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 2: VIDEO LECTURES */}
          {activeTab === 'videos' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Video className="w-5 h-5 text-indigo-600" />
                  <span>Interactive 4K Video Lectures for {exam.name}</span>
                </h3>
                <span className="text-xs text-indigo-600 font-extrabold bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-full">
                  250+ HD Lectures
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: `${exam.name} Strategy & 100-Day Roadmap`, duration: '45 mins', instructor: 'Awnit Sharma Sir', thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80' },
                  { title: 'High-Yield Quantitative Tricks & Shortcuts', duration: '60 mins', instructor: 'Maths Faculty', thumbnail: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80' },
                  { title: 'General Awareness & Monthly Current Affairs', duration: '50 mins', instructor: 'GK Master Class', thumbnail: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=600&q=80' },
                  { title: 'Reasoning & Syllogism Shortcut Mastery', duration: '55 mins', instructor: 'Reasoning Expert', thumbnail: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=80' },
                ].map((vid, idx) => (
                  <div key={idx} className="group bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all">
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                      <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>
                      <span className="absolute bottom-2 right-2 bg-slate-950/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                        {vid.duration}
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1">
                      <h4 className="text-xs font-black text-slate-900 dark:text-white line-clamp-1">{vid.title}</h4>
                      <p className="text-[11px] text-slate-500 font-medium">Instructor: {vid.instructor}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PDF NOTES */}
          {activeTab === 'pdf_notes' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-500" />
                  <span>Watermarked PDF Study Notes for {exam.name}</span>
                </h3>
                <span className="text-xs text-amber-600 font-bold bg-amber-50 dark:bg-amber-950 px-2.5 py-1 rounded-full">
                  100% Downloadable
                </span>
              </div>

              <div className="space-y-3">
                {[
                  { title: `${exam.name} Complete Handwritten Formula Sheet`, pages: 42, size: '4.2 MB' },
                  { title: 'Topic-wise Static GK & History One-Liners', pages: 68, size: '6.5 MB' },
                  { title: 'Top 500 Practice Questions with Detailed Explanations', pages: 120, size: '12.0 MB' },
                  { title: 'English Grammar Rules & Vocabulary Master PDF', pages: 55, size: '5.1 MB' },
                ].map((pdf, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 font-bold">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900 dark:text-white">{pdf.title}</h4>
                        <span className="text-[11px] text-slate-500 font-medium">{pdf.pages} Pages • {pdf.size} • Dynamic Watermarked</span>
                      </div>
                    </div>
                    <button
                      onClick={() => onOpenPdfViewer(pdf.title, 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf')}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-colors flex items-center gap-1.5 shadow-xs shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Preview / PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4 & TAB 5: MOCK TESTS & AI MOCK TEST */}
          {(activeTab === 'mock_tests' || activeTab === 'ai_mock_test') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-600" />
                  <span>All-India Mock Test Series & AI Speed Test</span>
                </h3>
                <span className="text-xs text-purple-600 font-extrabold bg-purple-50 dark:bg-purple-950 px-2.5 py-1 rounded-full">
                  All India Rank (AIR) Included
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockTests.slice(0, 4).map((test) => (
                  <div key={test.id} className="p-5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                        {test.isAiGenerated ? 'AI Custom Mock' : 'Full Length Test'}
                      </span>
                      <span className="text-xs text-slate-500 font-bold">{test.timeLimitMinutes} Mins</span>
                    </div>

                    <h4 className="text-sm font-black text-slate-900 dark:text-white">{test.title}</h4>
                    <p className="text-xs text-slate-500 font-medium">{test.totalQuestions} Questions • +2 / -0.50 Marking</p>

                    <button
                      onClick={() => onStartMockTest(test)}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-all shadow-xs flex items-center justify-center gap-2"
                    >
                      <Zap className="w-4 h-4 text-amber-300" />
                      <span>Start Mock Test</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6 & 12: PYQs & PREVIOUS YEAR PAPERS */}
          {(activeTab === 'pyqs' || activeTab === 'prev_papers') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <FileCode className="w-5 h-5 text-indigo-600" />
                <span>Previous Year Question Papers (PYQs) with Solved Keys</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {['2025 Tier-1 All Shifts Solved Paper', '2024 Tier-1 Shift 1, 2, 3 Paper', '2023 Tier-2 Mains Master Question Bank', '2022 Tier-1 Official Papers with Answer Keys'].map((pyq, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">{pyq}</h4>
                    <span className="text-[10px] text-slate-500 font-semibold block">Includes 100 Solved MCQs + Detailed Step Explanations</span>
                    <button
                      onClick={() => onOpenPdfViewer(pyq, 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf')}
                      className="w-full py-2 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-400" />
                      <span>Download Solved PYQ</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7 & 8: AI DOUBT SOLVER & AI TUTOR */}
          {(activeTab === 'ai_doubts' || activeTab === 'ai_tutor') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400 animate-spin-slow" />
                  <span>Multi-AI Doubt Solver & Personal Exam Tutor</span>
                </h3>
                <span className="text-xs text-amber-600 font-extrabold bg-amber-50 dark:bg-amber-950 px-2.5 py-1 rounded-full">
                  Instant AI Answers 24/7
                </span>
              </div>

              {/* Input Form */}
              <form onSubmit={handleRunAiAssistant} className="space-y-3">
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder={`Ask any doubt or formula question for ${exam.name} e.g. "Explain shortcut for Mixture & Alligation" or "Difference between Article 32 and Article 226"...`}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">Powered by Gemini & Multi-AI Models</span>
                  <button
                    type="submit"
                    disabled={isAiLoading || !aiPrompt.trim()}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-extrabold transition-all shadow-md flex items-center gap-2"
                  >
                    {isAiLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Solving Doubt...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Ask AI Doubt</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* AI Response Output Box */}
              {aiResponse && (
                <div className="p-5 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-2xl space-y-2 animate-fadeIn">
                  <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-extrabold text-xs">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>AI Step-by-Step Solution:</span>
                  </div>
                  <pre className="text-xs text-slate-800 dark:text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                    {aiResponse}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* TAB 9: STUDY PLANNER */}
          {activeTab === 'planner' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <span>Smart Day-wise Study Planner for {exam.name}</span>
              </h3>

              <div className="space-y-3">
                {[
                  { day: 'Day 1 - 5', title: 'Quantitative Aptitude Core & Arithmetic Shortcuts', tasks: ['Master Percentages & Profit Loss', 'Solve 50 Practice Questions'] },
                  { day: 'Day 6 - 10', title: 'General Intelligence & Non-Verbal Reasoning', tasks: ['Syologism & Venn Diagrams', 'Attempt 1 Sectional Speed Test'] },
                  { day: 'Day 11 - 15', title: 'Indian Polity & Constitutional Amendments', tasks: ['Read Articles 1-51A Notes', 'Solve 30 PYQs'] },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-md">
                        {item.day}
                      </span>
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Recommended Schedule</span>
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">{item.title}</h4>
                    <ul className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4 font-medium">
                      {item.tasks.map((t, tI) => <li key={tI}>{t}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 10 & 14: CURRENT AFFAIRS & NOTIFICATION */}
          {(activeTab === 'current_affairs' || activeTab === 'notification') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Bell className="w-5 h-5 text-rose-600" />
                <span>Daily Current Affairs & Official Announcements Ticker</span>
              </h3>

              <div className="space-y-3">
                {notifications.slice(0, 4).map((notif) => (
                  <div key={notif.id} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-rose-600 bg-rose-50 dark:bg-rose-950 px-2 py-0.5 rounded">
                        {notif.type}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">{notif.date}</span>
                    </div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">{notif.title}</h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">{notif.details}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 11 & 13: CUTOFF & EXAM PATTERN */}
          {(activeTab === 'cutoff' || activeTab === 'exam_pattern') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5 animate-fadeIn">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                <span>Historical Category-Wise Cut-Off Trends</span>
              </h3>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Year / Stage</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Official Cut-Off Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-semibold text-slate-800 dark:text-slate-200">
                    {exam.cutoffTrends.map((cut, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="p-3 font-extrabold text-indigo-600 dark:text-indigo-400">{cut.year}</td>
                        <td className="p-3">{cut.category}</td>
                        <td className="p-3 font-black text-amber-600 dark:text-amber-400">{cut.cutoffMarks} Marks</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 15 & 16: ADMIT CARD & RESULT */}
          {(activeTab === 'admit_card' || activeTab === 'result') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>Official Admit Card & Scorecard Download Portal</span>
              </h3>

              <div className="p-5 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-black text-xs">
                  <AlertCircle className="w-4 h-4" />
                  <span>Important Updates for {exam.name}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  Direct server integration with official conducting body {exam.conductingBody}. Enter Registration Number and Date of Birth to fetch official hall ticket & answer key sheets.
                </p>
                <a
                  href={exam.applyNowUrl || "https://ssc.gov.in"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs shadow-md hover:bg-amber-400 transition-colors"
                >
                  <span>Download Admit Card / Result</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 17 & 18: BOOKS & FAQS */}
          {(activeTab === 'books' || activeTab === 'faqs') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 animate-fadeIn">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <HelpCircle className="w-5 h-5 text-indigo-600" />
                <span>Recommended Standard Books & Frequently Asked Questions</span>
              </h3>

              <div className="space-y-3">
                {[
                  { q: `What is the age limit and eligibility for ${exam.name}?`, a: exam.eligibility },
                  { q: `Is there negative marking in ${exam.name}?`, a: `Yes, ${exam.pattern.negativeMarking} for wrong answers.` },
                  { q: `Are watermarked PDF notes available for offline study?`, a: `Yes! All study notes and practice question sheets come watermarked with student credentials.` },
                ].map((faq, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{faq.q}</span>
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium pl-5 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR PANEL (4 Columns on desktop) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Card 1: Enroll Course Quick Action Card */}
          <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-purple-950 border border-indigo-800 text-white rounded-3xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                BATCH 2026 ENROLLMENT
              </span>
              <span className="text-xs font-black text-emerald-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-emerald-400" />
                <span>AIR Batch</span>
              </span>
            </div>

            <div>
              <h4 className="text-lg font-black text-white">{exam.name} Full Preparation Pack</h4>
              <p className="text-xs text-indigo-200 font-medium mt-0.5">Includes Video Lectures + PDF Notes + Test Series</p>
            </div>

            <div className="space-y-1.5 pt-1 text-xs text-slate-200 font-semibold">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>100% Pattern Aligned Video Lessons</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Watermarked PDF Notes & Flashcards</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Unlimited 24/7 AI Doubt Solver</span>
              </div>
            </div>

            <button
              onClick={() => {
                if (matchedCourse) onEnrollCourse(matchedCourse, '1_YEAR');
              }}
              className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-all shadow-lg flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <span>Buy Full Course • ₹{exam.coursePrice || 99}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: Daily Streak & Course Progress */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
                <span className="text-xs font-black text-slate-900 dark:text-white">7 Day Study Streak</span>
              </div>
              <span className="text-[10px] font-extrabold text-orange-600 bg-orange-50 dark:bg-orange-950 px-2 py-0.5 rounded-full">
                🔥 Hot Aspirant
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>Overall Exam Preparation</span>
                <span>{calculateTotalProgress()}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-amber-400 via-indigo-500 to-purple-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${calculateTotalProgress()}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 3: National Leaderboard (AIR Ranks) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>AIR Top Rankers ({exam.name})</span>
              </h4>
              <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full">
                Live Mock
              </span>
            </div>

            <div className="space-y-2">
              {[
                { rank: 'AIR #1', name: 'Awnit Sharma', score: '194.5 / 200', avatar: '👨🎓' },
                { rank: 'AIR #2', name: 'Priya Verma', score: '191.0 / 200', avatar: '👩🎓' },
                { rank: 'AIR #3', name: 'Rohan Gupta', score: '188.5 / 200', avatar: '👨💻' },
              ].map((r, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{r.avatar}</span>
                    <div>
                      <div className="text-xs font-black text-slate-900 dark:text-white">{r.name}</div>
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">{r.rank}</span>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">{r.score}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* ========================================================= */}
      {/* 4. MODAL: AI CONCEPT EXPLANATION POPUP */}
      {/* ========================================================= */}
      {aiExplanationTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-extrabold text-sm">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>AI Concept Explanation: {aiExplanationTopic}</span>
              </div>
              <button onClick={() => setAiExplanationTopic(null)} className="p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-2xl max-h-80 overflow-y-auto font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
              {topicExplanationContent}
            </div>

            <button
              onClick={() => setAiExplanationTopic(null)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-extrabold text-xs shadow-md"
            >
              Got it, Close
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. MODAL: ADMIN EDIT EXAM PORTAL */}
      {/* ========================================================= */}
      {isAdminEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-base">
                <Edit3 className="w-5 h-5" />
                <span>Admin Settings: Edit {editFormData.name} Portal</span>
              </div>
              <button onClick={() => setIsAdminEditOpen(false)} className="p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminEdits} className="space-y-4 text-xs font-semibold">
              
              {/* Exam Full Name & Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Exam Full Name</label>
                  <input
                    type="text"
                    value={editFormData.fullName}
                    onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Conducting Body</label>
                  <input
                    type="text"
                    value={editFormData.conductingBody}
                    onChange={(e) => setEditFormData({ ...editFormData, conductingBody: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* Eligibility & Age Limit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Eligibility Criteria</label>
                  <input
                    type="text"
                    value={editFormData.eligibility}
                    onChange={(e) => setEditFormData({ ...editFormData, eligibility: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Age Limit</label>
                  <input
                    type="text"
                    value={editFormData.ageLimit || '18 - 32 Years'}
                    onChange={(e) => setEditFormData({ ...editFormData, ageLimit: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* Price & Original Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Course Offer Price (₹)</label>
                  <input
                    type="number"
                    value={editFormData.coursePrice || 99}
                    onChange={(e) => setEditFormData({ ...editFormData, coursePrice: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold text-amber-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={editFormData.originalCoursePrice || 999}
                    onChange={(e) => setEditFormData({ ...editFormData, originalCoursePrice: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* Banner Image URL */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Hero Banner Image URL (16:9 HD)</label>
                <input
                  type="text"
                  value={editFormData.bannerImage || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, bannerImage: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono text-[11px]"
                />
              </div>

              {/* Save / Cancel Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAdminEditOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black shadow-md flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Portal Changes</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

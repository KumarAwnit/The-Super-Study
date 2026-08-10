import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Calendar, 
  Award, 
  Sparkles, 
  Bell, 
  CheckCircle2, 
  ChevronRight, 
  BookOpen, 
  Zap, 
  ShieldAlert, 
  ArrowRight,
  TrendingUp,
  Filter
} from 'lucide-react';

export interface UpcomingExamItem {
  id: string;
  examName: string;
  conductingBody: string;
  category: string;
  targetDate: string; // ISO string or YYYY-MM-DD HH:mm:ss
  totalSeats?: string;
  expectedStudents?: string;
  status: 'Registration Open' | 'Admit Card Released' | 'Exam Date Declared' | 'Form Filling Extended';
  badgeColor: string;
  bannerImage: string;
}

export const INITIAL_UPCOMING_EXAMS: UpcomingExamItem[] = [
  {
    id: 'ue_01',
    examName: 'SSC CGL Tier-1 2026',
    conductingBody: 'Staff Selection Commission (SSC)',
    category: 'SSC',
    targetDate: '2026-09-15T09:30:00',
    totalSeats: '17,727 Posts',
    expectedStudents: '28+ Lakh Applicants',
    status: 'Admit Card Released',
    badgeColor: 'bg-blue-600 text-white',
    bannerImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'ue_02',
    examName: 'UPSC Civil Services Prelims 2026',
    conductingBody: 'Union Public Service Commission',
    category: 'UPSC',
    targetDate: '2026-10-04T09:30:00',
    totalSeats: '1,056 Posts',
    expectedStudents: '11+ Lakh Applicants',
    status: 'Exam Date Declared',
    badgeColor: 'bg-purple-600 text-white',
    bannerImage: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'ue_03',
    examName: 'RRB NTPC CBT-2 2026',
    conductingBody: 'Railway Recruitment Control Board',
    category: 'RAILWAY',
    targetDate: '2026-08-25T10:00:00',
    totalSeats: '11,558 Posts',
    expectedStudents: '1.2 Crore Applicants',
    status: 'Registration Open',
    badgeColor: 'bg-emerald-600 text-white',
    bannerImage: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'ue_04',
    examName: 'GATE CSE 2027',
    conductingBody: 'IIT Guwahati / IISc',
    category: 'GATE',
    targetDate: '2027-02-06T09:00:00',
    totalSeats: 'PSU Direct Recruitment',
    expectedStudents: '1.8 Lakh CSE Aspirants',
    status: 'Exam Date Declared',
    badgeColor: 'bg-amber-600 text-white',
    bannerImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'ue_05',
    examName: 'BPSC 71st CCE Prelims',
    conductingBody: 'Bihar Public Service Commission',
    category: 'STATE_PSC',
    targetDate: '2026-11-12T12:00:00',
    totalSeats: '1,920 Posts',
    expectedStudents: '6.5 Lakh Applicants',
    status: 'Form Filling Extended',
    badgeColor: 'bg-rose-600 text-white',
    bannerImage: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80',
  }
];

interface UpcomingExamCountdownProps {
  onSelectExam?: (examName: string) => void;
  onStartMockTest?: () => void;
}

export const UpcomingExamCountdown: React.FC<UpcomingExamCountdownProps> = ({
  onSelectExam,
  onStartMockTest
}) => {
  const [examsList] = useState<UpcomingExamItem[]>(INITIAL_UPCOMING_EXAMS);
  const [selectedExamId, setSelectedExamId] = useState<string>(INITIAL_UPCOMING_EXAMS[0].id);
  const [reminderSet, setReminderSet] = useState<Record<string, boolean>>({});

  // Time state
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const activeExam = examsList.find(e => e.id === selectedExamId) || examsList[0];

  // Calculate live countdown timer
  useEffect(() => {
    const updateCountdown = () => {
      const target = new Date(activeExam.targetDate).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [activeExam]);

  const toggleReminder = (id: string) => {
    setReminderSet(prev => {
      const val = !prev[id];
      if (val) {
        alert(`⏰ Study & Exam Alert Set for ${activeExam.examName}! You will receive notification alerts before the exam date.`);
      }
      return { ...prev, [id]: val };
    });
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden space-y-6">
      
      {/* Background Decorative Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-500/20 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-500/30 inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Official Recruitment Schedule</span>
            </span>
            <span className="text-xs text-slate-400 font-semibold">• Admin Verified</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Upcoming Exam Countdown</span>
            <Clock className="w-5 h-5 text-indigo-400 animate-pulse" />
          </h2>
        </div>

        {/* Exam Carousel / Selector Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {examsList.map((ex) => (
            <button
              key={ex.id}
              onClick={() => {
                setSelectedExamId(ex.id);
                if (onSelectExam) onSelectExam(ex.examName);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all whitespace-nowrap border ${
                selectedExamId === ex.id
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md scale-105'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {ex.examName.split(' ')[0]} {ex.examName.split(' ')[1] || ''}
            </button>
          ))}
        </div>
      </div>

      {/* Main Active Exam Feature Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left: Exam Info Details */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${activeExam.badgeColor}`}>
              {activeExam.category}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30">
              {activeExam.status}
            </span>
          </div>

          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              {activeExam.examName}
            </h3>
            <p className="text-xs text-slate-300 mt-1 font-medium flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              <span>{activeExam.conductingBody}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Vacancies</span>
              <span className="text-sm font-black text-emerald-400">{activeExam.totalSeats}</span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Expected Candidates</span>
              <span className="text-sm font-black text-indigo-300">{activeExam.expectedStudents}</span>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              onClick={() => toggleReminder(activeExam.id)}
              className={`px-4 py-2.5 rounded-xl font-black text-xs transition-all flex items-center gap-2 border ${
                reminderSet[activeExam.id]
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
              }`}
            >
              <Bell className={`w-4 h-4 ${reminderSet[activeExam.id] ? 'fill-white' : ''}`} />
              <span>{reminderSet[activeExam.id] ? 'Reminder Set ✓' : 'Set Exam Alert'}</span>
            </button>

            {onStartMockTest && (
              <button
                onClick={onStartMockTest}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs shadow-lg transition-all flex items-center gap-1.5"
              >
                <span>Take Live Speed Test</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Live Ticking Countdown Timer Blocks */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-indigo-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between text-xs font-black text-slate-300 border-b border-slate-800 pb-3">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Calendar className="w-4 h-4" />
              <span>Target Exam Date: {new Date(activeExam.targetDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider">Live Countdown</span>
          </div>

          {/* Ticking 4-Block Grid */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
            
            {/* Days */}
            <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-indigo-900/80 to-slate-900 border border-indigo-500/40 shadow-inner space-y-1">
              <span className="text-2xl sm:text-4xl font-black text-white font-mono tracking-tight">
                {String(timeLeft.days).padStart(2, '0')}
              </span>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-indigo-300 block">
                Days
              </span>
            </div>

            {/* Hours */}
            <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-indigo-900/80 to-slate-900 border border-indigo-500/40 shadow-inner space-y-1">
              <span className="text-2xl sm:text-4xl font-black text-white font-mono tracking-tight">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-indigo-300 block">
                Hours
              </span>
            </div>

            {/* Minutes */}
            <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-indigo-900/80 to-slate-900 border border-indigo-500/40 shadow-inner space-y-1">
              <span className="text-2xl sm:text-4xl font-black text-white font-mono tracking-tight">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-indigo-300 block">
                Mins
              </span>
            </div>

            {/* Seconds */}
            <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-rose-950/80 to-slate-900 border border-rose-500/50 shadow-inner space-y-1 animate-pulse">
              <span className="text-2xl sm:text-4xl font-black text-rose-300 font-mono tracking-tight">
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-rose-400 block">
                Secs
              </span>
            </div>

          </div>

          <div className="text-[11px] text-slate-400 text-center font-semibold pt-1">
            ⚡ Complete your revision & daily mock tests before time runs out!
          </div>
        </div>

      </div>

    </div>
  );
};

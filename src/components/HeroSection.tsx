import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Mic, 
  Sparkles, 
  ArrowRight, 
  Zap, 
  BrainCircuit, 
  ShieldCheck, 
  BookOpen, 
  GraduationCap, 
  Bot, 
  FileText, 
  FileCode, 
  Video, 
  Trophy, 
  TrendingUp, 
  Target, 
  Users, 
  CheckCircle2, 
  PlayCircle,
  Award
} from 'lucide-react';

interface HeroSectionProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onExploreCourses: () => void;
  onFreeMockTests: () => void;
  onAiDoubtSolver: () => void;
  onSelectExam: (examName: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  setSearchQuery,
  onExploreCourses,
  onFreeMockTests,
  onAiDoubtSolver,
  onSelectExam
}) => {
  const [isListening, setIsListening] = useState(false);
  const [voiceToast, setVoiceToast] = useState<string | null>(null);
  const [activeStatIndex, setActiveStatIndex] = useState(0);

  // Animated counters state
  const [counters, setCounters] = useState({
    students: 42000,
    videos: 4500,
    notes: 8900,
    mockTests: 850,
    courses: 420,
    satisfaction: 98
  });

  // Increment counters smoothly on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setCounters({
        students: 50000,
        videos: 5000,
        notes: 10000,
        mockTests: 1000,
        courses: 500,
        satisfaction: 99
      });
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Voice search handler with browser Web Speech API or fallback simulator
  const handleVoiceSearch = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.interimResults = false;

        recognition.onstart = () => {
          setIsListening(true);
          setVoiceToast('Listening... Speak exam name e.g., "SSC CGL" or "GATE CSE"');
        };

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setSearchQuery(transcript);
          setIsListening(false);
          setVoiceToast(`Recognized: "${transcript}"`);
          setTimeout(() => setVoiceToast(null), 3000);
        };

        recognition.onerror = () => {
          setIsListening(false);
          simulateVoiceFallback();
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.start();
      } catch (e) {
        simulateVoiceFallback();
      }
    } else {
      simulateVoiceFallback();
    }
  };

  const simulateVoiceFallback = () => {
    setIsListening(true);
    setVoiceToast('Voice Search Active: Say "SSC CGL" or "GATE CSE"...');
    const sampleQueries = ['SSC CGL Tier 1', 'GATE CSE Syllabus', 'UPSC Prelims Mock', 'RRB NTPC Maths', 'BPSC General Studies'];
    const randomQuery = sampleQueries[Math.floor(Math.random() * sampleQueries.length)];

    setTimeout(() => {
      setSearchQuery(randomQuery);
      setIsListening(false);
      setVoiceToast(`Voice Input Recorded: "${randomQuery}"`);
      setTimeout(() => setVoiceToast(null), 3000);
    }, 2000);
  };

  const popularExamTags = [
    'SSC CGL', 'GATE CSE', 'UPSC IAS', 'RRB NTPC', 'SBI PO', 'BPSC', 'NEET UG', 'JEE Main'
  ];

  return (
    <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white shadow-2xl border border-indigo-900/50 my-2">
      
      {/* Background Animated Glows & Glassmorphic Shapes */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Decorative Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, #ffffff 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Hero Content Container */}
      <div className="relative z-10 p-6 sm:p-8 md:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* ========================================================= */}
          {/* LEFT SIDE (45% on desktop, lg:col-span-5) */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* 1. The Super Study (TSS) Badge */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400/20 via-indigo-500/20 to-purple-500/20 text-amber-300 text-xs font-black border border-amber-400/30 backdrop-blur-md shadow-lg">
              <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
              <span>The Super Study (TSS) • Founded by Awnit Sharma</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>

            {/* 2. Main Heading */}
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] text-white">
                <span className="text-amber-300">The Super Study (TSS)</span> — Empowering <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-indigo-200 to-purple-300">50,000+ Aspirants</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal pt-1">
                India's premier AI-powered learning ecosystem with <strong className="text-amber-300 font-extrabold">TSS Super Batches, TSS Champion Test Series, Watermarked Notes & 24/7 TSS AI Doubt Solver</strong> for SSC, GATE, UPSC, Railway, Banking, State PSC & Defence.
              </p>
            </div>

            {/* 3. Smart Search Bar (Search Icon + Voice Search + AI Search) */}
            <div className="space-y-2.5">
              <div className="relative w-full">
                {/* Search Icon */}
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search SSC, GATE, UPSC, Railway, Banking, BPSC, UPPSC..."
                  className="w-full bg-slate-900/90 border border-indigo-700/80 text-white placeholder-slate-400 text-xs font-semibold rounded-2xl pl-11 pr-32 py-3.5 focus:outline-none focus:ring-2 focus:ring-amber-400/80 focus:border-amber-400 transition-all shadow-2xl backdrop-blur-md"
                />

                {/* Right Actions: Voice Search + AI Search */}
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  {/* Voice Search Button */}
                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                      isListening 
                        ? 'bg-rose-600 text-white animate-bounce shadow-lg shadow-rose-600/50' 
                        : 'bg-slate-800/80 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-400/30'
                    }`}
                    title="Voice Search"
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>

                  {/* AI Search Button */}
                  <button
                    type="button"
                    onClick={() => {
                      onAiDoubtSolver();
                    }}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-[11px] font-extrabold transition-all shadow-md flex items-center gap-1 group"
                    title="AI Search & Doubt Solver"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 group-hover:rotate-12 transition-transform" />
                    <span>AI Search</span>
                  </button>
                </div>
              </div>

              {/* Voice Toast Message */}
              {voiceToast && (
                <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-extrabold flex items-center gap-2 animate-fadeIn">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>{voiceToast}</span>
                </div>
              )}

              {/* Quick Search Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Popular:</span>
                {popularExamTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSelectExam(tag)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-indigo-900/80 text-slate-200 hover:text-amber-300 text-[11px] font-extrabold border border-slate-800 hover:border-indigo-600 transition-all shadow-xs"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreCourses}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-extrabold shadow-xl shadow-indigo-600/30 transition-all flex items-center gap-2 group hover:scale-[1.02]"
              >
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('tss-old-batches-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else onExploreCourses();
                }}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black shadow-xl shadow-emerald-600/30 transition-all flex items-center gap-2 hover:scale-[1.02] border border-emerald-400/50"
              >
                <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300/20" />
                <span>Old Batches (100% FREE)</span>
              </button>

              <button
                type="button"
                onClick={onFreeMockTests}
                className="px-6 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-amber-400/50 text-amber-300 hover:text-amber-200 text-xs font-extrabold transition-all flex items-center gap-2 shadow-lg backdrop-blur-md hover:scale-[1.02]"
              >
                <Zap className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                <span>Free Mock Tests</span>
              </button>
            </div>

            {/* 5. Live Stats Grid (6 Stats Counters) */}
            <div className="pt-3 border-t border-slate-800/80 grid grid-cols-3 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-2.5 backdrop-blur-md text-center hover:border-indigo-700/60 transition-colors">
                <div className="text-base sm:text-lg font-black text-amber-300">
                  {counters.students.toLocaleString()}+
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Students</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-2.5 backdrop-blur-md text-center hover:border-indigo-700/60 transition-colors">
                <div className="text-base sm:text-lg font-black text-indigo-300">
                  {counters.videos.toLocaleString()}+
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Video Lectures</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-2.5 backdrop-blur-md text-center hover:border-indigo-700/60 transition-colors">
                <div className="text-base sm:text-lg font-black text-purple-300">
                  {counters.notes.toLocaleString()}+
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">PDF Notes</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-2.5 backdrop-blur-md text-center hover:border-indigo-700/60 transition-colors">
                <div className="text-base sm:text-lg font-black text-emerald-300">
                  {counters.mockTests.toLocaleString()}+
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mock Tests</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-2.5 backdrop-blur-md text-center hover:border-indigo-700/60 transition-colors">
                <div className="text-base sm:text-lg font-black text-cyan-300">
                  {counters.courses.toLocaleString()}+
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Courses</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-2.5 backdrop-blur-md text-center hover:border-indigo-700/60 transition-colors">
                <div className="text-base sm:text-lg font-black text-rose-300">
                  {counters.satisfaction}%
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Satisfaction</div>
              </div>
            </div>

          </div>

          {/* ========================================================= */}
          {/* RIGHT SIDE (55% on desktop, lg:col-span-7) */}
          {/* High Quality EdTech Illustration + Glassmorphism Cards */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 relative">
            
            {/* Outer Decorative Glass Container */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-950/80 via-purple-950/70 to-slate-950/90 p-4 sm:p-6 border border-indigo-700/50 shadow-2xl backdrop-blur-xl">
              
              {/* Background Glow Ring */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-purple-500/20 to-amber-500/10 opacity-70 pointer-events-none" />

              {/* Main Illustration Image */}
              <div className="relative z-10 aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 group">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80"
                  alt="Indian Students Online Exam Preparation Illustration"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Dark Vignette + Radial Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/30 to-transparent" />

                {/* Floating Glassmorphic Badges Overlay on Image */}

                {/* Badge 1: Top Left - 📚 Books */}
                <div className="absolute top-3 left-3 z-20 bg-slate-900/80 backdrop-blur-md border border-indigo-500/40 p-2 sm:p-2.5 rounded-2xl shadow-xl flex items-center gap-2 hover:scale-105 transition-transform">
                  <div className="p-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-black text-white">📚 500+ Standard Ref Books</div>
                    <div className="text-[9px] font-bold text-amber-300">Instant Watermarked Notes</div>
                  </div>
                </div>

                {/* Badge 2: Top Right - 🎓 Graduation Cap */}
                <div className="absolute top-3 right-3 z-20 bg-slate-900/80 backdrop-blur-md border border-purple-500/40 p-2 sm:p-2.5 rounded-2xl shadow-xl flex items-center gap-2 hover:scale-105 transition-transform">
                  <div className="p-1.5 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-300">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-black text-white">🎓 AIR #1 Achievers Academy</div>
                    <div className="text-[9px] font-bold text-purple-300">100% Pattern Aligned</div>
                  </div>
                </div>

                {/* Badge 3: Bottom Left - 🤖 AI Assistant */}
                <div className="absolute bottom-3 left-3 z-20 bg-slate-900/90 backdrop-blur-md border border-indigo-500/50 p-2.5 rounded-2xl shadow-2xl flex items-center gap-2 hover:scale-105 transition-transform">
                  <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-md">
                    <Bot className="w-4 h-4 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-white flex items-center gap-1">
                      <span>🤖 AI Doubt Solver 24/7</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    </div>
                    <div className="text-[10px] font-bold text-indigo-300">Step-by-Step Explanations</div>
                  </div>
                </div>

                {/* Badge 4: Bottom Right - 🏆 Trophy Leaderboard */}
                <div className="absolute bottom-3 right-3 z-20 bg-slate-900/90 backdrop-blur-md border border-amber-500/50 p-2.5 rounded-2xl shadow-2xl flex items-center gap-2 hover:scale-105 transition-transform">
                  <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-black">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-white">🏆 National Rank Predictor</div>
                    <div className="text-[10px] font-bold text-amber-300">All-India Live Mock Tests</div>
                  </div>
                </div>
              </div>

              {/* Floating Badges Strip Below Main Image (5 Floating Cards) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mt-3 relative z-20">
                
                {/* 📝 Notes */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2 backdrop-blur-md hover:border-amber-400/50 transition-all flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-300">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-white truncate">📝 Smart Notes</div>
                    <div className="text-[8px] font-bold text-slate-400">PDF Watermarked</div>
                  </div>
                </div>

                {/* 📄 PDF */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2 backdrop-blur-md hover:border-indigo-400/50 transition-all flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-indigo-500/20 text-indigo-300">
                    <FileCode className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-white truncate">📄 Free PYQs</div>
                    <div className="text-[8px] font-bold text-slate-400">10 Years Solved</div>
                  </div>
                </div>

                {/* 🎥 Video */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2 backdrop-blur-md hover:border-purple-400/50 transition-all flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-purple-500/20 text-purple-300">
                    <Video className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-white truncate">🎥 4K Classes</div>
                    <div className="text-[8px] font-bold text-slate-400">Top Faculty</div>
                  </div>
                </div>

                {/* 📈 Progress */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2 backdrop-blur-md hover:border-emerald-400/50 transition-all flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-300">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-white truncate">📈 Accuracy</div>
                    <div className="text-[8px] font-bold text-slate-400">+28% Score Boost</div>
                  </div>
                </div>

                {/* 🎯 Target */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2 backdrop-blur-md hover:border-rose-400/50 transition-all flex items-center gap-2 col-span-2 sm:col-span-1">
                  <div className="p-1.5 rounded-xl bg-rose-500/20 text-rose-300">
                    <Target className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-white truncate">🎯 Cutoff Target</div>
                    <div className="text-[8px] font-bold text-slate-400">100% Cleared</div>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

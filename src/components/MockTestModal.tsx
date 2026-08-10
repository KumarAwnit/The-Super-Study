import React, { useState, useEffect, useRef } from 'react';
import { MockTest } from '../types';
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ShieldAlert, 
  Maximize2, 
  Minimize2, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  RotateCcw, 
  Send, 
  Award, 
  BarChart2, 
  Check, 
  X, 
  Sparkles, 
  Zap, 
  AlertCircle, 
  Lock, 
  Eye,
  Pause,
  Play
} from 'lucide-react';

interface MockTestModalProps {
  test: MockTest;
  onClose: () => void;
  onCompleteTest?: (testId: string, score: number, totalMarks: number) => void;
}

// Sample question generator if test questions are empty
const generateDefaultQuestions = (testTitle: string) => [
  {
    id: 1,
    question: 'Which Fundamental Right under the Constitution of India is referred to as the "Heart and Soul of the Constitution" by Dr. B.R. Ambedkar?',
    options: [
      'Right to Equality (Article 14-18)',
      'Right to Freedom of Religion (Article 25-28)',
      'Right to Constitutional Remedies (Article 32)',
      'Right against Exploitation (Article 23-24)'
    ],
    correctAnswer: 2,
    explanation: 'Article 32 gives the right to individuals to move the Supreme Court to seek remedies when their fundamental rights are violated. Dr. Ambedkar described it as the heart and soul of the Constitution.',
    subject: 'Indian Polity'
  },
  {
    id: 2,
    question: 'A train 180 meters long travelling at a uniform speed of 54 km/hr crosses a railway platform in 20 seconds. What is the length of the platform in meters?',
    options: [
      '120 meters',
      '150 meters',
      '180 meters',
      '200 meters'
    ],
    correctAnswer: 0,
    explanation: 'Speed in m/s = 54 × (5/18) = 15 m/s. Total distance in 20s = 15 × 20 = 300m. Length of platform = 300m - 180m = 120 meters.',
    subject: 'Quantitative Aptitude'
  },
  {
    id: 3,
    question: 'In a certain code language, "CRICKET" is written as "DQJDJDU". How will "SUCCESS" be written in that same code language?',
    options: [
      'TVDDDTT',
      'TVBBDTT',
      'TVBDDTT',
      'TVBBDTR'
    ],
    correctAnswer: 1,
    explanation: 'Alternating pattern of +1, -1 applied to each letter. S+1=T, U-1=V, C-1=B, C-1=B, E-1=D, S+1=T, S+1=T -> TVBBDTT.',
    subject: 'Reasoning'
  },
  {
    id: 4,
    question: 'Which among the following elements has the highest electrical conductivity at room temperature?',
    options: [
      'Gold (Au)',
      'Silver (Ag)',
      'Copper (Cu)',
      'Aluminum (Al)'
    ],
    correctAnswer: 1,
    explanation: 'Silver (Ag) has the highest electrical conductivity of any metal at room temperature, followed closely by Copper and Gold.',
    subject: 'General Science'
  },
  {
    id: 5,
    question: 'Select the most appropriate synonym for the word "BENEVOLENT":',
    options: [
      'Compassionate & Generous',
      'Malevolent & Hostile',
      'Indifferent & Aloof',
      'Arrogant & Proud'
    ],
    correctAnswer: 0,
    explanation: 'Benevolent means well-meaning, kindly, and charitable. Synonyms include compassionate, generous, and philanthropic.',
    subject: 'English Comprehension'
  }
];

export const MockTestModal: React.FC<MockTestModalProps> = ({
  test,
  onClose,
  onCompleteTest
}) => {
  // Questions list
  const questions = (test.questions && test.questions.length > 0) 
    ? test.questions 
    : generateDefaultQuestions(test.title);

  // Time state (in seconds)
  const initialTimeSeconds = (test.timeLimitMinutes || 60) * 60;
  const [timeRemaining, setTimeRemaining] = useState<number>(initialTimeSeconds);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Test Taking State
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>({});
  const [visitedQuestions, setVisitedQuestions] = useState<Record<number, boolean>>({ 0: true });

  // Control & Exit Prevention State
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);
  const [showExitWarning, setShowExitWarning] = useState<boolean>(false);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [autoSubmittedAlert, setAutoSubmittedAlert] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Score Calculations
  const [testResult, setTestResult] = useState<{
    score: number;
    totalMarks: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
    accuracy: number;
    timeTakenSeconds: number;
    estimatedAir: number;
  } | null>(null);

  // Ref for root container
  const modalRef = useRef<HTMLDivElement>(null);

  // 1. Prevent Window Exit & Reload
  useEffect(() => {
    if (isSubmitted) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Warning: Leaving or refreshing will automatically end your live test submission!';
      return e.returnValue;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isSubmitted]);

  // 2. Anti-Cheating Tab Switch & Focus Detection
  useEffect(() => {
    if (isSubmitted) return;

    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmitted) {
        setTabSwitchCount((prev) => {
          const newCount = prev + 1;
          return newCount;
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSubmitted]);

  // 3. Countdown Timer Engine
  useEffect(() => {
    if (isSubmitted || isPaused) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSubmitted, isPaused]);

  // Auto-Submit Handler when timer hits 00:00:00
  const triggerAutoSubmit = () => {
    setAutoSubmittedAlert(true);
    calculateAndSubmit();
  };

  // Calculate final score & submit test
  const calculateAndSubmit = () => {
    let correct = 0;
    let incorrect = 0;

    questions.forEach((q, idx) => {
      const userAns = selectedAnswers[idx];
      if (userAns !== undefined) {
        if (userAns === q.correctAnswer) {
          correct += 1;
        } else {
          incorrect += 1;
        }
      }
    });

    const unattempted = questions.length - (correct + incorrect);
    // +2 for correct, -0.50 for incorrect
    const rawScore = (correct * 2) - (incorrect * 0.5);
    const finalScore = Math.max(0, parseFloat(rawScore.toFixed(2)));
    const totalMarks = questions.length * 2;
    const accuracyPct = (correct + incorrect) > 0 ? Math.round((correct / (correct + incorrect)) * 100) : 0;
    const timeSpent = initialTimeSeconds - timeRemaining;
    const estAir = Math.floor(Math.random() * 45) + 12; // Simulated Rank

    const resultObj = {
      score: finalScore,
      totalMarks,
      correctCount: correct,
      incorrectCount: incorrect,
      unattemptedCount: unattempted,
      accuracy: accuracyPct,
      timeTakenSeconds: timeSpent,
      estimatedAir: estAir
    };

    setTestResult(resultObj);
    setIsSubmitted(true);
    setShowSubmitModal(false);

    if (onCompleteTest) {
      onCompleteTest(test.id, finalScore, totalMarks);
    }
  };

  // Format seconds to HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      modalRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Navigation & Question Actions
  const handleSelectOption = (optIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
  };

  const handleClearResponse = () => {
    setSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentIdx];
      return copy;
    });
  };

  const handleMarkForReview = () => {
    setMarkedForReview((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }));
    if (currentIdx < questions.length - 1) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setVisitedQuestions((prev) => ({ ...prev, [nextIdx]: true }));
    }
  };

  const handleSaveAndNext = () => {
    if (currentIdx < questions.length - 1) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setVisitedQuestions((prev) => ({ ...prev, [nextIdx]: true }));
    }
  };

  const handleJumpQuestion = (idx: number) => {
    setCurrentIdx(idx);
    setVisitedQuestions((prev) => ({ ...prev, [idx]: true }));
  };

  // Status counts
  const answeredCount = Object.keys(selectedAnswers).length;
  const markedCount = Object.values(markedForReview).filter(Boolean).length;
  const notVisitedCount = questions.length - Object.keys(visitedQuestions).length;
  const notAnsweredCount = questions.length - answeredCount;

  // Question status color for palette button
  const getQuestionPaletteStyle = (idx: number) => {
    const isAns = selectedAnswers[idx] !== undefined;
    const isMark = markedForReview[idx];
    const isCurr = currentIdx === idx;

    let base = 'relative font-bold text-xs rounded-xl flex items-center justify-center transition-all border shadow-xs h-10 w-full ';

    if (isCurr) {
      base += 'ring-2 ring-indigo-600 ring-offset-2 scale-105 z-10 ';
    }

    if (isAns && isMark) {
      return base + 'bg-purple-600 text-white border-purple-700'; // Answered & Marked
    }
    if (isMark) {
      return base + 'bg-amber-500 text-slate-950 border-amber-600'; // Marked for review
    }
    if (isAns) {
      return base + 'bg-emerald-600 text-white border-emerald-700'; // Answered
    }
    if (visitedQuestions[idx]) {
      return base + 'bg-rose-500 text-white border-rose-600'; // Visited but not answered
    }
    return base + 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'; // Not visited
  };

  // Timer Urgency Styles
  const isUrgent = timeRemaining <= 300; // Under 5 minutes
  const isCritical = timeRemaining <= 60; // Under 1 minute

  return (
    <div ref={modalRef} className="fixed inset-0 z-50 bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden animate-fadeIn select-none">
      
      {/* 1. TOP TIMER OVERLAY NAVIGATION HEADER */}
      <header className="bg-slate-900 border-b border-slate-800 text-white px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shrink-0 shadow-lg">
        {/* Exam Info */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-md">
            <Zap className="w-5 h-5 text-amber-300 fill-amber-300/30" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black truncate max-w-xs sm:max-w-md">
              {test.title}
            </h1>
            <span className="text-[10px] text-slate-400 font-medium block">
              TCS Exam Interface • Total Questions: {questions.length} • Max Marks: {questions.length * 2}
            </span>
          </div>
        </div>

        {/* Live Countdown Timer Banner */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Pause / Resume Button */}
          {!isSubmitted && (
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700"
              title={isPaused ? "Resume Test" : "Pause Test"}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
              <span className="hidden sm:inline">{isPaused ? "Resume" : "Pause"}</span>
            </button>
          )}

          {/* TIMER BOX */}
          <div className={`px-4 py-1.5 rounded-2xl flex items-center gap-2 border transition-all shadow-inner ${
            isCritical
              ? 'bg-rose-950/90 border-rose-500 text-rose-300 animate-pulse'
              : isUrgent
              ? 'bg-amber-950/90 border-amber-500 text-amber-300'
              : 'bg-emerald-950/90 border-emerald-500 text-emerald-300'
          }`}>
            <Clock className={`w-4 h-4 ${isUrgent ? 'animate-spin' : ''}`} />
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400 block -mb-0.5">Time Left</span>
              <span className="text-base sm:text-lg font-black tracking-widest font-mono">
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors hidden sm:flex"
            title="Toggle Fullscreen Mode"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Submit Test Button */}
          {!isSubmitted ? (
            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Test</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
            >
              Close Window
            </button>
          )}
        </div>
      </header>

      {/* TAB SWITCH WARNING OVERLAY BANNER */}
      {tabSwitchCount > 0 && !isSubmitted && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-black flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-slate-950" />
            <span>Anti-Cheating Protocol: {tabSwitchCount} tab switch / window blur detected! Multiple violations may auto-submit your exam.</span>
          </div>
          <button onClick={() => setTabSwitchCount(0)} className="text-slate-950 hover:underline text-[11px] font-bold">
            Dismiss Warning
          </button>
        </div>
      )}

      {/* AUTO-SUBMITTED TIMER EXPIRED ALERT */}
      {autoSubmittedAlert && (
        <div className="bg-rose-600 text-white px-4 py-2 text-xs font-black flex items-center justify-between shrink-0 animate-bounce">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-300" />
            <span>Time Expired (00:00:00)! Your mock test has been automatically submitted and scored.</span>
          </div>
          <button onClick={() => setAutoSubmittedAlert(false)} className="text-white hover:underline text-[11px]">
            View Report
          </button>
        </div>
      )}

      {/* PAUSED TEST OVERLAY */}
      {isPaused && !isSubmitted && (
        <div className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-4 shadow-2xl text-white">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 mx-auto flex items-center justify-center font-black">
              <Pause className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-black">Mock Test Suspended / Paused</h2>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Question screen is masked to ensure test integrity. Click below to resume your countdown timer and continue answering questions.
            </p>
            <button
              onClick={() => setIsPaused(false)}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Resume Live Test</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. MAIN TEST CONTENT AREA */}
      {!isSubmitted ? (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-slate-900 text-slate-100">
          
          {/* LEFT: QUESTION & OPTIONS WORKSPACE */}
          <div className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
            
            {/* Question Header Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-indigo-600 text-white font-black text-xs">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-slate-800 text-indigo-300 font-extrabold text-xs border border-slate-700">
                  {questions[currentIdx]?.subject || 'General Studies'}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                <span>Marks: <strong className="text-emerald-400">+2.00</strong></span>
                <span>Negative: <strong className="text-rose-400">-0.50</strong></span>
              </div>
            </div>

            {/* Question Statement */}
            <div className="bg-slate-950/80 border border-slate-800 p-6 rounded-3xl space-y-3 shadow-inner">
              <p className="text-base sm:text-lg font-extrabold text-white leading-relaxed">
                {questions[currentIdx]?.question}
              </p>
            </div>

            {/* Options List */}
            <div className="space-y-3 flex-1">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                Select One Option:
              </span>

              {questions[currentIdx]?.options.map((optionText, optIdx) => {
                const isSelected = selectedAnswers[currentIdx] === optIdx;
                const optionLetters = ['A', 'B', 'C', 'D'];

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-4 group ${
                      isSelected
                        ? 'bg-indigo-950/90 border-indigo-500 text-white ring-2 ring-indigo-500/50 shadow-lg'
                        : 'bg-slate-950/50 hover:bg-slate-800/80 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs transition-colors ${
                        isSelected 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'
                      }`}>
                        {optionLetters[optIdx]}
                      </div>
                      <span className="text-sm font-bold leading-snug">{optionText}</span>
                    </div>

                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                      isSelected ? 'border-indigo-400 bg-indigo-600' : 'border-slate-700'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Question Controls Toolbar */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleClearResponse}
                  disabled={selectedAnswers[currentIdx] === undefined}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors disabled:opacity-40"
                >
                  Clear Response
                </button>

                <button
                  onClick={handleMarkForReview}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
                    markedForReview[currentIdx]
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-400'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{markedForReview[currentIdx] ? 'Unmark Review' : 'Mark for Review & Next'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleJumpQuestion(Math.max(0, currentIdx - 1))}
                  disabled={currentIdx === 0}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors disabled:opacity-40 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  onClick={handleSaveAndNext}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs shadow-md transition-all flex items-center gap-1.5"
                >
                  <span>Save & Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>

          {/* RIGHT: TCS QUESTION PALETTE DRAWER */}
          <div className="w-full lg:w-80 bg-slate-950 border-t lg:border-t-0 lg:border-l border-slate-800 p-5 flex flex-col justify-between space-y-5 shrink-0 overflow-y-auto">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-indigo-400" />
                  <span>Question Palette</span>
                </h3>
                <span className="text-[10px] text-slate-400 font-bold">{questions.length} Items</span>
              </div>

              {/* Status Counters Legend */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="w-3 h-3 rounded-md bg-emerald-600 shrink-0" />
                  <span className="text-slate-300">Answered ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="w-3 h-3 rounded-md bg-rose-500 shrink-0" />
                  <span className="text-slate-300">Not Answered ({notAnsweredCount})</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="w-3 h-3 rounded-md bg-amber-500 shrink-0" />
                  <span className="text-slate-300">Marked ({markedCount})</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="w-3 h-3 rounded-md bg-slate-800 shrink-0" />
                  <span className="text-slate-300">Not Visited ({notVisitedCount})</span>
                </div>
              </div>

              {/* Question Number Grid */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Quick Navigation:
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {questions.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleJumpQuestion(idx)}
                      className={getQuestionPaletteStyle(idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowExitWarning(true)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-400 hover:text-rose-300 text-xs font-bold transition-colors border border-slate-800"
              >
                Exit Test Window
              </button>
            </div>

          </div>

        </div>
      ) : (
        /* 3. POST-SUBMISSION DETAILED SCORE & REPORT VIEW */
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-slate-900 text-white space-y-8 max-w-5xl mx-auto w-full">
          
          {/* Header Summary Banner */}
          <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-indigo-800/60 pb-6">
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-400/40 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Test Submitted Successfully</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {test.title} Score Summary
                </h2>
                <p className="text-xs text-slate-300">
                  Instant All-India Performance Diagnostic & Comprehensive Answer Keys
                </p>
              </div>

              <div className="text-right bg-slate-950/80 px-6 py-4 rounded-2xl border border-indigo-500/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Your Final Score</span>
                <div className="text-3xl font-black text-emerald-400">
                  {testResult?.score} <span className="text-xs font-bold text-slate-400">/ {testResult?.totalMarks}</span>
                </div>
              </div>
            </div>

            {/* Grid Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Accuracy Rate</span>
                <div className="text-xl font-black text-indigo-400">{testResult?.accuracy}%</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400">Correct Answers</span>
                <div className="text-xl font-black text-emerald-400">{testResult?.correctCount}</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-rose-400">Incorrect Answers</span>
                <div className="text-xl font-black text-rose-400">{testResult?.incorrectCount}</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-400">Estimated AIR Rank</span>
                <div className="text-xl font-black text-amber-300">AIR #{testResult?.estimatedAir}</div>
              </div>
            </div>
          </div>

          {/* QUESTION-BY-QUESTION EXPLANATION SOLUTION KEYS */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-400" />
              <span>Detailed Question Solutions & Answers</span>
            </h3>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const isCorrect = userAns === q.correctAnswer;
                const isSkipped = userAns === undefined;

                return (
                  <div 
                    key={q.id || idx} 
                    className={`p-6 rounded-3xl border space-y-4 ${
                      isCorrect 
                        ? 'bg-emerald-950/20 border-emerald-500/40' 
                        : isSkipped 
                        ? 'bg-slate-900/80 border-slate-800' 
                        : 'bg-rose-950/20 border-rose-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <span className="text-xs font-black text-indigo-300">
                        Q{idx + 1}. {q.subject}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                        isCorrect 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                          : isSkipped 
                          ? 'bg-slate-800 text-slate-400' 
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                      }`}>
                        {isCorrect ? '✓ Correct (+2.0)' : isSkipped ? '• Unattempted (0.0)' : '✗ Incorrect (-0.50)'}
                      </span>
                    </div>

                    <p className="text-sm font-extrabold text-white leading-relaxed">
                      {q.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold">
                      {q.options.map((optText, oIdx) => {
                        const isCorrectOption = oIdx === q.correctAnswer;
                        const isUserChoice = oIdx === userAns;

                        return (
                          <div 
                            key={oIdx}
                            className={`p-3 rounded-xl border flex items-center justify-between ${
                              isCorrectOption 
                                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                                : isUserChoice 
                                ? 'bg-rose-950/80 border-rose-500 text-rose-200' 
                                : 'bg-slate-950/40 border-slate-800 text-slate-400'
                            }`}
                          >
                            <span>{['A', 'B', 'C', 'D'][oIdx]}. {optText}</span>
                            {isCorrectOption && <Check className="w-4 h-4 text-emerald-400" />}
                            {isUserChoice && !isCorrectOption && <X className="w-4 h-4 text-rose-400" />}
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-950 border border-indigo-500/20 text-xs space-y-1">
                      <span className="text-indigo-400 font-extrabold uppercase tracking-wider block text-[10px]">
                        Solution & Explanation:
                      </span>
                      <p className="text-slate-300 font-medium leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 text-center">
            <button
              onClick={onClose}
              className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg transition-all"
            >
              Return to Exam Portal
            </button>
          </div>

        </div>
      )}

      {/* CONFIRM SUBMISSION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center gap-3 text-indigo-400">
              <Send className="w-6 h-6" />
              <h3 className="text-lg font-black">Submit Mock Test?</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              You have answered <strong className="text-emerald-400 font-bold">{answeredCount}</strong> out of <strong className="text-white font-bold">{questions.length}</strong> questions.
              {notAnsweredCount > 0 && ` There are ${notAnsweredCount} unattempted questions.`} Are you sure you want to finalize and submit?
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
              >
                Cancel & Resume
              </button>
              <button
                onClick={calculateAndSubmit}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md transition-all"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM EXIT WARNING MODAL */}
      {showExitWarning && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 p-6 sm:p-8 rounded-3xl max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-black">Exit Live Test Window?</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Exiting now will destroy your active test session without generating an official scorecard or AIR rank. Are you sure you want to leave?
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowExitWarning(false)}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
              >
                Continue Test
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-md transition-all"
              >
                Exit Test
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

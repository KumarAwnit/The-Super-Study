import React, { useState } from 'react';
import { 
  Zap, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Award, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Clock, 
  Flame, 
  BookOpen, 
  Bookmark, 
  Share2, 
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { MockQuestion } from '../types';

export const DAILY_CURRENT_AFFAIRS_QUIZ: MockQuestion[] = [
  {
    id: 'ca_q1',
    questionText: 'What was the capital expenditure growth percentage allocated for infrastructure and railways in the Union Budget 2026?',
    options: ['8.5%', '11.1%', '14.2%', '18.0%'],
    correctOptionIndex: 1,
    explanation: 'The Union Budget 2026 announced an 11.1% boost in capital expenditure, prioritizing high-speed railway corridors, national highway expansion, and indigenous defence manufacturing.',
    subject: 'Economy & National Affairs',
    difficulty: 'Medium',
  },
  {
    id: 'ca_q2',
    questionText: 'Which ISRO launch vehicle successfully placed the new climate and weather observation satellite into Geostationary Orbit?',
    options: ['PSLV-C58', 'GSLV-F14', 'SSLV-D3', 'LVM3-M4'],
    correctOptionIndex: 1,
    explanation: 'ISRO achieved a flawless orbital insertion using the GSLV-F14 launch vehicle, placing the next-gen weather monitoring payload into geostationary orbit for cyclone tracking.',
    subject: 'Science & Technology',
    difficulty: 'Medium',
  },
  {
    id: 'ca_q3',
    questionText: 'Which international maritime naval exercise was hosted in the Indian Ocean Region featuring over 50 participant navies in 2026?',
    options: ['Exercise Malabar', 'Exercise MILAN 2026', 'Exercise VARUNA', 'Exercise SHAKTI'],
    correctOptionIndex: 1,
    explanation: 'Exercise MILAN 2026 brought together navies from over 50 friendly nations to enhance maritime security, disaster relief response, and interoperability.',
    subject: 'Defence & Bilateral Relations',
    difficulty: 'Easy',
  },
  {
    id: 'ca_q4',
    questionText: 'Which Indian state recently notified the "Kaveri South Wildlife Sanctuary" as its newest protected biodiversity zone?',
    options: ['Kerala', 'Tamil Nadu', 'Karnataka', 'Andhra Pradesh'],
    correctOptionIndex: 1,
    explanation: 'Tamil Nadu notified the Kaveri South Wildlife Sanctuary, connecting key elephant migration corridors between the Western and Eastern Ghats.',
    subject: 'Environment & Ecology',
    difficulty: 'Medium',
  },
  {
    id: 'ca_q5',
    questionText: 'Who serves as the Chief Economic Adviser (CEA) of India, responsible for presenting the Economic Survey 2026?',
    options: ['Dr. V. Anantha Nageswaran', 'Shri Arvind Subramanian', 'Smt. Nirmala Sitharaman', 'Dr. Raghuram Rajan'],
    correctOptionIndex: 0,
    explanation: 'Dr. V. Anantha Nageswaran is the Chief Economic Adviser to the Government of India, leading macroeconomic policy analysis and drafting the Economic Survey.',
    subject: 'Appointments & Governance',
    difficulty: 'Easy',
  },
];

interface DailyQuickQuizProps {
  onCompleteQuiz?: (score: number, total: number) => void;
}

export const DailyQuickQuiz: React.FC<DailyQuickQuizProps> = ({ onCompleteQuiz }) => {
  const [questions] = useState<MockQuestion[]>(DAILY_CURRENT_AFFAIRS_QUIZ);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  
  // Track selected answer index for each question: { [questionIndex]: optionIndex }
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});

  const currentQ = questions[currentIndex];
  const totalQ = questions.length;
  const isAnswered = selectedAnswers[currentIndex] !== undefined;
  const selectedIdx = selectedAnswers[currentIndex];
  const isCorrect = isAnswered && selectedIdx === currentQ.correctOptionIndex;

  // Calculate total score
  const calculateScore = () => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctOptionIndex) {
        score++;
      }
    });
    return score;
  };

  const handleSelectOption = (optIdx: number) => {
    if (isAnswered) return; // Lock option after picking
    const updated = { ...selectedAnswers, [currentIndex]: optIdx };
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < totalQ - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setShowSummary(true);
      if (onCompleteQuiz) {
        onCompleteQuiz(calculateScore(), totalQ);
      }
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  };

  const toggleBookmark = (qId: string) => {
    setBookmarked(prev => ({ ...prev, [qId]: !prev[qId] }));
  };

  const score = calculateScore();
  const percentage = Math.round((score / totalQ) * 100);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden space-y-6">
      
      {/* Decorative top header strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-200 dark:border-amber-800 inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 fill-amber-500" />
              <span>Daily Current Affairs Quiz</span>
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              <span>4-Day Streak</span>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>5-Minute Speed Test</span>
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </h2>
        </div>

        {/* Question Counter Pill */}
        {!showSummary && (
          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-700">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-xs font-black text-slate-700 dark:text-slate-200">
              Question <span className="text-indigo-600 dark:text-indigo-400">{currentIndex + 1}</span> of {totalQ}
            </span>
          </div>
        )}
      </div>

      {/* Mode 1: Active Quiz Card */}
      {!showSummary ? (
        <div className="space-y-6">
          
          {/* Progress Bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-600 to-purple-600 h-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / totalQ) * 100}%` }}
            />
          </div>

          {/* Question Box */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
            
            {/* Meta Tags & Bookmark */}
            <div className="flex items-center justify-between text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-extrabold uppercase tracking-wider text-[10px]">
                {currentQ.subject}
              </span>

              <button
                type="button"
                onClick={() => toggleBookmark(currentQ.id)}
                className={`p-1.5 rounded-lg transition-colors ${
                  bookmarked[currentQ.id]
                    ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
                title="Bookmark question"
              >
                <Bookmark className={`w-4 h-4 ${bookmarked[currentQ.id] ? 'fill-amber-500' : ''}`} />
              </button>
            </div>

            {/* Question Text */}
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
              {currentQ.questionText}
            </h3>

            {/* MCQ Options List */}
            <div className="grid grid-cols-1 gap-3 pt-2">
              {currentQ.options.map((optionText, optIdx) => {
                let btnStyle = 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800';
                
                if (isAnswered) {
                  if (optIdx === currentQ.correctOptionIndex) {
                    btnStyle = 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-black';
                  } else if (selectedIdx === optIdx && optIdx !== currentQ.correctOptionIndex) {
                    btnStyle = 'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-300 font-bold';
                  } else {
                    btnStyle = 'opacity-50 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full p-4 rounded-xl border text-left text-sm font-semibold transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                        isAnswered && optIdx === currentQ.correctOptionIndex
                          ? 'bg-emerald-600 text-white'
                          : isAnswered && selectedIdx === optIdx
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{optionText}</span>
                    </div>

                    {isAnswered && optIdx === currentQ.correctOptionIndex && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    {isAnswered && selectedIdx === optIdx && optIdx !== currentQ.correctOptionIndex && (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback Explanation Box */}
            {isAnswered && (
              <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1.5 animate-fadeIn ${
                isCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                  : 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200'
              }`}>
                <div className="flex items-center gap-2 font-black text-sm">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Sahi Jawab! (+1 Mark)</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      <span>Galat Jawab — Correct Option: {String.fromCharCode(65 + currentQ.correctOptionIndex)}</span>
                    </>
                  )}
                </div>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  <span className="font-extrabold text-slate-900 dark:text-white">Explanation: </span>
                  {currentQ.explanation}
                </p>
              </div>
            )}

          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={!isAnswered}
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-xs transition-all shadow-md flex items-center gap-1.5"
            >
              <span>{currentIndex < totalQ - 1 ? 'Next Question' : 'View Results'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      ) : (
        /* Mode 2: Quiz Score Summary View */
        <div className="space-y-6 text-center animate-fadeIn">
          
          <div className="max-w-md mx-auto bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-indigo-700 shadow-2xl space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto shadow-inner">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-black text-white">Daily Quiz Completed!</h3>
              <p className="text-xs text-indigo-200 font-semibold mt-1">Great job revising current affairs for today!</p>
            </div>

            <div className="py-4 border-y border-indigo-800/80 grid grid-cols-2 gap-4 text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Score</span>
                <span className="text-3xl font-black text-emerald-400">{score} / {totalQ}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Accuracy</span>
                <span className="text-3xl font-black text-amber-300">{percentage}%</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Re-take Quiz</span>
              </button>
            </div>
          </div>

          {/* Detailed Question Review List */}
          <div className="text-left space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Question Review & Explanations</span>
            </h4>

            <div className="space-y-3">
              {questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const wasCorrect = userAns === q.correctOptionIndex;

                return (
                  <div key={q.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2 font-bold text-slate-900 dark:text-white">
                      <span>Q{idx + 1}. {q.questionText}</span>
                      {wasCorrect ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-black shrink-0">
                          Correct (+1)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 text-[10px] font-black shrink-0">
                          Incorrect (0)
                        </span>
                      )}
                    </div>

                    <div className="text-slate-600 dark:text-slate-300 font-medium space-y-1">
                      <p><strong className="text-slate-900 dark:text-white">Correct Answer:</strong> {q.options[q.correctOptionIndex]}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed"><strong className="text-slate-800 dark:text-slate-200">Explanation:</strong> {q.explanation}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

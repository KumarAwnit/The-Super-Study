import React, { useState } from 'react';
import { AIFeatureType, AIProviderId } from '../types';
import { 
  Sparkles, 
  Bot, 
  HelpCircle, 
  FileText, 
  Layers, 
  Zap, 
  Calendar, 
  Compass, 
  CheckCircle2, 
  BarChart2, 
  GraduationCap, 
  Cpu, 
  Send, 
  RefreshCw, 
  Copy, 
  Check, 
  ShieldCheck,
  BookOpen,
  RotateCcw,
  AlertCircle
} from 'lucide-react';

interface AiAssistantSuiteProps {
  initialExamContext?: string;
  onClose?: () => void;
}

const AI_FEATURE_LIST: { id: AIFeatureType; title: string; desc: string; icon: any; category: string }[] = [
  { id: 'AI_TUTOR', title: 'AI Tutor', desc: 'Interactive concept teacher & formula guide', icon: Bot, category: 'Learning' },
  { id: 'AI_DOUBT_SOLVER', title: 'AI Doubt Solver', desc: 'Instant step-by-step problem resolution', icon: HelpCircle, category: 'Learning' },
  { id: 'AI_MOCK_TEST_GENERATOR', title: 'AI Mock Generator', desc: 'Generate custom 5-20 question test series', icon: FileText, category: 'Practice' },
  { id: 'AI_QUIZ_GENERATOR', title: 'AI Speed Quiz', desc: 'Rapid-fire quiz with timer & instant score', icon: Zap, category: 'Practice' },
  { id: 'AI_NOTES_GENERATOR', title: 'AI High-Yield Notes', desc: 'Bullet summary & formula cheat sheets', icon: BookOpen, category: 'Study Material' },
  { id: 'AI_PDF_SUMMARY', title: 'AI PDF Summarizer', desc: 'Summarize long chapters & PDF notes', icon: FileText, category: 'Study Material' },
  { id: 'AI_FLASHCARDS', title: 'AI Flashcards', desc: 'Interactive memory flipcards for retention', icon: Layers, category: 'Study Material' },
  { id: 'AI_STUDY_PLANNER', title: 'AI Study Planner', desc: 'Personalized hour-by-hour daily timetable', icon: Calendar, category: 'Strategy' },
  { id: 'AI_ROADMAP_GENERATOR', title: 'AI Exam Roadmap', desc: 'Step-by-step milestone preparation guide', icon: Compass, category: 'Strategy' },
  { id: 'AI_ANSWER_EXPLANATION', title: 'AI Answer Explainer', desc: 'Deep option analysis & trap breakdown', icon: CheckCircle2, category: 'Practice' },
  { id: 'AI_PERFORMANCE_ANALYSIS', title: 'AI Performance Report', desc: 'Diagnostic weak area score insights', icon: BarChart2, category: 'Analytics' },
  { id: 'AI_PERSONALIZED_LEARNING', title: 'AI Tailored Strategy', desc: 'Custom recommendations for target rank', icon: GraduationCap, category: 'Analytics' },
];

export const AiAssistantSuite: React.FC<AiAssistantSuiteProps> = ({
  initialExamContext = 'SSC CGL / GATE / UPSC General Studies',
  onClose,
}) => {
  const [selectedFeature, setSelectedFeature] = useState<AIFeatureType>('AI_DOUBT_SOLVER');
  const [selectedProvider, setSelectedProvider] = useState<AIProviderId | 'auto'>('auto');
  const [examContext, setExamContext] = useState(initialExamContext);
  const [promptInput, setPromptInput] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  // Flashcards state
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showQuizScore, setShowQuizScore] = useState(false);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const finalPrompt = promptInput.trim() || `Generate high-yielding ${selectedFeature.replace('AI_', '').toLowerCase()} content for ${examContext}`;

    setIsGenerating(true);
    setErrorMsg(null);
    setAiResult(null);
    setQuizAnswers({});
    setShowQuizScore(false);
    setActiveCardIndex(0);
    setIsCardFlipped(false);

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featureType: selectedFeature,
          prompt: finalPrompt,
          examContext,
          preferredProvider: selectedProvider === 'auto' ? undefined : selectedProvider,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'AI request failed');
      }

      let parsedContent = data.data.content;
      if (typeof parsedContent === 'string' && (parsedContent.startsWith('{') || parsedContent.startsWith('['))) {
        try {
          parsedContent = JSON.parse(parsedContent);
        } catch (e) {
          // keep as string
        }
      }

      setAiResult({
        ...data.data,
        parsedContent,
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Error executing AI request across providers.');
    } finally {
      setIsGenerating(false);
    }
  };

  const currentFeatureMeta = AI_FEATURE_LIST.find((f) => f.id === selectedFeature) || AI_FEATURE_LIST[0];

  const handleCopy = () => {
    if (!aiResult) return;
    const textToCopy = typeof aiResult.parsedContent === 'string' 
      ? aiResult.parsedContent 
      : JSON.stringify(aiResult.parsedContent, null, 2);
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden text-slate-900 max-w-5xl mx-auto my-4">
      
      {/* Top Header */}
      <div className="bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-md">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white">EduSphere Multi-AI Learning Suite</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-extrabold uppercase">
                6 Providers Active
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Powered by OpenAI, Google Gemini, Anthropic Claude, Grok, DeepSeek & OpenRouter
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="self-end sm:self-auto p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
          >
            ✕ Close Panel
          </button>
        )}
      </div>

      {/* Feature Navigation Grid */}
      <div className="p-4 bg-slate-50/80 border-b border-slate-200">
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {AI_FEATURE_LIST.map((feat) => {
            const Icon = feat.icon;
            const isSelected = selectedFeature === feat.id;
            return (
              <button
                key={feat.id}
                onClick={() => {
                  setSelectedFeature(feat.id);
                  setAiResult(null);
                  setErrorMsg(null);
                }}
                className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-amber-400/30'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${
                    isSelected ? 'bg-slate-800 text-amber-300' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {feat.category}
                  </span>
                </div>
                <div>
                  <div className="text-[11.5px] font-extrabold line-clamp-1">{feat.title}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Configuration & Prompt Input Form */}
      <form onSubmit={handleGenerate} className="p-6 space-y-4 bg-white">
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Target Exam Context */}
          <div>
            <label className="text-[11px] font-extrabold uppercase text-slate-600 block mb-1">
              Target Exam & Subject Context
            </label>
            <input
              type="text"
              value={examContext}
              onChange={(e) => setExamContext(e.target.value)}
              placeholder="e.g. SSC CGL Quant, GATE CSE, UPSC Polity"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* AI Provider Override Selector */}
          <div>
            <label className="text-[11px] font-extrabold uppercase text-slate-600 block mb-1">
              Select Preferred AI Engine
            </label>
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="auto">Auto (Active Default & High Availability Fallback)</option>
              <option value="gemini">Google Gemini 2.5 Flash</option>
              <option value="openai">OpenAI ChatGPT (gpt-4o-mini)</option>
              <option value="anthropic">Anthropic Claude 3.5 Sonnet</option>
              <option value="xai">Grok API (xAI)</option>
              <option value="deepseek">DeepSeek AI Chat V3</option>
              <option value="openrouter">OpenRouter Gateway</option>
            </select>
          </div>

          {/* Feature Badge info */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-2.5 flex items-center gap-2.5">
            <currentFeatureMeta.icon className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <div className="text-xs font-extrabold text-amber-950">{currentFeatureMeta.title}</div>
              <div className="text-[10.5px] text-amber-900 font-medium leading-tight">{currentFeatureMeta.desc}</div>
            </div>
          </div>

        </div>

        {/* Prompt Input Box */}
        <div>
          <label className="text-[11px] font-extrabold uppercase text-slate-600 block mb-1">
            Prompt / Doubt Question / Topic Description
          </label>
          <div className="relative">
            <textarea
              rows={3}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={`Type your prompt or question here (e.g. "${
                selectedFeature === 'AI_DOUBT_SOLVER'
                  ? 'How to find remainder of 7^99 divided by 24?'
                  : selectedFeature === 'AI_MOCK_TEST_GENERATOR'
                  ? 'Create 5 geometry questions on circle tangent properties'
                  : selectedFeature === 'AI_STUDY_PLANNER'
                  ? 'Plan 30 days timetable for SSC CGL Tier 2'
                  : 'Explain core concepts with short tricks and formulas'
              }")`}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <button
              type="submit"
              disabled={isGenerating}
              className="absolute bottom-3 right-3 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Execute {currentFeatureMeta.title}</span>
                </>
              )}
            </button>
          </div>
        </div>

      </form>

      {/* Error Message Alert */}
      {errorMsg && (
        <div className="mx-6 mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-xs text-rose-900 font-bold">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* AI Output Results Area */}
      {aiResult && (
        <div className="p-6 border-t border-slate-200 bg-slate-50/50 space-y-5 animate-fadeIn">
          
          {/* Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-900 text-white rounded-2xl text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-extrabold text-amber-300 uppercase">
                Generated via {aiResult.providerName}
              </span>
              {aiResult.isFallbackUsed && (
                <span className="px-2 py-0.5 rounded bg-amber-500/30 text-amber-300 text-[10px] font-bold">
                  Fallback Route
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-slate-300 text-[11px] font-mono">
              <span>Latency: {aiResult.latencyMs}ms</span>
              <span>Tokens: {aiResult.tokensUsed}</span>
              <button
                onClick={handleCopy}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-sans text-xs font-bold flex items-center gap-1 transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Response'}</span>
              </button>
            </div>
          </div>

          {/* Render Type 1: Structured Text / Markdown (Tutor, Notes, Roadmap, Explanation, Performance) */}
          {typeof aiResult.parsedContent === 'string' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs text-xs sm:text-sm text-slate-800 font-normal leading-relaxed whitespace-pre-line space-y-3">
              {aiResult.parsedContent}
            </div>
          )}

          {/* Render Type 2: Interactive Mock Questions & Quiz */}
          {(selectedFeature === 'AI_MOCK_TEST_GENERATOR' || selectedFeature === 'AI_QUIZ_GENERATOR') && 
           typeof aiResult.parsedContent === 'object' && 
           aiResult.parsedContent?.questions && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {aiResult.parsedContent.title || 'AI Generated Speed Practice Set'}
                </h3>
                {showQuizScore && (
                  <div className="px-3 py-1 bg-emerald-100 text-emerald-900 rounded-xl text-xs font-black">
                    Score: {Object.entries(quizAnswers).filter(([idx, ans]) => ans === aiResult.parsedContent.questions[Number(idx)].correctOptionIndex).length} / {aiResult.parsedContent.questions.length} Correct
                  </div>
                )}
              </div>

              {aiResult.parsedContent.questions.map((q: any, qIdx: number) => {
                const userAns = quizAnswers[qIdx];
                const isSelected = userAns !== undefined;

                return (
                  <div key={q.id || qIdx} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
                    <div className="flex items-start gap-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-900 font-extrabold text-xs flex items-center justify-center shrink-0">
                        Q{qIdx + 1}
                      </span>
                      <p className="text-xs sm:text-sm font-extrabold text-slate-900">{q.questionText}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {q.options.map((opt: string, optIdx: number) => {
                        const isCorrect = optIdx === q.correctOptionIndex;
                        const isUserChoice = userAns === optIdx;

                        let style = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';
                        if (showQuizScore) {
                          if (isCorrect) style = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                          else if (isUserChoice) style = 'bg-rose-50 border-rose-400 text-rose-900 font-bold';
                        } else if (isUserChoice) {
                          style = 'bg-slate-900 border-slate-900 text-white font-bold';
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx })}
                            className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${style}`}
                          >
                            <span>{opt}</span>
                            {showQuizScore && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {showQuizScore && q.explanation && (
                      <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs text-indigo-950 space-y-1">
                        <div className="font-extrabold flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> AI Explanation:
                        </div>
                        <p>{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {!showQuizScore && (
                <button
                  onClick={() => setShowQuizScore(true)}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all"
                >
                  Submit Practice Test & Reveal AI Explanations
                </button>
              )}
            </div>
          )}

          {/* Render Type 3: Interactive Flashcards Flip Gallery */}
          {selectedFeature === 'AI_FLASHCARDS' && Array.isArray(aiResult.parsedContent) && (
            <div className="space-y-4 text-center">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-600">
                <span>Card {activeCardIndex + 1} of {aiResult.parsedContent.length}</span>
                <span>Click card to flip Question / Answer</span>
              </div>

              {/* Flashcard Box */}
              <div
                onClick={() => setIsCardFlipped(!isCardFlipped)}
                className="bg-white border-2 border-amber-300 rounded-3xl p-8 min-h-[180px] flex flex-col items-center justify-center cursor-pointer shadow-md hover:shadow-lg transition-all"
              >
                <div className="text-[10px] font-extrabold text-amber-700 uppercase tracking-widest mb-2">
                  {isCardFlipped ? 'ANSWER REVEALED' : 'QUESTION'}
                </div>
                <div className="text-sm sm:text-base font-extrabold text-slate-900 max-w-lg">
                  {isCardFlipped
                    ? aiResult.parsedContent[activeCardIndex]?.answer
                    : aiResult.parsedContent[activeCardIndex]?.question}
                </div>
                <div className="mt-4 text-xs text-slate-400 font-bold flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Flip Card
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  disabled={activeCardIndex === 0}
                  onClick={() => {
                    setActiveCardIndex(activeCardIndex - 1);
                    setIsCardFlipped(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold disabled:opacity-40"
                >
                  ← Previous Card
                </button>
                <button
                  disabled={activeCardIndex === aiResult.parsedContent.length - 1}
                  onClick={() => {
                    setActiveCardIndex(activeCardIndex + 1);
                    setIsCardFlipped(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40"
                >
                  Next Card →
                </button>
              </div>
            </div>
          )}

          {/* Render Type 4: Interactive Study Planner / Schedule */}
          {(selectedFeature === 'AI_STUDY_PLANNER' || selectedFeature === 'AI_ROADMAP_GENERATOR') &&
           typeof aiResult.parsedContent === 'object' &&
           aiResult.parsedContent?.schedule && (
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">
                {aiResult.parsedContent.title || 'AI Personalized Strategy Timeline'}
              </h3>
              <div className="space-y-2">
                {aiResult.parsedContent.schedule.map((item: any) => (
                  <div key={item.dayNumber} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-xs font-black">
                          Day {item.dayNumber}
                        </span>
                        <h4 className="text-xs font-extrabold text-slate-900">{item.title}</h4>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500">{item.targetDurationMinutes} Minutes</span>
                    </div>

                    <ul className="list-disc list-inside text-xs text-slate-600 space-y-1 font-medium pl-1">
                      {item.tasks.map((task: string, tIdx: number) => (
                        <li key={tIdx}>{task}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

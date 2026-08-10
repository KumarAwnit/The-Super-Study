import React, { useState } from 'react';
import { Course, ValidityType } from '../types';
import { 
  X, 
  Star, 
  CheckCircle, 
  PlayCircle, 
  FileText, 
  ShieldCheck, 
  Lock, 
  Award, 
  Calendar, 
  Clock, 
  UserCheck, 
  Check, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface CourseDetailModalProps {
  course: Course | null;
  onClose: () => void;
  onEnrollNow: (course: Course, selectedValidity: ValidityType) => void;
  isEnrolled: boolean;
  onOpenLibrary: () => void;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({
  course,
  onClose,
  onEnrollNow,
  isEnrolled,
  onOpenLibrary,
}) => {
  if (!course) return null;

  const [selectedValidity, setSelectedValidity] = useState<ValidityType>('LIFETIME');
  const [activeTab, setActiveTab] = useState<'curriculum' | 'notes' | 'validity'>('curriculum');

  const selectedOpt = course.validityOptions.find((v) => v.type === selectedValidity) || course.validityOptions[0];

  let totalLessons = 0;
  let totalSecs = 0;
  course.modules.forEach((m) => {
    totalLessons += m.lessons.length;
    m.lessons.forEach((l) => (totalSecs += l.durationSeconds));
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-white border border-slate-200 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col text-slate-900">
        
        {/* Modal Header */}
        <div className="relative bg-slate-900 text-white p-6 sm:p-8 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {course.category}
              </span>
              <span className="text-xs text-slate-300 font-semibold">{course.level} Level</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">{course.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl font-normal">{course.subtitle}</p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                <PlayCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Lessons</div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">{totalLessons} Lectures</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-100 text-cyan-700">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">PDF Notes</div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">{course.pdfResources.length} Downloads</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Validity</div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">Lifetime / Term</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Certificate</div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">Included</div>
              </div>
            </div>
          </div>

          {/* Instructor Block */}
          <div className="flex items-center gap-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
            <img
              src={course.instructor.avatar}
              alt={course.instructor.name}
              className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-500/20"
            />
            <div>
              <div className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider">Course Instructor</div>
              <div className="text-base font-extrabold text-slate-900">{course.instructor.name}</div>
              <div className="text-xs text-slate-500">{course.instructor.title}</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-slate-200 flex gap-6 text-xs sm:text-sm font-bold">
            <button
              onClick={() => setActiveTab('curriculum')}
              className={`pb-3 transition-colors relative ${
                activeTab === 'curriculum'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 font-extrabold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Curriculum Modules ({course.modules.length})
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`pb-3 transition-colors relative ${
                activeTab === 'notes'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 font-extrabold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              PDF Notes & Materials ({course.pdfResources.length})
            </button>

            <button
              onClick={() => setActiveTab('validity')}
              className={`pb-3 transition-colors relative ${
                activeTab === 'validity'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 font-extrabold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Course Validity Options
            </button>
          </div>

          {/* Tab 1: Curriculum */}
          {activeTab === 'curriculum' && (
            <div className="space-y-4">
              {course.modules.map((mod) => (
                <div key={mod.id} className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="p-4 bg-slate-100/80 border-b border-slate-200 font-extrabold text-xs sm:text-sm text-slate-900 flex items-center justify-between">
                    <span>{mod.title}</span>
                    <span className="text-xs font-bold text-slate-500">{mod.lessons.length} Videos</span>
                  </div>
                  <div className="divide-y divide-slate-200/80">
                    {mod.lessons.map((lesson) => (
                      <div key={lesson.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-white transition-colors">
                        <div className="flex items-center gap-3">
                          <PlayCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                          <div>
                            <div className="font-bold text-slate-900">{lesson.title}</div>
                            <div className="text-slate-500 line-clamp-1 text-[11px]">{lesson.description}</div>
                          </div>
                        </div>
                        <div className="text-slate-500 font-mono text-[11px] shrink-0 font-bold">
                          {Math.floor(lesson.durationSeconds / 60)}m {lesson.durationSeconds % 60}s
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: PDF Notes */}
          {activeTab === 'notes' && (
            <div className="space-y-3">
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl text-xs text-indigo-900 font-medium flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>All PDF downloads are watermarked with the student's name, ID, and transaction security signature.</span>
              </div>
              {course.pdfResources.map((pdf) => (
                <div key={pdf.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-rose-100 text-rose-700">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">{pdf.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 font-normal">{pdf.description}</p>
                      <div className="text-[11px] text-slate-400 font-bold mt-1 flex items-center gap-3">
                        <span>{pdf.pageCount} pages</span>
                        <span>•</span>
                        <span>{(pdf.fileSizeBytes / 1000000).toFixed(1)} MB</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs">
                    Included
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Validity Options */}
          {activeTab === 'validity' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Choose a validity option that fits your learning pace. Course access remains active for the full selected term with unlimited re-watches and PDF downloads.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {course.validityOptions.map((opt) => (
                  <div
                    key={opt.type}
                    onClick={() => setSelectedValidity(opt.type)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      selectedValidity === opt.type
                        ? 'bg-indigo-50/80 border-indigo-600 text-slate-900 shadow-xs ring-2 ring-indigo-600/20'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">{opt.type.replace('_', ' ')}</span>
                      {selectedValidity === opt.type && (
                        <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 mb-1">₹{opt.price.toLocaleString('en-IN')}</div>
                    <div className="text-xs font-bold text-slate-800">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 mt-2 font-normal">
                      {opt.durationDays ? `Valid for ${opt.durationDays} days from purchase date` : 'Never expires. Permanent student library access'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer with Enrollment Action */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block">Selected Plan</span>
            <div className="text-sm sm:text-base font-extrabold text-indigo-700">
              {selectedOpt.label} — <span className="text-slate-900">₹{selectedOpt.price.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {isEnrolled ? (
            <button
              onClick={onOpenLibrary}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200 transition-all flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Already Enrolled • Go to My Courses</span>
            </button>
          ) : (
            <button
              onClick={() => onEnrollNow(course, selectedValidity)}
              className="px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-all flex items-center gap-2"
            >
              <span>Enroll Now for ₹{selectedOpt.price.toLocaleString('en-IN')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

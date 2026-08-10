import React from 'react';
import { Course, Enrollment } from '../types';
import { 
  Star, 
  Clock, 
  FileText, 
  Video, 
  Award, 
  CheckCircle, 
  Heart, 
  ArrowRight,
  ShieldCheck,
  Users,
  Globe,
  Eye
} from 'lucide-react';

interface CourseCardProps {
  course: Course;
  enrollment?: Enrollment;
  isWishlisted: boolean;
  onSelectCourse: (course: Course) => void;
  onEnrollClick: (course: Course) => void;
  onToggleWishlist: (courseId: string) => void;
  onOpenLibrary: () => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  enrollment,
  isWishlisted,
  onSelectCourse,
  onEnrollClick,
  onToggleWishlist,
  onOpenLibrary,
}) => {
  const isEnrolled = enrollment && enrollment.status === 'ACTIVE';

  // Total lessons count and total video duration
  let totalLessons = 0;
  let totalDurationSec = 0;
  course.modules.forEach((mod) => {
    totalLessons += mod.lessons.length;
    mod.lessons.forEach((l) => (totalDurationSec += l.durationSeconds));
  });

  const durationHours = (totalDurationSec / 3600).toFixed(1);
  const lowestPrice = Math.min(...course.validityOptions.map((v) => v.price));
  const studentCount = course.totalStudents || (course.totalReviews * 3.2).toFixed(0);
  const courseLang = course.language || 'Hinglish';

  return (
    <div className="group bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 rounded-3xl overflow-hidden hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 transition-all duration-300 flex flex-col h-full">
      
      {/* Course Cover Image & Badges */}
      <div className="relative aspect-video overflow-hidden bg-slate-950 cursor-pointer" onClick={() => onSelectCourse(course)}>
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-70" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          {course.isOldBatchFree || lowestPrice === 0 ? (
            <span className="px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-400 shadow-md flex items-center gap-1.5 animate-pulse">
              <span>🎁 100% FREE OLD BATCH</span>
            </span>
          ) : (
            <span className="px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-xs">
              {course.category}
            </span>
          )}
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(course.id);
            }}
            className="pointer-events-auto p-2 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-600 dark:text-slate-300 hover:text-rose-500 border border-slate-200 dark:border-slate-700 shadow-xs transition-all hover:scale-110"
            title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'text-rose-500 fill-rose-500' : ''}`} />
          </button>
        </div>

        {/* Bottom Level & Rating Tags */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-300 font-extrabold bg-amber-50/95 dark:bg-amber-950/90 border border-amber-200/90 dark:border-amber-800/80 px-2.5 py-0.5 rounded-lg backdrop-blur-md shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{course.rating}</span>
            <span className="opacity-70 font-normal">({course.totalReviews})</span>
          </div>

          <div className="flex items-center gap-2 text-[10.5px] font-bold">
            <span className="text-emerald-900 dark:text-emerald-300 bg-emerald-50/95 dark:bg-emerald-950/90 border border-emerald-200/90 dark:border-emerald-800/80 px-2 py-0.5 rounded-lg backdrop-blur-md shadow-xs flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>{Number(studentCount).toLocaleString('en-IN')} Enrolled</span>
            </span>
          </div>
        </div>
      </div>

      {/* Course Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Instructor line & Language Tag */}
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <img
                src={course.instructor.avatar}
                alt={course.instructor.name}
                className="w-6 h-6 rounded-full object-cover ring-2 ring-indigo-500/20"
                loading="lazy"
              />
              <span className="text-xs text-slate-600 dark:text-slate-300 font-bold">{course.instructor.name}</span>
            </div>

            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md flex items-center gap-1">
              <Globe className="w-3 h-3 text-indigo-500" />
              <span>{courseLang}</span>
            </span>
          </div>

          <h3 
            onClick={() => onSelectCourse(course)}
            className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors cursor-pointer line-clamp-2 leading-snug"
          >
            {course.title}
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed font-normal">
            {course.subtitle}
          </p>

          {/* Asset Feature Indicators */}
          <div className="grid grid-cols-2 gap-2 my-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
              <Video className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="truncate">{totalLessons} Videos ({durationHours}h)</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
              <FileText className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span className="truncate">{course.pdfResources.length} PDF Notes</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
              <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="truncate">Certificate</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span className="truncate">Watermarked</span>
            </div>
          </div>
        </div>

        {/* Price & Action Button */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider block">
              {lowestPrice === 0 ? 'TSS Free Access' : 'Starts at'}
            </span>
            {lowestPrice === 0 ? (
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">FREE (₹0)</span>
                <span className="text-xs text-slate-400 line-through">₹99</span>
              </div>
            ) : (
              <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                ₹{lowestPrice.toLocaleString('en-IN')}
              </div>
            )}
          </div>

          {isEnrolled ? (
            <button
              onClick={onOpenLibrary}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-all flex items-center gap-1.5 shadow-xs"
            >
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Enrolled • Library</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onSelectCourse(course)}
                className="px-2.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1"
                title="Preview Course Details"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>Preview</span>
              </button>

              <button
                onClick={() => onEnrollClick(course)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold text-white shadow-xs transition-all flex items-center gap-1 group/btn ${
                  lowestPrice === 0 
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20' 
                    : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20'
                }`}
              >
                <span>{lowestPrice === 0 ? 'Get Free Access' : 'Enroll Now'}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

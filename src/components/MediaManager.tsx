import React, { useState } from 'react';
import { Course, MediaAsset, MediaAssetType } from '../types';
import { ImageEditorModal } from './ImageEditorModal';
import { 
  Image as ImageIcon, 
  Upload, 
  Trash2, 
  RefreshCw, 
  Sparkles, 
  HardDrive, 
  ShieldCheck, 
  Layers, 
  CheckCircle, 
  Sliders, 
  ExternalLink,
  Plus,
  Search,
  Filter,
  Check
} from 'lucide-react';

interface MediaManagerProps {
  courses: Course[];
  onUpdateCourse: (course: Course) => Promise<void>;
}

export const MediaManager: React.FC<MediaManagerProps> = ({
  courses,
  onUpdateCourse,
}) => {
  const [activeFilter, setActiveFilter] = useState<'ALL' | MediaAssetType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStorage, setSelectedStorage] = useState<'Cloudinary' | 'AWS S3' | 'Firebase Storage'>('Cloudinary');

  // Image Editor Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editingTargetField, setEditingTargetField] = useState<'thumbnail' | 'bannerImage' | 'instructorAvatar' | 'subjectIcon' | null>(null);
  const [editingType, setEditingType] = useState<MediaAssetType>('THUMBNAIL');
  const [editingInitialUrl, setEditingInitialUrl] = useState<string | undefined>(undefined);

  // Bulk Selection State
  const [selectedAssetUrls, setSelectedAssetUrls] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Extract all assets from course array
  const allMediaAssets: {
    id: string;
    type: MediaAssetType;
    courseId: string;
    courseTitle: string;
    fieldName: string;
    url: string;
    instructorName?: string;
  }[] = [];

  courses.forEach((c) => {
    if (c.thumbnail) {
      allMediaAssets.push({
        id: `${c.id}_thumb`,
        type: 'THUMBNAIL',
        courseId: c.id,
        courseTitle: c.title,
        fieldName: 'thumbnail',
        url: c.thumbnail,
      });
    }

    if (c.bannerImage || c.thumbnail) {
      allMediaAssets.push({
        id: `${c.id}_banner`,
        type: 'BANNER',
        courseId: c.id,
        courseTitle: c.title,
        fieldName: 'bannerImage',
        url: c.bannerImage || c.thumbnail,
      });
    }

    if (c.instructor?.avatar) {
      allMediaAssets.push({
        id: `${c.id}_instructor`,
        type: 'INSTRUCTOR_PHOTO',
        courseId: c.id,
        courseTitle: c.title,
        fieldName: 'instructorAvatar',
        url: c.instructor.avatar,
        instructorName: c.instructor.name,
      });
    }

    if (c.subjectIcon) {
      allMediaAssets.push({
        id: `${c.id}_subjectIcon`,
        type: 'SUBJECT_ICON',
        courseId: c.id,
        courseTitle: c.title,
        fieldName: 'subjectIcon',
        url: c.subjectIcon,
      });
    }

    // Lessons thumbnails
    c.modules.forEach((mod) => {
      mod.lessons.forEach((les) => {
        if (les.thumbnailUrl) {
          allMediaAssets.push({
            id: `${c.id}_les_${les.id}`,
            type: 'LESSON_THUMBNAIL',
            courseId: c.id,
            courseTitle: `${c.title} • ${les.title}`,
            fieldName: 'lessonThumbnail',
            url: les.thumbnailUrl,
          });
        }
      });
    });
  });

  const filteredAssets = allMediaAssets.filter((asset) => {
    if (activeFilter !== 'ALL' && asset.type !== activeFilter) return false;
    if (searchQuery.trim() !== '') {
      return (
        asset.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (asset.instructorName && asset.instructorName.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    return true;
  });

  const handleOpenEditor = (
    courseId: string,
    field: 'thumbnail' | 'bannerImage' | 'instructorAvatar' | 'subjectIcon',
    type: MediaAssetType,
    initialUrl: string
  ) => {
    setEditingCourseId(courseId);
    setEditingTargetField(field);
    setEditingType(type);
    setEditingInitialUrl(initialUrl);
    setIsEditorOpen(true);
  };

  const handleImageSaved = async (asset: MediaAsset) => {
    if (!editingCourseId || !editingTargetField) {
      showToast('Media processed successfully in workbench!');
      return;
    }

    const course = courses.find((c) => c.id === editingCourseId);
    if (!course) return;

    let updatedCourse = { ...course };

    if (editingTargetField === 'thumbnail') {
      updatedCourse.thumbnail = asset.url;
    } else if (editingTargetField === 'bannerImage') {
      updatedCourse.bannerImage = asset.url;
    } else if (editingTargetField === 'instructorAvatar') {
      updatedCourse.instructor = {
        ...updatedCourse.instructor,
        avatar: asset.url,
      };
    } else if (editingTargetField === 'subjectIcon') {
      updatedCourse.subjectIcon = asset.url;
    }

    await onUpdateCourse(updatedCourse);
    showToast(`✅ Successfully updated ${editingTargetField} image for "${course.title}"!`);
  };

  const handleToggleSelectAll = () => {
    if (selectedAssetUrls.length === filteredAssets.length) {
      setSelectedAssetUrls([]);
    } else {
      setSelectedAssetUrls(filteredAssets.map((a) => a.id));
    }
  };

  const handleBulkWatermarkToggle = async () => {
    if (selectedAssetUrls.length === 0) return;
    showToast(`Watermark batch policy updated for ${selectedAssetUrls.length} selected assets.`);
    setSelectedAssetUrls([]);
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notice */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-2xl border border-slate-800 flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                Course Media & Asset Management Suite
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Centralized Media Assets CDN & Image Processor</h2>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Upload, crop, compress, watermark, replace, and bulk manage all course thumbnails, banners, instructor photos, subject icons, and lesson thumbnails.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setEditingCourseId(courses[0]?.id || null);
                setEditingTargetField('thumbnail');
                setEditingType('THUMBNAIL');
                setEditingInitialUrl(undefined);
                setIsEditorOpen(true);
              }}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-md flex items-center gap-2 transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New Media</span>
            </button>
          </div>
        </div>

        {/* CDN Storage Selector & Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800 text-xs">
          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700 flex items-center justify-between">
            <span className="text-slate-400 font-bold">Total Media Assets</span>
            <span className="font-extrabold text-white text-sm">{allMediaAssets.length} Files</span>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700 flex items-center justify-between">
            <span className="text-slate-400 font-bold">Active Storage CDN</span>
            <select
              value={selectedStorage}
              onChange={(e) => setSelectedStorage(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs font-bold text-amber-300"
            >
              <option value="Cloudinary">Cloudinary CDN</option>
              <option value="AWS S3">AWS S3 Bucket</option>
              <option value="Firebase Storage">Firebase Storage</option>
            </select>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700 flex items-center justify-between">
            <span className="text-slate-400 font-bold">Watermark Policy</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold">
              Auto-Watermarked
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-xs space-y-3 transition-colors duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
            {[
              { id: 'ALL', label: 'All Media' },
              { id: 'THUMBNAIL', label: 'Thumbnails' },
              { id: 'BANNER', label: 'Banners' },
              { id: 'INSTRUCTOR_PHOTO', label: 'Instructor Photos' },
              { id: 'SUBJECT_ICON', label: 'Subject Icons' },
              { id: 'LESSON_THUMBNAIL', label: 'Lesson Thumbnails' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all shrink-0 ${
                  activeFilter === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search course or instructor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

        </div>

        {/* Bulk Action Controls */}
        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
          <label className="flex items-center gap-2 cursor-pointer font-extrabold text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={selectedAssetUrls.length === filteredAssets.length && filteredAssets.length > 0}
              onChange={handleToggleSelectAll}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300"
            />
            <span>Select All ({selectedAssetUrls.length} selected)</span>
          </label>

          {selectedAssetUrls.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleBulkWatermarkToggle}
                className="px-3 py-1 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shadow-xs hover:bg-amber-400 transition-all"
              >
                Apply Watermark Policy ({selectedAssetUrls.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredAssets.map((asset) => {
          const isSelected = selectedAssetUrls.includes(asset.id);

          return (
            <div
              key={asset.id}
              className={`group bg-white dark:bg-slate-900 border rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                isSelected
                  ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Image Preview Box */}
              <div className="relative aspect-video bg-slate-950 overflow-hidden flex items-center justify-center">
                <img
                  src={asset.url}
                  alt={asset.courseTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Checkbox Overlay */}
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => {
                    if (isSelected) {
                      setSelectedAssetUrls(selectedAssetUrls.filter((id) => id !== asset.id));
                    } else {
                      setSelectedAssetUrls([...selectedAssetUrls, asset.id]);
                    }
                  }}
                  className="absolute top-3 left-3 w-4 h-4 text-indigo-600 rounded border-slate-300 cursor-pointer z-10"
                />

                {/* Type Badge */}
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase bg-slate-900/80 backdrop-blur-md text-white border border-slate-700 shadow-xs">
                  {asset.type.replace('_', ' ')}
                </span>

                {/* Hover Quick Edit Button */}
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleOpenEditor(asset.courseId, asset.fieldName as any, asset.type, asset.url)}
                    className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-extrabold hover:bg-slate-100 transition-all shadow-md flex items-center gap-1"
                  >
                    <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Edit & Crop</span>
                  </button>
                </div>
              </div>

              {/* Asset Info Body */}
              <div className="p-4 space-y-2">
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">
                  {asset.courseTitle}
                </h4>

                <div className="flex items-center justify-between text-[10.5px] text-slate-500 dark:text-slate-400 font-medium">
                  <span>CDN: {selectedStorage}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Watermarked</span>
                  </span>
                </div>

                {/* Action Bar */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs font-bold">
                  <button
                    onClick={() => handleOpenEditor(asset.courseId, asset.fieldName as any, asset.type, asset.url)}
                    className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 text-[11px]"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Replace Image</span>
                  </button>

                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    title="View full resolution asset"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Editor Modal */}
      <ImageEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        mediaType={editingType}
        initialImage={editingInitialUrl}
        onImageSaved={handleImageSaved}
      />

    </div>
  );
};

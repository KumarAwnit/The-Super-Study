import React, { useState, useRef, useEffect } from 'react';
import { MediaAssetType, MediaAsset } from '../types';
import { 
  X, 
  Upload, 
  RotateCw, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Sliders, 
  Check, 
  Sparkles, 
  Image as ImageIcon, 
  ShieldCheck, 
  HardDrive, 
  Maximize2,
  Trash2,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

interface ImageEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaType?: MediaAssetType;
  initialImage?: string;
  onImageSaved: (asset: MediaAsset) => void;
}

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  isOpen,
  onClose,
  mediaType = 'THUMBNAIL',
  initialImage,
  onImageSaved,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(initialImage || null);
  const [assetTitle, setAssetTitle] = useState('Course Promotional Media');
  const [storageProvider, setStorageProvider] = useState<'Cloudinary' | 'AWS S3' | 'Firebase Storage'>('Cloudinary');
  const [currentType, setCurrentType] = useState<MediaAssetType>(mediaType);

  // Editor transformation controls
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [quality, setQuality] = useState(0.85); // 85% compression
  const [outputFormat, setOutputFormat] = useState<'webp' | 'jpeg' | 'png'>('webp');
  const [applyWatermark, setApplyWatermark] = useState(true);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '1920:600' | '1:1' | 'FREE'>('16:9');

  // Drag & drop state
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Recommended size guidance map
  const recommendedSizes: Record<MediaAssetType, { w: number; h: number; ratio: '16:9' | '1920:600' | '1:1' | 'FREE'; label: string }> = {
    THUMBNAIL: { w: 1280, h: 720, ratio: '16:9', label: 'Recommended: 1280 × 720 px (16:9)' },
    BANNER: { w: 1920, h: 600, ratio: '1920:600', label: 'Recommended: 1920 × 600 px (3.2:1)' },
    INSTRUCTOR_PHOTO: { w: 500, h: 500, ratio: '1:1', label: 'Recommended: 500 × 500 px (1:1 Square)' },
    COVER: { w: 1280, h: 720, ratio: '16:9', label: 'Recommended: 1280 × 720 px (16:9)' },
    SUBJECT_ICON: { w: 256, h: 256, ratio: '1:1', label: 'Recommended: 256 × 256 px (1:1)' },
    CATEGORY_ICON: { w: 256, h: 256, ratio: '1:1', label: 'Recommended: 256 × 256 px (1:1)' },
    CHAPTER_THUMBNAIL: { w: 800, h: 450, ratio: '16:9', label: 'Recommended: 800 × 450 px (16:9)' },
    LESSON_THUMBNAIL: { w: 800, h: 450, ratio: '16:9', label: 'Recommended: 800 × 450 px (16:9)' },
  };

  useEffect(() => {
    if (mediaType) {
      setCurrentType(mediaType);
      setAspectRatio(recommendedSizes[mediaType].ratio);
    }
  }, [mediaType]);

  useEffect(() => {
    if (initialImage) {
      setImageSrc(initialImage);
    }
  }, [initialImage]);

  if (!isOpen) return null;

  // File Validation Handler (Max 10MB, Supported formats)
  const processFile = (file: File) => {
    setErrorMsg(null);

    // Validate size (10 MB = 10 * 1024 * 1024 bytes)
    const MAX_SIZE_BYTES = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg(`File size exceeds maximum allowed limit of 10 MB (Selected: ${(file.size / (1024 * 1024)).toFixed(2)} MB). Please select a compressed file.`);
      return;
    }

    // Validate format
    const validFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!validFormats.includes(file.type)) {
      setErrorMsg('Invalid image format! Only JPG, JPEG, PNG, WEBP, and SVG formats are supported.');
      return;
    }

    setSelectedFile(file);
    setAssetTitle(file.name.replace(/\.[^/.]+$/, ""));

    const reader = new FileReader();
    reader.onload = (e) => {
      setImageSrc(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Re-render Canvas with Crop / Rotation / Watermark / Compression
  const renderProcessedCanvas = (): Promise<{ dataUrl: string; width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      if (!imageSrc) return reject('No image loaded');

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const targetSpec = recommendedSizes[currentType];
        let targetWidth = targetSpec.w;
        let targetHeight = targetSpec.h;

        if (aspectRatio === '1:1') {
          targetHeight = targetWidth;
        } else if (aspectRatio === 'FREE') {
          targetWidth = img.width;
          targetHeight = img.height;
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');

        if (!ctx) return reject('Canvas context failure');

        // Background fill
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetWidth, targetHeight);

        // Save state for transformations
        ctx.save();
        ctx.translate(targetWidth / 2, targetHeight / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(zoom, zoom);

        // Calculate aspect fill crop
        const imgRatio = img.width / img.height;
        const targetRatio = targetWidth / targetHeight;
        let drawWidth = targetWidth;
        let drawHeight = targetHeight;

        if (imgRatio > targetRatio) {
          drawWidth = targetHeight * imgRatio;
        } else {
          drawHeight = targetWidth / imgRatio;
        }

        ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
        ctx.restore();

        // Apply Semi-transparent Watermark overlay if enabled
        if (applyWatermark) {
          ctx.save();
          ctx.globalAlpha = 0.22;
          ctx.translate(targetWidth / 2, targetHeight / 2);
          ctx.rotate((-25 * Math.PI) / 180);
          ctx.font = `bold ${Math.round(targetWidth * 0.045)}px sans-serif`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('INDIA EXAM HUB', 0, 0);

          ctx.font = `bold ${Math.round(targetWidth * 0.02)}px sans-serif`;
          ctx.fillText('PROTECTED OFFICIAL MEDIA', 0, Math.round(targetWidth * 0.04));
          ctx.restore();

          // Corner badge
          ctx.save();
          ctx.globalAlpha = 0.7;
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(targetWidth - 160, targetHeight - 32, 150, 24);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('INDIA EXAM HUB', targetWidth - 85, targetHeight - 16);
          ctx.restore();
        }

        const mimeType = outputFormat === 'png' ? 'image/png' : outputFormat === 'jpeg' ? 'image/jpeg' : 'image/webp';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        resolve({ dataUrl, width: targetWidth, height: targetHeight });
      };
      img.onerror = () => reject('Failed to load image element');
      img.src = imageSrc;
    });
  };

  const handleSaveAndUpload = async () => {
    if (!imageSrc) return;
    setIsProcessing(true);
    try {
      const { dataUrl, width, height } = await renderProcessedCanvas();

      // Estimate compressed size in bytes
      const stringLength = dataUrl.length - 'data:image/webp;base64,'.length;
      const fileSizeBytes = Math.round(stringLength * 0.75);

      const newAsset: MediaAsset = {
        id: 'asset_' + Date.now(),
        type: currentType,
        title: assetTitle || 'Uploaded Media Asset',
        url: dataUrl,
        originalName: selectedFile ? selectedFile.name : 'edited_image.webp',
        fileSizeBytes,
        dimensions: { width, height },
        format: outputFormat,
        storageProvider,
        watermarked: applyWatermark,
        uploadedAt: new Date().toISOString(),
      };

      onImageSaved(newAsset);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error processing canvas image');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl my-8 transition-colors duration-300">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Course Media & Image Workbench</h2>
              <p className="text-xs text-slate-300">Crop, rotate, compress, watermark and optimize assets for fast delivery.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Error Banner */}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button onClick={() => setErrorMsg(null)} className="text-rose-500 hover:text-rose-700">✕</button>
            </div>
          )}

          {/* Media Type & Storage Selection Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
            {/* Asset Type */}
            <div>
              <label className="font-extrabold text-slate-700 dark:text-slate-300 block mb-1">Asset Target Type</label>
              <select
                value={currentType}
                onChange={(e) => {
                  const t = e.target.value as MediaAssetType;
                  setCurrentType(t);
                  setAspectRatio(recommendedSizes[t].ratio);
                }}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="THUMBNAIL">Course Thumbnail (1280×720)</option>
                <option value="BANNER">Course Banner (1920×600)</option>
                <option value="INSTRUCTOR_PHOTO">Instructor Photo (500×500)</option>
                <option value="SUBJECT_ICON">Subject Icon (256×256)</option>
                <option value="CATEGORY_ICON">Category Icon (256×256)</option>
                <option value="CHAPTER_THUMBNAIL">Chapter Thumbnail (800×450)</option>
                <option value="LESSON_THUMBNAIL">Lesson Thumbnail (800×450)</option>
              </select>
            </div>

            {/* Storage Provider */}
            <div>
              <label className="font-extrabold text-slate-700 dark:text-slate-300 block mb-1">Cloud Storage Provider</label>
              <select
                value={storageProvider}
                onChange={(e) => setStorageProvider(e.target.value as any)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 font-bold text-indigo-600 dark:text-indigo-400"
              >
                <option value="Cloudinary">Cloudinary CDN (Fast WebP Delivery)</option>
                <option value="AWS S3">AWS S3 Bucket (High Durability)</option>
                <option value="Firebase Storage">Firebase Storage (Real-time Rules)</option>
              </select>
            </div>

            {/* Title / Description */}
            <div>
              <label className="font-extrabold text-slate-700 dark:text-slate-300 block mb-1">Asset Title / Tag</label>
              <input
                type="text"
                value={assetTitle}
                onChange={(e) => setAssetTitle(e.target.value)}
                placeholder="e.g. Quant Algebra Banner"
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 font-semibold text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Size Guidance Banner */}
          <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 rounded-2xl flex items-center justify-between text-xs font-bold text-indigo-900 dark:text-indigo-300">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {recommendedSizes[currentType].label}
            </span>
            <span className="text-[11px] opacity-80 font-normal">Max Size: 10 MB • Auto-WebP Optimization</span>
          </div>

          {/* Main Upload & Editor Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT: DROP ZONE / CANVAS PREVIEW (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              
              {!imageSrc ? (
                /* Drag & Drop Upload Zone */
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all flex flex-col items-center justify-center min-h-[320px] cursor-pointer ${
                    isDragging
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 scale-[1.01]'
                      : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/jpeg,image/png,image/webp,image/svg+xml';
                    input.onchange = (e: any) => {
                      if (e.target.files && e.target.files[0]) {
                        processFile(e.target.files[0]);
                      }
                    };
                    input.click();
                  }}
                >
                  <div className="p-4 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 mb-3">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Drag & Drop Course Image Here
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs font-normal">
                    Supports JPG, JPEG, PNG, WEBP, SVG files up to 10 MB.
                  </p>
                  <button
                    type="button"
                    className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-xs transition-all"
                  >
                    Browse Files
                  </button>
                </div>
              ) : (
                /* Image Preview Container */
                <div className="bg-slate-950 rounded-3xl p-4 space-y-3 border border-slate-800 text-white">
                  <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
                    <span className="font-bold">Live Canvas Transformation Preview</span>
                    <button
                      type="button"
                      onClick={() => {
                        setImageSrc(null);
                        setSelectedFile(null);
                      }}
                      className="text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Image</span>
                    </button>
                  </div>

                  <div className="relative overflow-hidden rounded-2xl bg-slate-900 flex items-center justify-center min-h-[260px] aspect-video border border-slate-800">
                    <img
                      src={imageSrc}
                      alt="Preview"
                      style={{
                        transform: `rotate(${rotation}deg) scale(${zoom})`,
                        transition: 'transform 0.15s ease-out',
                      }}
                      className="max-h-[280px] object-contain transition-all"
                    />

                    {/* Watermark Overlay Badge indicator */}
                    {applyWatermark && (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <span className="text-white/20 font-black text-2xl uppercase -rotate-12 tracking-widest select-none">
                          INDIA EXAM HUB
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>Rotation: {rotation}°</span>
                    <span>Zoom Scale: {zoom.toFixed(1)}x</span>
                    <span>Compression: {Math.round(quality * 100)}%</span>
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT: EDITOR TOOLBAR CONTROLS (5 Cols) */}
            <div className="lg:col-span-5 space-y-5 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-3xl border border-slate-200 dark:border-slate-700">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Image Processing Toolbar</span>
              </h3>

              {/* Crop Aspect Ratio Presets */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Aspect Ratio Crop Preset</label>
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  {(['16:9', '1:1', 'FREE'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`py-1.5 px-2 rounded-xl transition-all border ${
                        aspectRatio === ratio
                          ? 'bg-indigo-600 text-white border-indigo-600 font-black shadow-xs'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ratio === '16:9' ? '16:9 (Video)' : ratio === '1:1' ? '1:1 (Square)' : 'Original'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rotate Controls */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Rotate Image</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">{rotation}°</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r - 90) % 360)}
                    className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:text-indigo-600 transition-colors"
                    title="Rotate -90°"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="5"
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:text-indigo-600 transition-colors"
                    title="Rotate +90°"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Zoom Scale Controls */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Zoom / Scale Fit</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">{zoom.toFixed(1)}x</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
                    className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min="0.5"
                    max="2.5"
                    step="0.1"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}
                    className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Compression & Format */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Format</label>
                  <select
                    value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value as any)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200"
                  >
                    <option value="webp">WebP (Optimized)</option>
                    <option value="jpeg">JPEG (Standard)</option>
                    <option value="png">PNG (Lossless)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Quality ({Math.round(quality * 100)}%)</label>
                  <input
                    type="range"
                    min="0.5"
                    max="1.0"
                    step="0.05"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer mt-2"
                  />
                </div>
              </div>

              {/* Watermark Toggle */}
              <label className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                <div>
                  <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Apply Brand Watermark</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Embed The Super Study (TSS) overlay tag</div>
                </div>
                <input
                  type="checkbox"
                  checked={applyWatermark}
                  onChange={(e) => setApplyWatermark(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 cursor-pointer"
                />
              </label>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveAndUpload}
                  disabled={!imageSrc || isProcessing}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Compressing...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save & Apply Asset</span>
                    </>
                  )}
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

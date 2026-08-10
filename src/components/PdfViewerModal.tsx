import React, { useState } from 'react';
import { Course, PDFResource, WatermarkConfig } from '../types';
import { buildWatermarkLines } from '../lib/watermarkEngine';
import { 
  X, 
  Download, 
  BookmarkPlus, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  Lock, 
  ZoomIn, 
  ZoomOut,
  AlertTriangle
} from 'lucide-react';

interface PdfViewerModalProps {
  pdf: PDFResource;
  courseTitle: string;
  watermarkText: string;
  downloadAllowed: boolean;
  watermarkConfig?: WatermarkConfig;
  onClose: () => void;
  onAddBookmark: (pdf: PDFResource, page: number, note: string) => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  pdf,
  courseTitle,
  watermarkText,
  downloadAllowed,
  watermarkConfig,
  onClose,
  onAddBookmark,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showBookmarkInput, setShowBookmarkInput] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');

  const totalPages = pdf.pageCount || 24;

  const handleDownload = () => {
    if (!downloadAllowed) {
      alert('PDF downloads are disabled by the platform administrator or course settings.');
      return;
    }
    // Trigger watermarked API download
    window.open(`/api/pdf/download/${pdf.id}`, '_blank');
  };

  const handleSaveBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookmarkNote.trim()) return;
    onAddBookmark(pdf, currentPage, bookmarkNote.trim());
    setBookmarkNote('');
    setShowBookmarkInput(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn overflow-hidden">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-5xl h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 truncate max-w-md">{pdf.title}</h3>
              <p className="text-[11px] text-slate-400">{courseTitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Download Button */}
            <button
              onClick={handleDownload}
              disabled={!downloadAllowed}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                downloadAllowed
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
              }`}
              title={downloadAllowed ? 'Download watermarked PDF' : 'PDF downloads disabled by Admin'}
            >
              {downloadAllowed ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{downloadAllowed ? 'Download PDF' : 'Downloads Disabled'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar Bar */}
        <div className="bg-slate-900 px-5 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Page Navigation Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded bg-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-slate-300 font-medium">
              Page <span className="text-white font-bold">{currentPage}</span> of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded bg-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoomLevel((z) => Math.max(50, z - 25))}
              className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-slate-300 font-mono">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(200, z + 25))}
              className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* Bookmark page */}
          <button
            onClick={() => setShowBookmarkInput(!showBookmarkInput)}
            className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium flex items-center gap-1.5"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>Bookmark Page {currentPage}</span>
          </button>

        </div>

        {/* Bookmark Form Bar */}
        {showBookmarkInput && (
          <form onSubmit={handleSaveBookmark} className="p-3 bg-slate-950 border-b border-indigo-500/30 flex gap-2 animate-fadeIn">
            <input
              type="text"
              placeholder={`Note for Page ${currentPage}...`}
              value={bookmarkNote}
              onChange={(e) => setBookmarkNote(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
            >
              Save PDF Bookmark
            </button>
          </form>
        )}

        {/* Document Display Canvas */}
        <div className="flex-1 bg-slate-950 p-6 overflow-auto flex items-center justify-center relative">
          
          {/* Paper View Container */}
          <div 
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            className="bg-white text-slate-900 w-[680px] min-h-[880px] rounded-lg shadow-2xl p-10 relative transition-transform duration-200 select-none flex flex-col justify-between"
          >
            {/* WATERMARK OVERLAY RENDERER */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden p-6">
              <div 
                style={{
                  color: watermarkConfig?.color || '#3b82f6',
                  opacity: watermarkConfig?.opacity || 0.15,
                  fontSize: `${watermarkConfig?.fontSize || 20}px`,
                  transform: `rotate(${watermarkConfig?.rotationAngle || -45}deg)`,
                }}
                className="font-mono font-extrabold uppercase tracking-widest text-center px-6 border-y-2 border-current py-4 max-w-md leading-snug"
              >
                {watermarkConfig ? (
                  buildWatermarkLines(watermarkConfig, { name: watermarkText }).map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))
                ) : (
                  <div>{watermarkText}</div>
                )}
              </div>
            </div>

            {/* Document Header */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-6 text-xs text-slate-500 font-mono">
                <span>{courseTitle}</span>
                <span>Page {currentPage} of {totalPages}</span>
              </div>

              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Chapter {currentPage}: {pdf.title} - Section Notes
              </h2>

              <p className="text-xs text-slate-600 leading-relaxed mb-6">
                Official confidential learning study material prepared for student license holder <span className="font-bold text-slate-900">{watermarkText}</span>. Unapproved distribution or copying is strictly prohibited.
              </p>

              {/* Sample PDF Page Content Blocks */}
              <div className="space-y-4 text-xs text-slate-700">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <h4 className="font-bold text-slate-900 mb-1">1. Key Architectural Concepts & Formulas</h4>
                  <p className="leading-relaxed">
                    Always maintain clean separation between presentation components and API proxy layers. Data flow must strictly validate client tokens prior to returning sensitive curriculum payloads.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <h4 className="font-bold text-slate-900 mb-1">2. Implementation Checklist</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Verify JWT signature on server endpoints before streaming.</li>
                    <li>Apply diagonal canvas watermarks containing student name and transaction hash.</li>
                    <li>Ensure access validity timers automatically revoke access upon expiry.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer Watermark line */}
            <div className="border-t border-slate-200 pt-3 text-[10px] text-slate-400 font-mono flex justify-between">
              <span>EduSphere Protected Assets</span>
              <span>Watermark: {watermarkText}</span>
            </div>

          </div>

        </div>

        {/* Footer Warning if Disabled */}
        {!downloadAllowed && (
          <div className="p-3 bg-amber-500/10 border-t border-amber-500/20 text-xs text-amber-300 flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>PDF downloads are currently disabled by the course administrator. You can read online anytime while access remains valid.</span>
          </div>
        )}

      </div>
    </div>
  );
};

import React, { useEffect } from 'react';
import { Certificate, WatermarkConfig } from '../types';
import { buildWatermarkLines } from '../lib/watermarkEngine';
import { X, Award, Printer, Download, CheckCircle, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CertificateModalProps {
  certificate: Certificate | null;
  watermarkConfig?: WatermarkConfig;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ certificate, watermarkConfig, onClose }) => {
  useEffect(() => {
    if (certificate) {
      // Fire confetti burst
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [certificate]);

  if (!certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden my-8 print:bg-white print:text-slate-900 print:shadow-none print:border-none">
        
        {/* Top Action Bar */}
        <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Official Certificate of Completion</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Display Frame */}
        <div className="p-8 bg-slate-950 text-slate-100 print:bg-white print:text-slate-900 flex justify-center">
          
          <div className="w-full max-w-2xl bg-slate-900 print:bg-white border-8 border-double border-amber-500/40 p-8 sm:p-12 rounded-xl text-center relative shadow-2xl overflow-hidden">
            
            {/* WATERMARK OVERLAY */}
            {watermarkConfig?.enabled && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden p-4">
                <div 
                  style={{
                    color: watermarkConfig.color || '#3b82f6',
                    opacity: watermarkConfig.opacity || 0.15,
                    fontSize: `${watermarkConfig.fontSize || 20}px`,
                    transform: `rotate(${watermarkConfig.rotationAngle || -45}deg)`,
                  }}
                  className="font-mono font-extrabold uppercase tracking-widest text-center border-y-2 border-current py-3 px-6 max-w-xs leading-snug"
                >
                  {buildWatermarkLines(watermarkConfig, { name: certificate.studentName }).map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Corner Ornamental Accents */}
            <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-amber-400" />
            <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-amber-400" />
            <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-amber-400" />
            <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-400" />

            {/* Top Seal Header */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 p-1 shadow-lg shadow-amber-500/20 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-slate-950 print:bg-white flex items-center justify-center">
                  <Award className="w-8 h-8 text-amber-400 print:text-amber-600" />
                </div>
              </div>
            </div>

            <div className="text-xs font-semibold uppercase tracking-widest text-amber-400 print:text-amber-700 mb-1">
              EduSphere Academy Verified Certificate
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white print:text-slate-900 mb-4">
              Certificate of Completion
            </h1>

            <p className="text-xs text-slate-400 print:text-slate-600 mb-2">This is to certify that</p>

            <div className="text-2xl sm:text-3xl font-serif font-extrabold text-amber-300 print:text-amber-900 border-b border-slate-800 print:border-slate-300 pb-2 mb-4 inline-block px-8">
              {certificate.studentName}
            </div>

            <p className="text-xs text-slate-300 print:text-slate-700 max-w-md mx-auto leading-relaxed mb-6">
              has successfully completed all required curriculum modules, video lectures, and practical assessments for the course:
            </p>

            <h2 className="text-lg sm:text-xl font-bold text-indigo-300 print:text-indigo-950 mb-8">
              "{certificate.courseTitle}"
            </h2>

            {/* Signatures & Verification Row */}
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-800 print:border-slate-300 text-xs">
              <div>
                <div className="font-serif italic text-base text-amber-200 print:text-slate-800 mb-1">
                  {certificate.instructorName}
                </div>
                <div className="text-[10px] text-slate-400 print:text-slate-600 uppercase font-semibold">Lead Instructor</div>
              </div>

              <div>
                <div className="font-semibold text-slate-200 print:text-slate-900 mb-1">
                  {certificate.issueDate}
                </div>
                <div className="text-[10px] text-slate-400 print:text-slate-600 uppercase font-semibold">Issue Date</div>
              </div>
            </div>

            {/* Verification Footer */}
            <div className="mt-8 pt-4 border-t border-slate-800/80 print:border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Credential ID: {certificate.certificateNumber}</span>
              </span>
              <span>Verified online at edusphere.cert</span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

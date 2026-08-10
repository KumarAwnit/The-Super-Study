import React from 'react';
import { X, Code2, Mail, ShieldCheck, Heart, Award, Sparkles, BookOpen, User } from 'lucide-react';

interface DeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeveloperModal: React.FC<DeveloperModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-white border border-slate-200 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden text-slate-900 my-8">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-400/30">
              Developer Profile & Platform Info
            </span>
          </div>

          <h3 className="text-2xl font-extrabold text-white">The Super Study (TSS)</h3>
          <p className="text-xs text-slate-300 mt-1">
            Founded & Developed by <span className="font-bold text-amber-300">Awnit Sharma</span>
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Developer Card */}
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-amber-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-md shrink-0">
              AS
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-base font-extrabold text-slate-900">Awnit Sharma</h4>
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-[10px] font-extrabold">
                  Founder & Lead Developer
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Full Stack Developer & Educational Technology Architect
              </p>
              <div className="pt-1 flex items-center gap-2 text-xs font-bold text-indigo-600">
                <Mail className="w-3.5 h-3.5" />
                <a href="mailto:awnitkumarjkiapt14@gmail.com" className="hover:underline">
                  awnitkumarjkiapt14@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* About Platform */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">About The Super Study (TSS)</h5>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              The Super Study (TSS) is designed and developed by <strong className="text-slate-900">Awnit Sharma</strong> to provide a premier learning ecosystem for students preparing for competitive exams across India. TSS offers video lectures, TSS watermarked PDF notes, AI-powered mock tests, previous year questions, quizzes, speed analytics, and personalized learning.
            </p>
          </div>

          {/* Key Platform Highlights */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Modern Tech Stack</span>
              </div>
              <p className="text-[11px] text-slate-600">React, TypeScript, Tailwind CSS, Express API</p>
            </div>

            <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Asset Protection</span>
              </div>
              <p className="text-[11px] text-slate-600">Watermarked PDFs & Secure Streaming</p>
            </div>
          </div>

          {/* Contact Details */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2">
            <div className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">Direct Contact Information</div>
            <div className="text-xs text-slate-300 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Developer:</span>
                <span className="font-bold text-white">Awnit Sharma</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Role:</span>
                <span className="font-bold text-white">Founder & Full Stack Developer</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Email:</span>
                <a href="mailto:awnitkumarjkiapt14@gmail.com" className="font-bold text-indigo-300 hover:underline">
                  awnitkumarjkiapt14@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Copyright & Footer */}
          <div className="pt-3 border-t border-slate-200 text-center space-y-1">
            <div className="text-xs font-extrabold text-slate-800 flex items-center justify-center gap-1">
              <span>Developed with</span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
              <span>by Awnit Sharma</span>
            </div>
            <div className="text-[11px] text-slate-500">
              © 2026 The Super Study (TSS). All Rights Reserved.
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

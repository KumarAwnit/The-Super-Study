import React from 'react';
import { WebsiteLogo } from './WebsiteLogo';
import { Heart, Mail, User, ShieldCheck, ExternalLink, Code2 } from 'lucide-react';

interface FooterProps {
  onOpenDeveloperModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenDeveloperModal }) => {
  return (
    <footer className="bg-slate-900 text-white pt-12 pb-8 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Main Footer Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-4 md:col-span-2">
            <WebsiteLogo size="lg" />

            <p className="text-xs text-slate-400 leading-relaxed max-w-md font-medium">
              The Super Study (TSS) is designed and developed by <strong className="text-white">Awnit Sharma</strong> to provide a complete learning platform for students preparing for competitive exams across India with video lectures, PDF notes, mock tests, PYQs, and quizzes.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={onOpenDeveloperModal}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold border border-slate-700 transition-all flex items-center gap-2"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Developer Info & Credits</span>
              </button>
            </div>
          </div>

          {/* Col 2: Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">Exam Portals</h4>
            <ul className="space-y-2 text-xs text-slate-400 font-medium">
              <li>Video Lecture Library</li>
              <li>Watermarked PDF Study Notes</li>
              <li>Practice PYQs & Mock Tests</li>
              <li>Student Library & Progress</li>
              <li>Course Completion Certificates</li>
            </ul>
          </div>

          {/* Col 3: Developer & Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">Developer & Contact</h4>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Founder: <strong>Awnit Sharma</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Lead Full Stack Developer</span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a 
                  href="mailto:awnitkumarjkiapt14@gmail.com" 
                  className="text-amber-300 font-bold hover:underline truncate"
                >
                  awnitkumarjkiapt14@gmail.com
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            © 2026 The Super Study (TSS). All Rights Reserved.
          </div>

          <div className="flex items-center gap-1.5 font-bold text-slate-300">
            <span>Developed with</span>
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500 inline" />
            <span>by <strong className="text-white">Awnit Sharma</strong></span>
          </div>
        </div>

      </div>
    </footer>
  );
};

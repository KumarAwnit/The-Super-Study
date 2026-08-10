import React, { useState, useEffect } from 'react';
import { 
  Download, 
  ExternalLink, 
  Zap, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  Check, 
  Edit3
} from 'lucide-react';
import { ExamDetail, Course, ValidityType } from '../types';
import { getExamDetailByName } from '../data/examData';

export type CategoryCode = 
  | 'SSC' 
  | 'GATE' 
  | 'UPSC' 
  | 'UPPSC' 
  | 'BPSC' 
  | 'RAILWAY' 
  | 'BANKING' 
  | 'TEACHING' 
  | 'POLICE' 
  | 'DEFENCE' 
  | 'JEE' 
  | 'NEET'
  | string;

export interface ExamBannerProps {
  examCategory: CategoryCode;
  examDetail?: ExamDetail;
  matchedCourse?: Course;
  onOpenPdfViewer?: (title: string, url: string) => void;
  onEnrollCourse?: (course: Course, validity: ValidityType) => void;
  onApplyNow?: (url: string) => void;
  onAdminEdit?: () => void;
}

// Pre-defined set of high-quality Indian-themed assets & official logos per category
interface CategoryAsset {
  key: string;
  categoryName: string;
  defaultExamName: string;
  conductingBody: string;
  bannerImage: string;
  gradient: string;
  accentBorder: string;
  badgeBg: string;
  badgeText: string;
  tagline: string;
  renderLogo: () => React.ReactNode;
}

const CATEGORY_ASSETS: Record<string, CategoryAsset> = {
  SSC: {
    key: 'SSC',
    categoryName: 'Staff Selection Commission (SSC)',
    defaultExamName: 'SSC CGL / CHSL 2026',
    conductingBody: 'Staff Selection Commission, Govt. of India',
    bannerImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-blue-950/90 to-indigo-950/95',
    accentBorder: 'border-blue-500/40',
    badgeBg: 'bg-blue-500/20 border-blue-400/40',
    badgeText: 'text-blue-300',
    tagline: 'Indian Students Preparing for Central Govt Ministries & Secretariats',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="45" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="3" />
        <path d="M50 15 L58 35 L80 35 L62 48 L68 70 L50 56 L32 70 L38 48 L20 35 L42 35 Z" fill="#fbbf24" />
        <circle cx="50" cy="50" r="18" fill="#ffffff" />
        <text x="50" y="54" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e3a8a">SSC</text>
      </svg>
    )
  },
  GATE: {
    key: 'GATE',
    categoryName: 'Graduate Aptitude Test in Engineering (GATE)',
    defaultExamName: 'GATE 2026 Engineering Examination',
    conductingBody: 'IISc Bangalore & IITs Joint Board',
    bannerImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-emerald-950/90 to-teal-950/95',
    accentBorder: 'border-emerald-500/40',
    badgeBg: 'bg-emerald-500/20 border-emerald-400/40',
    badgeText: 'text-emerald-300',
    tagline: 'Indian Engineering Students, Laptops & PSU Technical Officers',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <rect width="100" height="100" rx="20" fill="#064e3b" />
        <circle cx="50" cy="50" r="32" stroke="#34d399" strokeWidth="4" strokeDasharray="6 4" />
        <path d="M35 35 L65 35 M50 35 L50 65 M35 65 L65 65" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
        <text x="50" y="85" textAnchor="middle" fontSize="10" fontWeight="900" fill="#34d399">GATE</text>
      </svg>
    )
  },
  UPSC: {
    key: 'UPSC',
    categoryName: 'Union Public Service Commission (UPSC)',
    defaultExamName: 'UPSC Civil Services (IAS/IPS/IFS) 2026',
    conductingBody: 'Union Public Service Commission, Govt. of India',
    bannerImage: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-purple-950/90 to-amber-950/80',
    accentBorder: 'border-amber-500/40',
    badgeBg: 'bg-amber-500/20 border-amber-400/40',
    badgeText: 'text-amber-300',
    tagline: 'Indian Parliament, Ashoka Emblem & IAS Officer Administrative Cadre',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="46" fill="#4c1d95" stroke="#f59e0b" strokeWidth="4" />
        <path d="M50 20 L58 32 H42 Z" fill="#f59e0b" />
        <rect x="44" y="32" width="12" height="24" rx="2" fill="#fbbf24" />
        <rect x="36" y="56" width="28" height="6" rx="2" fill="#f59e0b" />
        <circle cx="50" cy="72" r="8" stroke="#f59e0b" strokeWidth="2" />
        <text x="50" y="90" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff">UPSC</text>
      </svg>
    )
  },
  UPPSC: {
    key: 'UPPSC',
    categoryName: 'Uttar Pradesh Public Service Commission (UPPSC)',
    defaultExamName: 'UPPSC Combined State PCS 2026',
    conductingBody: 'Uttar Pradesh Public Service Commission, Prayagraj',
    bannerImage: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-sky-950/90 to-indigo-950/90',
    accentBorder: 'border-sky-500/40',
    badgeBg: 'bg-sky-500/20 border-sky-400/40',
    badgeText: 'text-sky-300',
    tagline: 'Uttar Pradesh Vidhan Sabha & UP Provincial Civil Services',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="45" fill="#0369a1" stroke="#38bdf8" strokeWidth="3" />
        <path d="M30 40 C35 30, 45 30, 50 40 C45 50, 35 50, 30 40 Z" fill="#ffffff" />
        <path d="M70 40 C65 30, 55 30, 50 40 C55 50, 65 50, 70 40 Z" fill="#ffffff" />
        <path d="M25 60 Q50 45 75 60" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <text x="50" y="80" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff">UPPSC</text>
      </svg>
    )
  },
  BPSC: {
    key: 'BPSC',
    categoryName: 'Bihar Public Service Commission (BPSC)',
    defaultExamName: '71st BPSC Combined Competitive Examination',
    conductingBody: 'Bihar Public Service Commission, Patna',
    bannerImage: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-rose-950/90 to-orange-950/80',
    accentBorder: 'border-rose-500/40',
    badgeBg: 'bg-rose-500/20 border-rose-400/40',
    badgeText: 'text-rose-300',
    tagline: 'Bihar Vidhan Sabha, Mahatma Gandhi Setu & State Cadre Officers',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="45" fill="#881337" stroke="#fb7185" strokeWidth="3" />
        <path d="M50 20 V80 M20 50 H80" stroke="#fbbf24" strokeWidth="5" />
        <circle cx="50" cy="50" r="14" fill="#881337" stroke="#ffffff" strokeWidth="3" />
        <text x="50" y="54" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff">BPSC</text>
      </svg>
    )
  },
  RAILWAY: {
    key: 'RAILWAY',
    categoryName: 'Indian Railway Recruitment Board (RRB)',
    defaultExamName: 'RRB NTPC & Group D 2026',
    conductingBody: 'Ministry of Railways, Govt. of India',
    bannerImage: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-cyan-950/90 to-blue-950/95',
    accentBorder: 'border-cyan-500/40',
    badgeBg: 'bg-cyan-500/20 border-cyan-400/40',
    badgeText: 'text-cyan-300',
    tagline: 'Modern Vande Bharat Express, Tracks & Loco Pilot Services',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <rect width="100" height="100" rx="20" fill="#155e75" />
        <circle cx="50" cy="45" r="25" fill="#0891b2" stroke="#22d3ee" strokeWidth="3" />
        <path d="M35 45 H65 M50 30 V60" stroke="#ffffff" strokeWidth="4" />
        <rect x="30" y="65" width="40" height="8" rx="2" fill="#fbbf24" />
        <text x="50" y="88" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff">RRB</text>
      </svg>
    )
  },
  BANKING: {
    key: 'BANKING',
    categoryName: 'Banking & Financial Sector Exams',
    defaultExamName: 'SBI PO & IBPS Clerk 2026',
    conductingBody: 'IBPS, SBI & Reserve Bank of India (RBI)',
    bannerImage: 'https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-indigo-950/90 to-purple-950/95',
    accentBorder: 'border-indigo-500/40',
    badgeBg: 'bg-indigo-500/20 border-indigo-400/40',
    badgeText: 'text-indigo-300',
    tagline: 'Indian Banking Architecture, RBI & Financial Officers',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="45" fill="#312e81" stroke="#818cf8" strokeWidth="3" />
        <circle cx="50" cy="45" r="22" fill="#818cf8" />
        <circle cx="50" cy="45" r="8" fill="#312e81" />
        <rect x="47" y="45" width="6" height="20" fill="#312e81" />
        <text x="50" y="85" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fbbf24">BANKING</text>
      </svg>
    )
  },
  TEACHING: {
    key: 'TEACHING',
    categoryName: 'Teaching Eligibility & Recruitment',
    defaultExamName: 'CTET & State TET Examination 2026',
    conductingBody: 'CBSE & Central/State Education Boards',
    bannerImage: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-violet-950/90 to-fuchsia-950/90',
    accentBorder: 'border-violet-500/40',
    badgeBg: 'bg-violet-500/20 border-violet-400/40',
    badgeText: 'text-violet-300',
    tagline: 'Modern Smart Classroom, Teachers, Blackboard & Pedagogy',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <rect width="100" height="100" rx="20" fill="#4c1d95" />
        <path d="M20 40 L50 20 L80 40 L50 60 Z" fill="#a78bfa" stroke="#ffffff" strokeWidth="2" />
        <rect x="46" y="55" width="8" height="25" fill="#a78bfa" />
        <path d="M30 65 Q50 80 70 65" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <text x="50" y="90" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff">TEACHING</text>
      </svg>
    )
  },
  POLICE: {
    key: 'POLICE',
    categoryName: 'State Police Recruitment Boards',
    defaultExamName: 'UP Police SI & State Constable 2026',
    conductingBody: 'State Police Recruitment & Promotion Boards',
    bannerImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-amber-950/90 to-slate-900',
    accentBorder: 'border-amber-500/40',
    badgeBg: 'bg-amber-500/20 border-amber-400/40',
    badgeText: 'text-amber-300',
    tagline: 'Indian Police Officers, Police Badge & State Law Enforcement',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <path d="M50 10 L85 25 V55 C85 75 50 90 50 90 C50 90 15 75 15 55 V25 Z" fill="#78350f" stroke="#fbbf24" strokeWidth="3" />
        <polygon points="50,25 57,40 73,40 60,50 65,65 50,55 35,65 40,50 27,40 43,40" fill="#fbbf24" />
        <text x="50" y="80" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">POLICE</text>
      </svg>
    )
  },
  DEFENCE: {
    key: 'DEFENCE',
    categoryName: 'Armed Forces Defence Services',
    defaultExamName: 'NDA & CDS Examination 2026',
    conductingBody: 'UPSC & Ministry of Defence, Govt. of India',
    bannerImage: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-emerald-950/90 to-blue-950/90',
    accentBorder: 'border-emerald-500/40',
    badgeBg: 'bg-emerald-500/20 border-emerald-400/40',
    badgeText: 'text-emerald-300',
    tagline: 'Indian Army, Navy, Air Force & National Tricolor Flag',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="45" fill="#064e3b" stroke="#34d399" strokeWidth="3" />
        <path d="M20 50 C35 30 65 30 80 50" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 20 V70 M35 60 H65" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <text x="50" y="85" textAnchor="middle" fontSize="10" fontWeight="900" fill="#34d399">DEFENCE</text>
      </svg>
    )
  },
  JEE: {
    key: 'JEE',
    categoryName: 'Joint Entrance Examination (JEE Main & Adv)',
    defaultExamName: 'JEE Main & IIT Advanced 2026',
    conductingBody: 'National Testing Agency (NTA) & IITs',
    bannerImage: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-blue-950/90 to-teal-950/95',
    accentBorder: 'border-sky-500/40',
    badgeBg: 'bg-sky-500/20 border-sky-400/40',
    badgeText: 'text-sky-300',
    tagline: 'Indian Engineering Aspirants, IIT Campus & Tech Innovation',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <rect width="100" height="100" rx="20" fill="#0c4a6e" />
        <ellipse cx="50" cy="50" rx="35" ry="12" stroke="#38bdf8" strokeWidth="3" transform="rotate(30 50 50)" />
        <ellipse cx="50" cy="50" rx="35" ry="12" stroke="#38bdf8" strokeWidth="3" transform="rotate(-30 50 50)" />
        <circle cx="50" cy="50" r="8" fill="#fbbf24" />
        <text x="50" y="88" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff">JEE</text>
      </svg>
    )
  },
  NEET: {
    key: 'NEET',
    categoryName: 'National Eligibility Entrance Test (NEET UG)',
    defaultExamName: 'NEET UG Medical Examination 2026',
    conductingBody: 'National Testing Agency (NTA)',
    bannerImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=80',
    gradient: 'from-slate-950 via-rose-950/90 to-purple-950/95',
    accentBorder: 'border-rose-500/40',
    badgeBg: 'bg-rose-500/20 border-rose-400/40',
    badgeText: 'text-rose-300',
    tagline: 'Doctors, Indian Medical Students, Stethoscope & AIIMS',
    renderLogo: () => (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="45" fill="#881337" stroke="#f43f5e" strokeWidth="3" />
        <rect x="42" y="20" width="16" height="60" rx="4" fill="#ffffff" />
        <rect x="20" y="42" width="60" height="16" rx="4" fill="#ffffff" />
        <text x="50" y="88" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fbbf24">NEET</text>
      </svg>
    )
  }
};

const resolveCategoryKey = (cat: string): string => {
  const norm = (cat || '').trim().toUpperCase();
  if (norm.includes('SSC')) return 'SSC';
  if (norm.includes('GATE')) return 'GATE';
  if (norm.includes('UPSC') || norm.includes('CIVIL') || norm.includes('IAS')) return 'UPSC';
  if (norm.includes('UPPSC') || norm.includes('UP PCS')) return 'UPPSC';
  if (norm.includes('BPSC') || norm.includes('BIHAR')) return 'BPSC';
  if (norm.includes('RAILWAY') || norm.includes('RRB') || norm.includes('NTPC')) return 'RAILWAY';
  if (norm.includes('BANK') || norm.includes('SBI') || norm.includes('IBPS')) return 'BANKING';
  if (norm.includes('TEACH') || norm.includes('CTET') || norm.includes('TET')) return 'TEACHING';
  if (norm.includes('POLICE') || norm.includes('SI')) return 'POLICE';
  if (norm.includes('DEFENCE') || norm.includes('NDA') || norm.includes('CDS')) return 'DEFENCE';
  if (norm.includes('JEE') || norm.includes('IIT')) return 'JEE';
  if (norm.includes('NEET') || norm.includes('MEDICAL')) return 'NEET';
  return 'SSC';
};

export const ExamBanner: React.FC<ExamBannerProps> = ({
  examCategory,
  examDetail,
  matchedCourse,
  onOpenPdfViewer,
  onEnrollCourse,
  onApplyNow,
  onAdminEdit
}) => {
  const catKey = resolveCategoryKey(examCategory);
  const asset = CATEGORY_ASSETS[catKey] || CATEGORY_ASSETS['SSC'];

  // Fallback or explicit detail
  const detail = examDetail || getExamDetailByName(asset.defaultExamName);

  // Countdown timer state
  const [countdown, setCountdown] = useState({ days: 42, hours: 18, mins: 24, secs: 55 });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        return { ...prev, secs: 59, mins: prev.mins > 0 ? prev.mins - 1 : 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const bannerImg = detail.bannerImage && detail.bannerImage.length > 10 ? detail.bannerImage : asset.bannerImage;
  const conductingBodyName = detail.conductingBody || asset.conductingBody;

  return (
    <div id="exam-banner-component" className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${asset.gradient} text-white shadow-2xl border ${asset.accentBorder} p-6 sm:p-8 lg:p-10 transition-all duration-300 group`}>
      
      {/* 1. Dynamic HD Image with Vignette & Dark Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src={bannerImg}
          alt={`${detail.fullName} HD Banner`}
          loading="lazy"
          className="w-full h-full object-cover opacity-25 filter blur-xs group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* 2. Glassmorphism Inner Content */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        
        {/* Left Column: Official Logo, Category Title, Details, Spec Badges & Action Buttons */}
        <div className="space-y-5 max-w-3xl">
          
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1.5 animate-bounce-subtle">
              <Sparkles className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
              <span>Official Exam Banner</span>
            </span>

            <span className={`px-3 py-1 rounded-full ${asset.badgeBg} ${asset.badgeText} text-xs font-bold backdrop-blur-md border`}>
              {conductingBodyName}
            </span>

            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold backdrop-blur-md flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verified 2026 Pattern</span>
            </span>
          </div>

          {/* Exam Name & Official Category Logo */}
          <div className="flex items-center gap-4">
            
            {/* Logo Container with Soft Glow */}
            <div className="relative shrink-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white p-1.5 shadow-xl border-2 border-amber-400/80 overflow-hidden flex items-center justify-center transform group-hover:rotate-1 transition-transform">
                {asset.renderLogo()}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-950 rounded-full p-0.5 border border-white">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
            </div>

            {/* Exam Titles */}
            <div className="space-y-0.5">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-sm">
                {detail.fullName}
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200 font-bold flex items-center gap-2">
                <span>Category: <strong className="text-amber-300">{detail.categoryCode || asset.key}</strong></span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-300 font-medium">{asset.tagline}</span>
              </p>
            </div>
          </div>

          {/* Qualification & Age Limit Box */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-3.5 backdrop-blur-md space-y-1">
            <div className="text-xs text-slate-200 font-medium leading-relaxed">
              <span className="text-amber-300 font-extrabold uppercase text-[10px] tracking-wider block">Qualification & Age Limit:</span>
              <p className="text-xs text-slate-200 font-semibold mt-0.5">
                {detail.eligibility} {detail.ageLimit && <span className="text-indigo-300 ml-1">| Age Limit: {detail.ageLimit}</span>}
              </p>
            </div>
          </div>

          {/* Key Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3 backdrop-blur-md">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Exam Duration</span>
              <span className="text-xs sm:text-sm font-black text-amber-300">{detail.pattern.durationMinutes} Minutes</span>
            </div>

            <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3 backdrop-blur-md">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Total Marks</span>
              <span className="text-xs sm:text-sm font-black text-indigo-300">{detail.pattern.totalMarks} Marks</span>
            </div>

            <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3 backdrop-blur-md">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Selection Process</span>
              <span className="text-xs sm:text-sm font-black text-purple-300 truncate block">{detail.selectionProcess[0] || 'Tier 1 CBT'}</span>
            </div>

            <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3 backdrop-blur-md">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Target Date</span>
              <span className="text-xs sm:text-sm font-black text-emerald-300">{detail.lastDate || '30th Aug 2026'}</span>
            </div>
          </div>

          {/* CTA Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            
            {/* 1. Official Notification PDF */}
            <button
              type="button"
              onClick={() => {
                const pdf = detail.notificationPdfUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
                if (onOpenPdfViewer) {
                  onOpenPdfViewer(`${detail.name} Official Notification 2026`, pdf);
                } else {
                  alert(`Opening Notification PDF for ${detail.name}`);
                }
              }}
              className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-amber-400/60 text-amber-300 text-xs font-black transition-all flex items-center gap-2 shadow-lg hover:scale-[1.02] active:scale-[0.98]"
            >
              <Download className="w-4 h-4 text-amber-400" />
              <span>Official Notification PDF</span>
            </button>

            {/* 2. Apply Online Now */}
            <a
              href={detail.applyNowUrl || "https://ssc.gov.in"}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (onApplyNow) {
                  e.preventDefault();
                  onApplyNow(detail.applyNowUrl || "https://ssc.gov.in");
                }
              }}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Apply Online Now</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 3. Buy Full Course */}
            <button
              type="button"
              onClick={() => {
                if (matchedCourse && onEnrollCourse) {
                  onEnrollCourse(matchedCourse, '1_YEAR');
                } else if (onEnrollCourse) {
                  onEnrollCourse({
                    id: 'c_' + Date.now(),
                    title: `${detail.name} Master Preparation Batch 2026`,
                    examCategory: asset.key,
                    price1Year: detail.coursePrice || 99,
                    price2Year: 149,
                    priceLifetime: 299,
                    rating: 4.9,
                    enrolledCount: 12500,
                    features: ['Full Syllabus Videos', '50+ Mock Tests', 'PDF Notes', 'AI Doubt Solver'],
                    educators: ['Top All India Faculty']
                  }, '1_YEAR');
                } else {
                  alert(`Enrolling in ${detail.name} Full Course`);
                }
              }}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-slate-950 text-xs font-black transition-all flex items-center gap-2 shadow-xl shadow-amber-400/25 hover:scale-[1.03] active:scale-[0.98]"
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              <span>Buy Full Course (₹{detail.coursePrice || 99})</span>
            </button>

            {/* Admin Edit Option */}
            {onAdminEdit && (
              <button
                type="button"
                onClick={onAdminEdit}
                className="px-3.5 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold transition-all flex items-center gap-1.5 ml-auto"
                title="Edit Exam Banner Details"
              >
                <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Admin Edit</span>
              </button>
            )}
          </div>

        </div>

        {/* Right Column: Pricing & Live Countdown Glass Card */}
        <div className="w-full lg:w-80 shrink-0 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl shadow-2xl space-y-4">
          
          {/* Price Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-900/90 to-purple-900/90 border border-indigo-700/60 text-center space-y-2">
            <span className="text-[10px] font-black uppercase text-amber-300 tracking-wider bg-amber-400/20 border border-amber-400/30 px-2.5 py-0.5 rounded-full inline-block">
              Super Saver Prep Batch
            </span>
            <div className="text-3xl font-black text-white">
              ₹{detail.coursePrice || 99} <span className="text-xs font-normal text-slate-300 line-through">₹4,999</span>
            </div>
            <p className="text-[11px] text-indigo-200 font-semibold">
              Includes Syllabus, Tests, PYQs & AI Tutor
            </p>
          </div>

          {/* Exam Countdown Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>Exam Countdown</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-extrabold uppercase">Seats Filling Fast</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center font-mono">
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-base font-extrabold text-white block">{countdown.days}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Days</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-base font-extrabold text-white block">{countdown.hours}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Hours</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-base font-extrabold text-white block">{countdown.mins}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Mins</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-base font-extrabold text-amber-400 block">{countdown.secs}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Secs</span>
              </div>
            </div>
          </div>

          {/* Feature Bullets */}
          <div className="space-y-1.5 pt-1 border-t border-slate-800 text-[11px] text-slate-300 font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Full Subject Video Lectures & PDF Notes</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>50+ Full Length & Sectional Mock Tests</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>24/7 AI Speed Test & Doubt Assistant</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

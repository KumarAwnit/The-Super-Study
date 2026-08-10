import React from 'react';

interface WebsiteLogoProps {
  variant?: 'full' | 'icon-only' | 'badge' | 'crest' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  platformName?: string;
  tagline?: string;
  className?: string;
}

export const WebsiteLogo: React.FC<WebsiteLogoProps> = ({
  variant = 'full',
  size = 'md',
  platformName = 'THE SUPER STUDY',
  tagline = 'LEARN | ACHIEVE | SUCCEED',
  className = '',
}) => {
  // Dimensions map
  const sizeMap = {
    sm: { box: 'w-8 h-8', icon: 'w-4 h-4', text: 'text-sm', badge: 'text-[9px]', px: 'px-1.5 py-0.5', subText: 'text-[9px]' },
    md: { box: 'w-10 h-10', icon: 'w-5 h-5', text: 'text-base', badge: 'text-[10px]', px: 'px-2 py-0.5', subText: 'text-[10px]' },
    lg: { box: 'w-12 h-12', icon: 'w-6 h-6', text: 'text-lg', badge: 'text-[11px]', px: 'px-2.5 py-1', subText: 'text-[11px]' },
    xl: { box: 'w-16 h-16', icon: 'w-8 h-8', text: 'text-2xl', badge: 'text-xs', px: 'px-3 py-1', subText: 'text-xs' },
  };

  const dim = sizeMap[size];

  // Official Vector Logo Emblem SVG (Open Book + Orbital Swoosh + Star of Achievement)
  const LogoIcon = (
    <div className={`relative ${dim.box} rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-0.5 shadow-md shadow-indigo-900/30 group hover:scale-105 transition-transform duration-300 shrink-0 border border-indigo-500/30`}>
      {/* Inner Container */}
      <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center relative overflow-hidden">
        
        {/* Glow backdrop */}
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-indigo-500/20 to-amber-400/20 blur-xs" />
        
        {/* Vector SVG Emblem */}
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1 relative z-10"
        >
          {/* Outer Navy Blue Enclosing Ring with Top Right Opening */}
          <path
            d="M 82 22 A 40 40 0 1 0 90 45"
            stroke="#1e3a8a"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Open Book Outer Binding / Cover (Dark Navy) */}
          <path
            d="M22 62C30 57 41 57 50 60C59 57 70 57 78 62V40C70 35 59 35 50 38C41 35 30 35 22 40V62Z"
            fill="#1e3a8a"
            stroke="#0f172a"
            strokeWidth="1.5"
          />

          {/* Left Page (Golden Gradient) */}
          <path
            d="M24 60C31 56 41 56 48 58V39C41 36 31 36 24 39V60Z"
            fill="url(#leftPageGrad)"
          />

          {/* Right Page (Warm Amber Gradient) */}
          <path
            d="M52 58C59 56 69 56 76 60V39C69 36 59 36 52 39V58Z"
            fill="url(#rightPageGrad)"
          />

          {/* Spine Center Line */}
          <path d="M50 38V59" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />

          {/* Book Page Lines */}
          <path d="M28 45C33 43 40 43 45 44" stroke="#b45309" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
          <path d="M28 50C33 48 40 48 45 49" stroke="#b45309" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
          <path d="M55 44C60 43 67 43 72 45" stroke="#b45309" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
          <path d="M55 49C60 48 67 48 72 50" stroke="#b45309" strokeWidth="1" strokeLinecap="round" opacity="0.6" />

          {/* Orbital Swoosh (Dark Blue to Gold Arc wrapping around book) */}
          <path
            d="M 18 52 C 18 68 34 74 52 69 C 68 64 78 48 80 28"
            stroke="url(#swooshGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Shooting 5-Pointed Star of Achievement */}
          <path
            d="M 80 12 L 83.5 20 L 92 21 L 85.5 27.5 L 87.5 36 L 80 31 L 72.5 36 L 74.5 27.5 L 68 21 L 76.5 20 Z"
            fill="url(#starGrad)"
            stroke="#1e3a8a"
            strokeWidth="1.2"
          />

          {/* Inner Mini Star Highlight */}
          <path
            d="M 80 17 L 81.5 21 L 85.5 21.5 L 82.5 24.5 L 83.5 28.5 L 80 26.5 L 76.5 28.5 L 77.5 24.5 L 74.5 21.5 L 78.5 21 Z"
            fill="#fef08a"
          />

          <defs>
            <linearGradient id="leftPageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="rightPageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="swooshGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="40%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="starGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
        </svg>

        {/* Shiny Pulsing Star Accent */}
        <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-amber-300 rounded-full blur-[0.5px] animate-pulse" />
      </div>
    </div>
  );

  if (variant === 'icon-only') {
    return <div className={`inline-flex items-center ${className}`}>{LogoIcon}</div>;
  }

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center gap-2 select-none ${className}`}>
        {LogoIcon}
        <div className="flex flex-col items-center">
          <span className={`font-black tracking-tight text-slate-900 dark:text-white ${dim.text} leading-none`}>
            {platformName}
          </span>
          <span className={`text-[10px] font-extrabold tracking-widest text-amber-600 dark:text-amber-400 uppercase mt-1`}>
            {tagline}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {LogoIcon}
      
      {variant !== 'crest' && (
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className={`font-black tracking-tight text-slate-900 dark:text-white ${dim.text} leading-none uppercase`}>
              {platformName}
            </span>
            <span className={`uppercase font-black tracking-wider ${dim.badge} ${dim.px} rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-xs border border-amber-300/60`}>
              TSS PREP
            </span>
          </div>
          {tagline && (
            <p className={`font-extrabold text-amber-600 dark:text-amber-400 mt-1 leading-none tracking-wider ${dim.subText} hidden sm:block uppercase`}>
              {tagline}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { ThemeMode } from '../utils/theme';
import { Sun, Moon, Monitor } from 'lucide-react';

interface FloatingThemeToggleProps {
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

export const FloatingThemeToggle: React.FC<FloatingThemeToggleProps> = ({
  themeMode,
  onThemeChange,
}) => {
  const [showOptions, setShowOptions] = useState(false);

  // Quick toggle between light and dark
  const handleQuickToggle = () => {
    if (themeMode === 'dark') {
      onThemeChange('light');
    } else {
      onThemeChange('dark');
    }
  };

  return (
    <div 
      className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2 group"
      onMouseLeave={() => setShowOptions(false)}
    >
      {/* Popover Options Menu */}
      {showOptions && (
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-1.5 rounded-2xl shadow-xl flex items-center gap-1 animate-fadeIn text-xs font-bold">
          <button
            onClick={() => {
              onThemeChange('light');
              setShowOptions(false);
            }}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
              themeMode === 'light'
                ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Light Mode"
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Light</span>
          </button>

          <button
            onClick={() => {
              onThemeChange('dark');
              setShowOptions(false);
            }}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
              themeMode === 'dark'
                ? 'bg-indigo-600 text-white font-black shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Dark Mode"
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Dark</span>
          </button>

          <button
            onClick={() => {
              onThemeChange('system');
              setShowOptions(false);
            }}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
              themeMode === 'system'
                ? 'bg-emerald-600 text-white font-black shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="System Preference"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Auto</span>
          </button>
        </div>
      )}

      {/* Main Floating Trigger Button */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleQuickToggle}
          onContextMenu={(e) => {
            e.preventDefault();
            setShowOptions(!showOptions);
          }}
          onMouseEnter={() => setShowOptions(true)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl border focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            themeMode === 'dark'
              ? 'bg-slate-900/90 text-amber-400 border-slate-700/80 hover:border-amber-400/50 shadow-indigo-950/50 hover:scale-110 focus:ring-indigo-500'
              : themeMode === 'light'
              ? 'bg-white/90 text-amber-500 border-slate-200 hover:border-amber-400 shadow-slate-300/60 hover:scale-110 focus:ring-amber-500'
              : 'bg-slate-900/90 text-emerald-400 border-slate-700/80 hover:border-emerald-400/50 hover:scale-110 focus:ring-emerald-500'
          }`}
          aria-label="Toggle Theme (Light / Dark)"
          title={`Current: ${themeMode.toUpperCase()} mode (Click to toggle light/dark, hover for options)`}
        >
          {themeMode === 'dark' ? (
            <Moon className="w-5 h-5 fill-amber-400/20 stroke-[2.2]" />
          ) : themeMode === 'light' ? (
            <Sun className="w-5 h-5 fill-amber-400/30 stroke-[2.2]" />
          ) : (
            <Monitor className="w-5 h-5 stroke-[2.2]" />
          )}
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { UserProfile, AdminSettings } from '../types';
import { WebsiteLogo } from './WebsiteLogo';
import { ThemeMode } from '../utils/theme';
import { 
  GraduationCap, 
  BookOpen, 
  Library, 
  ShieldAlert, 
  User, 
  Heart, 
  Sparkles,
  Search,
  CheckCircle2,
  Lock,
  Cpu,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';

interface NavbarProps {
  user: UserProfile;
  adminSettings: AdminSettings;
  activeTab: 'catalog' | 'library' | 'admin' | 'exam_hub';
  librarySubTab: string;
  setActiveTab: (tab: 'catalog' | 'library' | 'admin' | 'exam_hub') => void;
  setLibrarySubTab: (subTab: string) => void;
  onSwitchRole: (role: 'STUDENT' | 'ADMIN') => void;
  wishlistCount: number;
  enrolledCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onOpenAiSuite?: () => void;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  adminSettings,
  activeTab,
  setActiveTab,
  setLibrarySubTab,
  onSwitchRole,
  wishlistCount,
  enrolledCount,
  searchQuery,
  setSearchQuery,
  onOpenAuth,
  onOpenAiSuite,
  themeMode,
  onThemeChange,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-xs transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Logo & Brand */}
          <div className="cursor-pointer shrink-0" onClick={() => setActiveTab('catalog')}>
            <WebsiteLogo platformName={adminSettings.platformName} size="md" />
          </div>

          {/* Search bar */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search courses, PDF notes, video lessons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-full pl-9 pr-4 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex items-center gap-1 sm:gap-1.5">
            <button
              onClick={() => setActiveTab('exam_hub')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'exam_hub'
                  ? 'bg-amber-500 text-slate-950 font-extrabold shadow-xs'
                  : 'text-amber-800 dark:text-amber-300 hover:text-amber-900 bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <span className="inline">Exam Hub</span>
            </button>

            {onOpenAiSuite && (
              <button
                onClick={onOpenAiSuite}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xs hover:opacity-95 transition-all"
              >
                <Cpu className="w-3.5 h-3.5 text-amber-300" />
                <span className="inline">AI Suite</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('catalog')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'catalog'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Courses</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('library');
                setLibrarySubTab('my-courses');
              }}
              className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'library'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Library className="w-4 h-4" />
              <span>Library</span>
              {enrolledCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-extrabold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-full">
                  {enrolledCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'admin'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-amber-800 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="hidden lg:inline">Admin</span>
            </button>
          </nav>

          {/* User Profile, Login/Register & Theme Switcher */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            
            {/* Theme Mode Toggle (Light / Dark / System) */}
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center text-[10px] font-bold gap-0.5">
              <button
                type="button"
                onClick={() => onThemeChange('light')}
                className={`p-1.5 rounded-lg transition-all ${
                  themeMode === 'light'
                    ? 'bg-white dark:bg-slate-700 text-amber-500 shadow-xs'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
                title="Switch to Light Mode"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onThemeChange('dark')}
                className={`p-1.5 rounded-lg transition-all ${
                  themeMode === 'dark'
                    ? 'bg-slate-900 text-indigo-400 shadow-xs'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
                title="Switch to Dark Mode"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onThemeChange('system')}
                className={`p-1.5 rounded-lg transition-all ${
                  themeMode === 'system'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
                title="System Default Mode"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Student Auth Button */}
            <div className="hidden sm:flex items-center gap-1">
              <button
                onClick={() => onOpenAuth('login')}
                aria-label="Student Login"
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-extrabold transition-all"
              >
                Login
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                aria-label="Student Register"
                className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-xs transition-all"
              >
                Register
              </button>
            </div>

            {/* Current Active User Info */}
            <button
              onClick={() => onOpenAuth('register')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity text-left"
              title="Click to view/update profile"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/30"
              />
              <div className="hidden xl:block text-left">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-none">{user.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                  <span>{user.phone || user.email}</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{user.studentId}</span>
                </div>
              </div>
            </button>

            {/* Quick Switch Role Pill */}
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center text-[10px] font-bold">
              <button
                onClick={() => onSwitchRole('STUDENT')}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  user.role === 'STUDENT'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                title="Switch to Student view"
              >
                Student
              </button>
              <button
                onClick={() => onSwitchRole('ADMIN')}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                title="Switch to Admin controls"
              >
                Admin
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};

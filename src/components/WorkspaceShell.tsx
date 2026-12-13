import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Home,
  LayoutDashboard,
  Menu,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { AppSection, StudentProfile } from '../types';
import { getInitials } from '../utils/calculations';

interface WorkspaceShellProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  profile: StudentProfile;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AppSection; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'My Learning', shortLabel: 'Learn', icon: LayoutDashboard },
  { id: 'tutor', label: 'AI Tutor', shortLabel: 'Tutor', icon: Sparkles },
  { id: 'labs', label: 'Virtual Labs', shortLabel: 'Labs', icon: FlaskConical },
  { id: 'notes', label: 'My Notes', shortLabel: 'Notes', icon: FileText },
  { id: 'subjects', label: 'Subjects', shortLabel: 'Subjects', icon: BookOpen },
  { id: 'quiz', label: 'Quizzes', shortLabel: 'Quizzes', icon: ClipboardCheck },
  { id: 'planner', label: 'Study Planner', shortLabel: 'Planner', icon: CalendarDays },
  { id: 'analytics', label: 'Progress', shortLabel: 'Progress', icon: BarChart3 },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

const MOBILE_BOTTOM_IDS: AppSection[] = ['dashboard', 'labs', 'tutor', 'notes', 'quiz'];

export function WorkspaceShell({ activeSection, onSelectSection, profile, children }: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeLabel = NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'My Learning';
  const initials = getInitials(profile.name);

  const handleNav = (section: AppSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#070d1f] text-slate-200 border-r border-blue-950/60">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNav('landing')}
            className="text-left cursor-pointer group"
          >
            <span className="block text-lg font-bold tracking-tight text-white font-display group-hover:text-sky-300 transition-colors">
              EDUNOVA <span className="text-sky-400">AI</span>
            </span>
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <button
            type="button"
            onClick={() => handleNav('landing')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Home</span>
          </button>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 transition-colors text-left cursor-pointer"
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
              style={{ backgroundColor: profile.avatarColor || '#2563eb' }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{profile.name}</p>
              <p className="text-xs text-slate-400 truncate">{profile.stream || profile.educationLevel}</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header (compact) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#070d1f] text-white border-b border-blue-950/60 px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="p-2 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="text-sm font-bold font-display truncate">
            EDUNOVA <span className="text-sky-400">AI</span> <span className="font-normal text-slate-300">· {activeLabel}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleNav('profile')}
          aria-label="Open Student Profile"
          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 cursor-pointer"
          style={{ backgroundColor: profile.avatarColor || '#2563eb' }}
        >
          {initials}
        </button>
      </header>

      {/* Mobile Collapsible Full Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[61px] bottom-[62px] z-40 bg-[#070d1f] text-slate-200 p-4 overflow-y-auto border-t border-white/10">
          <nav aria-label="Mobile menu" className="space-y-1">
            <button
              type="button"
              onClick={() => handleNav('landing')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 cursor-pointer"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Home</span>
            </button>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive ? 'bg-gradient-to-r from-blue-600 to-sky-600 text-white' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-0">
        <div className="hidden lg:flex items-center justify-between gap-6 px-8 py-4 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="font-medium text-slate-700">EDUNOVA AI</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-slate-950">{activeLabel}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('tutor')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-up">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-1 py-1 grid grid-cols-5"
      >
        {MOBILE_BOTTOM_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              className={`flex flex-col items-center justify-center py-1.5 min-h-[48px] rounded-lg transition-colors cursor-pointer ${
                isActive ? 'text-blue-700 font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="text-[11px] leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

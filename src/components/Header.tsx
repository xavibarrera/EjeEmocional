import { BarChart3, CheckSquare, History, Settings, SlidersHorizontal } from 'lucide-react';
import React from 'react';
import { AppView } from '../types/constructs';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
}

const DESKTOP_NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'assessment', label: 'Autoevaluación' },
  { id: 'evolution', label: 'Evolución' },
  { id: 'constructs', label: 'Constructos' },
  { id: 'history', label: 'Historial' },
];

const MOBILE_NAV_ITEMS: Array<{
  id: AppView;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'assessment', mobileLabel: 'Evaluar', icon: CheckSquare },
  { id: 'evolution', mobileLabel: 'Evolución', icon: BarChart3 },
  { id: 'constructs', mobileLabel: 'Constructos', icon: SlidersHorizontal },
  { id: 'history', mobileLabel: 'Historial', icon: History },
  { id: 'settings', mobileLabel: 'Ajustes', icon: Settings },
];

export function Header({ activeView, onSelectView }: HeaderProps) {
  return (
    <>
      <header className="relative md:sticky md:top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Icon + Wordmark */}
          <button
            type="button"
            onClick={() => onSelectView('assessment')}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded px-1 cursor-pointer"
          >
            <svg
              viewBox="0 0 512 512"
              aria-hidden="true"
              className="w-6 h-6 sm:w-7 sm:h-7 shrink-0"
            >
              <rect width="512" height="512" rx="112" fill="#0F766E" />
              <rect x="96" y="168" width="320" height="24" rx="12" fill="#99F6E4" fillOpacity="0.35" />
              <circle cx="164" cy="180" r="34" fill="#FFFFFF" />
              <rect x="96" y="256" width="320" height="24" rx="12" fill="#99F6E4" fillOpacity="0.35" />
              <circle cx="292" cy="268" r="34" fill="#FFFFFF" />
              <rect x="96" y="344" width="320" height="24" rx="12" fill="#99F6E4" fillOpacity="0.35" />
              <circle cx="216" cy="356" r="34" fill="#FFFFFF" />
            </svg>
            <span>Eje Personal</span>
          </button>

          {/* Zone 2: Desktop single-line text navigation links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded ${
                    isActive
                      ? 'text-teal-800 dark:text-teal-300'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-700 dark:bg-teal-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install Prompt (when eligible) + Ajustes */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={() => onSelectView('settings')}
              className={`hidden md:inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                activeView === 'settings'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ajustes</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${
                  isActive
                    ? 'text-teal-800 dark:text-teal-300'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-3 right-3 h-0.5 bg-teal-700 dark:bg-teal-400 rounded-b"
                  />
                )}
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-medium tracking-tight mt-1 whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

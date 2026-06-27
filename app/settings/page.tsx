'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useTheme } from '@/contexts/ThemeContext';
import { ThemeMode } from '@/types';

const themeOptions: { value: ThemeMode; label: string; desc: string; icon: string }[] = [
  { value: 'light', label: 'Light', desc: 'Clean and bright interface', icon: '☀️' },
  { value: 'dark', label: 'Dark', desc: 'Easy on the eyes at night', icon: '🌙' },
  { value: 'system', label: 'System', desc: 'Match your device settings', icon: '💻' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <DashboardLayout>
      <div className="mb-8 animate-fadeIn">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Customize your app experience</p>
      </div>

      <div className="max-w-2xl space-y-6 animate-fadeIn stagger-1">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
            <h2 className="font-bold text-slate-800 dark:text-white">Appearance</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Choose your preferred theme</p>
          </div>
          <div className="p-6 space-y-3">
            {themeOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                  theme === option.value
                    ? 'border-green-500 bg-green-50/50 dark:bg-green-900/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                <span className="text-2xl">{option.icon}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">{option.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{option.desc}</p>
                </div>
                {theme === option.value && (
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
            <h2 className="font-bold text-slate-800 dark:text-white">About</h2>
          </div>
          <div className="p-6 space-y-3 text-sm text-slate-600 dark:text-slate-400">
            <p><strong className="text-slate-800 dark:text-white">Smart Campus</strong> — Organize. Manage. Simplify Campus Life.</p>
            <p>Version 0.1.0 · Built with Next.js & Tailwind CSS</p>
            <p>All data is stored locally in your browser.</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

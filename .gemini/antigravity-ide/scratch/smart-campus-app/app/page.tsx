'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { useMounted } from '@/hooks/useClientStorage';

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const mounted = useMounted();

  useEffect(() => {
    if (!isLoading && user) {
      router.push(user.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, isLoading, router]);

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] opacity-30"
          style={{
            background: 'radial-gradient(circle at 30% 40%, rgba(22,163,74,0.15) 0%, transparent 50%), radial-gradient(circle at 70% 60%, rgba(34,197,94,0.1) 0%, transparent 50%)',
          }}
        />
        {/* Floating orbs */}
        <div className="absolute top-20 left-[10%] w-72 h-72 bg-green-500/10 rounded-full blur-3xl" style={{ animation: 'float 6s ease-in-out infinite' }} />
        <div className="absolute bottom-20 right-[15%] w-96 h-96 bg-emerald-500/8 rounded-full blur-3xl" style={{ animation: 'float 8s ease-in-out infinite 2s' }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight">Smart Campus</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Log in
          </Link>
          <Link href="/signup" className="px-5 py-2.5 text-sm font-semibold bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/25 hover:shadow-green-500/40">
            Sign up
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-16 md:pt-24 pb-20">
        <div className="animate-fadeIn">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Your Campus, Simplified
          </div>
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 animate-fadeIn stagger-1">
          <span className="block">Organize. Manage.</span>
          <span className="gradient-text">Simplify Campus Life.</span>
        </h1>

        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-10 animate-fadeIn stagger-2">
          One app for everything — timetable, tasks, attendance, notices, and notes.
          Built for students who want to stay on top of their academic game.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 animate-fadeIn stagger-3">
          <Link href="/signup" className="px-8 py-3.5 text-base font-semibold bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-xl shadow-green-500/25 hover:shadow-green-500/40 hover:scale-105">
            Get Started Free →
          </Link>
          <Link href="/login" className="px-8 py-3.5 text-base font-semibold border border-slate-700 rounded-xl hover:bg-slate-800/50 transition-all hover:border-slate-600">
            I have an account
          </Link>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-4xl w-full animate-fadeIn stagger-4">
          {[
            { icon: '📅', title: 'Timetable', desc: 'Weekly class schedule' },
            { icon: '✅', title: 'Tasks', desc: 'Track assignments' },
            { icon: '📊', title: 'Attendance', desc: 'Mark & monitor' },
            { icon: '📝', title: 'Notes', desc: 'Personal notebook' },
          ].map((f) => (
            <div key={f.title} className="p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all hover:border-green-500/30 group cursor-default">
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{f.icon}</div>
              <h3 className="font-semibold text-white mb-1">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 mt-16 animate-fadeIn stagger-5">
          {[
            { value: '8+', label: 'Features' },
            { value: '100%', label: 'Responsive' },
            { value: 'Free', label: 'Forever' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl md:text-4xl font-extrabold gradient-text">{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 text-slate-600 text-sm border-t border-slate-800/50">
        <p>Smart Campus Utility App &middot; Built with Next.js &amp; Tailwind CSS</p>
      </footer>
    </div>
  );
}

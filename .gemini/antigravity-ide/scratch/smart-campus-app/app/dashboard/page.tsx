'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useClientStorage } from '@/hooks/useClientStorage';
import { Task, TimetableEntry, Notice, AttendanceSubject } from '@/types';
import { formatTime } from '@/lib/formatTime';
import Link from 'next/link';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function DashboardPage() {
  const { user } = useAuth();
  const { value: tasks, mounted: tasksMounted } = useClientStorage<Task[]>('sc_tasks_' + (user?.id ?? ''), [], !!user);
  const { value: timetable, mounted: ttMounted } = useClientStorage<TimetableEntry[]>('sc_timetable_' + (user?.id ?? ''), [], !!user);
  const { value: notices, mounted: noticesMounted } = useClientStorage<Notice[]>('sc_notices', [], !!user);
  const { value: attendance, mounted: attMounted } = useClientStorage<AttendanceSubject[]>('sc_attendance_' + (user?.id ?? ''), [], !!user);

  const mounted = !!user && tasksMounted && ttMounted && noticesMounted && attMounted;

  if (!mounted) return <DashboardLayout><div /></DashboardLayout>;

  const today = DAYS[new Date().getDay()];
  const todayClasses = timetable
    .filter(t => t.day === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const pendingTasks = tasks.filter(t => !t.completed).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const tasksDueCount = pendingTasks.length;

  const totalClasses = attendance.reduce((s, a) => s + a.totalClasses, 0);
  const attendedClasses = attendance.reduce((s, a) => s + a.attendedClasses, 0);
  const overallAttendance = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;

  const recentNotices = notices.slice(0, 4);

  const formatDueDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'Overdue';
    if (diff === 0) return 'Due today';
    if (diff === 1) return 'Due tomorrow';
    return `Due in ${diff} days`;
  };

  const getDueBadgeColor = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'bg-red-100 text-red-700';
    if (diff <= 1) return 'bg-orange-100 text-orange-700';
    if (diff <= 3) return 'bg-yellow-100 text-yellow-700';
    return 'bg-green-100 text-green-700';
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 animate-fadeIn">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back, {user?.name?.split(' ')[0] || 'Student'}!</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {/* Tasks Due */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 card-hover animate-fadeIn stagger-1">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Tasks Due</span>
          </div>
          <p className="text-3xl font-extrabold text-slate-800">{tasksDueCount}</p>
          <p className="text-sm text-slate-500 mt-1">pending assignments</p>
        </div>

        {/* Attendance */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 card-hover animate-fadeIn stagger-2">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Attendance</span>
          </div>
          <p className="text-3xl font-extrabold text-slate-800">{overallAttendance}%</p>
          <div className="mt-2 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${overallAttendance}%`,
                background: overallAttendance >= 75 ? 'linear-gradient(90deg, #22c55e, #16a34a)' : overallAttendance >= 65 ? '#f59e0b' : '#ef4444'
              }}
            />
          </div>
        </div>

        {/* Notices */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 card-hover animate-fadeIn stagger-3">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">New Notices</span>
          </div>
          <p className="text-3xl font-extrabold text-slate-800">{notices.length}</p>
          <p className="text-sm text-slate-500 mt-1">important updates</p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn stagger-4">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Today&apos;s Schedule</h2>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">{today}</span>
          </div>
          <div className="divide-y divide-slate-50">
            {todayClasses.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <div className="text-4xl mb-3">🎉</div>
                <p className="text-slate-500 text-sm">No classes today!</p>
              </div>
            ) : (
              todayClasses.map((cls) => (
                <div key={cls.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50/50 transition-colors">
                  <div className="text-sm font-mono text-slate-400 w-24 shrink-0">
                    {formatTime(cls.startTime)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{cls.subject}</p>
                    <p className="text-xs text-slate-400">{cls.room}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <Link href="/timetable" className="block text-center py-3 text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50/50 transition-colors border-t border-slate-100">
            View Full Timetable →
          </Link>
        </div>

        {/* Upcoming Tasks */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn stagger-5">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Upcoming Tasks</h2>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{tasksDueCount} pending</span>
          </div>
          <div className="divide-y divide-slate-50">
            {pendingTasks.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <div className="text-4xl mb-3">✅</div>
                <p className="text-slate-500 text-sm">All tasks completed!</p>
              </div>
            ) : (
              pendingTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50/50 transition-colors">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    task.priority === 'high' ? 'bg-red-400' : task.priority === 'medium' ? 'bg-yellow-400' : 'bg-blue-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{task.title}</p>
                    <p className="text-xs text-slate-400 truncate">{task.description}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${getDueBadgeColor(task.dueDate)}`}>
                    {formatDueDate(task.dueDate)}
                  </span>
                </div>
              ))
            )}
          </div>
          <Link href="/tasks" className="block text-center py-3 text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50/50 transition-colors border-t border-slate-100">
            View All Tasks →
          </Link>
        </div>
      </div>

      {/* Recent Notices */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Recent Notices</h2>
          <Link href="/notices" className="text-sm font-medium text-green-600 hover:text-green-700 transition-colors">
            View All
          </Link>
        </div>
        <div className="divide-y divide-slate-50">
          {recentNotices.map((notice) => (
            <div key={notice.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50/50 transition-colors">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                notice.category === 'event' ? 'bg-purple-50 text-purple-500'
                : notice.category === 'exam' ? 'bg-red-50 text-red-500'
                : notice.category === 'academic' ? 'bg-blue-50 text-blue-500'
                : 'bg-slate-100 text-slate-500'
              }`}>
                {notice.category === 'event' ? '🎉' : notice.category === 'exam' ? '📝' : notice.category === 'academic' ? '🎓' : '📢'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">{notice.title}</p>
                <p className="text-xs text-slate-400">{new Date(notice.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
              </div>
              {notice.pinned && (
                <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full shrink-0">Pinned</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

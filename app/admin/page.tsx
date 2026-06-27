'use client';

import AdminLayout from '@/components/AdminLayout';
import { useClientStorage, useMounted } from '@/hooks/useClientStorage';
import { getItem } from '@/lib/storage';
import { User, Notice } from '@/types';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const mounted = useMounted();
  const { value: notices } = useClientStorage<Notice[]>('sc_notices', []);

  if (!mounted) return <AdminLayout><div /></AdminLayout>;

  const users = getItem<User[]>('sc_users', []);
  const students = users.filter(u => u.role === 'student');
  const pinnedNotices = notices.filter(n => n.pinned).length;

  const stats = [
    { label: 'Total Students', value: students.length, icon: '👥', color: 'from-blue-500 to-indigo-600' },
    { label: 'Active Notices', value: notices.length, icon: '📢', color: 'from-purple-500 to-violet-600' },
    { label: 'Pinned Notices', value: pinnedNotices, icon: '📌', color: 'from-amber-500 to-orange-600' },
    { label: 'Departments', value: new Set(students.map(s => s.department).filter(Boolean)).size, icon: '🏛️', color: 'from-green-500 to-emerald-600' },
  ];

  const recentStudents = [...students]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <AdminLayout>
      <div className="mb-8 animate-fadeIn">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Admin Overview</h1>
        <p className="text-slate-500 mt-1">Manage campus announcements and student accounts</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 animate-fadeIn">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{stat.icon}</span>
              <div className={`w-2 h-8 rounded-full bg-gradient-to-b ${stat.color}`} />
            </div>
            <p className="text-3xl font-extrabold text-slate-800">{stat.value}</p>
            <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Quick Actions</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/admin/notices" className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all">
              <span className="text-xl">📢</span>
              <div>
                <p className="text-sm font-semibold text-slate-800">Manage Notices</p>
                <p className="text-xs text-slate-400">Create & edit announcements</p>
              </div>
            </Link>
            <Link href="/admin/users" className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all">
              <span className="text-xl">👥</span>
              <div>
                <p className="text-sm font-semibold text-slate-800">View Students</p>
                <p className="text-xs text-slate-400">Browse registered accounts</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Recent Signups</h2>
            <Link href="/admin/users" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View all</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentStudents.length === 0 ? (
              <div className="px-6 py-10 text-center text-slate-400 text-sm">No students registered yet</div>
            ) : (
              recentStudents.map(student => (
                <div key={student.id} className="flex items-center gap-4 px-6 py-3.5">
                  <div className="w-9 h-9 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{student.name}</p>
                    <p className="text-xs text-slate-400">{student.department} · {student.semester}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    {new Date(student.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-sm text-indigo-700">
        <strong>Demo credentials:</strong> admin@smartcampus.com / admin123
      </div>
    </AdminLayout>
  );
}

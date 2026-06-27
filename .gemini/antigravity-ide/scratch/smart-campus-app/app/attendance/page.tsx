'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useClientStorage } from '@/hooks/useClientStorage';
import { AttendanceSubject } from '@/types';

export default function AttendancePage() {
  const { user } = useAuth();
  const { value: subjects, save: saveSubjects, mounted } = useClientStorage<AttendanceSubject[]>(
    'sc_attendance_' + (user?.id ?? ''),
    [],
    !!user
  );

  if (!mounted) return <DashboardLayout><div /></DashboardLayout>;

  const totalAll = subjects.reduce((s, a) => s + a.totalClasses, 0);
  const attendedAll = subjects.reduce((s, a) => s + a.attendedClasses, 0);
  const overallPct = totalAll > 0 ? Math.round((attendedAll / totalAll) * 100) : 0;

  const markAttendance = (id: string, status: 'present' | 'absent') => {
    saveSubjects(subjects.map(s => {
      if (s.id !== id) return s;
      return {
        ...s,
        totalClasses: s.totalClasses + 1,
        attendedClasses: status === 'present' ? s.attendedClasses + 1 : s.attendedClasses,
      };
    }));
  };

  const getColor = (pct: number) => {
    if (pct >= 75) return { text: 'text-green-600', bg: 'bg-green-50', bar: 'from-green-400 to-emerald-500', ring: '#22c55e' };
    if (pct >= 65) return { text: 'text-yellow-600', bg: 'bg-yellow-50', bar: 'from-yellow-400 to-amber-500', ring: '#f59e0b' };
    return { text: 'text-red-600', bg: 'bg-red-50', bar: 'from-red-400 to-rose-500', ring: '#ef4444' };
  };

  const overallColor = getColor(overallPct);

  // SVG circle calculations
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallPct / 100) * circumference;

  return (
    <DashboardLayout>
      <div className="mb-6 animate-fadeIn">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Attendance</h1>
        <p className="text-slate-500 mt-1">Track your class attendance</p>
      </div>

      {/* Overall attendance circle */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 mb-6 animate-fadeIn stagger-1">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <div className="relative">
            <svg width="150" height="150" className="circular-progress">
              <circle cx="75" cy="75" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="10" />
              <circle
                cx="75" cy="75" r={radius} fill="none"
                stroke={overallColor.ring}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 1s ease-out' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-800">{overallPct}%</span>
              <span className="text-xs text-slate-400">Overall</span>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold text-slate-800 mb-2">Overall Attendance</h2>
            <p className="text-slate-500 text-sm mb-4">
              You&apos;ve attended {attendedAll} out of {totalAll} classes across all subjects.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-800">{subjects.length}</p>
                <p className="text-xs text-slate-400">Subjects</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{attendedAll}</p>
                <p className="text-xs text-slate-400">Attended</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-500">{totalAll - attendedAll}</p>
                <p className="text-xs text-slate-400">Missed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise attendance */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn stagger-2">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Subject-wise Attendance</h2>
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Attended</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Percentage</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Progress</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mark Today</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {subjects.map(sub => {
                const pct = sub.totalClasses > 0 ? Math.round((sub.attendedClasses / sub.totalClasses) * 100) : 0;
                const color = getColor(pct);
                return (
                  <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-700">{sub.name}</p>
                    </td>
                    <td className="text-center px-4 py-4 text-sm font-medium text-slate-600">{sub.attendedClasses}</td>
                    <td className="text-center px-4 py-4 text-sm font-medium text-slate-600">{sub.totalClasses}</td>
                    <td className="text-center px-4 py-4">
                      <span className={`text-sm font-bold ${color.text}`}>{pct}%</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden mx-auto">
                        <div className={`h-full rounded-full bg-gradient-to-r ${color.bar}`} style={{ width: `${pct}%`, transition: 'width 0.5s ease-out' }} />
                      </div>
                    </td>
                    <td className="text-center px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => markAttendance(sub.id, 'present')} className="px-3 py-1.5 text-xs font-medium bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">Present</button>
                        <button onClick={() => markAttendance(sub.id, 'absent')} className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">Absent</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-slate-50">
          {subjects.map(sub => {
            const pct = sub.totalClasses > 0 ? Math.round((sub.attendedClasses / sub.totalClasses) * 100) : 0;
            const color = getColor(pct);
            return (
              <div key={sub.id} className="px-5 py-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-slate-700">{sub.name}</p>
                  <span className={`text-sm font-bold ${color.text}`}>{pct}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                  <div className={`h-full rounded-full bg-gradient-to-r ${color.bar}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{sub.attendedClasses}/{sub.totalClasses} classes</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => markAttendance(sub.id, 'present')} className="px-3 py-1.5 text-xs font-medium bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">Present</button>
                    <button onClick={() => markAttendance(sub.id, 'absent')} className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">Absent</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}

'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useClientStorage } from '@/hooks/useClientStorage';
import { generateId } from '@/lib/storage';
import { TimetableEntry } from '@/types';
import { formatTime } from '@/lib/formatTime';
import { useState } from 'react';

const DAYS: TimetableEntry['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TimetablePage() {
  const { user } = useAuth();
  const { value: entries, save: saveEntries, mounted } = useClientStorage<TimetableEntry[]>(
    'sc_timetable_' + (user?.id ?? ''),
    [],
    !!user
  );
  const [selectedDay, setSelectedDay] = useState<TimetableEntry['day']>(() => {
    const d = new Date().getDay();
    return d === 0 ? 'Monday' : DAYS[d - 1];
  });
  const [showModal, setShowModal] = useState(false);
  const [editEntry, setEditEntry] = useState<TimetableEntry | null>(null);
  const [form, setForm] = useState({ subject: '', room: '', faculty: '', startTime: '09:00', endTime: '10:00' });

  if (!mounted) return <DashboardLayout><div /></DashboardLayout>;

  const dayEntries = entries
    .filter(e => e.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const openAdd = () => {
    setEditEntry(null);
    setForm({ subject: '', room: '', faculty: '', startTime: '09:00', endTime: '10:00' });
    setShowModal(true);
  };

  const openEdit = (entry: TimetableEntry) => {
    setEditEntry(entry);
    setForm({ subject: entry.subject, room: entry.room, faculty: entry.faculty, startTime: entry.startTime, endTime: entry.endTime });
    setShowModal(true);
  };

  const save = () => {
    if (!user || !form.subject) return;
    if (editEntry) {
      saveEntries(entries.map(e => e.id === editEntry.id ? { ...e, ...form } : e));
    } else {
      const newEntry: TimetableEntry = { id: generateId(), day: selectedDay, ...form, userId: user.id };
      saveEntries([...entries, newEntry]);
    }
    setShowModal(false);
  };

  const remove = (id: string) => {
    saveEntries(entries.filter(e => e.id !== id));
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Timetable</h1>
          <p className="text-slate-500 mt-1">Manage your weekly class schedule</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/20 text-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          Add Class
        </button>
      </div>

      {/* Day tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 animate-fadeIn stagger-1">
        {DAYS.map(day => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              selectedDay === day
                ? 'bg-green-500 text-white shadow-md shadow-green-500/25'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      {/* Schedule */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn stagger-2">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-800">{selectedDay}</h2>
          <span className="text-xs text-slate-400">{dayEntries.length} classes</span>
        </div>
        {dayEntries.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="text-5xl mb-4">📅</div>
            <p className="text-slate-500 mb-1">No classes on {selectedDay}</p>
            <p className="text-sm text-slate-400">Click &quot;Add Class&quot; to add one</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {dayEntries.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/50 transition-colors group">
                <div className="w-20 shrink-0">
                  <p className="text-sm font-semibold text-slate-700">{formatTime(entry.startTime)}</p>
                  <p className="text-xs text-slate-400">{formatTime(entry.endTime)}</p>
                </div>
                <div className="w-1 h-10 bg-gradient-to-b from-green-400 to-emerald-500 rounded-full shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{entry.subject}</p>
                  <p className="text-xs text-slate-400">{entry.room} • {entry.faculty}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(entry)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => remove(entry.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay animate-fadeIn" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-scaleIn" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">{editEntry ? 'Edit Class' : 'Add Class'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
                <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Data Structures" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Time</label>
                  <input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">End Time</label>
                  <input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Room</label>
                <input value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} placeholder="e.g. Room 201" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Faculty</label>
                <input value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })} placeholder="e.g. Dr. Sharma" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
              <button onClick={save} className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-md shadow-green-500/20">
                {editEntry ? 'Update' : 'Add Class'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

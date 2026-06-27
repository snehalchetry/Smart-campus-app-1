'use client';

import AdminLayout from '@/components/AdminLayout';
import { useClientStorage } from '@/hooks/useClientStorage';
import { getItem, setItem } from '@/lib/storage';
import { User } from '@/types';
import { useState } from 'react';

export default function AdminUsersPage() {
  const { mounted } = useClientStorage<User[]>('sc_users', []);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  if (!mounted) return <AdminLayout><div /></AdminLayout>;

  const users = getItem<User[]>('sc_users', []);
  const students = users
    .filter(u => u.role === 'student')
    .filter(u => {
      if (!search) return true;
      const q = search.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.department.toLowerCase().includes(q);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleDelete = (id: string) => {
    const updated = users.filter(u => u.id !== id);
    setItem('sc_users', updated);
    const current = getItem<User | null>('sc_current_user', null);
    if (current?.id === id) {
      setItem('sc_current_user', null);
    }
    setDeleteId(null);
    setRefreshKey(k => k + 1);
  };

  return (
    <AdminLayout key={refreshKey}>
      <div className="mb-6 animate-fadeIn">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Registered Students</h1>
        <p className="text-slate-500 mt-1">{students.length} student accounts</p>
      </div>

      <div className="mb-6 animate-fadeIn">
        <div className="relative max-w-md">
          <svg className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, or department..."
            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn">
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50/50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
          <div className="col-span-4">Student</div>
          <div className="col-span-3">Department</div>
          <div className="col-span-2">Semester</div>
          <div className="col-span-2">Joined</div>
          <div className="col-span-1 text-center">Action</div>
        </div>

        {students.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="text-5xl mb-4">👥</div>
            <p className="text-slate-500">{search ? 'No students match your search' : 'No students registered yet'}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {students.map(student => (
              <div key={student.id} className="px-6 py-4 hover:bg-slate-50/50 transition-colors">
                <div className="md:grid md:grid-cols-12 md:gap-4 md:items-center">
                  <div className="col-span-4 flex items-center gap-3 mb-2 md:mb-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-700 truncate">{student.name}</p>
                      <p className="text-xs text-slate-400 truncate">{student.email}</p>
                    </div>
                  </div>
                  <div className="col-span-3 text-sm text-slate-600 mb-1 md:mb-0">{student.department || '—'}</div>
                  <div className="col-span-2 text-sm text-slate-600 mb-1 md:mb-0">{student.semester || '—'}</div>
                  <div className="col-span-2 text-xs text-slate-400 mb-2 md:mb-0">
                    {new Date(student.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div className="col-span-1 flex md:justify-center">
                    <button
                      onClick={() => setDeleteId(student.id)}
                      className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay animate-fadeIn" onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 animate-scaleIn" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-slate-800 mb-2">Remove student?</h3>
            <p className="text-sm text-slate-500 mb-6">This will permanently delete their account and data.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="px-4 py-2 text-sm font-semibold bg-red-500 text-white rounded-xl hover:bg-red-600">Remove</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

'use client';

import AdminLayout from '@/components/AdminLayout';
import { useClientStorage } from '@/hooks/useClientStorage';
import { generateId } from '@/lib/storage';
import { Notice } from '@/types';
import { useState } from 'react';

type Category = Notice['category'];

const emptyForm = {
  title: '',
  content: '',
  author: '',
  category: 'general' as Category,
  pinned: false,
};

export default function AdminNoticesPage() {
  const { value: notices, save: saveNotices, mounted } = useClientStorage<Notice[]>('sc_notices', []);
  const [showModal, setShowModal] = useState(false);
  const [editNotice, setEditNotice] = useState<Notice | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  if (!mounted) return <AdminLayout><div /></AdminLayout>;

  const openAdd = () => {
    setEditNotice(null);
    setForm({ ...emptyForm, author: 'Admin' });
    setShowModal(true);
  };

  const openEdit = (notice: Notice) => {
    setEditNotice(notice);
    setForm({
      title: notice.title,
      content: notice.content,
      author: notice.author,
      category: notice.category,
      pinned: notice.pinned,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.content.trim()) return;

    if (editNotice) {
      saveNotices(notices.map(n =>
        n.id === editNotice.id
          ? { ...n, ...form, date: n.date }
          : n
      ));
    } else {
      const newNotice: Notice = {
        id: generateId(),
        ...form,
        date: new Date().toISOString(),
      };
      saveNotices([newNotice, ...notices]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    saveNotices(notices.filter(n => n.id !== id));
    setDeleteId(null);
  };

  const togglePin = (id: string) => {
    saveNotices(notices.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n));
  };

  const sorted = [...notices].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Manage Notices</h1>
          <p className="text-slate-500 mt-1">Create and publish campus announcements</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-600 hover:to-violet-700 transition-all shadow-lg shadow-indigo-500/20 text-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          New Notice
        </button>
      </div>

      <div className="space-y-3 animate-fadeIn">
        {sorted.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-slate-100">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-slate-500">No notices yet. Create your first announcement.</p>
          </div>
        ) : (
          sorted.map(notice => (
            <div key={notice.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="text-sm font-semibold text-slate-800">{notice.title}</h3>
                    {notice.pinned && (
                      <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Pinned</span>
                    )}
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full capitalize">{notice.category}</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2">
                    {notice.author} · {new Date(notice.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                  <p className="text-sm text-slate-600 line-clamp-2">{notice.content}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => togglePin(notice.id)}
                    title={notice.pinned ? 'Unpin' : 'Pin'}
                    className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    📌
                  </button>
                  <button onClick={() => openEdit(notice)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => setDeleteId(notice.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay animate-fadeIn" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 animate-scaleIn" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">{editNotice ? 'Edit Notice' : 'New Notice'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm" placeholder="Notice title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Content</label>
                <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={4} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm resize-none" placeholder="Announcement details..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Author</label>
                  <input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as Category })} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm">
                    <option value="general">General</option>
                    <option value="academic">Academic</option>
                    <option value="exam">Exam</option>
                    <option value="event">Event</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.pinned} onChange={e => setForm({ ...form, pinned: e.target.checked })} className="rounded border-slate-300 text-indigo-600" />
                <span className="text-sm text-slate-700">Pin this notice</span>
              </label>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
              <button onClick={handleSave} className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-xl">
                {editNotice ? 'Update' : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay animate-fadeIn" onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 animate-scaleIn" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-slate-800 mb-2">Delete notice?</h3>
            <p className="text-sm text-slate-500 mb-6">This will remove the notice for all students.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="px-4 py-2 text-sm font-semibold bg-red-500 text-white rounded-xl hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

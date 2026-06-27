'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useClientStorage } from '@/hooks/useClientStorage';
import { generateId } from '@/lib/storage';
import { Note } from '@/types';
import { useState } from 'react';

const NOTE_COLORS = [
  { name: 'White', value: '#ffffff', dark: '#1e293b' },
  { name: 'Yellow', value: '#fef9c3', dark: '#422006' },
  { name: 'Green', value: '#dcfce7', dark: '#052e16' },
  { name: 'Blue', value: '#dbeafe', dark: '#172554' },
  { name: 'Purple', value: '#f3e8ff', dark: '#3b0764' },
  { name: 'Pink', value: '#fce7f3', dark: '#500724' },
  { name: 'Orange', value: '#ffedd5', dark: '#431407' },
  { name: 'Teal', value: '#ccfbf1', dark: '#042f2e' },
];

export default function NotesPage() {
  const { user } = useAuth();
  const { value: notes, save: saveNotes, mounted } = useClientStorage<Note[]>(
    'sc_notes_' + (user?.id ?? ''),
    [],
    !!user
  );
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [form, setForm] = useState({ title: '', content: '', color: '#ffffff' });
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  if (!mounted) return <DashboardLayout><div /></DashboardLayout>;

  const filtered = notes
    .filter(n => {
      if (!search) return true;
      const q = search.toLowerCase();
      return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
    })
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const openAdd = () => {
    setEditNote(null);
    setForm({ title: '', content: '', color: '#ffffff' });
    setShowModal(true);
  };

  const openEdit = (note: Note) => {
    setEditNote(note);
    setForm({ title: note.title, content: note.content, color: note.color });
    setShowModal(true);
  };

  const save = () => {
    if (!user || !form.title.trim()) return;
    const now = new Date().toISOString();
    if (editNote) {
      saveNotes(notes.map(n =>
        n.id === editNote.id
          ? { ...n, title: form.title, content: form.content, color: form.color, updatedAt: now }
          : n
      ));
    } else {
      const newNote: Note = {
        id: generateId(),
        title: form.title,
        content: form.content,
        color: form.color,
        createdAt: now,
        updatedAt: now,
        userId: user.id,
      };
      saveNotes([newNote, ...notes]);
    }
    setShowModal(false);
  };

  const remove = (id: string) => {
    saveNotes(notes.filter(n => n.id !== id));
    setDeleteConfirm(null);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Notes</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Create, edit and organize your personal notes</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/20 text-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          New Note
        </button>
      </div>

      {/* Search */}
      <div className="mb-6 animate-fadeIn stagger-1">
        <div className="relative max-w-md">
          <svg className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-800 dark:text-white hover:border-slate-300 dark:hover:border-slate-500 transition-all"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          )}
        </div>
      </div>

      {/* Notes grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-16 text-center shadow-sm border border-slate-100 dark:border-slate-700 animate-fadeIn stagger-2">
          <div className="text-6xl mb-4">{search ? '🔍' : '📝'}</div>
          <p className="text-slate-500 dark:text-slate-400 mb-2 font-medium">
            {search ? 'No notes match your search' : 'No notes yet'}
          </p>
          <p className="text-sm text-slate-400 dark:text-slate-500">
            {search ? 'Try a different search term' : 'Click "New Note" to create your first note'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn stagger-2">
          {filtered.map(note => (
            <div
              key={note.id}
              className="rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-600/50 card-hover cursor-pointer group relative overflow-hidden"
              style={{ backgroundColor: note.color || '#ffffff' }}
              onClick={() => openEdit(note)}
            >
              {/* Subtle top accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-400/40 to-emerald-500/40 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="flex items-start justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800 line-clamp-1 flex-1 mr-2">{note.title}</h3>
                <button
                  onClick={(e) => { e.stopPropagation(); setDeleteConfirm(note.id); }}
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 shrink-0"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <p className="text-xs text-slate-600 line-clamp-4 mb-4 leading-relaxed whitespace-pre-wrap">
                {note.content || 'No content'}
              </p>
              <p className="text-[10px] text-slate-400 font-medium">
                {formatDate(note.updatedAt)}
              </p>

              {/* Delete confirmation overlay */}
              {deleteConfirm === note.id && (
                <div className="absolute inset-0 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl animate-fadeIn" onClick={e => e.stopPropagation()}>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white mb-1">Delete this note?</p>
                  <p className="text-xs text-slate-500 mb-4">This action cannot be undone</p>
                  <div className="flex gap-2">
                    <button onClick={() => setDeleteConfirm(null)} className="px-4 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
                    <button onClick={() => remove(note.id)} className="px-4 py-1.5 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay animate-fadeIn" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg mx-4 animate-scaleIn" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 dark:text-white">{editNote ? 'Edit Note' : 'New Note'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Title</label>
                <input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Note title..."
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white hover:border-slate-400 transition-all"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Content</label>
                <textarea
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  placeholder="Write your note here..."
                  rows={6}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white hover:border-slate-400 transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {NOTE_COLORS.map(c => (
                    <button
                      key={c.value}
                      onClick={() => setForm({ ...form, color: c.value })}
                      className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                        form.color === c.value ? 'border-green-500 ring-2 ring-green-500/30 scale-110' : 'border-slate-200 dark:border-slate-600'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
              <button onClick={save} className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-md shadow-green-500/20">
                {editNote ? 'Save Changes' : 'Create Note'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

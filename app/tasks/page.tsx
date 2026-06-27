'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useClientStorage } from '@/hooks/useClientStorage';
import { generateId } from '@/lib/storage';
import { Task } from '@/types';
import { useState } from 'react';

type Filter = 'all' | 'pending' | 'completed';

export default function TasksPage() {
  const { user } = useAuth();
  const { value: tasks, save: saveTasks, mounted } = useClientStorage<Task[]>(
    'sc_tasks_' + (user?.id ?? ''),
    [],
    !!user
  );
  const [filter, setFilter] = useState<Filter>('all');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', priority: 'medium' as Task['priority'] });

  if (!mounted) return <DashboardLayout><div /></DashboardLayout>;

  const filtered = tasks.filter(t => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const toggleComplete = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const openAdd = () => {
    setEditTask(null);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 3);
    setForm({ title: '', description: '', dueDate: tomorrow.toISOString().split('T')[0], priority: 'medium' });
    setShowModal(true);
  };

  const openEdit = (task: Task) => {
    setEditTask(task);
    setForm({ title: task.title, description: task.description, dueDate: new Date(task.dueDate).toISOString().split('T')[0], priority: task.priority });
    setShowModal(true);
  };

  const save = () => {
    if (!user || !form.title) return;
    if (editTask) {
      saveTasks(tasks.map(t => t.id === editTask.id ? { ...t, ...form, dueDate: new Date(form.dueDate).toISOString() } : t));
    } else {
      const newTask: Task = {
        id: generateId(),
        ...form,
        dueDate: new Date(form.dueDate).toISOString(),
        completed: false,
        createdAt: new Date().toISOString(),
        userId: user.id,
      };
      saveTasks([...tasks, newTask]);
    }
    setShowModal(false);
  };

  const remove = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const getPriorityStyles = (p: string) => {
    switch (p) {
      case 'high': return { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-400', border: 'border-red-200' };
      case 'medium': return { bg: 'bg-yellow-50', text: 'text-yellow-600', dot: 'bg-yellow-400', border: 'border-yellow-200' };
      default: return { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-400', border: 'border-blue-200' };
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Tasks</h1>
          <p className="text-slate-500 mt-1">Track your assignments and deadlines</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/20 text-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          Add Task
        </button>
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6 animate-fadeIn stagger-1">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-700">Overall Progress</span>
          <span className="text-sm font-bold text-slate-800">{completedCount}/{tasks.length} completed</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #22c55e, #16a34a)',
            }}
          />
        </div>
        <p className="text-xs text-slate-400 mt-2">{progress}% complete</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 animate-fadeIn stagger-2">
        {(['all', 'pending', 'completed'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
              filter === f
                ? 'bg-green-500 text-white shadow-md shadow-green-500/25'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {f} {f === 'all' ? `(${tasks.length})` : f === 'pending' ? `(${tasks.length - completedCount})` : `(${completedCount})`}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-3 animate-fadeIn stagger-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-slate-100">
            <div className="text-5xl mb-4">{filter === 'completed' ? '🎯' : '✅'}</div>
            <p className="text-slate-500">{filter === 'completed' ? 'No completed tasks yet' : filter === 'pending' ? 'All tasks completed!' : 'No tasks yet'}</p>
          </div>
        ) : (
          filtered.map(task => {
            const ps = getPriorityStyles(task.priority);
            return (
              <div key={task.id} className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 card-hover group ${task.completed ? 'opacity-60' : ''}`}>
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleComplete(task.id)}
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                      task.completed ? 'bg-green-500 border-green-500' : 'border-slate-300 hover:border-green-400'
                    }`}
                  >
                    {task.completed && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className={`text-sm font-semibold ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.title}</h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ps.bg} ${ps.text} capitalize`}>{task.priority}</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-2">{task.description}</p>
                    <span className="text-xs text-slate-400">
                      📅 {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(task)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => remove(task.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay animate-fadeIn" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-scaleIn" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">{editTask ? 'Edit Task' : 'Add Task'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. DBMS Assignment" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What needs to be done?" rows={3} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Due Date</label>
                  <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Priority</label>
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Task['priority'] })} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white hover:border-slate-400 transition-all appearance-none cursor-pointer">
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
              <button onClick={save} className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-md shadow-green-500/20">
                {editTask ? 'Update' : 'Add Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

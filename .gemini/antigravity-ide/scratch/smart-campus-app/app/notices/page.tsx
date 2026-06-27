'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useClientStorage } from '@/hooks/useClientStorage';
import { Notice } from '@/types';
import { useState } from 'react';

type Category = 'all' | 'general' | 'exam' | 'event' | 'academic';

export default function NoticesPage() {
  const { value: notices, mounted } = useClientStorage<Notice[]>('sc_notices', []);
  const [filter, setFilter] = useState<Category>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!mounted) return <DashboardLayout><div /></DashboardLayout>;

  const filtered = notices
    .filter(n => filter === 'all' || n.category === filter)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'event': return '🎉';
      case 'exam': return '📝';
      case 'academic': return '🎓';
      default: return '📢';
    }
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'event': return 'bg-purple-50 text-purple-600';
      case 'exam': return 'bg-red-50 text-red-600';
      case 'academic': return 'bg-blue-50 text-blue-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6 animate-fadeIn">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Notice Board</h1>
        <p className="text-slate-500 mt-1">Stay updated with important announcements</p>
      </div>

      {/* Category filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 animate-fadeIn stagger-1">
        {(['all', 'general', 'academic', 'exam', 'event'] as Category[]).map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize whitespace-nowrap ${
              filter === cat
                ? 'bg-green-500 text-white shadow-md shadow-green-500/25'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {cat === 'all' ? `All (${notices.length})` : cat}
          </button>
        ))}
      </div>

      {/* Notices list */}
      <div className="space-y-3 animate-fadeIn stagger-2">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-slate-100">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-slate-500">No notices in this category</p>
          </div>
        ) : (
          filtered.map(notice => (
            <div
              key={notice.id}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden card-hover cursor-pointer"
              onClick={() => setExpandedId(expandedId === notice.id ? null : notice.id)}
            >
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-lg ${
                    notice.category === 'event' ? 'bg-purple-50'
                    : notice.category === 'exam' ? 'bg-red-50'
                    : notice.category === 'academic' ? 'bg-blue-50'
                    : 'bg-slate-100'
                  }`}>
                    {getCategoryIcon(notice.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="text-sm font-semibold text-slate-800">{notice.title}</h3>
                          {notice.pinned && (
                            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">📌 Pinned</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span>{new Date(notice.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                          <span>•</span>
                          <span>{notice.author}</span>
                        </div>
                      </div>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize shrink-0 ${getCategoryBadge(notice.category)}`}>
                        {notice.category}
                      </span>
                    </div>
                    {expandedId === notice.id && (
                      <div className="mt-4 pt-4 border-t border-slate-100 animate-fadeIn">
                        <p className="text-sm text-slate-600 leading-relaxed">{notice.content}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="px-5 py-2 bg-slate-50/50 border-t border-slate-100 text-center">
                <span className="text-xs text-slate-400">
                  {expandedId === notice.id ? 'Click to collapse ▲' : 'Click to expand ▼'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}

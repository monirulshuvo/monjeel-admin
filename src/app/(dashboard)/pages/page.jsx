"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Plus, Edit3, Trash2, Eye, Copy, FileText, Loader2, Search, ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';

export default function PagesListPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    setLoading(true);
    try {
      const result = await api.get('/admin/pages');
      if (result.success) setPages(result.data || []);
    } catch {
      toast.error('Failed to load pages');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (page) => {
    if (!window.confirm(`Delete "${page.title}"?`)) return;
    try {
      const result = await api.delete(`/admin/pages/${page._id}`);
      if (result.success) { toast.success('Deleted'); fetchPages(); }
    } catch { toast.error('Failed'); }
  };

  const handleDuplicate = async (page) => {
    try {
      const result = await api.post(`/admin/pages/${page._id}/duplicate`);
      if (result.success) { toast.success('Duplicated'); fetchPages(); }
    } catch { toast.error('Failed'); }
  };

  const filtered = pages.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));

  const statusColor = {
    Draft: 'bg-amber-100 text-amber-700',
    Published: 'bg-emerald-100 text-emerald-700',
    Archived: 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="flex flex-col gap-6">

      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
            <FileText size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Landing Pages</h1>
            <p className="text-sm text-slate-500">Create and manage pages</p>
          </div>
        </div>
        <Link href="/pages/create"
          className="flex items-center gap-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold uppercase px-5 py-3 rounded-xl transition shadow-lg">
          <Plus size={14} /> Create Page
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pages..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 size={32} className="text-emerald-500 animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <FileText size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No pages found</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((page) => (
              <div key={page._id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900 truncate">{page.title}</p>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusColor[page.status]}`}>
                      {page.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 font-mono">/{page.slug}</p>
                  <p className="text-xs text-slate-400 mt-1">{page.sections?.length || 0} sections</p>
                </div>
                <div className="flex items-center gap-1">
                  <a href={`/p/${page.slug}`} target="_blank" className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg" title="Preview">
                    <ExternalLink size={14} />
                  </a>
                  <Link href={`/pages/edit/${page._id}`} className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg">
                    <Edit3 size={14} />
                  </Link>
                  <button onClick={() => handleDuplicate(page)} className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg" title="Duplicate">
                    <Copy size={14} />
                  </button>
                  <button onClick={() => handleDelete(page)} className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
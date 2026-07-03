"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Save, Loader2, FileText, Globe, Monitor, Smartphone } from 'lucide-react';
import { api } from '@/lib/api';
import useBuilderStore from '@/store/useBuilderStore';
import Builder from '@/components/page-builder/Builder';

export default function CreatePagePage() {
  const router = useRouter();
  const {
    sections, pageTitle, pageSlug, pageStatus, metaTitle, metaDescription,
    setPageInfo, previewMode, setPreviewMode, reset,
  } = useBuilderStore();

  const [saving, setSaving] = useState(false);

  // Reset store on mount
  useEffect(() => {
    reset();
  }, []);

  const handleTitleChange = (value) => {
    setPageInfo({
      pageTitle: value,
      pageSlug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
    });
  };

  const handleSubmit = async () => {
    if (!pageTitle) return toast.error('Title is required');

    setSaving(true);
    try {
      const result = await api.post('/admin/pages', {
        title: pageTitle,
        slug: pageSlug,
        sections,
        status: pageStatus,
        metaTitle,
        metaDescription,
      });

      if (result.success) {
        toast.success('Page created!');
        router.push('/pages');
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to create');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">

      {/* Top Bar */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/pages" className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition">
            <ArrowLeft size={14} />
          </Link>
          <input
            type="text"
            value={pageTitle}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Page title..."
            className="text-lg font-bold text-slate-900 bg-transparent focus:outline-none w-64"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Preview Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            <button onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded ${previewMode === 'desktop' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}>
              <Monitor size={14} />
            </button>
            <button onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded ${previewMode === 'mobile' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}>
              <Smartphone size={14} />
            </button>
          </div>

          {/* Status */}
          <select value={pageStatus} onChange={(e) => setPageInfo({ pageStatus: e.target.value })}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold uppercase cursor-pointer">
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
          </select>

          {/* Save */}
          <button onClick={handleSubmit} disabled={saving}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold uppercase px-5 py-2.5 rounded-lg transition disabled:opacity-60">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? 'Saving...' : 'Save Page'}
          </button>
        </div>
      </div>

      {/* Builder */}
      <Builder />
    </div>
  );
}
"use client";
import { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';

export default function SeoSettings({ data, onSave }) {
  const [form, setForm] = useState(data || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">

      {/* Meta */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4">
          Meta Information
        </h3>

        <div className="space-y-5">
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
              Meta Title <span className="text-slate-500">({(form.metaTitle || '').length}/60)</span>
            </label>
            <input
              type="text"
              name="metaTitle"
              value={form.metaTitle || ''}
              onChange={handleChange}
              maxLength={60}
              placeholder="Your Shop Name - Best Online Store"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
              Meta Description <span className="text-slate-500">({(form.metaDescription || '').length}/160)</span>
            </label>
            <textarea
              name="metaDescription"
              value={form.metaDescription || ''}
              onChange={handleChange}
              maxLength={160}
              rows={3}
              placeholder="Brief description of your shop for search engines"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
              Meta Keywords
            </label>
            <input
              type="text"
              name="metaKeywords"
              value={form.metaKeywords || ''}
              onChange={handleChange}
              placeholder="ecommerce, online shop, products..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">Comma-separated keywords</p>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
              Open Graph Image URL
            </label>
            <input
              type="url"
              name="ogImage"
              value={form.ogImage || ''}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">Image shown when shared on social media (1200x630px)</p>
          </div>
        </div>
      </div>

      {/* Analytics */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4">
          Analytics & Tracking
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
              Google Analytics ID
            </label>
            <input
              type="text"
              name="googleAnalyticsId"
              value={form.googleAnalyticsId || ''}
              onChange={handleChange}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
              Facebook Pixel ID
            </label>
            <input
              type="text"
              name="facebookPixelId"
              value={form.facebookPixelId || ''}
              onChange={handleChange}
              placeholder="123456789"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
              Google Search Console
            </label>
            <input
              type="text"
              name="googleSearchConsole"
              value={form.googleSearchConsole || ''}
              onChange={handleChange}
              placeholder="Verification code"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Robots.txt */}
      <div>
        <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
          Robots.txt Content
        </label>
        <textarea
          name="robotsTxt"
          value={form.robotsTxt || ''}
          onChange={handleChange}
          rows={5}
          placeholder="User-agent: *&#10;Allow: /"
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
        />
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold tracking-wider px-8 py-3 rounded-xl transition disabled:opacity-60 flex items-center gap-2 shadow-lg shadow-slate-900/20"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save SEO Settings'}
        </button>
      </div>
    </form>
  );
}
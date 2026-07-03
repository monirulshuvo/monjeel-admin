"use client";
import { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';

// ─── Custom Social Media SVG Icons ──────────────────────────────────────────
const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M9.198 21.5h4v-8.01h3.604l.396-3.98h-4V7.5a1 1 0 0 1 1-1h3v-4h-3a5 5 0 0 0-5 5v2.01h-2l-.396 3.98h2.396v8.01Z" />
  </svg>
);

const InstagramIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const TwitterIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const YoutubeIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418a2.506 2.506 0 0 0-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814a2.506 2.506 0 0 0 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" />
  </svg>
);

const LinkedinIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.063 2.063 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const TiktokIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
  </svg>
);

const PinterestIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 0a12 12 0 0 0-4.373 23.178c-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
  </svg>
);

export default function SocialSettings({ data, onSave }) {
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

  const socialFields = [
    {
      name: 'facebook',
      label: 'Facebook',
      icon: FacebookIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      placeholder: 'https://facebook.com/yourpage',
    },
    {
      name: 'instagram',
      label: 'Instagram',
      icon: InstagramIcon,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
      placeholder: 'https://instagram.com/yourhandle',
    },
    {
      name: 'twitter',
      label: 'Twitter / X',
      icon: TwitterIcon,
      color: 'text-slate-900',
      bgColor: 'bg-slate-100',
      placeholder: 'https://twitter.com/yourhandle',
    },
    {
      name: 'youtube',
      label: 'YouTube',
      icon: YoutubeIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      placeholder: 'https://youtube.com/@channel',
    },
    {
      name: 'linkedin',
      label: 'LinkedIn',
      icon: LinkedinIcon,
      color: 'text-blue-700',
      bgColor: 'bg-blue-50',
      placeholder: 'https://linkedin.com/company/yourcompany',
    },
    {
      name: 'tiktok',
      label: 'TikTok',
      icon: TiktokIcon,
      color: 'text-slate-900',
      bgColor: 'bg-slate-100',
      placeholder: 'https://tiktok.com/@yourhandle',
    },
    {
      name: 'pinterest',
      label: 'Pinterest',
      icon: PinterestIcon,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      placeholder: 'https://pinterest.com/yourprofile',
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-2">
        <p className="text-xs text-emerald-700">
          💡 <span className="font-bold">Tip:</span> Add complete URLs starting with https:// for proper linking
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {socialFields.map((social) => {
          const Icon = social.icon;
          return (
            <div key={social.name}>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                {social.label}
              </label>
              <div className="relative">
                <div className={`absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 ${social.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon width={16} height={16} className={social.color} />
                </div>
                <input
                  type="url"
                  name={social.name}
                  value={form[social.name] || ''}
                  onChange={handleChange}
                  placeholder={social.placeholder}
                  className="w-full pl-16 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold tracking-wider px-8 py-3 rounded-xl transition disabled:opacity-60 flex items-center gap-2 shadow-lg shadow-slate-900/20"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save Social Settings'}
        </button>
      </div>
    </form>
  );
}
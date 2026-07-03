"use client";
import { useState, useEffect } from 'react';
import { Save, Loader2, AlertTriangle, Image as ImageIcon, X } from 'lucide-react';
import MediaLibraryModal from '@/components/media/MediaLibraryModal';

export default function GeneralSettings({ data, onSave }) {
  const [form, setForm] = useState(data || {});
  const [saving, setSaving] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [activeImageField, setActiveImageField] = useState(null);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const openImagePicker = (fieldName) => {
    setActiveImageField(fieldName);
    setIsLibraryOpen(true);
  };

  const handleImageSelect = (selectedImage) => {
    if (activeImageField && selectedImage?.url) {
      setForm({ ...form, [activeImageField]: selectedImage.url });
    }
    setIsLibraryOpen(false);
    setActiveImageField(null);
  };

  const removeImage = (fieldName) => {
    setForm({ ...form, [fieldName]: '' });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">

      {/* Site Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Site Name" name="siteName" value={form.siteName} onChange={handleChange} required />
        <Field label="Tagline" name="tagline" value={form.tagline} onChange={handleChange} />
      </div>

      <div>
        <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
          Description
        </label>
        <textarea
          name="description"
          value={form.description || ''}
          onChange={handleChange}
          rows={3}
          placeholder="Brief description about your store"
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
        />
      </div>

      {/* ═══════════════ IMAGES SECTION (with Media Library) ═══════════════ */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-2">
          <ImageIcon size={14} />
          Branding Images
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

          <ImagePicker
            label="Logo"
            description="Main site logo (Recommended: 200x60px)"
            value={form.logo}
            onSelect={() => openImagePicker('logo')}
            onRemove={() => removeImage('logo')}
          />

          <ImagePicker
            label="Favicon"
            description="Browser tab icon (32x32px)"
            value={form.favicon}
            onSelect={() => openImagePicker('favicon')}
            onRemove={() => removeImage('favicon')}
          />

          <ImagePicker
            label="Footer Logo"
            description="Logo in footer (Recommended: 200x60px)"
            value={form.footerLogo}
            onSelect={() => openImagePicker('footerLogo')}
            onRemove={() => removeImage('footerLogo')}
          />
        </div>
      </div>

      {/* Maintenance Mode */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  name="maintenanceMode"
                  checked={form.maintenanceMode || false}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                <div className="w-11 h-6 bg-slate-300 rounded-full peer-checked:bg-amber-500 transition" />
                <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-900">Maintenance Mode</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Enable to show maintenance page to visitors
                </p>
              </div>
            </label>

            {form.maintenanceMode && (
              <textarea
                name="maintenanceMessage"
                value={form.maintenanceMessage || ''}
                onChange={handleChange}
                rows={2}
                placeholder="Maintenance message..."
                className="w-full mt-3 px-4 py-3 bg-white border border-amber-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
            )}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold tracking-wider px-8 py-3 rounded-xl transition disabled:opacity-60 flex items-center gap-2 shadow-lg shadow-slate-900/20"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save General Settings'}
        </button>
      </div>

      {/* Media Library Modal */}
      <MediaLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => {
          setIsLibraryOpen(false);
          setActiveImageField(null);
        }}
        onSelect={handleImageSelect}
      />
    </form>
  );
}

// ─── Image Picker Component ──────────────────────────────────────────────────
function ImagePicker({ label, description, value, onSelect, onRemove }) {
  return (
    <div>
      <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
        {label}
      </label>

      {value ? (
        // Image Preview
        <div className="relative group bg-slate-50 border-2 border-slate-200 rounded-xl p-3 hover:border-emerald-300 transition">
          <div className="aspect-[4/3] bg-white rounded-lg overflow-hidden flex items-center justify-center">
            <img
              src={value}
              alt={label}
              className="max-w-full max-h-full object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = '<div class="text-xs text-slate-400">Invalid image</div>';
              }}
            />
          </div>

          {/* Action buttons (visible on hover) */}
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all rounded-xl flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onSelect}
              className="px-4 py-2 bg-white text-slate-900 text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-slate-100 transition"
            >
              Change
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="p-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition"
              title="Remove image"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        // Empty State - Click to Select
        <button
          type="button"
          onClick={onSelect}
          className="w-full aspect-[4/3] border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/50 transition bg-slate-50/50"
        >
          <div className="w-10 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center shadow-sm">
            <ImageIcon size={18} className="text-slate-400" />
          </div>
          <span className="text-xs font-semibold text-slate-700">Click to Select</span>
          <span className="text-[10px] text-slate-500">from Media Library</span>
        </button>
      )}

      <p className="text-[10px] text-slate-500 mt-2">{description}</p>
    </div>
  );
}

function Field({ label, name, value, onChange, type = 'text', placeholder, required }) {
  return (
    <div>
      <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
}
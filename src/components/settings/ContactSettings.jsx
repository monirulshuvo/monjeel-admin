"use client";
import { useState, useEffect } from 'react';
import { Save, Loader2, Mail, Phone, MapPin } from 'lucide-react';

export default function ContactSettings({ data, onSave }) {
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

      {/* Emails */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-2">
          <Mail size={14} /> Email Addresses
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Main Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="info@shop.com" />
          <Field label="Support Email" name="supportEmail" type="email" value={form.supportEmail} onChange={handleChange} placeholder="support@shop.com" />
        </div>
      </div>

      {/* Phone Numbers */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-2">
          <Phone size={14} /> Phone Numbers
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Field label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+880..." />
          <Field label="WhatsApp" name="whatsapp" type="tel" value={form.whatsapp} onChange={handleChange} placeholder="+880..." />
          <Field label="Hotline" name="hotline" type="tel" value={form.hotline} onChange={handleChange} placeholder="16263" />
        </div>
      </div>

      {/* Address */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-2">
          <MapPin size={14} /> Business Address
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">Address</label>
            <textarea
              name="address"
              value={form.address || ''}
              onChange={handleChange}
              rows={2}
              placeholder="Full business address"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
          </div>

          <Field label="City" name="city" value={form.city} onChange={handleChange} placeholder="Dhaka" />
          <Field label="Country" name="country" value={form.country} onChange={handleChange} placeholder="Bangladesh" />
        </div>
      </div>

      {/* Business Hours */}
      <Field
        label="Business Hours"
        name="businessHours"
        value={form.businessHours}
        onChange={handleChange}
        placeholder="Mon - Sat: 9:00 AM - 8:00 PM"
      />

      {/* Google Map */}
      <div>
        <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
          Google Map Embed Code
        </label>
        <textarea
          name="googleMapEmbed"
          value={form.googleMapEmbed || ''}
          onChange={handleChange}
          rows={3}
          placeholder='<iframe src="https://www.google.com/maps/embed?..." />'
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
        />
        <p className="text-[10px] text-slate-500 mt-1">Paste embed iframe code from Google Maps</p>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold tracking-wider px-8 py-3 rounded-xl transition disabled:opacity-60 flex items-center gap-2 shadow-lg shadow-slate-900/20"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save Contact Settings'}
        </button>
      </div>
    </form>
  );
}

function Field({ label, name, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
}
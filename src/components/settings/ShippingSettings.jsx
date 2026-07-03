"use client";
import { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';

export default function ShippingSettings({ data, onSave }) {
  const [form, setForm] = useState(data || {});
  const [saving, setSaving] = useState(false);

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

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">

      {/* Free Shipping */}
      <div className={`border-2 rounded-2xl p-5 transition ${form.enableFreeShipping ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-slate-50'}`}>
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <p className="text-sm font-bold text-slate-900">Free Shipping</p>
            <p className="text-xs text-slate-500 mt-1">Offer free shipping above minimum amount</p>
          </div>
          <div className="relative">
            <input
              type="checkbox"
              name="enableFreeShipping"
              checked={form.enableFreeShipping || false}
              onChange={handleChange}
              className="peer sr-only"
            />
            <div className="w-11 h-6 bg-slate-300 rounded-full peer-checked:bg-emerald-500 transition" />
            <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-5" />
          </div>
        </label>

        {form.enableFreeShipping && (
          <div className="mt-4">
            <Field
              label="Minimum Amount for Free Shipping (৳)"
              name="freeShippingMinAmount"
              type="number"
              value={form.freeShippingMinAmount}
              onChange={handleChange}
              placeholder="2000"
            />
          </div>
        )}
      </div>

      {/* Shipping Charges */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4">
          Default Shipping Charges
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field
            label="Inside Dhaka (৳)"
            name="insideDhakaCharge"
            type="number"
            value={form.insideDhakaCharge}
            onChange={handleChange}
            placeholder="60"
          />
          <Field
            label="Outside Dhaka (৳)"
            name="outsideDhakaCharge"
            type="number"
            value={form.outsideDhakaCharge}
            onChange={handleChange}
            placeholder="120"
          />
        </div>
      </div>

      {/* SteadFast */}
      <div className={`border-2 rounded-2xl p-5 transition ${form.enableSteadFast ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-slate-50'}`}>
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <p className="text-sm font-bold text-slate-900">SteadFast Courier</p>
            <p className="text-xs text-slate-500 mt-1">Auto-create courier orders via API</p>
          </div>
          <div className="relative">
            <input
              type="checkbox"
              name="enableSteadFast"
              checked={form.enableSteadFast || false}
              onChange={handleChange}
              className="peer sr-only"
            />
            <div className="w-11 h-6 bg-slate-300 rounded-full peer-checked:bg-emerald-500 transition" />
            <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-5" />
          </div>
        </label>

        {form.enableSteadFast && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <Field label="API Key" name="steadFastApiKey" value={form.steadFastApiKey} onChange={handleChange} type="password" />
            <Field label="Secret Key" name="steadFastSecretKey" value={form.steadFastSecretKey} onChange={handleChange} type="password" />
            <div className="sm:col-span-2">
              <Field label="Base URL" name="steadFastBaseUrl" value={form.steadFastBaseUrl} onChange={handleChange} />
            </div>
          </div>
        )}
      </div>

      {/* Pathao */}
      <div className={`border-2 rounded-2xl p-5 transition ${form.enablePathao ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-slate-50'}`}>
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <p className="text-sm font-bold text-slate-900">Pathao Courier</p>
            <p className="text-xs text-slate-500 mt-1">Pathao delivery integration</p>
          </div>
          <div className="relative">
            <input
              type="checkbox"
              name="enablePathao"
              checked={form.enablePathao || false}
              onChange={handleChange}
              className="peer sr-only"
            />
            <div className="w-11 h-6 bg-slate-300 rounded-full peer-checked:bg-emerald-500 transition" />
            <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-5" />
          </div>
        </label>

        {form.enablePathao && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <Field label="API Key" name="pathaoApiKey" value={form.pathaoApiKey} onChange={handleChange} type="password" />
            <Field label="Secret Key" name="pathaoSecretKey" value={form.pathaoSecretKey} onChange={handleChange} type="password" />
          </div>
        )}
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold tracking-wider px-8 py-3 rounded-xl transition disabled:opacity-60 flex items-center gap-2 shadow-lg shadow-slate-900/20"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save Shipping Settings'}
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
        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
}
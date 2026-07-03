"use client";
import { useState, useEffect } from 'react';
import { Save, Loader2, Truck } from 'lucide-react';

export default function PaymentSettings({ data, onSave }) {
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

      {/* COD */}
      <PaymentMethodCard
        title="Cash on Delivery"
        subtitle="Customers pay when order is delivered"
        enabled={form.enableCOD}
        name="enableCOD"
        onToggle={handleChange}
      />

      {/* bKash */}
      <PaymentMethodCard
        title="bKash"
        subtitle="Mobile financial service"
        enabled={form.enableBkash}
        name="enableBkash"
        onToggle={handleChange}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Field label="bKash Number" name="bkashNumber" value={form.bkashNumber} onChange={handleChange} placeholder="01XXX..." />
          <Field label="API Key" name="bkashApiKey" value={form.bkashApiKey} onChange={handleChange} type="password" />
          <Field label="Secret Key" name="bkashSecretKey" value={form.bkashSecretKey} onChange={handleChange} type="password" />
        </div>
      </PaymentMethodCard>

      {/* Nagad */}
      <PaymentMethodCard
        title="Nagad"
        subtitle="Mobile financial service"
        enabled={form.enableNagad}
        name="enableNagad"
        onToggle={handleChange}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Field label="Nagad Number" name="nagadNumber" value={form.nagadNumber} onChange={handleChange} placeholder="01XXX..." />
          <Field label="Merchant ID" name="nagadMerchantId" value={form.nagadMerchantId} onChange={handleChange} type="password" />
        </div>
      </PaymentMethodCard>

      {/* Rocket */}
      <PaymentMethodCard
        title="Rocket"
        subtitle="DBBL Mobile Banking"
        enabled={form.enableRocket}
        name="enableRocket"
        onToggle={handleChange}
      >
        <div className="mt-4">
          <Field label="Rocket Number" name="rocketNumber" value={form.rocketNumber} onChange={handleChange} placeholder="01XXX..." />
        </div>
      </PaymentMethodCard>

      {/* Stripe */}
      <PaymentMethodCard
        title="Stripe"
        subtitle="International credit/debit cards"
        enabled={form.enableStripe}
        name="enableStripe"
        onToggle={handleChange}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Field label="Public Key" name="stripePublicKey" value={form.stripePublicKey} onChange={handleChange} />
          <Field label="Secret Key" name="stripeSecretKey" value={form.stripeSecretKey} onChange={handleChange} type="password" />
        </div>
      </PaymentMethodCard>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold tracking-wider px-8 py-3 rounded-xl transition disabled:opacity-60 flex items-center gap-2 shadow-lg shadow-slate-900/20"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save Payment Settings'}
        </button>
      </div>
    </form>
  );
}

function PaymentMethodCard({ title, subtitle, enabled, name, onToggle, children }) {
  return (
    <div className={`border-2 rounded-2xl p-5 transition ${enabled ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-slate-50'}`}>
      <label className="flex items-center justify-between cursor-pointer">
        <div>
          <p className="text-sm font-bold text-slate-900">{title}</p>
          <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
        </div>
        <div className="relative">
          <input
            type="checkbox"
            name={name}
            checked={enabled || false}
            onChange={onToggle}
            className="peer sr-only"
          />
          <div className="w-11 h-6 bg-slate-300 rounded-full peer-checked:bg-emerald-500 transition" />
          <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-5" />
        </div>
      </label>
      {enabled && children}
    </div>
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
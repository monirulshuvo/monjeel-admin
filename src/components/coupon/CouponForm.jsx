"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft, Loader2, Save, Ticket, Percent, DollarSign,
  Calendar, Hash, Tag, Sparkles, ChevronDown, Eye, EyeOff,
} from 'lucide-react';
import { api } from '@/lib/api';

export default function CouponForm({ mode = 'create', couponId = null, initialData = null }) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    code: initialData?.code || '',
    name: initialData?.name || '',
    description: initialData?.description || '',
    discountType: initialData?.discountType || 'percentage',
    discountValue: initialData?.discountValue || '',
    maxDiscount: initialData?.maxDiscount || '',
    minPurchase: initialData?.minPurchase || 0,
    applicableTo: initialData?.applicableTo || 'all',
    usageLimit: initialData?.usageLimit || '',
    usageLimitPerUser: initialData?.usageLimitPerUser || 1,
    startDate: initialData?.startDate
      ? new Date(initialData.startDate).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
    endDate: initialData?.endDate
      ? new Date(initialData.endDate).toISOString().slice(0, 16)
      : '',
    status: initialData?.status || 'Active',
    isPublic: initialData?.isPublic !== undefined ? initialData.isPublic : true,
    badge: initialData?.badge || '',
  });

  // Auto-generate code
  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setForm({ ...form, code });
    toast.success('Code generated!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.code.trim()) return toast.error('Coupon code is required');
    if (!form.name.trim()) return toast.error('Name is required');
    if (!form.discountValue || form.discountValue <= 0) {
      return toast.error('Discount value must be greater than 0');
    }
    if (form.discountType === 'percentage' && form.discountValue > 100) {
      return toast.error('Percentage cannot exceed 100%');
    }
    if (!form.endDate) return toast.error('End date is required');
    if (new Date(form.endDate) <= new Date(form.startDate)) {
      return toast.error('End date must be after start date');
    }

    setLoading(true);
    try {
      const url = isEdit ? `/admin/coupons/${couponId}` : '/admin/coupons';
      const method = isEdit ? 'put' : 'post';

      const result = await api[method](url, form);

      if (result.success) {
        toast.success(isEdit ? 'Coupon updated!' : 'Coupon created!');
        router.push('/coupons');
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error(isEdit ? 'Failed to update' : 'Failed to create');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <Link
          href="/coupons"
          className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Ticket size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-wider">
              {isEdit ? 'Edit Coupon' : 'Create Coupon'}
            </h1>
            <p className="text-sm text-slate-500">
              {isEdit ? 'Update coupon details' : 'Add a new discount code'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left - Main Form */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Basic Info */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Coupon Information
            </h2>

            {/* Code with generator */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Coupon Code <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. SAVE20"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={generateCode}
                  className="px-4 py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl transition flex items-center gap-2"
                  title="Generate random code"
                >
                  <Sparkles size={14} />
                  <span className="text-xs font-bold uppercase">Generate</span>
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Customers will use this code at checkout
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Coupon Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. New Year Sale 2025"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional description for this coupon"
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            {/* Badge */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Badge (Optional)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['', 'NEW', 'HOT', 'LIMITED', 'POPULAR', 'BEST', 'FLASH'].map(badge => (
                  <button
                    key={badge || 'none'}
                    type="button"
                    onClick={() => setForm({ ...form, badge })}
                    className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                      form.badge === badge
                        ? 'bg-purple-500 text-white'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {badge || 'None'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Discount Settings */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Discount Settings
            </h2>

            {/* Discount Type */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Discount Type <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, discountType: 'percentage' })}
                  className={`p-4 rounded-xl border-2 transition flex items-center gap-3 ${
                    form.discountType === 'percentage'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    form.discountType === 'percentage'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    <Percent size={18} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-900">Percentage</p>
                    <p className="text-xs text-slate-500">e.g. 20% off</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, discountType: 'fixed' })}
                  className={`p-4 rounded-xl border-2 transition flex items-center gap-3 ${
                    form.discountType === 'fixed'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    form.discountType === 'fixed'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    <DollarSign size={18} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-900">Fixed Amount</p>
                    <p className="text-xs text-slate-500">e.g. ৳100 off</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Discount Value */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Discount Value <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">
                    {form.discountType === 'percentage' ? '%' : '৳'}
                  </span>
                  <input
                    type="number"
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                    placeholder={form.discountType === 'percentage' ? '20' : '100'}
                    min="0"
                    max={form.discountType === 'percentage' ? '100' : undefined}
                    required
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {form.discountType === 'percentage' && (
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                    Max Discount Cap
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">৳</span>
                    <input
                      type="number"
                      value={form.maxDiscount}
                      onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                      placeholder="No limit"
                      min="0"
                      className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Min Purchase */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Minimum Purchase
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">৳</span>
                <input
                  type="number"
                  value={form.minPurchase}
                  onChange={(e) => setForm({ ...form, minPurchase: e.target.value })}
                  placeholder="0"
                  min="0"
                  className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Minimum order amount to use this coupon (0 = no minimum)
              </p>
            </div>
          </div>

          {/* Usage Limits */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Usage Limits
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Total Usage Limit
                </label>
                <div className="relative">
                  <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    placeholder="Unlimited"
                    min="1"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  Max total uses (leave empty for unlimited)
                </p>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Per User Limit
                </label>
                <div className="relative">
                  <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={form.usageLimitPerUser}
                    onChange={(e) => setForm({ ...form, usageLimitPerUser: e.target.value })}
                    placeholder="1"
                    min="1"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  How many times each customer can use this
                </p>
              </div>
            </div>
          </div>

          {/* Validity */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Validity Period
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Start Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  End Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    required
                    min={form.startDate}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right - Preview & Settings */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          {/* Live Preview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100 mb-4">
              Live Preview
            </h2>

            <div className="relative bg-gradient-to-br from-purple-500 via-purple-600 to-pink-600 p-5 rounded-2xl text-white overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-y-16 translate-x-16" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full translate-y-12 -translate-x-12" />

              {form.badge && (
                <div className="absolute top-3 right-3 px-2 py-1 bg-amber-400 text-amber-900 text-[9px] font-bold uppercase rounded-full">
                  {form.badge}
                </div>
              )}

              <div className="relative">
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-extrabold">
                    {form.discountType === 'percentage'
                      ? form.discountValue || '0'
                      : `৳${form.discountValue || 0}`}
                  </span>
                  <span className="text-lg font-bold opacity-90">
                    {form.discountType === 'percentage' ? '%' : ''} OFF
                  </span>
                </div>

                <p className="text-sm font-medium opacity-90 mb-3">
                  {form.name || 'Coupon Name'}
                </p>

                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur rounded-lg">
                  <Tag size={12} />
                  <span className="font-mono font-bold text-sm tracking-wider">
                    {form.code || 'CODE'}
                  </span>
                </div>
              </div>
            </div>

            {form.minPurchase > 0 && (
              <p className="text-xs text-slate-500 mt-3 text-center">
                Min purchase: ৳{form.minPurchase}
              </p>
            )}
          </div>

          {/* Settings */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Settings
            </h2>

            {/* Status */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Public/Private */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Visibility
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isPublic: true })}
                  className={`p-3 rounded-xl border-2 transition flex flex-col items-center gap-1 ${
                    form.isPublic
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Eye size={16} className={form.isPublic ? 'text-emerald-600' : 'text-slate-500'} />
                  <span className="text-xs font-bold uppercase">Public</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isPublic: false })}
                  className={`p-3 rounded-xl border-2 transition flex flex-col items-center gap-1 ${
                    !form.isPublic
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <EyeOff size={16} className={!form.isPublic ? 'text-emerald-600' : 'text-slate-500'} />
                  <span className="text-xs font-bold uppercase">Private</span>
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {form.isPublic ? 'Visible in shop coupon list' : 'Only customers with code can use'}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/coupons"
                className="w-full text-center bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20"
              >
                {loading ? (
                  <><Loader2 size={14} className="animate-spin" /> Saving</>
                ) : (
                  <><Save size={14} /> {isEdit ? 'Update' : 'Create'}</>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
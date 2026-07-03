"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft, User, Mail, Phone, Lock, MapPin, Save, Loader2,
  UserCog, Hash, ShieldCheck, Globe, Home, Eye, EyeOff,
} from 'lucide-react';

import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export default function CreateCustomerPage() {
  const router = useRouter();
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [saveLoading, setSaveLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    city: '',
    area: '',
    status: 'Active',
    emailVerified: false,
  });

  useEffect(() => {
    if (!_hasHydrated) return;

    if (!can('customers:create')) {
      toast.error('You do not have permission to create customers');
      router.push('/customers');
    }
  }, [_hasHydrated, can, router]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value === '' ? 0 : Number(value) });
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setForm({ ...form, password });
    setShowPassword(true);
    toast.success('Password generated! Click eye icon to hide');
  };

  const validate = () => {
    if (!form.name.trim()) {
      toast.error('Name is required');
      return false;
    }

    if (!form.email.trim()) {
      toast.error('Email is required');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      toast.error('Please enter a valid email');
      return false;
    }

    if (!form.phone.trim()) {
      toast.error('Phone is required');
      return false;
    }

    if (!form.password) {
      toast.error('Password is required');
      return false;
    }

    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!can('customers:create')) {
      return toast.error('You do not have permission to create customers');
    }

    if (!validate()) return;

    setSaveLoading(true);
    try {
      const result = await api.post('/admin/customers', form);

      if (result.success) {
        toast.success('Customer created successfully!');
        router.push('/customers');
      } else {
        toast.error(result.message || 'Failed to create customer');
      }
    } catch {
      toast.error('Connection error. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <Link
          href="/customers"
          className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <UserCog size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-wider">Create Customer</h1>
            <p className="text-sm text-slate-500">Add a new customer account</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Personal & Address Info */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Personal Information */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <User size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wider uppercase">
                Personal Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* Name */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Customer Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Customer name"
                    required
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="customer@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+880 1234-567890"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Account Status */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                    Account Status
                </label>
                <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Blocked">Blocked</option>
                </select>
                <p className="text-[10px] text-slate-500 mt-2">
                    {form.status === 'Active' && 'Customer can login and place orders'}
                    {form.status === 'Inactive' && 'Customer account is temporarily disabled'}
                    {form.status === 'Blocked' && 'Customer is permanently blocked'}
                </p>
                </div>
            </div>
          </div>

          {/* Password */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <Lock size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wider uppercase">
                Security
              </h2>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                  Password <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={generateRandomPassword}
                  className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 hover:text-emerald-700"
                >
                  ✨ Generate Random
                </button>
              </div>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-2">
                Customer can change this later from their account
              </p>
            </div>
          </div>

          {/* Address Information */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <MapPin size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wider uppercase">
                Delivery Address (Optional)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Full Address
                </label>
                <div className="relative">
                  <Home size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="House no, road, building..."
                    rows={2}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>
              </div>

              {/* City */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  City
                </label>
                <div className="relative">
                  <Globe size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="e.g. Dhaka"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Area */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Area / Thana
                </label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    name="area"
                    value={form.area}
                    onChange={handleChange}
                    placeholder="e.g. Gulshan"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Status & Settings */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Customer Preview */}
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 border border-slate-800 rounded-2xl p-6 shadow-lg text-white">
            <p className="text-[11px] font-bold uppercase text-emerald-400 mb-4 tracking-wider">
              Customer Preview
            </p>
            <div className="flex flex-col items-center text-center">
              {form.avatar ? (
                <img
                  src={form.avatar}
                  alt="Avatar"
                  className="w-20 h-20 rounded-full object-cover border-4 border-emerald-500/30"
                />
              ) : (
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                  {form.name ? form.name.charAt(0).toUpperCase() : '?'}
                </div>
              )}
              <p className="mt-4 font-bold text-lg">
                {form.name || 'Customer Name'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {form.email || 'email@example.com'}
              </p>
              {form.phone && (
                <p className="text-xs text-slate-400 mt-1">{form.phone}</p>
              )}
            </div>
          </div>

          {/* Required fields note */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <p className="text-xs text-amber-700">
              <span className="font-bold">Required fields:</span> Name, Email, Phone, Password
            </p>
            <p className="text-[10px] text-amber-600 mt-1">
              Address fields are optional and can be added later
            </p>
          </div>

          {/* Actions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/customers"
                className="w-full text-center bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saveLoading}
                className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20"
              >
                {saveLoading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Creating
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    Create
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
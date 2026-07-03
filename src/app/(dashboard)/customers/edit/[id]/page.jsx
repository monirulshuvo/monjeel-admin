"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft, User, Mail, Phone, MapPin, Save, Loader2,
  UserCog, Hash, ShieldCheck, Globe, Home,
} from 'lucide-react';

import Can from '@/components/auth/Can';
import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export default function EditCustomerPage() {
  const router = useRouter();
  const params = useParams();
  const customerId = params?.id;
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    area: '',
    status: 'Active',
    emailVerified: false,
  });

  useEffect(() => {
    if (!_hasHydrated || !customerId) return;

    if (!can('customers:edit')) {
      toast.error('You do not have permission to edit customers');
      router.push('/customers');
      return;
    }

    fetchCustomer();
  }, [_hasHydrated, customerId, can, router]);

  const fetchCustomer = async () => {
    setLoading(true);
    try {
      const result = await api.get(`/admin/customers/${customerId}`);
      if (result.success) {
        const c = result.data;
        setForm({
          name: c.name || '',
          email: c.email || '',
          phone: c.phone || '',
          avatar: c.avatar || '',
          address: c.address || '',
          city: c.city || '',
          area: c.area || '',
          status: c.status || 'Active',
          emailVerified: c.emailVerified || false,
        });
      } else {
        toast.error('Customer not found');
        router.push('/customers');
      }
    } catch {
      toast.error('Failed to load customer');
      router.push('/customers');
    } finally {
      setLoading(false);
    }
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!can('customers:edit')) {
      return toast.error('You do not have permission to edit customers');
    }

    if (!form.name.trim()) return toast.error('Name is required');
    if (!form.phone.trim()) return toast.error('Phone is required');

    setSaveLoading(true);
    try {
      const result = await api.put(`/admin/customers/${customerId}`, form);

      if (result.success) {
        toast.success('Customer updated successfully!');
        router.push('/customers');
      } else {
        toast.error(result.message || 'Failed to update');
      }
    } catch {
      toast.error('Connection error. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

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
            <h1 className="text-base font-bold text-slate-900 tracking-wider">Edit Customer</h1>
            <p className="text-sm text-slate-500">Update customer information and address</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Personal Info */}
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
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Email - Read Only */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    readOnly
                    className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Email cannot be changed</p>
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
                    <option value="Active"> Active</option>
                    <option value="Inactive"> Inactive</option>
                    <option value="Blocked"> Blocked</option>
                </select>
                <p className="text-[10px] text-slate-500 mt-2">
                    {form.status === 'Active' && 'Customer can login and place orders'}
                    {form.status === 'Inactive' && 'Customer account is temporarily disabled'}
                    {form.status === 'Blocked' && 'Customer is permanently blocked'}
                </p>
                </div>

            </div>
          </div>

          {/* Address Information */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <MapPin size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wider uppercase">
                Delivery Address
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

        {/* Right: Status & Actions */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          {/* Avatar Preview */}
          {form.avatar && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <p className="text-[11px] font-bold uppercase text-slate-400 mb-4 tracking-wider">
                Avatar Preview
              </p>
              <div className="flex justify-center">
                <img
                  src={form.avatar}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full object-cover border-4 border-emerald-100"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            </div>
          )}

          {/* Email Verified */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer group select-none">
              <div className="relative">
                <input
                  type="checkbox"
                  name="emailVerified"
                  checked={form.emailVerified}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                <div className="w-5 h-5 bg-white border-2 border-slate-300 rounded-md transition peer-checked:bg-emerald-500 peer-checked:border-emerald-500 group-hover:border-emerald-400 flex items-center justify-center">
                  <svg
                    className={`w-3 h-3 text-white transition ${form.emailVerified ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-900">Email Verified</p>
                <p className="text-[10px] text-slate-500">Mark this customer's email as verified</p>
              </div>
            </label>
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
                    Saving
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    Update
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
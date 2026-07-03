"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft, Loader2, Save, User, Mail, Phone, Lock,
  Shield, Eye, EyeOff, UserCog,
} from 'lucide-react';
import { api } from '@/lib/api';

export default function UserForm({ mode = 'create', userId = null, initialData = null }) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    password: '',
    role: initialData?.role?._id || initialData?.role || '',
    status: initialData?.status || 'Active',
  });

  // Fetch roles
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const result = await api.get('/admin/roles');
        if (result.success) {
          setRoles(result.data.filter(r => r.status === 'Active'));
        }
      } catch {
        toast.error('Failed to load roles');
      }
    };
    fetchRoles();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) return toast.error('Name is required');
    if (!form.email.trim()) return toast.error('Email is required');
    if (!isEdit && !form.password) return toast.error('Password is required');
    if (form.password && form.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    if (!form.role) return toast.error('Please select a role');

    setLoading(true);
    try {
      const url = isEdit ? `/admin/users/${userId}` : '/admin/users';
      const method = isEdit ? 'put' : 'post';

      // Remove password if empty in edit mode
      const payload = { ...form };
      if (isEdit && !payload.password) {
        delete payload.password;
      }

      const result = await api[method](url, payload);

      if (result.success) {
        toast.success(isEdit ? 'User updated successfully!' : 'User created successfully!');
        router.push('/users');
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error(isEdit ? 'Failed to update user' : 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4 p-6">
        <Link
          href="/users"
          className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
            <h1 className="text-base font-bold text-slate-900 tracking-wider">
              {isEdit ? 'Edit User' : 'Create User'}
            </h1>
            <p className="text-sm text-slate-500">
              {isEdit ? 'Update user details and role' : 'Add new admin user'}
            </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left - Main Form */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Personal Info */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Personal Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* Name */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="John Doe"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="user@company.com"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Phone Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+880 1234-567890"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              {isEdit ? 'Change Password' : 'Security'}
            </h2>

            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Password {!isEdit && <span className="text-rose-500">*</span>}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={isEdit ? 'Leave blank to keep current password' : 'Min 6 characters'}
                  required={!isEdit}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {isEdit && (
                <p className="text-xs text-slate-500 mt-2">
                  Leave empty to keep the current password unchanged
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right - Role & Status */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          {/* Role */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Role & Access
            </h2>

            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Assigned Role <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">— Select Role —</option>
                  {roles.map(role => (
                    <option key={role._id} value={role._id}>
                      {role.name} ({role.permissions?.length || 0} permissions)
                    </option>
                  ))}
                </select>
              </div>

              {form.role && (
                <div className="mt-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                  <p className="text-xs text-emerald-700">
                    <strong>{roles.find(r => r._id === form.role)?.name}</strong>
                    <br />
                    <span className="text-emerald-600">
                      {roles.find(r => r._id === form.role)?.description || 'No description'}
                    </span>
                  </p>
                </div>
              )}
            </div>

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
          </div>

          {/* Actions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/users"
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
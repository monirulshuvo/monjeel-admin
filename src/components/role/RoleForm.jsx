"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Save, Lock, Shield } from 'lucide-react';
import { api } from '@/lib/api';
import PermissionSelector from './PermissionSelector';

export default function RoleForm({ mode = 'create', roleId = null, initialData = null }) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState(initialData);

  const [form, setForm] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    status: initialData?.status || 'Active',
    permissions: initialData?.permissions || [],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) return toast.error('Role name is required');
    if (form.permissions.length === 0) {
      return toast.error('Please select at least one permission');
    }

    setLoading(true);
    try {
      const url = isEdit ? `/admin/roles/${roleId}` : '/admin/roles';
      const method = isEdit ? 'put' : 'post';

      const result = await api[method](url, form);

      if (result.success) {
        toast.success(isEdit ? 'Role updated successfully!' : 'Role created successfully!');
        router.push('/roles');
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error(isEdit ? 'Failed to update role' : 'Failed to create role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href="/roles"
            className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 tracking-wider">
                {isEdit ? 'Edit Role' : 'Create Role'}
              </h1>
              <p className="text-sm text-slate-500">
                {isEdit ? 'Update role and permissions' : 'Add new role with permissions'}
              </p>
            </div>
          </div>
        </div>

        {role?.isSystem && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl">
            <Lock size={14} className="text-amber-600" />
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
              System Role
            </span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left - Form Details */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100">
              Role Details
            </h2>

            {/* Name */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Role Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Sales Manager"
                disabled={role?.isSystem}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
              />
              {role?.isSystem && (
                <p className="text-xs text-amber-600 mt-1.5">
                  System role names cannot be changed
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of this role's purpose"
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition resize-none"
              />
            </div>

            {/* Status */}
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-100 rounded-2xl p-5">
            <h3 className="text-xs font-bold uppercase text-emerald-800 tracking-wider mb-3">
              Summary
            </h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Permissions Selected</span>
                <span className="text-sm font-bold text-emerald-700">
                  {form.permissions.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Status</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  form.status === 'Active'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}>
                  {form.status}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/roles"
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

        {/* Right - Permissions */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-4 border-b border-slate-100 mb-5">
              Permissions <span className="text-rose-500">*</span>
            </h2>
            <PermissionSelector
              value={form.permissions}
              onChange={(perms) => setForm({ ...form, permissions: perms })}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
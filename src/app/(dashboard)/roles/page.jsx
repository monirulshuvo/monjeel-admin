"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus, Edit2, Trash2, Shield, Users, Lock, Loader2,
  Search, MoreVertical, Eye,
} from 'lucide-react';
import { api } from '@/lib/api';
import Can from '@/components/auth/Can';

export default function RolesPage() {
  const router = useRouter();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const result = await api.get('/admin/roles');
      if (result.success) {
        setRoles(result.data);
      }
    } catch {
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (role) => {
    if (role.isSystem) {
      return toast.error('System roles cannot be deleted');
    }

    if (role.userCount > 0) {
      return toast.error(`Cannot delete. ${role.userCount} user(s) use this role.`);
    }

    if (!window.confirm(`Delete role "${role.name}"?`)) return;

    try {
      const result = await api.delete(`/admin/roles/${role._id}`);
      if (result.success) {
        toast.success('Role deleted successfully');
        fetchRoles();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to delete role');
    }
  };

  const filteredRoles = roles.filter(role =>
    role.name.toLowerCase().includes(search.toLowerCase()) ||
    role.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full mx-auto px-5 max-sm:px-1 bg-slate-50">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Roles & Permissions</h1>
            <p className="text-sm text-slate-500">Manage roles and permissions</p>
          </div>
        </div>

        <Can permission="roles:create">
          <Link
            href="/roles/create"
            className="inline-flex items-center gap-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold tracking-wider px-5 py-3 rounded-xl transition shadow-lg shadow-slate-900/20"
          >
            <Plus size={14} /> Create Role
          </Link>
        </Can>
      </div>

      {/* Search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles by name or description..."
            className="w-full pl-11 p-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 my-8 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Shield size={20} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">{roles.length}</p>
            <p className="text-xs font-bold uppercase text-slate-500 tracking-wider">Total Roles</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center">
            <Lock size={20} className="text-white" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">
              {roles.filter(r => r.isSystem).length}
            </p>
            <p className="text-xs font-bold uppercase text-slate-500 tracking-wider">System Roles</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Users size={20} className="text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">
              {roles.reduce((sum, r) => sum + (r.userCount || 0), 0)}
            </p>
            <p className="text-xs font-bold uppercase text-slate-500 tracking-wider">Total Users</p>
          </div>
        </div>
      </div>

      {/* Roles Grid */}
      {loading ? (
        <div className="flex justify-center py-20 bg-white border border-slate-200 rounded-2xl">
          <Loader2 size={32} className="text-emerald-500 animate-spin" />
        </div>
      ) : filteredRoles.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-20 text-center">
          <Shield size={32} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">
            {search ? 'No roles match your search' : 'No roles found'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRoles.map((role) => (
            <div
              key={role._id}
              className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl hover:border-emerald-200 transition-all duration-300 group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                    role.isSystem
                      ? 'bg-slate-900 w-12 h-12 rounded-xl text-white'
                      : 'bg-emerald-100 w-12 h-12 rounded-xl text-emerald-600'
                  }`}>
                    {role.isSystem ? <Lock size={18} /> : <Shield size={18} />}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{role.name}</h3>
                    {role.isSystem && (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full mt-1 inline-block">
                        System Role
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                    role.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {role.status}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-600 mb-4 line-clamp-2 min-h-[2.5rem]">
                {role.description || 'No description provided'}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-emerald-50 rounded-xl p-3 text-center">
                  <p className="text-xl font-extrabold text-emerald-700">
                    {role.permissions?.length || 0}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 mt-1">
                    Permissions
                  </p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 text-center">
                  <p className="text-xl font-extrabold text-blue-700">
                    {role.userCount || 0}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mt-1">
                    Users
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                <Can permission="roles:edit">
                  <Link
                    href={`/roles/edit/${role._id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-lg transition"
                  >
                    <Edit2 size={12} /> Edit
                  </Link>
                </Can>

                <Can permission="roles:delete">
                  <button
                    onClick={() => handleDelete(role)}
                    disabled={role.isSystem || role.userCount > 0}
                    className="px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed"
                    title={
                      role.isSystem
                        ? 'System roles cannot be deleted'
                        : role.userCount > 0
                        ? `${role.userCount} user(s) use this role`
                        : 'Delete role'
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </Can>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
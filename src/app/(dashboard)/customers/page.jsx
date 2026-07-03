"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Users, Search, Mail, Plus, Phone, Eye, Trash2, Loader2,
  CheckCircle, Ban, ShieldCheck, ShieldOff,
  Edit3, MapPin,
} from 'lucide-react';

import Can from '@/components/auth/Can';
import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export default function CustomersPage() {
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, blocked: 0, verified: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!_hasHydrated) return;
    fetchCustomers();
  }, [_hasHydrated]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const result = await api.get('/admin/customers?limit=100');
      if (result.success) {
        setCustomers(result.data);
        setStats(result.stats);
      }
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (customer, newStatus) => {
    if (!can('customers:edit')) {
      return toast.error('You do not have permission to update customer status');
    }

    try {
      const result = await api.patch(`/admin/customers/${customer._id}/status`, {
        status: newStatus,
      });

      if (result.success) {
        toast.success(`Customer ${newStatus.toLowerCase()}`);
        fetchCustomers();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (customer) => {
    if (!can('customers:delete')) {
      return toast.error('You do not have permission to delete customers');
    }

    if (!window.confirm(`Delete customer "${customer.name}"? This cannot be undone.`)) {
      return;
    }

    try {
      const result = await api.delete(`/admin/customers/${customer._id}`);

      if (result.success) {
        toast.success('Customer deleted successfully');
        fetchCustomers();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to delete customer');
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const matchSearch =
      customer.name?.toLowerCase().includes(search.toLowerCase()) ||
      customer.email?.toLowerCase().includes(search.toLowerCase()) ||
      customer.phone?.includes(search) ||
      customer.city?.toLowerCase().includes(search.toLowerCase());

    if (statusFilter === 'all') return matchSearch;
    return matchSearch && customer.status === statusFilter;
  });

  const getStatusBadge = (status) => {
    const styles = {
      Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
      Blocked: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    return styles[status] || styles.Inactive;
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Users size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Customers</h1>
            <p className="text-sm text-slate-500">Manage shop customers</p>
          </div>
        </div>
         <Can permission="customers:create">
            <Link
            href="/customers/create"
            className="inline-flex items-center gap-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-xl transition shadow-lg shadow-slate-900/20"
            >
            <Plus size={14} /> Create Customer
            </Link>
        </Can>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total" value={stats.total} color="blue" />
        <StatCard icon={CheckCircle} label="Active" value={stats.active} color="emerald" />
        <StatCard icon={Ban} label="Blocked" value={stats.blocked} color="rose" />
        <StatCard icon={ShieldCheck} label="Verified" value={stats.verified} color="purple" />
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone, or city..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {['all', 'Active', 'Inactive', 'Blocked'].map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition whitespace-nowrap ${
                statusFilter === f
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="text-emerald-500 animate-spin" />
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-20 text-center">
            <Users size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">
              {search ? 'No customers match your search' : 'No customers found'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      Customer
                    </th>
                    <th className="text-left px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      Contact
                    </th>
                    <th className="text-left px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      Location
                    </th>
                    <th className="text-left px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      Status
                    </th>
                    <th className="text-left px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      Joined
                    </th>
                    <th className="text-right px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.map((customer) => (
                    <tr key={customer._id} className="hover:bg-slate-50 transition">

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {customer.avatar ? (
                            <img
                              src={customer.avatar}
                              alt={customer.name}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                              {customer.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-slate-900">{customer.name}</p>
                              {customer.emailVerified && (
                                <ShieldCheck size={12} className="text-emerald-500" title="Verified" />
                              )}
                            </div>
                            <p className="text-xs text-slate-500">ID: {customer._id.slice(-6).toUpperCase()}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-xs text-slate-700 flex items-center gap-1.5">
                          <Mail size={11} className="text-slate-400" /> {customer.email}
                        </p>
                        {customer.phone && (
                          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                            <Phone size={11} className="text-slate-400" /> {customer.phone}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {customer.city ? (
                          <p className="text-xs text-slate-700 flex items-center gap-1.5">
                            <MapPin size={11} className="text-slate-400" />
                            <span>
                              {customer.city}
                              {customer.area && `, ${customer.area}`}
                            </span>
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic">No address</p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusBadge(customer.status)}`}>
                          {customer.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-xs text-slate-600">
                          {new Date(customer.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Can permission="customers:view">
                            <Link
                              href={`/customers/view/${customer._id}`}
                              className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition"
                              title="View details"
                            >
                              <Eye size={14} />
                            </Link>
                          </Can>

                          <Can permission="customers:edit">
                            <Link
                              href={`/customers/edit/${customer._id}`}
                              className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg transition"
                              title="Edit customer"
                            >
                              <Edit3 size={14} />
                            </Link>
                          </Can>

                          <Can permission="customers:edit">
                            {customer.status === 'Blocked' ? (
                              <button
                                onClick={() => handleStatusChange(customer, 'Active')}
                                className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg transition"
                                title="Unblock customer"
                              >
                                <CheckCircle size={14} />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusChange(customer, 'Blocked')}
                                className="p-2 hover:bg-amber-50 text-amber-600 rounded-lg transition"
                                title="Block customer"
                              >
                                <Ban size={14} />
                              </button>
                            )}
                          </Can>

                          <Can permission="customers:delete">
                            <button
                              onClick={() => handleDelete(customer)}
                              className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition"
                              title="Delete customer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </Can>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredCustomers.map((customer) => (
                <div key={customer._id} className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    {customer.avatar ? (
                      <img
                        src={customer.avatar}
                        alt={customer.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                        {customer.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            {customer.name}
                            {customer.emailVerified && (
                              <ShieldCheck size={12} className="text-emerald-500" />
                            )}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{customer.email}</p>
                          {customer.city && (
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                              <MapPin size={10} /> {customer.city}
                              {customer.area && `, ${customer.area}`}
                            </p>
                          )}
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${getStatusBadge(customer.status)}`}>
                          {customer.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Can permission="customers:view">
                      <Link
                        href={`/customers/view/${customer._id}`}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold"
                      >
                        <Eye size={12} /> View
                      </Link>
                    </Can>
                    <Can permission="customers:edit">
                      <Link
                        href={`/customers/edit/${customer._id}`}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold"
                      >
                        <Edit3 size={12} /> Edit
                      </Link>
                    </Can>
                    <Can permission="customers:delete">
                      <button
                        onClick={() => handleDelete(customer)}
                        className="px-3 py-2 bg-rose-50 text-rose-600 rounded-lg"
                      >
                        <Trash2 size={12} />
                      </button>
                    </Can>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    rose: 'bg-rose-100 text-rose-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xl font-extrabold text-slate-900">{value}</p>
        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">{label}</p>
      </div>
    </div>
  );
}
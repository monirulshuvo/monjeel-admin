"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft, Mail, Phone, MapPin, Calendar, User,
  ShieldCheck, ShieldOff, Loader2, Ban, CheckCircle,
  Heart, Package, Edit3, Trash2, Globe,
} from 'lucide-react';

import Can from '@/components/auth/Can';
import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export default function CustomerDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const customerId = params?.id;
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!_hasHydrated || !customerId) return;
    fetchCustomer();
  }, [_hasHydrated, customerId]);

  const fetchCustomer = async () => {
    setLoading(true);
    try {
      const result = await api.get(`/admin/customers/${customerId}`);
      if (result.success) {
        setCustomer(result.data);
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

  const handleStatusChange = async (newStatus) => {
    if (!can('customers:edit')) {
      return toast.error('You do not have permission to update customer');
    }

    setUpdating(true);
    try {
      const result = await api.patch(`/admin/customers/${customerId}/status`, {
        status: newStatus,
      });

      if (result.success) {
        toast.success(`Customer ${newStatus.toLowerCase()}`);
        fetchCustomer();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!can('customers:delete')) {
      return toast.error('You do not have permission to delete customers');
    }

    if (!window.confirm(`Delete customer "${customer.name}"?`)) return;

    try {
      const result = await api.delete(`/admin/customers/${customerId}`);
      if (result.success) {
        toast.success('Customer deleted successfully');
        router.push('/customers');
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!customer) return null;

  const getStatusBadge = (status) => {
    const styles = {
      Active: 'bg-emerald-100 text-emerald-700 border-emerald-300',
      Inactive: 'bg-slate-100 text-slate-600 border-slate-300',
      Blocked: 'bg-rose-100 text-rose-700 border-rose-300',
    };
    return styles[status] || styles.Inactive;
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href="/customers"
            className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-base font-bold text-slate-900">Customer Details</h1>
            <p className="text-sm text-slate-500">View and manage customer information</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Can permission="customers:edit">
            {customer.status === 'Blocked' ? (
              <button
                onClick={() => handleStatusChange('Active')}
                disabled={updating}
                className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition disabled:opacity-50"
              >
                <CheckCircle size={14} /> Unblock
              </button>
            ) : (
              <button
                onClick={() => handleStatusChange('Blocked')}
                disabled={updating}
                className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition disabled:opacity-50"
              >
                <Ban size={14} /> Block
              </button>
            )}
          </Can>

          <Can permission="customers:delete">
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition"
            >
              <Trash2 size={14} /> Delete
            </button>
          </Can>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Profile Card */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              {customer.avatar ? (
                <img
                  src={customer.avatar}
                  alt={customer.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-emerald-100"
                />
              ) : (
                <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
              )}

              <h2 className="mt-4 text-lg font-bold text-slate-900">{customer.name}</h2>
              <p className="text-sm text-slate-500">{customer.email}</p>

              <div className="mt-4 flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(customer.status)}`}>
                  {customer.status}
                </span>
                {customer.emailVerified ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold">
                    <ShieldCheck size={10} /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-full text-xs font-bold">
                    <ShieldOff size={10} /> Unverified
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col gap-3">
              <DetailRow icon={Mail} label="Email" value={customer.email} />
              {customer.phone && <DetailRow icon={Phone} label="Phone" value={customer.phone} />}
              <DetailRow
                icon={Calendar}
                label="Joined"
                value={new Date(customer.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              />
              {customer.lastLogin && (
                <DetailRow
                  icon={Globe}
                  label="Last Login"
                  value={new Date(customer.lastLogin).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                />
              )}
            </div>
          </div>
        </div>

        {/* Right: Addresses & Wishlist */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Addresses */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4">
              <MapPin size={16} className="text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900">Address</h3>
            </div>

            {!customer.address || customer.address.length === 0 ? (
              <div className="text-center py-8">
                <MapPin size={32} className="text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No addresses added</p>
              </div>
            ) : (
              <div className="gap-4">
                  <div className="flex items-center mb-2">
                    <span className="text-xs font-bold uppercase text-slate-700">
                      {customer.address}
                    </span>
                    <span className="text-[10px] font-bold uppercase bg-emerald-500 text-white px-2 py-0.5 ml-3 rounded-full">
                        Default
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {customer.area && ` ${customer.area}`}
                      {customer.city && `, ${customer.city}`}
                    </p>
                  </div>
              </div>
            )}
          </div>

          {/* Orders Placeholder */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4">
              <Package size={16} className="text-blue-500" />
              <h3 className="text-sm font-bold text-slate-900">Recent Orders</h3>
            </div>
            <div className="text-center py-8">
              <Package size={32} className="text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">Order history coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon size={14} className="text-slate-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">{label}</p>
        <p className="text-sm font-semibold text-slate-900 truncate">{value}</p>
      </div>
    </div>
  );
}
"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Plus, Edit2, Trash2, Ticket, ArrowLeft, Loader2, Search, Copy,
  Calendar, TrendingUp, Percent, DollarSign, Power,
  CheckCircle, XCircle, AlertCircle, Tag,
} from 'lucide-react';
import { api } from '@/lib/api';
import Can from '@/components/auth/Can';

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const result = await api.get('/admin/coupons');
      if (result.success) {
        setCoupons(result.data);
      }
    } catch {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;

    try {
      const result = await api.delete(`/admin/coupons/${coupon._id}`);
      if (result.success) {
        toast.success('Coupon deleted');
        fetchCoupons();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to delete coupon');
    }
  };

  const handleToggle = async (coupon) => {
    try {
      const result = await api.patch(`/admin/coupons/${coupon._id}/toggle`);
      if (result.success) {
        toast.success(result.message);
        fetchCoupons();
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success(`Copied: ${code}`);
  };

  const getCouponStatus = (coupon) => {
    const now = new Date();
    const start = new Date(coupon.startDate);
    const end = new Date(coupon.endDate);

    if (coupon.status === 'Inactive') return { label: 'Inactive', color: 'slate' };
    if (now > end) return { label: 'Expired', color: 'rose' };
    if (now < start) return { label: 'Scheduled', color: 'amber' };
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { label: 'Used Up', color: 'rose' };
    }
    return { label: 'Active', color: 'emerald' };
  };

  const filteredCoupons = coupons.filter(coupon => {
    const matchSearch =
      coupon.code.toLowerCase().includes(search.toLowerCase()) ||
      coupon.name.toLowerCase().includes(search.toLowerCase());

    if (statusFilter === 'all') return matchSearch;
    const status = getCouponStatus(coupon);
    return matchSearch && status.label.toLowerCase() === statusFilter.toLowerCase();
  });

  // Stats
  const stats = {
    total: coupons.length,
    active: coupons.filter(c => getCouponStatus(c).label === 'Active').length,
    expired: coupons.filter(c => getCouponStatus(c).label === 'Expired').length,
    totalUsed: coupons.reduce((sum, c) => sum + c.usedCount, 0),
  };

  return (
    <div className="flex flex-col gap-6 w-full mx-auto px-5 max-sm:px-1 bg-slate-50 min-h-screen">

      <div className="flex flex-row justify-between items-center">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => router.push('/categories')} className="p-3 bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl transition cursor-pointer">
          <ArrowLeft size={16} />
        </button>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Coupons</h1>
            <p className="text-sm text-slate-500">Manage discount codes and promotions</p>
          </div>
        </div>

        <Can permission="coupons:create">
          <Link
            href="/coupons/create"
            className="inline-flex items-center gap-2 bg-slate-950 hover:bg-slate-800 text-white font-bold tracking-wider px-5 py-3 rounded-xl transition shadow-lg shadow-slate-900/20"
          >
            <Plus size={16} /> Create Coupon
          </Link>
        </Can>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Ticket} label="Total Coupons" value={stats.total} color="purple" />
        <StatCard icon={CheckCircle} label="Active" value={stats.active} color="emerald" />
        <StatCard icon={XCircle} label="Expired" value={stats.expired} color="rose" />
        <StatCard icon={TrendingUp} label="Total Used" value={stats.totalUsed} color="blue" />
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code or name..."
            className="w-full pl-11 pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {['all', 'active', 'expired', 'inactive', 'scheduled'].map(f => (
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

      {/* Coupons */}
      {loading ? (
        <div className="flex justify-center py-20 bg-white border border-slate-200 rounded-2xl">
          <Loader2 size={32} className="text-emerald-500 animate-spin" />
        </div>
      ) : filteredCoupons.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-20 text-center">
          <Ticket size={32} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">
            {search ? 'No coupons match your search' : 'No coupons found'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCoupons.map((coupon) => {
            const status = getCouponStatus(coupon);
            const usagePercent = coupon.usageLimit
              ? Math.round((coupon.usedCount / coupon.usageLimit) * 100)
              : 0;

            return (
              <div
                key={coupon._id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 group"
              >

                {/* Top Ticket Section */}
                <div className="relative bg-gradient-to-br from-purple-500 via-purple-600 to-pink-600 p-5 text-white overflow-hidden">
                  {/* Decorative circle */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-y-16 translate-x-16" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full translate-y-12 -translate-x-12" />

                  {/* Badge */}
                  {coupon.badge && (
                    <div className="absolute top-3 right-3 px-2 py-1 bg-amber-400 text-amber-900 text-[9px] font-bold uppercase rounded-full">
                      {coupon.badge}
                    </div>
                  )}

                  <div className="relative">
                    {/* Discount */}
                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-4xl font-extrabold">
                        {coupon.discountType === 'percentage'
                          ? coupon.discountValue
                          : `৳${coupon.discountValue}`}
                      </span>
                      <span className="text-lg font-bold opacity-90">
                        {coupon.discountType === 'percentage' ? '%' : ''} OFF
                      </span>
                    </div>

                    <p className="text-sm font-medium opacity-90 mb-3 line-clamp-1">
                      {coupon.name}
                    </p>

                    {/* Code */}
                    <button
                      onClick={() => handleCopyCode(coupon.code)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg transition group/code"
                    >
                      <Tag size={12} />
                      <span className="font-mono font-bold text-sm tracking-wider">
                        {coupon.code}
                      </span>
                      <Copy size={11} className="opacity-60 group-hover/code:opacity-100" />
                    </button>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5">

                  {/* Status & Conditions */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-${status.color}-100 text-${status.color}-700`}>
                      {status.label}
                    </span>
                    {coupon.minPurchase > 0 && (
                      <span className="text-[10px] text-slate-500 font-medium">
                        Min: ৳{coupon.minPurchase}
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {coupon.description && (
                    <p className="text-xs text-slate-600 mb-4 line-clamp-2 min-h-[2rem]">
                      {coupon.description}
                    </p>
                  )}

                  {/* Usage Bar */}
                  {coupon.usageLimit && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-500 mb-1.5">
                        <span>Usage</span>
                        <span>{coupon.usedCount} / {coupon.usageLimit}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            usagePercent > 80 ? 'bg-rose-500' :
                            usagePercent > 50 ? 'bg-amber-500' :
                            'bg-emerald-500'
                          }`}
                          style={{ width: `${usagePercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Dates */}
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mb-4">
                    <Calendar size={10} />
                    <span>
                      {new Date(coupon.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      {' → '}
                      {new Date(coupon.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                    <Can permission="coupons:edit">
                      <button
                        onClick={() => handleToggle(coupon)}
                        className={`px-3 py-2 rounded-lg transition ${
                          coupon.status === 'Active'
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700'
                        }`}
                        title={coupon.status === 'Active' ? 'Deactivate' : 'Activate'}
                      >
                        <Power size={14} />
                      </button>
                      <Link
                        href={`/coupons/edit/${coupon._id}`}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-lg transition"
                      >
                        <Edit2 size={12} /> Edit
                      </Link>
                    </Can>

                    <Can permission="coupons:delete">
                      <button
                        onClick={() => handleDelete(coupon)}
                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </Can>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Stat Card Component ─────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    purple: 'bg-purple-100 text-purple-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    rose: 'bg-rose-100 text-rose-600',
    blue: 'bg-blue-100 text-blue-600',
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xl font-extrabold text-slate-900">{value}</p>
        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
          {label}
        </p>
      </div>
    </div>
  );
}
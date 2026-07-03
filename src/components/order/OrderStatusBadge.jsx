"use client";
import { Clock, CheckCircle, Package, Truck, ShoppingBag, XCircle, RotateCcw } from 'lucide-react';

export default function OrderStatusBadge({ status, size = 'md' }) {
  const config = {
    Pending: { icon: Clock, color: 'bg-amber-100 text-amber-700 border-amber-200' },
    Confirmed: { icon: CheckCircle, color: 'bg-blue-100 text-blue-700 border-blue-200' },
    Processing: { icon: Package, color: 'bg-purple-100 text-purple-700 border-purple-200' },
    Shipped: { icon: Truck, color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
    Delivered: { icon: ShoppingBag, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    Cancelled: { icon: XCircle, color: 'bg-rose-100 text-rose-700 border-rose-200' },
    Returned: { icon: RotateCcw, color: 'bg-slate-100 text-slate-700 border-slate-200' },
  };

  const { icon: Icon, color } = config[status] || config.Pending;

  const sizes = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  };

  const iconSizes = {
    sm: 10,
    md: 12,
    lg: 14,
  };

  return (
    <span className={`inline-flex items-center font-bold uppercase tracking-wider rounded-full border ${color} ${sizes[size]}`}>
      <Icon size={iconSizes[size]} />
      {status}
    </span>
  );
}
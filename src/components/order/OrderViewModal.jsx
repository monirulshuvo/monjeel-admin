"use client";
import { useState, useEffect } from 'react';
import {
  X, User, Phone, MapPin, Package, Truck, FileText,
  Calendar, Clock, CreditCard, Loader2, Copy, Printer,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

export default function OrderViewModal({ isOpen, onClose, orderId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !orderId) return;

    setLoading(true);
    setOrder(null);

    const fetchOrder = async () => {
      try {
        const result = await api.get(`/admin/orders/${orderId}`);
        if (result.success) {
          setOrder(result.data);
        } else {
          toast.error('Failed to load order');
          onClose();
        }
      } catch {
        toast.error('Failed to load order');
        onClose();
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [isOpen, orderId]);

  const copyOrderNumber = () => {
    if (order?.orderNumber) {
      navigator.clipboard.writeText(order.orderNumber);
      toast.success('Order number copied!');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-10 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden my-4">

        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Package size={18} className="text-white" />
            </div>
            <div>
              {loading ? (
                <div className="h-5 w-32 bg-slate-200 rounded animate-pulse" />
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{order?.orderNumber}</h3>
                    <button onClick={copyOrderNumber} className="p-1 hover:bg-slate-100 rounded transition" title="Copy">
                      <Copy size={12} className="text-slate-400" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">
                    {new Date(order?.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handlePrint} className="p-2 hover:bg-slate-100 rounded-xl transition" title="Print">
              <Printer size={16} className="text-slate-500" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition">
              <X size={20} className="text-slate-500" />
            </button>
          </div>
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="text-emerald-500 animate-spin" />
          </div>
        ) : order ? (
          <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">

            {/* Status + Payment Row */}
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={order.status} />
              <PaymentBadge status={order.paymentStatus || 'Pending'} />
              <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full font-semibold">
                {order.paymentMethod || 'COD'}
              </span>
              {order.trackingId && (
                <span className="text-xs text-blue-600 bg-blue-50 px-3 py-1 rounded-full font-semibold">
                  🚚 {order.courierService}: {order.trackingId}
                </span>
              )}
            </div>

            {/* Customer Info */}
            <div className="bg-slate-50 rounded-2xl p-5">
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3 flex items-center gap-2">
                <User size={14} /> Customer Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoRow icon={User} label="Name" value={order.customerInfo?.name} />
                <InfoRow icon={Phone} label="Phone" value={order.customerInfo?.phone} />
                <div className="sm:col-span-2">
                  <InfoRow icon={MapPin} label="Address" value={order.customerInfo?.address} />
                </div>
                {order.customerInfo?.city && (
                  <InfoRow icon={MapPin} label="City" value={order.customerInfo.city} />
                )}
                {order.customerInfo?.area && (
                  <InfoRow icon={MapPin} label="Area" value={order.customerInfo.area} />
                )}
              </div>
            </div>

            {/* Items */}
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3 flex items-center gap-2">
                <Package size={14} /> Order Items ({order.items?.length || 0})
              </h4>
              <div className="space-y-2">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0 border border-slate-200">
                      {(item.colorImage || item.productSnapshot?.thumbnail) ? (
                        <img src={item.colorImage || item.productSnapshot.thumbnail} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <Package size={16} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {item.productSnapshot?.name || 'Product'}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span>Qty: {item.quantity}</span>
                        <span>× ৳{item.price}</span>
                        {item.size && <span className="text-emerald-600">| {item.size}</span>}
                        {item.color && <span className="text-purple-600">| {item.color}</span>}
                      </div>
                    </div>
                    <p className="text-sm font-bold text-emerald-600 flex-shrink-0">
                      ৳{(item.subtotal || item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-slate-50 rounded-2xl p-5">
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3 flex items-center gap-2">
                <CreditCard size={14} /> Order Summary
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-semibold">৳{(order.subtotal || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    Shipping
                    {order.shippingZone && <span className="text-slate-400 ml-1">({order.shippingZone})</span>}
                  </span>
                  <span className="font-semibold">
                    {order.shippingCharge === 0 ? (
                      <span className="text-emerald-600">Free</span>
                    ) : (
                      `৳${order.shippingCharge}`
                    )}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-semibold">-৳{order.discount}</span>
                  </div>
                )}
                <div className="pt-3 mt-2 border-t border-slate-200 flex justify-between">
                  <span className="font-bold text-slate-900">Total</span>
                  <span className="text-lg font-extrabold text-emerald-600">
                    ৳{(order.total || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            {order.statusHistory?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3 flex items-center gap-2">
                  <Clock size={14} /> Status Timeline
                </h4>
                <div className="space-y-3">
                  {order.statusHistory.slice().reverse().map((entry, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${i === 0 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                        {i < order.statusHistory.length - 1 && <div className="w-px h-full bg-slate-200 mt-1" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <StatusBadge status={entry.status} size="sm" />
                          <span className="text-[10px] text-slate-400">
                            {new Date(entry.createdAt).toLocaleString('en-US', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="text-xs text-slate-600 mt-1">{entry.note}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {(order.customerNote || order.adminNote) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {order.customerNote && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <h4 className="text-xs font-bold uppercase text-amber-700 mb-2 flex items-center gap-2">
                      <FileText size={12} /> Customer Note
                    </h4>
                    <p className="text-sm text-amber-900">{order.customerNote}</p>
                  </div>
                )}
                {order.adminNote && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <h4 className="text-xs font-bold uppercase text-blue-700 mb-2 flex items-center gap-2">
                      <FileText size={12} /> Admin Note
                    </h4>
                    <p className="text-sm text-blue-900">{order.adminNote}</p>
                  </div>
                )}
              </div>
            )}

            {/* Dates */}
            <div className="bg-slate-50 rounded-2xl p-5">
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3 flex items-center gap-2">
                <Calendar size={14} /> Dates
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <DateInfo label="Created" date={order.createdAt} />
                <DateInfo label="Updated" date={order.updatedAt} />
                {order.paidAt && <DateInfo label="Paid" date={order.paidAt} />}
                {order.deliveredAt && <DateInfo label="Delivered" date={order.deliveredAt} />}
                {order.cancelledAt && <DateInfo label="Cancelled" date={order.cancelledAt} />}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ─── Helper Components ───────────────────────────────────────────────────────

function StatusBadge({ status, size = 'md' }) {
  const styles = {
    Pending: 'bg-amber-100 text-amber-700 border-amber-200',
    Confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    Processing: 'bg-purple-100 text-purple-700 border-purple-200',
    Shipped: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    Delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Cancelled: 'bg-rose-100 text-rose-700 border-rose-200',
    Returned: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const sizes = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-3 py-1',
  };

  return (
    <span className={`inline-block font-bold uppercase tracking-wider rounded-full border ${styles[status] || styles.Pending} ${sizes[size]}`}>
      {status}
    </span>
  );
}

function PaymentBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700',
    Paid: 'bg-emerald-50 text-emerald-700',
    Failed: 'bg-rose-50 text-rose-700',
    Refunded: 'bg-slate-100 text-slate-700',
  };

  return (
    <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${styles[status] || styles.Pending}`}>
      💳 {status}
    </span>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2">
      <Icon size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">{label}</p>
        <p className="text-sm font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function DateInfo({ label, date }) {
  if (!date) return null;
  return (
    <div>
      <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">{label}</p>
      <p className="text-sm font-semibold text-slate-700">
        {new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium' })}
      </p>
    </div>
  );
}
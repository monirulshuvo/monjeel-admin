"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft, User, Mail, Phone, MapPin, Calendar, Package,
  Truck, CreditCard, FileText, Loader2, Save, Tag,
  Printer, ShoppingBag, Clock,
} from 'lucide-react';

import { api } from '@/lib/api';
import usePermission from '@/hooks/usePermission';
import useAuthStore from '@/store/useAuthStore';
import OrderStatusBadge from '@/components/order/OrderStatusBadge';
import Can from '@/components/auth/Can';

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id;
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [trackingInfo, setTrackingInfo] = useState({ courierService: '', trackingId: '' });

  useEffect(() => {
    if (!_hasHydrated || !orderId) return;
    fetchOrder();
  }, [_hasHydrated, orderId]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const result = await api.get(`/admin/orders/${orderId}`);
      if (result.success) {
        setOrder(result.data);
        setNewStatus(result.data.status);
        setAdminNote(result.data.adminNote || '');
        setTrackingInfo({
          courierService: result.data.courierService || '',
          trackingId: result.data.trackingId || '',
        });
      } else {
        toast.error('Order not found');
        router.push('/orders');
      }
    } catch {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!can('orders:edit')) return toast.error('No permission');
    if (newStatus === order.status && !statusNote) {
      return toast.error('Please change status or add a note');
    }

    setUpdating(true);
    try {
      const result = await api.patch(`/admin/orders/${orderId}/status`, {
        status: newStatus,
        note: statusNote,
      });

      if (result.success) {
        toast.success('Status updated');
        setStatusNote('');
        fetchOrder();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePayment = async (paymentStatus) => {
    if (!can('orders:edit')) return toast.error('No permission');

    setUpdating(true);
    try {
      const result = await api.patch(`/admin/orders/${orderId}/payment`, { paymentStatus });
      if (result.success) {
        toast.success('Payment status updated');
        fetchOrder();
      }
    } catch {
      toast.error('Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateTracking = async () => {
    if (!can('orders:edit')) return toast.error('No permission');

    setUpdating(true);
    try {
      const result = await api.patch(`/admin/orders/${orderId}/tracking`, trackingInfo);
      if (result.success) {
        toast.success('Tracking info updated');
        fetchOrder();
      }
    } catch {
      toast.error('Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateNote = async () => {
    if (!can('orders:edit')) return toast.error('No permission');

    setUpdating(true);
    try {
      const result = await api.patch(`/admin/orders/${orderId}/note`, { adminNote });
      if (result.success) {
        toast.success('Note updated');
        fetchOrder();
      }
    } catch {
      toast.error('Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href="/orders"
            className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-base font-bold text-slate-900">{order.orderNumber}</h1>
            <p className="text-sm text-slate-500">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <OrderStatusBadge status={order.status} size="lg" />
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition"
          >
            <Printer size={14} /> Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Order Items & Customer */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Order Items */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Package size={16} className="text-emerald-500" />
                Order Items ({order.items.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-100">
              {order.items.map((item, i) => (
                <div key={i} className="p-4 flex items-center gap-4 hover:bg-slate-50">
                  <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                    {item.colorImage || item.productSnapshot.thumbnail ? (
                      <img
                        src={item.colorImage || item.productSnapshot.thumbnail}
                        alt={item.productSnapshot.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <Package size={20} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900">{item.productSnapshot.name}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      {item.size && <span>Size: <strong>{item.size}</strong></span>}
                      {item.color && <span>Color: <strong>{item.color}</strong></span>}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">SKU: {item.productSnapshot.sku || 'N/A'}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-slate-600">৳{item.price} × {item.quantity}</p>
                    <p className="text-base font-bold text-slate-900 mt-1">৳{item.subtotal.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-2">
              <Row label="Subtotal" value={`৳${order.subtotal.toLocaleString()}`} />
              {order.shippingCharge > 0 && <Row label="Shipping" value={`৳${order.shippingCharge}`} />}
              {order.couponDiscount > 0 && (
                <Row
                  label={`Coupon (${order.couponCode})`}
                  value={`-৳${order.couponDiscount}`}
                  className="text-emerald-600"
                />
              )}
              {order.discount > 0 && <Row label="Discount" value={`-৳${order.discount}`} className="text-emerald-600" />}
              {order.tax > 0 && <Row label="Tax" value={`৳${order.tax}`} />}
              <div className="pt-3 mt-3 border-t border-slate-200">
                <Row label="Total" value={`৳${order.total.toLocaleString()}`} className="text-lg font-extrabold text-slate-900" />
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User size={16} className="text-emerald-500" />
                Customer Information
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Info icon={User} label="Name" value={order.customerInfo?.name} />
              <Info icon={Phone} label="Phone" value={order.customerInfo?.phone} />
              {order.customerInfo?.email && <Info icon={Mail} label="Email" value={order.customerInfo.email} />}
              {order.customer && (
                <Info
                  icon={User}
                  label="Account"
                  value={
                    <Link href={`/customers/view/${order.customer._id}`} className="text-emerald-600 hover:underline">
                      View Customer
                    </Link>
                  }
                />
              )}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MapPin size={16} className="text-emerald-500" />
                Shipping Address
              </h2>
            </div>
            <div className="p-6">
              <p className="text-sm font-bold text-slate-900">{order.customerInfo.name}</p>
              <p className="text-sm text-slate-600 mt-1">{order.customerInfo.phone}</p>
              <p className="text-sm text-slate-600 mt-3">
                {order.customerInfo.address}
                {order.customerInfo.area && `, ${order.customerInfo.area}`}
                {order.customerInfo.city && `, ${order.customerInfo.city}`}
              </p>
              {(order.customerInfo.cityid > 0 || order.customerInfo.areaid > 0) && (
                <p className="text-xs text-slate-500 mt-2">
                  City ID: {order.customerInfo.cityid} | Area ID: {order.customerInfo.areaid}
                </p>
              )}
            </div>
          </div>

          {/* Status History */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock size={16} className="text-emerald-500" />
                Status Timeline
              </h2>
            </div>
            <div className="p-6 space-y-4">
              {order.statusHistory && order.statusHistory.length > 0 ? (
                order.statusHistory.slice().reverse().map((entry, i) => (
                  <div key={i} className="flex gap-3 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <OrderStatusBadge status={entry.status} size="sm" />
                        <p className="text-xs text-slate-500">
                          {new Date(entry.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                      {entry.note && <p className="text-xs text-slate-600 mt-2">{entry.note}</p>}
                      {entry.updatedBy?.name && (
                        <p className="text-[10px] text-slate-400 mt-1">By {entry.updatedBy.name}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">No status history</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          {/* Update Status */}
          <Can permission="orders:edit">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
                Update Status
              </h3>

              <div className="flex flex-col gap-3">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm cursor-pointer"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Returned">Returned</option>
                </select>

                <textarea
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  rows={2}
                  placeholder="Add a note (optional)..."
                  className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm resize-none"
                />

                <button
                  onClick={handleUpdateStatus}
                  disabled={updating}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase py-3 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {updating ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  Update Status
                </button>
              </div>
            </div>
          </Can>

          {/* Payment Info */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
              <CreditCard size={14} /> Payment
            </h3>

            <div className="space-y-3 mb-4">
              <Row label="Method" value={order.paymentMethod} />
              <Row label="Status" value={order.paymentStatus} />
              {order.transactionId && <Row label="Trx ID" value={order.transactionId} />}
              {order.paidAt && (
                <Row label="Paid At" value={new Date(order.paidAt).toLocaleDateString()} />
              )}
            </div>

            <Can permission="orders:edit">
              <div className="flex flex-col gap-2">
                {order.paymentStatus !== 'Paid' && (
                  <button
                    onClick={() => handleUpdatePayment('Paid')}
                    disabled={updating}
                    className="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-bold text-xs uppercase py-2 rounded-lg transition disabled:opacity-60"
                  >
                    Mark as Paid
                  </button>
                )}
                {order.paymentStatus === 'Paid' && (
                  <button
                    onClick={() => handleUpdatePayment('Refunded')}
                    disabled={updating}
                    className="bg-amber-100 hover:bg-amber-200 text-amber-700 font-bold text-xs uppercase py-2 rounded-lg transition disabled:opacity-60"
                  >
                    Mark as Refunded
                  </button>
                )}
              </div>
            </Can>
          </div>

          {/* Tracking */}
          <Can permission="orders:edit">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <Truck size={14} /> Tracking
              </h3>

              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  value={trackingInfo.courierService}
                  onChange={(e) => setTrackingInfo({ ...trackingInfo, courierService: e.target.value })}
                  placeholder="Courier (e.g. SteadFast)"
                  className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
                <input
                  type="text"
                  value={trackingInfo.trackingId}
                  onChange={(e) => setTrackingInfo({ ...trackingInfo, trackingId: e.target.value })}
                  placeholder="Tracking ID"
                  className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
                <button
                  onClick={handleUpdateTracking}
                  disabled={updating}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase py-2.5 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {updating ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  Update Tracking
                </button>
              </div>
            </div>
          </Can>

          {/* Customer Note */}
          {order.customerNote && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2 flex items-center gap-2">
                <FileText size={14} /> Customer Note
              </h3>
              <p className="text-sm text-amber-900">{order.customerNote}</p>
            </div>
          )}

          {/* Admin Note */}
          <Can permission="orders:edit">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <FileText size={14} /> Admin Note
              </h3>

              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                rows={4}
                placeholder="Add internal notes..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm resize-none"
              />

              <button
                onClick={handleUpdateNote}
                disabled={updating}
                className="mt-3 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase py-2.5 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {updating ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Save Note
              </button>
            </div>
          </Can>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, className = '' }) {
  return (
    <div className={`flex items-center justify-between text-sm ${className}`}>
      <span className="text-slate-600">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon size={14} className="text-slate-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">{label}</p>
        <p className="text-sm font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
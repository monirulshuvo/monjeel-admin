import Link from 'next/link';
import { Eye, Edit3, Trash2 } from 'lucide-react';
import Can from '@/components/auth/Can';
import OrderStatusBadge from '@/components/order/OrderStatusBadge';

function PaymentBadge({ status }) {
  var map = { Paid: 'bg-emerald-100 text-emerald-700', Pending: 'bg-amber-100 text-amber-700', Failed: 'bg-rose-100 text-rose-700', Refunded: 'bg-slate-100 text-slate-600' };
  return <span className={'text-[10px] font-bold px-2 py-0.5 rounded-full ' + (map[status] || map.Pending)}>{status}</span>;
}

function formatDate(d) {
  if (!d) return '\u2014';
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function OrderTableRow({ order, selected, onToggle, onView, onDelete }) {
  var o = order;
  return (
    <tr className={'hover:bg-slate-50 transition-colors ' + (selected ? 'bg-indigo-50/50' : '')}>
      <td className="p-3 pl-5">
        <input type="checkbox" className="rounded accent-indigo-600 cursor-pointer" checked={selected} onChange={function () { onToggle(o._id); }} />
      </td>
      <td className="p-3">
        <p className="text-sm font-bold text-slate-900">{o.orderNumber}</p>
      </td>
      <td className="p-3">
        <p className="text-sm font-semibold text-slate-800">{o.customerInfo?.name}</p>
        <p className="text-[11px] text-slate-400 mt-0.5">{o.customerInfo?.phone}</p>
      </td>
      <td className="p-3 text-sm text-slate-600">{formatDate(o.createdAt)}</td>
      <td className="p-3">
        <p className="text-sm font-bold text-slate-900">৳{o.total?.toLocaleString()}</p>
        <p className="text-[10px] text-slate-400 mt-0.5">{o.paymentMethod}</p>
      </td>
      <td className="p-3"><PaymentBadge status={o.paymentStatus} /></td>
      <td className="p-3"><OrderStatusBadge status={o.status} size="sm" /></td>
      <td className="p-3 pr-5">
        <div className="flex items-center justify-end gap-1.5">
          <Can permission="orders:view"><button onClick={function () { onView(o._id); }} className="p-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition" title="View"><Eye size={14} /></button></Can>
          <Can permission="orders:edit"><Link href={'/orders/edit/' + o._id} className="p-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-indigo-600 transition" title="Edit"><Edit3 size={14} /></Link></Can>
          <Can permission="orders:delete"><button onClick={function () { onDelete(o); }} className="p-2 border border-slate-200 hover:bg-rose-50 rounded-lg text-slate-500 hover:text-rose-600 transition" title="Delete"><Trash2 size={14} /></button></Can>
        </div>
      </td>
    </tr>
  );
}
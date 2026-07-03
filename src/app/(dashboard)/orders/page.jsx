"use client";

import { useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ShoppingCart, Plus, RefreshCw, Package } from 'lucide-react';

import Can from '@/components/auth/Can';
import { api } from '@/lib/api';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import OrderViewModal from '@/components/order/OrderViewModal';
import ExportOrdersButton from '@/components/order/ExportOrdersButton';
import InvoicePDFButton from '@/components/order/InvoicePDFButton';
import OrderTableRow from '@/components/order/OrderTableRow';
import OrderTableToolbar from '@/components/order/OrderTableToolbar';
import OrderTablePagination from '@/components/order/OrderTablePagination';
import useOrders from '@/hooks/useOrders';

var colorMap = {
  slate:   { card: 'bg-slate-50 border-slate-200',     text: 'text-slate-700',   num: 'text-slate-900',   active: 'bg-slate-900 text-white border-slate-900' },
  amber:   { card: 'bg-amber-50 border-amber-200',     text: 'text-amber-700',   num: 'text-amber-900',   active: 'bg-amber-500 text-white border-amber-500' },
  blue:    { card: 'bg-blue-50 border-blue-200',       text: 'text-blue-700',    num: 'text-blue-900',    active: 'bg-blue-600 text-white border-blue-600' },
  purple:  { card: 'bg-purple-50 border-purple-200',   text: 'text-purple-700',  num: 'text-purple-900',  active: 'bg-purple-600 text-white border-purple-600' },
  cyan:    { card: 'bg-cyan-50 border-cyan-200',       text: 'text-cyan-700',    num: 'text-cyan-900',    active: 'bg-cyan-600 text-white border-cyan-600' },
  emerald: { card: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', num: 'text-emerald-900', active: 'bg-emerald-600 text-white border-emerald-600' },
  rose:    { card: 'bg-rose-50 border-rose-200',       text: 'text-rose-700',    num: 'text-rose-900',    active: 'bg-rose-600 text-white border-rose-600' },
};

var STAT_ITEMS = [
  { label: 'Total',      color: 'slate',   status: 'all',        key: 'totalOrders' },
  { label: 'Pending',    color: 'amber',   status: 'Pending',    key: 'pending' },
  { label: 'Confirmed',  color: 'blue',    status: 'Confirmed',  key: 'confirmed' },
  { label: 'Processing', color: 'purple',  status: 'Processing', key: 'processing' },
  { label: 'Shipped',    color: 'cyan',    status: 'Shipped',    key: 'shipped' },
  { label: 'Delivered',  color: 'emerald', status: 'Delivered',  key: 'delivered' },
  { label: 'Cancelled',  color: 'rose',    status: 'Cancelled',  key: 'cancelled' },
];

var TABLE_HEADERS = ['Order', 'Customer', 'Date', 'Total', 'Payment', 'Status', 'Actions'];

function SkeletonRow() {
  return (
    <tr className="border-b border-slate-100">
      {[0, 1, 2, 3, 4, 5, 6, 7].map(function (i) {
        return <td key={i} className="p-3"><div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" /></td>;
      })}
    </tr>
  );
}

export default function OrdersPage() {
  var router = useRouter();
  var pathname = usePathname();
  var searchParams = useSearchParams();

  var _a = useState(false), isConfirmOpen = _a[0], setIsConfirmOpen = _a[1];
  var _b = useState(null), orderToDelete = _b[0], setOrderToDelete = _b[1];
  var _c = useState(false), deleting = _c[0], setDeleting = _c[1];
  var _d = useState(null), viewOrderId = _d[0], setViewOrderId = _d[1];

  var orders = useOrders();

  var exportProps = {
    allOrders: orders.allOrders,
    filteredData: orders.filteredData,
    selectedRows: orders.selectedRows,
    searchQuery: orders.searchQuery,
    statusFilter: orders.statusFilter,
    loading: orders.loading,
  };

  var handleFilterChange = function (status) {
    orders.setSearchQuery('');
    var params = new URLSearchParams(searchParams);
    if (status === 'all') params.delete('status');
    else params.set('status', status);
    router.push(pathname + '?' + params.toString());
  };

  var handleConfirmDelete = async function () {
    setDeleting(true);
    try {
      var r = await api.delete('/admin/orders/' + orderToDelete._id);
      if (r.success) {
        toast.success('Order deleted');
        setIsConfirmOpen(false);
        setOrderToDelete(null);
        await orders.refreshAll();
      } else {
        toast.error(r.message || 'Failed');
      }
    } catch (e) {
      toast.error('Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <ShoppingCart size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 tracking-wide">Orders</h1>
            <p className="text-base font-bold capitalize text-rose-900">
              {orders.isSearching
                ? orders.filteredData.length + ' search results'
                : (function () {
                    var active = STAT_ITEMS.find(function (item) { return item.status === orders.statusFilter; }) || STAT_ITEMS[0];
                    return (orders.stats[active.key] || 0) + ' ' + active.label.toLowerCase() + ' orders';
                  })()
              }
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ExportOrdersButton {...exportProps} variant="header" />
          <InvoicePDFButton {...exportProps} variant="header" />
          <button
            onClick={function () { orders.refreshAll(true); }}
            disabled={orders.refreshing}
            className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-500 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw size={15} className={orders.refreshing ? 'animate-spin' : ''} />
          </button>
          <Can permission="orders:create">
            <Link href="/orders/create" className="flex items-center gap-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm">
              <Plus size={14} />
              <span className="hidden sm:inline">Create Order</span>
            </Link>
          </Can>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {STAT_ITEMS.map(function (item) {
          var c = colorMap[item.color];
          var isActive = !orders.isSearching && orders.statusFilter === item.status;
          return (
            <button
              key={item.status}
              onClick={function () { handleFilterChange(item.status); }}
              className={'flex flex-col items-start gap-1 px-4 py-3 rounded-xl border transition text-left w-full ' + (isActive ? c.active : c.card + ' hover:shadow-sm')}
            >
              <span className={'text-[11px] font-bold uppercase tracking-wider ' + (isActive ? 'text-white/80' : c.text)}>{item.label}</span>
              <span className={'text-2xl font-extrabold ' + (isActive ? 'text-white' : c.num)}>{orders.stats[item.key] || 0}</span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <OrderTableToolbar
          searchQuery={orders.searchQuery}
          setSearchQuery={orders.setSearchQuery}
          isSearching={orders.isSearching}
          filteredData={orders.filteredData}
          selectedRows={orders.selectedRows}
          clearSelection={orders.clearSelection}
          bulkStatus={orders.bulkStatus}
          setBulkStatus={orders.setBulkStatus}
          bulkLoading={orders.bulkLoading}
          handleBulkStatusUpdate={orders.handleBulkStatusUpdate}
          exportProps={exportProps}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-3 pl-5 w-10">
                  <input
                    type="checkbox"
                    className="rounded accent-indigo-600 cursor-pointer"
                    onChange={orders.toggleSelectAll}
                    checked={orders.isAllSelected}
                    ref={function (el) { if (el) el.indeterminate = orders.isIndeterminate; }}
                  />
                </th>
                {TABLE_HEADERS.map(function (h) {
                  return (
                    <th key={h} className={'p-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 ' + (h === 'Actions' ? 'text-right pr-5' : '')}>
                      {h}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.loading && [0, 1, 2, 3, 4, 5].map(function (i) { return <SkeletonRow key={i} />; })}

              {!orders.loading && orders.paginatedData.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center">
                        <Package size={24} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-semibold text-slate-500">
                        {orders.isSearching ? 'No orders matched "' + orders.searchQuery + '"' : 'No orders found'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {orders.isSearching ? 'Try different search terms' : 'No orders in this status'}
                      </p>
                      {orders.isSearching && (
                        <button
                          onClick={function () { orders.setSearchQuery(''); }}
                          className="mt-1 text-xs text-indigo-600 font-semibold underline"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {!orders.loading && orders.paginatedData.map(function (o) {
                return (
                  <OrderTableRow
                    key={o._id}
                    order={o}
                    selected={orders.selectedRows.includes(o._id)}
                    onToggle={orders.toggleRow}
                    onView={setViewOrderId}
                    onDelete={function (order) { setOrderToDelete(order); setIsConfirmOpen(true); }}
                  />
                );
              })}
            </tbody>
          </table>
        </div>

        <OrderTablePagination
          currentPage={orders.currentPage}
          setCurrentPage={orders.setCurrentPage}
          totalPages={orders.totalPages}
          filteredData={orders.filteredData}
          rowsPerPage={orders.rowsPerPage}
          isSearching={orders.isSearching}
        />
      </div>

      {/* Dialogs */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={function () { setIsConfirmOpen(false); setOrderToDelete(null); }}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Order"
        message={'Delete order ' + (orderToDelete ? orderToDelete.orderNumber : '') + '? This cannot be undone.'}
      />
      <OrderViewModal
        isOpen={!!viewOrderId}
        onClose={function () { setViewOrderId(null); }}
        orderId={viewOrderId}
      />
    </div>
  );
}
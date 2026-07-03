"use client";

import { Search, X, ChevronDown } from 'lucide-react';
import ExportOrdersButton from '@/components/order/ExportOrdersButton';
import InvoicePDFButton from '@/components/order/InvoicePDFButton';

export default function OrderTableToolbar({
  searchQuery, setSearchQuery, isSearching, filteredData,
  selectedRows, clearSelection, bulkStatus, setBulkStatus,
  bulkLoading, handleBulkStatusUpdate, exportProps,
}) {
  return (
    <>
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input type="text" placeholder="Search all orders by name, phone, order no..."
            className="w-full pl-9 pr-9 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white-500"
            value={searchQuery} onChange={function (e) { setSearchQuery(e.target.value); }} />
          {searchQuery && (
            <button onClick={function () { setSearchQuery(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
          {selectedRows.length > 0 && (
            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 w-full sm:w-auto flex-wrap">
              <span className="text-sm font-semibold text-indigo-800 whitespace-nowrap">{selectedRows.length} selected</span>
              <button onClick={clearSelection} className="text-indigo-400 hover:text-indigo-600 transition" title="Clear"><X size={13} /></button>
              <div className="w-px h-4 bg-indigo-200" />
              <div className="relative">
                <select className="appearance-none text-sm border border-indigo-300 rounded-lg pl-3 pr-8 py-1.5 focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer font-medium text-indigo-700 disabled:opacity-60"
                  value={bulkStatus} disabled={bulkLoading}
                  onChange={function (e) { var v = e.target.value; if (!v) return; setBulkStatus(v); handleBulkStatusUpdate(v); }}>
                  <option value="">{bulkLoading ? 'Updating...' : 'Change Status...'}</option>
                  {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(function (st) {
                    return <option key={st} value={st}>{st}</option>;
                  })}
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none" />
              </div>
              <div className="w-px h-4 bg-indigo-200" />
              <ExportOrdersButton {...exportProps} variant="bulk" />
              <InvoicePDFButton {...exportProps} variant="bulk" />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
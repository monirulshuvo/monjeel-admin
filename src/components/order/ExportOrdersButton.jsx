"use client";

import { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { exportOrdersToXLSX, getExportFileName } from '@/utils/exportOrders';

function ExportOrdersButton(props) {
  var allOrders = props.allOrders || [];
  var filteredData = props.filteredData || [];
  var selectedRows = props.selectedRows || [];
  var searchQuery = props.searchQuery || '';
  var statusFilter = props.statusFilter || 'all';
  var loading = props.loading || false;
  var variant = props.variant || 'header';
  var className = props.className || '';

  var _s = useState(false);
  var exporting = _s[0];
  var setExporting = _s[1];

  var ordersToExport = useMemo(function () {
    if (selectedRows.length > 0) {
      return allOrders.filter(function (o) { return selectedRows.includes(o._id); });
    }
    return filteredData;
  }, [allOrders, filteredData, selectedRows]);

  var label = useMemo(function () {
    if (exporting) return 'Exporting...';
    if (selectedRows.length > 0) return 'Export ' + selectedRows.length + ' Selected';
    return 'Export (' + filteredData.length + ')';
  }, [exporting, selectedRows.length, filteredData.length]);

  var handleExport = function () {
    if (ordersToExport.length === 0) {
      toast.error('No orders to export');
      return;
    }
    setExporting(true);
    try {
      var fileName = getExportFileName({ selectedCount: selectedRows.length, searchQuery: searchQuery, statusFilter: statusFilter });
      var result = exportOrdersToXLSX(ordersToExport, fileName);
      toast.success(result.count + ' order(s) exported successfully');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error(error.message || 'Failed to export');
    } finally {
      setExporting(false);
    }
  };

  var isDisabled = exporting || loading || ordersToExport.length === 0;

  if (variant === 'icon') {
    return (
      <button onClick={handleExport} disabled={isDisabled} className={'p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed ' + className} title={label}>
        <Download size={15} className={exporting ? 'animate-bounce' : ''} />
      </button>
    );
  }

  if (variant === 'bulk') {
    return (
      <button onClick={handleExport} disabled={isDisabled} className={'flex items-center gap-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-300 rounded-lg px-3 py-1.5 hover:bg-emerald-100 transition disabled:opacity-60 disabled:cursor-not-allowed ' + className} title={label}>
        <Download size={13} className={exporting ? 'animate-bounce' : ''} />
        <span className="hidden sm:inline">{exporting ? 'Exporting...' : 'Export'}</span>
      </button>
    );
  }

  var hasSelection = selectedRows.length > 0;
  return (
    <button onClick={handleExport} disabled={isDisabled}
      className={'flex items-center gap-2 text-xs font-bold uppercase px-4 py-2.5 rounded-xl transition shadow-sm border disabled:opacity-50 disabled:cursor-not-allowed ' + (hasSelection ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200') + ' ' + className}
      title={label}
    >
      <Download size={14} className={exporting ? 'animate-bounce' : ''} />
      <span className="hidden sm:inline">{exporting ? 'Exporting...' : 'Export'}</span>
      {hasSelection && <span className="bg-white/20 text-[10px] px-1.5 py-0.5 rounded-md font-bold">{selectedRows.length}</span>}
    </button>
  );
}

export default ExportOrdersButton;
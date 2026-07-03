"use client";

import { useState, useMemo } from 'react';
import { FileText } from 'lucide-react';
import { toast } from 'sonner';

function InvoicePDFButton(props) {
  var allOrders = props.allOrders || [];
  var selectedRows = props.selectedRows || [];
  var loading = props.loading || false;
  var variant = props.variant || 'header';
  var className = props.className || '';

  var _s = useState(false);
  var generating = _s[0];
  var setGenerating = _s[1];

  var ordersToExport = useMemo(function () {
    if (selectedRows.length > 0) {
      return allOrders.filter(function (o) { return selectedRows.includes(o._id); });
    }
    return [];
  }, [allOrders, selectedRows]);

  var label = useMemo(function () {
    if (generating) return 'Generating...';
    if (selectedRows.length === 0) return 'Select orders';
    if (selectedRows.length === 1) return 'Invoice PDF';
    return 'Invoice ' + selectedRows.length + ' Orders';
  }, [generating, selectedRows.length]);

  var handleGenerate = async function () {
    if (ordersToExport.length === 0) {
      toast.error('Please select at least one order');
      return;
    }

    setGenerating(true);
    try {
      var pdfModule = await import('@react-pdf/renderer');
      var invoiceModule = await import('@/utils/generateInvoicePDF');

      var doc = invoiceModule.createInvoiceDocument(ordersToExport);
      var blob = await pdfModule.pdf(doc).toBlob();

      // ✅ Open in new tab instead of downloading
      var url = URL.createObjectURL(blob);
      var newWindow = window.open(url, '_blank');

      // Fallback if popup blocked
      if (!newWindow || newWindow.closed) {
        // If popup blocked, fall back to download
        var link = document.createElement('a');
        var date = new Date().toISOString().split('T')[0];
        if (ordersToExport.length === 1) {
          link.download = 'Invoice_' + ordersToExport[0].orderNumber + '_' + date + '.pdf';
        } else {
          link.download = 'Invoices_' + ordersToExport.length + '_orders_' + date + '.pdf';
        }
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.info('Popup blocked — PDF downloaded instead');
      }

      // Clean up blob URL after delay (give browser time to load)
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 60000);

      toast.success(
        ordersToExport.length === 1
          ? 'Invoice opened for ' + ordersToExport[0].orderNumber
          : ordersToExport.length + ' invoices opened'
      );
    } catch (error) {
      console.error('PDF generation failed:', error);
      toast.error('Failed to generate invoice PDF');
    } finally {
      setGenerating(false);
    }
  };

  var isDisabled = generating || loading || selectedRows.length === 0;

  if (variant === 'icon') {
    return (
      <button
        onClick={handleGenerate}
        disabled={isDisabled}
        className={'p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-500 disabled:opacity-40 disabled:cursor-not-allowed ' + className}
        title={label}
      >
        <FileText size={15} className={generating ? 'animate-pulse' : ''} />
      </button>
    );
  }

  if (variant === 'bulk') {
    return (
      <button
        onClick={handleGenerate}
        disabled={isDisabled}
        className={'flex items-center gap-1.5 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-300 rounded-lg px-3 py-1.5 hover:bg-indigo-100 transition disabled:opacity-50 disabled:cursor-not-allowed ' + className}
        title={label}
      >
        <FileText size={13} className={generating ? 'animate-pulse' : ''} />
        <span className="hidden sm:inline">
          {generating ? 'Generating...' : 'Invoice'}
        </span>
      </button>
    );
  }

  return (
    <button
      onClick={handleGenerate}
      disabled={isDisabled}
      className={'flex items-center gap-2 text-xs font-bold uppercase px-4 py-2.5 rounded-xl transition shadow-sm border disabled:opacity-40 disabled:cursor-not-allowed ' + (selectedRows.length > 0 ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600' : 'bg-white hover:bg-slate-50 text-slate-400 border-slate-200') + ' ' + className}
      title={label}
    >
      <FileText size={14} className={generating ? 'animate-pulse' : ''} />
      <span className="hidden sm:inline">
        {generating ? 'Generating...' : 'Invoice'}
      </span>
      {selectedRows.length > 0 && (
        <span className="bg-white/20 text-[10px] px-1.5 py-0.5 rounded-md font-bold">
          {selectedRows.length}
        </span>
      )}
    </button>
  );
}

export default InvoicePDFButton;
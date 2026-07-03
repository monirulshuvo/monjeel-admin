import * as XLSX from 'xlsx';

function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  return dt.getFullYear() + '-' +
    String(dt.getMonth() + 1).padStart(2, '0') + '-' +
    String(dt.getDate()).padStart(2, '0') + ' ' +
    String(dt.getHours()).padStart(2, '0') + ':' +
    String(dt.getMinutes()).padStart(2, '0');
}

function fmtItems(items) {
  return (items || []).map(function (item) {
    var name = (item.productSnapshot && item.productSnapshot.name) || 'Product';
    var str = name + ' x' + item.quantity;
    if (item.size) str += ' (' + item.size + ')';
    if (item.color) str += ' [' + item.color + ']';
    return str;
  }).join(' | ');
}

function orderToRow(order, index) {
  var ci = order.customerInfo || {};
  return {
    'SL': index + 1,
    'Order Number': order.orderNumber || '',
    'Order Date': fmtDate(order.createdAt),
    'Customer Name': ci.name || '',
    'Phone': ci.phone || '',
    'Address': ci.address || '',
    'City': ci.city || '',
    'Area': ci.area || '',
    'Items': fmtItems(order.items),
    'Items Count': (order.items || []).reduce(function (sum, item) { return sum + (item.quantity || 0); }, 0),
    'Subtotal': order.subtotal || 0,
    'Shipping': order.shippingCharge || 0,
    'Shipping Zone': order.shippingZone || '',
    'Discount': order.discount || 0,
    'Coupon Code': order.couponCode || '',
    'Coupon Discount': order.couponDiscount || 0,
    'Total': order.total || 0,
    'Status': order.status || '',
    'Payment Method': order.paymentMethod || '',
    'Payment Status': order.paymentStatus || '',
    'Transaction ID': order.transactionId || '',
    'Courier': order.courierService || '',
    'Tracking ID': order.trackingId || '',
    'Customer Note': order.customerNote || '',
    'Admin Note': order.adminNote || '',
    'Delivered At': fmtDate(order.deliveredAt),
    'Cancelled At': fmtDate(order.cancelledAt),
    'Cancel Reason': order.cancelReason || '',
  };
}

var COL_WIDTHS = [4, 14, 18, 20, 14, 35, 14, 14, 50, 10, 10, 10, 14, 10, 12, 14, 10, 12, 14, 14, 16, 14, 16, 30, 30, 18, 18, 25];

export function exportOrdersToXLSX(orders, fileName) {
  if (!orders || !orders.length) throw new Error('No orders to export');

  var rows = orders.map(function (order, i) { return orderToRow(order, i); });
  var worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = COL_WIDTHS.map(function (w) { return { wch: w }; });

  var workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');

  var date = new Date().toISOString().split('T')[0];
  var safeName = (fileName || 'orders').replace(/[^a-zA-Z0-9_-]/g, '_');
  XLSX.writeFile(workbook, safeName + '_' + date + '.xlsx');

  return { count: orders.length };
}

export function getExportFileName(opts) {
  if (opts.selectedCount > 0) return 'orders_selected_' + opts.selectedCount;
  if (opts.searchQuery && opts.searchQuery.trim()) return 'orders_search';
  if (opts.statusFilter && opts.statusFilter !== 'all') return 'orders_' + opts.statusFilter.toLowerCase();
  return 'orders_all';
}
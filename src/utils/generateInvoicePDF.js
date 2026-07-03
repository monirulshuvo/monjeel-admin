import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

var s = StyleSheet.create({
  page: { padding: 40, fontSize: 9, fontFamily: 'Helvetica', color: '#1e293b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25, paddingBottom: 15, borderBottomWidth: 2, borderBottomColor: '#6366f1' },
  brand: { maxWidth: '50%' },
  brandName: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: '#6366f1', marginBottom: 3 },
  brandSub: { fontSize: 8, color: '#94a3b8', marginBottom: 1 },
  meta: { textAlign: 'right', minWidth: 160 },
  title: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#1e293b', marginBottom: 6 },
  mRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 2 },
  mLabel: { fontSize: 8, color: '#94a3b8', marginRight: 6, width: 70, textAlign: 'right' },
  mValue: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#334155', width: 90 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, marginTop: 4, alignSelf: 'flex-end' },
  badgeT: { fontSize: 8, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase' },
  infoS: { flexDirection: 'row', gap: 15, marginBottom: 20 },
  infoB: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 6, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  infoTi: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  infoTx: { fontSize: 9, color: '#334155', marginBottom: 2 },
  infoL: { fontSize: 8, color: '#94a3b8' },
  table: { marginBottom: 20 },
  tH: { flexDirection: 'row', backgroundColor: '#6366f1', borderRadius: 4, paddingVertical: 8, paddingHorizontal: 10 },
  tHT: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#fff', textTransform: 'uppercase' },
  tR: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  tRA: { backgroundColor: '#fafbfc' },
  tC: { fontSize: 9, color: '#334155' },
  tCB: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#1e293b' },
  cSl: { width: '6%' }, cNm: { width: '34%' }, cVr: { width: '14%', textAlign: 'center' },
  cQt: { width: '10%', textAlign: 'center' }, cPr: { width: '18%', textAlign: 'right' }, cTo: { width: '18%', textAlign: 'right' },
  sS: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 20 },
  sB: { width: 220, backgroundColor: '#f8fafc', borderRadius: 6, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  sR: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, paddingVertical: 2 },
  sL: { fontSize: 9, color: '#64748b' }, sV: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#334155' },
  sD: { borderBottomWidth: 1, borderBottomColor: '#e2e8f0', marginVertical: 6 },
  tRw: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 4 },
  tLb: { fontSize: 12, fontFamily: 'Helvetica-Bold', color: '#1e293b' },
  tVl: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#6366f1' },
  nB: { backgroundColor: '#fffbeb', borderRadius: 6, padding: 10, borderWidth: 1, borderColor: '#fef3c7', marginBottom: 6 },
  nTi: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#92400e', textTransform: 'uppercase', marginBottom: 4 },
  nTx: { fontSize: 8, color: '#92400e' },
  ft: { position: 'absolute', bottom: 30, left: 40, right: 40, borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' },
  ftT: { fontSize: 7, color: '#94a3b8' },
  ftB: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: '#6366f1' },
  wm: { position: 'absolute', top: '40%', left: '15%', fontSize: 60, color: '#f1f5f9', fontFamily: 'Helvetica-Bold', transform: 'rotate(-30deg)', opacity: 0.5 },
});

var STORE = {
  name: 'Your Store Name',
  tagline: 'Quality Products, Fast Delivery',
  address: 'House #12, Road #5, Dhanmondi, Dhaka-1205',
  phone: '+880 1712-345678',
  email: 'info@yourstore.com',
  website: 'www.yourstore.com',
};

function fd(d) {
  if (!d) return '\u2014';
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function sc(st) {
  var m = { Pending: ['#fef3c7', '#92400e'], Confirmed: ['#dbeafe', '#1e40af'], Processing: ['#ede9fe', '#5b21b6'], Shipped: ['#cffafe', '#155e75'], Delivered: ['#d1fae5', '#065f46'], Cancelled: ['#ffe4e6', '#9f1239'] };
  var c = m[st] || m.Pending;
  return { bg: c[0], c: c[1] };
}

function pc(st) {
  var m = { Paid: ['#d1fae5', '#065f46'], Pending: ['#fef3c7', '#92400e'], Failed: ['#ffe4e6', '#9f1239'], Refunded: ['#f1f5f9', '#475569'] };
  var c = m[st] || m.Pending;
  return { bg: c[0], c: c[1] };
}

var e = React.createElement;

function InvoicePage(props) {
  var order = props.order;
  var pageNumber = props.pageNumber;
  var totalPages = props.totalPages;
  var ci = order.customerInfo || {};
  var stc = sc(order.status);
  var ptc = pc(order.paymentStatus);
  var items = order.items || [];
  var hasDiscount = (order.discount > 0 || order.couponDiscount > 0);
  var hasNotes = (order.customerNote || order.adminNote);

  return e(Page, { size: 'A4', style: s.page },

    // Watermark
    order.status === 'Cancelled' ? e(Text, { style: s.wm }, 'CANCELLED') : null,

    // Header
    e(View, { style: s.header },
      e(View, { style: s.brand },
        e(Text, { style: s.brandName }, STORE.name),
        e(Text, { style: s.brandSub }, STORE.tagline),
        e(Text, { style: s.brandSub }, STORE.address),
        e(Text, { style: s.brandSub }, STORE.phone + ' | ' + STORE.email)
      ),
      e(View, { style: s.meta },
        e(Text, { style: s.title }, 'INVOICE'),
        e(View, { style: s.mRow }, e(Text, { style: s.mLabel }, 'Invoice No'), e(Text, { style: s.mValue }, order.orderNumber || '')),
        e(View, { style: s.mRow }, e(Text, { style: s.mLabel }, 'Date'), e(Text, { style: s.mValue }, fd(order.createdAt))),
        e(View, { style: s.mRow }, e(Text, { style: s.mLabel }, 'Payment'), e(Text, { style: s.mValue }, order.paymentMethod || 'COD')),
        e(View, { style: [s.badge, { backgroundColor: stc.bg }] }, e(Text, { style: [s.badgeT, { color: stc.c }] }, order.status))
      )
    ),

    // Info
    e(View, { style: s.infoS },
      e(View, { style: s.infoB },
        e(Text, { style: s.infoTi }, 'Bill To / Ship To'),
        e(Text, { style: [s.infoTx, { fontFamily: 'Helvetica-Bold', fontSize: 11, marginBottom: 4 }] }, ci.name || ''),
        e(Text, { style: s.infoTx }, ci.phone || ''),
        e(Text, { style: s.infoTx }, ci.address || ''),
        e(Text, { style: s.infoTx }, [ci.area, ci.city].filter(Boolean).join(', '))
      ),
      e(View, { style: s.infoB },
        e(Text, { style: s.infoTi }, 'Payment Details'),
        e(View, { style: { flexDirection: 'row', marginBottom: 4 } },
          e(Text, { style: s.infoL }, 'Method: '),
          e(Text, { style: [s.infoTx, { fontFamily: 'Helvetica-Bold' }] }, order.paymentMethod || 'COD')
        ),
        e(View, { style: { flexDirection: 'row', marginBottom: 4 } },
          e(Text, { style: s.infoL }, 'Status: '),
          e(View, { style: [s.badge, { backgroundColor: ptc.bg, marginTop: 0 }] },
            e(Text, { style: [s.badgeT, { color: ptc.c }] }, order.paymentStatus || 'Pending')
          )
        ),
        order.transactionId ? e(View, { style: { flexDirection: 'row', marginBottom: 2 } }, e(Text, { style: s.infoL }, 'Txn: '), e(Text, { style: s.infoTx }, order.transactionId)) : null,
        order.courierService ? e(View, { style: { flexDirection: 'row', marginBottom: 2 } }, e(Text, { style: s.infoL }, 'Courier: '), e(Text, { style: s.infoTx }, order.courierService)) : null,
        order.trackingId ? e(View, { style: { flexDirection: 'row' } }, e(Text, { style: s.infoL }, 'Tracking: '), e(Text, { style: s.infoTx }, order.trackingId)) : null
      )
    ),

    // Table
    e(View, { style: s.table },
      e(View, { style: s.tH },
        e(Text, { style: [s.tHT, s.cSl] }, '#'),
        e(Text, { style: [s.tHT, s.cNm] }, 'Product'),
        e(Text, { style: [s.tHT, s.cVr] }, 'Variant'),
        e(Text, { style: [s.tHT, s.cQt] }, 'Qty'),
        e(Text, { style: [s.tHT, s.cPr] }, 'Price'),
        e(Text, { style: [s.tHT, s.cTo] }, 'Total')
      ),
      items.map(function (item, i) {
        var snap = item.productSnapshot || {};
        var variant = [item.size, item.color].filter(Boolean).join(' / ') || '\u2014';
        return e(View, { key: String(i), style: [s.tR, i % 2 === 1 ? s.tRA : null] },
          e(Text, { style: [s.tC, s.cSl] }, String(i + 1)),
          e(View, { style: s.cNm },
            e(Text, { style: s.tCB }, snap.name || 'Product'),
            snap.sku ? e(Text, { style: { fontSize: 7, color: '#94a3b8', marginTop: 1 } }, 'SKU: ' + snap.sku) : null
          ),
          e(Text, { style: [s.tC, s.cVr] }, variant),
          e(Text, { style: [s.tCB, s.cQt] }, String(item.quantity || 0)),
          e(Text, { style: [s.tC, s.cPr] }, 'TK ' + (item.price || 0).toLocaleString()),
          e(Text, { style: [s.tCB, s.cTo] }, 'TK ' + (item.subtotal || 0).toLocaleString())
        );
      })
    ),

    // Summary
    e(View, { style: s.sS },
      e(View, { style: s.sB },
        e(View, { style: s.sR }, e(Text, { style: s.sL }, 'Subtotal'), e(Text, { style: s.sV }, 'TK ' + (order.subtotal || 0).toLocaleString())),
        e(View, { style: s.sR },
          e(Text, { style: s.sL }, 'Shipping (' + (order.shippingZone || 'Standard') + ')'),
          e(Text, { style: s.sV }, order.shippingCharge === 0 ? 'FREE' : 'TK ' + (order.shippingCharge || 0).toLocaleString())
        ),
        hasDiscount ? e(View, { style: s.sR },
          e(Text, { style: s.sL }, 'Discount' + (order.couponCode ? ' (' + order.couponCode + ')' : '')),
          e(Text, { style: [s.sV, { color: '#dc2626' }] }, '-TK ' + ((order.discount || 0) + (order.couponDiscount || 0)).toLocaleString())
        ) : null,
        e(View, { style: s.sD }),
        e(View, { style: s.tRw }, e(Text, { style: s.tLb }, 'Total'), e(Text, { style: s.tVl }, 'TK ' + (order.total || 0).toLocaleString()))
      )
    ),

    // Notes
    hasNotes ? e(View, { style: { marginBottom: 20 } },
      order.customerNote ? e(View, { style: s.nB },
        e(Text, { style: s.nTi }, 'Customer Note'),
        e(Text, { style: s.nTx }, order.customerNote)
      ) : null,
      order.adminNote ? e(View, { style: [s.nB, { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }] },
        e(Text, { style: [s.nTi, { color: '#1e40af' }] }, 'Admin Note'),
        e(Text, { style: [s.nTx, { color: '#1e40af' }] }, order.adminNote)
      ) : null
    ) : null,

    // Footer
    e(View, { style: s.ft, fixed: true },
      e(Text, { style: s.ftT }, 'Thank you for your order! | ' + STORE.website),
      e(Text, { style: s.ftT },
        e(Text, { style: s.ftB }, order.orderNumber || ''),
        totalPages > 1 ? ' | Invoice ' + pageNumber + ' of ' + totalPages : ''
      )
    )
  );
}

export function createInvoiceDocument(orders) {
  return e(Document, {
    title: orders.length === 1 ? 'Invoice-' + orders[0].orderNumber : 'Invoices-' + orders.length,
    author: STORE.name,
  },
    orders.map(function (order, i) {
      return e(InvoicePage, {
        key: order._id || String(i),
        order: order,
        pageNumber: i + 1,
        totalPages: orders.length,
      });
    })
  );
}
export const mockProducts = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  title: `Product Model ${String.fromCharCode(65 + (i % 6))}-${100 + i}`,
  sku: `SKU-${10000 + i}`,
  category: i % 3 === 0 ? 'Electronics' : i % i % 2 === 0 ? 'Clothing' : 'Footwear',
  price: 1200 + (i * 250),
  stockCount: i === 5 ? 0 : i % 4 === 0 ? 4 : 45,
  stockStatus: i === 5 ? 'Out of Stock' : i % 4 === 0 ? 'Low Stock' : 'In Stock',
  image: `https://images.unsplash.com/photo-${1500000000000 + (i * 100000)}?w=100&auto=format&fit=crop&q=60`
}));

export const mockOrders = Array.from({ length: 25 }, (_, i) => ({
  id: `PS-${9000 + i}`,
  customerName: ['Arif Rahman', 'Sultana Kemal', 'John Doe', 'Nia Ahmed'][i % 4],
  dateStamp: `2026-06-${String(i + i + 1).padStart(2, '0')}`,
  totalAmount: 2500 + (i * 850),
  paymentStatus: i % 5 === 0 ? 'Pending' : i % 7 === 0 ? 'Refunded' : 'Paid',
  orderStatus: i % 5 === 0 ? 'Processing' : i % 6 === 0 ? 'Shipped' : 'Delivered'
}));

export const mockCustomers = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: ['Mahim Ahmed', 'Sajid Islam', 'Jannat Bushra', 'Zayan Malik'][i % 4] + ` ${i}`,
  email: `customer${i}@pirashop.tech`,
  phone: `+880 1712-${100000 + i}`,
  totalOrders: 2 + (i % 5),
  lifetimeValue: 4500 + (i * 2200),
  creationDate: `2025-11-${String(i + 1).padStart(2, '0')}`
}));

export const mockCoupons = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  code: `EID${10 + i}OFF`,
  discountType: i % 2 === 0 ? 'Percentage' : 'Fixed Amount',
  value: i % 2 === 0 ? 15 : 500,
  usageCount: i * 12,
  expiryDate: `2026-09-${String(i + 1).padStart(2, '0')}`,
  isActive: i % i % 3 !== 0
}));
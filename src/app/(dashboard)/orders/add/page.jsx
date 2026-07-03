"use client";
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft, Plus, Search, ShoppingCart, User, FileText,
  Save, Loader2, X, Package, Truck,
} from 'lucide-react';
import { api } from '@/lib/api';
import Select from 'react-select';
import { selectStyles } from '@/components/product/hooks/useProductData';

export default function CreateOrderPage() {
  const router = useRouter();
  const searchWrapperRef = useRef(null);

  // ─── UI State ──────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // ─── Data State ────────────────────────────────────────────────────────────
  const [shippingZones, setShippingZones] = useState([]);
  const [cities, setCities] = useState([]);
  const [zones, setZones] = useState([]);
  const [loadingZones, setLoadingZones] = useState(false);
  const [items, setItems] = useState([]);

  // ─── Customer Info ─────────────────────────────────────────────────────────
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [cityId, setCityId] = useState('');
  const [cityName, setCityName] = useState('');
  const [areaId, setAreaId] = useState('');
  const [areaName, setAreaName] = useState('');

  // ─── Order Info ────────────────────────────────────────────────────────────
  const [shippingZoneName, setShippingZoneName] = useState('');
  const [shippingCharge, setShippingCharge] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [status, setStatus] = useState('Pending');
  const [customerNote, setCustomerNote] = useState('');
  const [adminNote, setAdminNote] = useState('');

  // ─── Calculations ──────────────────────────────────────────────────────────
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  // ✅ Fix: total can never go below 0
  const total = Math.max(0, subtotal + Number(shippingCharge) - Number(discount));

  // ─── Click outside to close search results ─────────────────────────────────
  // ✅ Fix: close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ─── Fetch Cities ──────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const result = await api.get('/courier/cities');
        let arr = [];
        if (Array.isArray(result)) arr = result;
        else if (Array.isArray(result?.data)) arr = result.data;
        else if (Array.isArray(result?.data?.cities)) arr = result.data.cities;
        setCities(arr);
      } catch (err) {
        console.error('Failed to load cities', err);
      }
    };
    fetchCities();
  }, []);

  // ─── Fetch Shipping Settings ───────────────────────────────────────────────
  useEffect(() => {
    const fetchShipping = async () => {
      try {
        const result = await api.get('/admin/settings');
        if (result.success && result.data?.shipping) {
          const s = result.data.shipping;
          const z = [
            { name: 'Inside Dhaka', charge: s.insideDhakaCharge ?? 60 },
            { name: 'Outside Dhaka', charge: s.outsideDhakaCharge ?? 120 },
          ];
          if (s.enableFreeShipping) {
            z.push({
              name: 'Free Shipping',
              charge: 0,
              minAmount: s.freeShippingMinAmount || 2000,
            });
          }
          setShippingZones(z);
          setShippingZoneName(z[0].name);
          setShippingCharge(z[0].charge);
        }
      } catch (err) {
        console.error('Failed to load shipping', err);
      }
    };
    fetchShipping();
  }, []);

  // ─── Fetch Zones When City Changes ────────────────────────────────────────
  useEffect(() => {
    if (!cityId) {
      setZones([]);
      return;
    }
    const fetchZones = async () => {
      setLoadingZones(true);
      try {
        const result = await api.get(`/courier/cities/${cityId}/zones`);
        let arr = [];
        if (Array.isArray(result)) arr = result;
        else if (Array.isArray(result?.data)) arr = result.data;
        else if (Array.isArray(result?.data?.zones)) arr = result.data.zones;
        setZones(arr);
      } catch {
        setZones([]);
      } finally {
        setLoadingZones(false);
      }
    };
    fetchZones();
  }, [cityId]);

  // ─── Product Search ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!productSearch || productSearch.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const result = await api.get(`/products?search=${productSearch}&limit=10`);
        setSearchResults(result.data || []);
        setShowResults(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [productSearch]);

  // ─── Auto Free Shipping ────────────────────────────────────────────────────
  useEffect(() => {
    const freeZone = shippingZones.find((z) => z.name === 'Free Shipping');
    if (!freeZone) return;

    if (
      subtotal >= (freeZone.minAmount || 2000) &&
      shippingZoneName !== 'Free Shipping'
    ) {
      setShippingZoneName('Free Shipping');
      setShippingCharge(0);
    } else if (
      subtotal < (freeZone.minAmount || 2000) &&
      shippingZoneName === 'Free Shipping'
    ) {
      const def = shippingZones.find((z) => z.name !== 'Free Shipping');
      if (def) {
        setShippingZoneName(def.name);
        setShippingCharge(def.charge);
      }
    }
  }, [subtotal, shippingZones, shippingZoneName]);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleShippingChange = (zoneName) => {
    const zone = shippingZones.find((z) => z.name === zoneName);
    setShippingZoneName(zoneName);
    setShippingCharge(zone?.charge ?? 0);
  };

  const addProduct = (product) => {
    const existing = items.find((item) => item.product === product._id);

    if (existing) {
      setItems(
        items.map((item) =>
          item.product === product._id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.price,
              }
            : item
        )
      );
    } else {
      const price = product.salePrice || product.regularPrice;
      setItems([
        ...items,
        {
          product: product._id,
          productSnapshot: {
            name: product.name,
            slug: product.slug || '',
            thumbnail: product.thumbnail || '',
            sku: product.sku || '',
          },
          quantity: 1,
          price,
          size: product.sizes?.[0] || '',
          color: product.colors?.[0]?.name || '',
          colorImage: product.colors?.[0]?.image || '',
          availableSizes: product.sizes || [],
          availableColors: product.colors || [],
          subtotal: price,
        },
      ]);
    }

    setProductSearch('');
    setShowResults(false);
    toast.success(`${product.name} added`);
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };

    if (field === 'quantity' || field === 'price') {
      updated[index].subtotal = updated[index].quantity * updated[index].price;
    }

    if (field === 'color') {
      const colorObj = updated[index].availableColors?.find((c) => c.name === value);
      updated[index].colorImage = colorObj?.image || '';
    }

    setItems(updated);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  // ─── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Fix: full frontend validation including areaId
    if (items.length === 0) return toast.error('Please add at least one item');
    if (!name.trim()) return toast.error('Customer name is required');
    if (!phone.trim()) return toast.error('Customer phone is required');
    if (!address.trim()) return toast.error('Address is required');
    if (!cityId || !cityName) return toast.error('Please select a city');
    if (!areaId || !areaName) return toast.error('Please select an area/thana');

    setLoading(true);
    try {
      const cleanItems = items.map((item) => ({
        product: item.product,
        productSnapshot: item.productSnapshot,
        quantity: item.quantity,
        price: item.price,
        size: item.size,
        color: item.color,
        colorImage: item.colorImage,
        subtotal: item.subtotal,
      }));

      const payload = {
        customerInfo: {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: cityName,
          cityId,
          area: areaName,
          areaId,
        },
        items: cleanItems,
        subtotal,
        shippingCharge,
        shippingZone: shippingZoneName,
        discount,
        total,
        paymentMethod,  // ✅ Fix: included paymentMethod
        status,
        customerNote,
        adminNote,
      };

      const result = await api.post('/admin/orders', payload);

      if (result.success) {
        toast.success('Order created successfully!');
        router.push(`/orders`);
      } else {
        toast.error(result.message || 'Failed to create order');
      }
    } catch {
      toast.error('Connection error');
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <Link
          href="/orders"
          className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <ShoppingCart size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-wider">Create Order</h1>
            <p className="text-sm text-slate-500">Manually create a new order</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left / Main Column ── */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Customer Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4">
              <User size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Customer Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* Name */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Customer name"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Phone <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="01712345678"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  rows={2}
                  placeholder="House, road..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              {/* City */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  District <span className="text-rose-500">*</span>
                </label>
                <Select
                  instanceId="city-select"
                  options={cities.map((c) => ({
                    value: String(c.id || c._id),
                    label: c.name,
                  }))}
                  value={cityId ? { value: cityId, label: cityName } : null}
                  onChange={(selected) => {
                    setCityId(selected?.value || '');
                    setCityName(selected?.label || '');
                    setAreaId('');
                    setAreaName('');
                  }}
                  placeholder={cities.length === 0 ? 'Loading...' : '— Select City —'}
                  isLoading={cities.length === 0}
                  isClearable
                  isSearchable
                  className="text-sm"
                  classNamePrefix="react-select"
                  noOptionsMessage={() => 'No cities found'}
                  styles={selectStyles('0.5rem', '1px')}
                />
              </div>

              {/* Area */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                  Thana/Area <span className="text-rose-500">*</span>
                </label>
                <Select
                  instanceId="area-select"
                  options={zones.map((z) => ({
                    value: String(z.id || z._id),
                    label: z.name,
                  }))}
                  value={areaId ? { value: areaId, label: areaName } : null}
                  onChange={(selected) => {
                    setAreaId(selected?.value || '');
                    setAreaName(selected?.label || '');
                  }}
                  placeholder={
                    !cityId
                      ? '— Select city first —'
                      : loadingZones
                      ? 'Loading...'
                      : zones.length === 0
                      ? 'No areas'
                      : '— Select Area —'
                  }
                  isLoading={loadingZones}
                  isDisabled={!cityId || loadingZones}
                  isClearable
                  isSearchable
                  className="text-sm"
                  classNamePrefix="react-select"
                  noOptionsMessage={() => 'No areas found'}
                  styles={selectStyles('0.5rem', '1px')}
                />
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4">
              <Package size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Items ({items.length})
              </h2>
            </div>

            {/* ✅ Fix: search wrapper ref for outside click detection */}
            <div ref={searchWrapperRef} className="relative mb-5">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                onFocus={() => productSearch.length >= 2 && setShowResults(true)}
                placeholder="Search products..."
                className="w-full bg-white pl-11 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              {showResults && productSearch.length >= 2 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-20 max-h-72 overflow-y-auto">
                  {searching ? (
                    <div className="p-4 text-center">
                      <Loader2 size={16} className="animate-spin mx-auto text-emerald-500" />
                    </div>
                  ) : searchResults.length === 0 ? (
                    <p className="p-4 text-center text-sm text-slate-500">No products found</p>
                  ) : (
                    searchResults.map((p) => (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => addProduct(p)}
                        className="w-full text-left p-3 hover:bg-emerald-50 transition flex items-center gap-3 border-b border-slate-100 last:border-0"
                      >
                        <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                          {p.thumbnail && (
                            <img
                              src={p.thumbnail}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                          <p className="text-xs text-slate-500">
                            ৳{p.salePrice || p.regularPrice}
                          </p>
                        </div>
                        <Plus size={16} className="text-emerald-500" />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Items List */}
            {items.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
                <Package size={32} className="text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No items added</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item, i) => (
                  <div
                    key={i}
                    className="p-4 bg-slate-50 rounded-xl border border-slate-100"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 bg-white rounded-lg overflow-hidden flex-shrink-0 border">
                        {(item.colorImage || item.productSnapshot.thumbnail) && (
                          <img
                            src={item.colorImage || item.productSnapshot.thumbnail}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {item.productSnapshot.name}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">

                          {/* Qty */}
                          <div>
                            <label className="text-[9px] font-bold uppercase text-slate-500 block mb-1">
                              Qty
                            </label>
                            <input
                              type="number"
                              value={item.quantity}
                              min="1"
                              onChange={(e) =>
                                updateItem(i, 'quantity', Math.max(1, Number(e.target.value)))
                              }
                              className="w-full bg-white px-2 py-1.5 text-sm border border-slate-200 rounded-lg"
                            />
                          </div>

                          {/* Price */}
                          <div>
                            <label className="text-[9px] font-bold uppercase text-slate-500 block mb-1">
                              Price
                            </label>
                            <input
                              type="number"
                              value={item.price}
                              readOnly
                              className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg bg-slate-100"
                            />
                          </div>

                          {/* Size */}
                          <div>
                            <label className="text-[9px] font-bold uppercase text-slate-500 block mb-1">
                              Size
                            </label>
                            {item.availableSizes?.length > 0 ? (
                              <select
                                value={item.size}
                                onChange={(e) => updateItem(i, 'size', e.target.value)}
                                className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg bg-white cursor-pointer"
                              >
                                {item.availableSizes.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value="N/A"
                                disabled
                                className="w-full px-2 py-1.5 text-sm border rounded-lg bg-slate-100 text-slate-400"
                              />
                            )}
                          </div>

                          {/* Color */}
                          <div>
                            <label className="text-[9px] font-bold uppercase text-slate-500 block mb-1">
                              Color
                            </label>
                            {item.availableColors?.length > 0 ? (
                              <select
                                value={item.color}
                                onChange={(e) => updateItem(i, 'color', e.target.value)}
                                className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg bg-white cursor-pointer"
                              >
                                {item.availableColors.map((c) => (
                                  <option key={c.name} value={c.name}>{c.name}</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value="N/A"
                                disabled
                                className="w-full px-2 py-1.5 text-sm border rounded-lg bg-slate-100 text-slate-400"
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <p className="text-sm font-bold text-emerald-600">
                          ৳{item.subtotal.toLocaleString()}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeItem(i)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Shipping + Summary */}
            <div className="border border-slate-200 rounded-2xl mt-4 p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <Truck size={14} /> Shipping
              </h3>
              <select
                value={shippingZoneName}
                onChange={(e) => handleShippingChange(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm cursor-pointer mb-6"
              >
                {shippingZones.map((z) => (
                  <option key={z.name} value={z.name}>
                    {z.name} — ৳{z.charge}
                  </option>
                ))}
              </select>

              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
                Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-bold">৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Shipping</span>
                  <span className="font-bold">
                    {shippingCharge === 0
                      ? <span className="text-emerald-600">Free</span>
                      : `৳${shippingCharge}`}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Discount</span>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                    min="0"
                    className="w-24 px-2 py-1 text-right border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div className="pt-3 mt-3 border-t border-slate-200 flex justify-between">
                  <span className="font-bold">Total</span>
                  <span className="text-xl font-extrabold text-emerald-600">
                    ৳{total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className="lg:col-span-1 flex flex-col gap-6">

          
          {/* Status */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Order Status
            </h3>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm cursor-pointer"
            >
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Processing">Processing</option>
            </select>
          </div>


          {/* Notes */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4">
              <FileText size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Notes</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block tracking-wider">
                 Note
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Actions */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/orders"
                    className="w-full text-center bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs uppercase py-3.5 rounded-xl transition"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={loading || items.length === 0}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase py-3.5 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg"
                  >
                    {loading
                      ? <Loader2 size={14} className="animate-spin" />
                      : <Save size={14} />}
                    {loading ? 'Creating...' : 'Create'}
                  </button>
                </div>
              </div>


            </div>
          </div>

        </div>
      </form>
    </div>
  );
}
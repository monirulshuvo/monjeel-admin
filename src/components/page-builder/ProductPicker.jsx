"use client";
import { useState, useEffect } from 'react';
import { X, Search, Loader2, Check } from 'lucide-react';
import { api } from '@/lib/api';

export default function ProductPicker({ isOpen, onClose, onSelect, multiple = false, selectedProducts = [] }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(selectedProducts);

  useEffect(() => {
    if (!isOpen) return;
    fetchProducts();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) setSelected(selectedProducts);
  }, [isOpen, selectedProducts]);

  const fetchProducts = async (query = '') => {
    setLoading(true);
    try {
      const result = await api.get(`/products?search=${query}&limit=20`);
      setProducts(result.data || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!search || search.length < 2) return;
    const timer = setTimeout(() => fetchProducts(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const toggleProduct = (product) => {
    if (multiple) {
      const exists = selected.find((p) => p._id === product._id);
      if (exists) {
        setSelected(selected.filter((p) => p._id !== product._id));
      } else {
        setSelected([...selected, product]);
      }
    } else {
      onSelect(product);
      onClose();
    }
  };

  const handleConfirm = () => {
    onSelect(selected);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">

        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {multiple ? 'Select Products' : 'Select a Product'}
            </h3>
            {multiple && selected.length > 0 && (
              <p className="text-xs text-emerald-600 font-bold mt-1">{selected.length} selected</p>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl"><X size={18} /></button>
        </div>

        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 size={24} className="text-emerald-500 animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-12">No products found</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {products.map((product) => {
                const isSelected = selected.some((p) => p._id === product._id);
                return (
                  <button
                    key={product._id}
                    onClick={() => toggleProduct(product)}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="w-14 h-14 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                      {product.thumbnail && <img src={product.thumbnail} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">{product.name}</p>
                      <p className="text-xs text-emerald-600 font-bold mt-0.5">
                        ৳{product.salePrice || product.regularPrice}
                      </p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {multiple && (
          <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
            <button onClick={onClose} className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900">Cancel</button>
            <button onClick={handleConfirm} className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold rounded-xl transition">
              Confirm ({selected.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
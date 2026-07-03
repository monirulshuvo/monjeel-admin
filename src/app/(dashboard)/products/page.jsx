"use client";
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Edit3, Trash2, ArrowLeft, Plus, Package, Loader2 } from 'lucide-react';

import DynamicTable from '@/components/table/DynamicTable';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import Can from '@/components/auth/Can';
import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';

export default function ProductManagement() {
  const router = useRouter();
  const { can } = usePermission();

  const [products, setProducts] = useState([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setFetchLoading(true);
    try {
      const result = await api.get('/products');

      if (result.success) {
        setProducts(result.data);
      } else {
        toast.error(result.message || 'Failed to load products');
      }
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleEditClick = (row) => {
    if (!can('products:edit')) {
      return toast.error('You do not have permission to edit products');
    }
    router.push(`/products/edit/${row._id}`);
  };

  const handleDeleteClick = (row) => {
    if (!can('products:delete')) {
      return toast.error('You do not have permission to delete products');
    }
    setDeleteId(row._id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    try {
      const result = await api.delete(`/products/${deleteId}`);

      if (result.success) {
        toast.success('Product deleted successfully');
        setIsConfirmOpen(false);
        setDeleteId(null);
        fetchProducts();
      } else {
        toast.error(result.message || 'Failed to delete');
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const productColumns = [
    {
      label: 'SL',
      key: 'serial',
      render: (_, serialNumber) => <span>{serialNumber}</span>,
    },
    {
      label: 'Product',
      key: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-50 rounded-xl flex items-center justify-center overflow-hidden border border-slate-100">
            {row.thumbnail ? (
              <img src={row.thumbnail} alt={row.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-indigo-600 text-xs font-bold">
                {row.name?.substring(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <p className="text-slate-900">{row.name}</p>
          </div>
        </div>
      ),
    },
    { label: 'Regular Price', key: 'regularPrice' },
    { label: 'Sale Price', key: 'salePrice' },
    {
      label: 'Stock Status',
      key: 'stockStatus',
      render: (row) => {
        const getStatusStyle = (status) => {
          switch (status) {
            case 'In Stock':
              return 'bg-emerald-50 text-emerald-600 border-emerald-200';
            case 'Out of Stock':
              return 'bg-rose-50 text-rose-600 border-rose-200';
            case 'Pre-order':
              return 'bg-amber-50 text-amber-600 border-amber-200';
            default:
              return 'bg-slate-50 text-slate-600 border-slate-200';
          }
        };
        return (
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusStyle(
              row.stockStatus
            )}`}
          >
            {row.stockStatus}
          </span>
        );
      },
    },
    { label: 'Status', key: 'status' },
    {
      label: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex gap-3">
          <Can permission="products:edit">
            <button
              onClick={() => handleEditClick(row)}
              className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 transition"
              title="Edit product"
            >
              <Edit3 size={16} />
            </button>
          </Can>

          <Can permission="products:delete">
            <button
              onClick={() => handleDeleteClick(row)}
              className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-500 border border-slate-200 hover:text-rose-500 transition"
              title="Delete product"
            >
              <Trash2 size={16} />
            </button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full mx-auto px-5 max-sm:px-1">

      <div className="flex flex-row justify-between items-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="p-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl transition cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Product Lists</h1>
              <p className="text-sm text-slate-500 mt-0.5">Manage product list</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Can permission="products:create">
            <button
              onClick={() => router.push('/products/create')}
              className="flex items-center gap-2 bg-slate-950 text-white px-5 py-3 rounded-xl max-sm:text-xs text-sm font-bold hover:bg-slate-800 transition"
            >
              <Plus size={16} /> New Product
            </button>
          </Can>
        </div>
      </div>

      <div className="bg-white mt-6 border border-slate-200 rounded-2xl sm:p-8 shadow-sm">
        {fetchLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="text-emerald-500 animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center">
            <Package size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400">No products found.</p>
            <Can permission="products:create">
              <button
                onClick={() => router.push('/products/create')}
                className="mt-4 inline-flex items-center gap-2 bg-slate-950 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition"
              >
                <Plus size={14} /> Create First Product
              </button>
            </Can>
          </div>
        ) : (
          <DynamicTable data={products} columns={productColumns} />
        )}
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setDeleteId(null);
        }}
        onConfirm={handleDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
      />
    </div>
  );
}
"use client";
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Edit3, Trash2, ArrowLeft, X, Ruler, Loader2 } from 'lucide-react';

import DynamicTable from '@/components/table/DynamicTable';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import Can from '@/components/auth/Can';                    
import usePermission from '@/hooks/usePermission';         
import { api } from '@/lib/api';                            

export default function SizeManagement() {
  const router = useRouter();
  const { can } = usePermission();                          

  const [sizes, setSizes] = useState([]);
  const [formData, setFormData] = useState({ name: '' });
  const [editingId, setEditingId] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  // ─── Fetch Sizes ───────────────────────────────────────────────────────────
  useEffect(() => {
    fetchSizes();
  }, []);

  const fetchSizes = async () => {
    setFetchLoading(true);
    try {
      const result = await api.get('/sizes');                

      if (result.success) {
        setSizes(result.data);
      } else {
        toast.error(result.message || 'Failed to fetch sizes');
      }
    } catch (error) {
      toast.error('Failed to fetch sizes');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '' });
  };

  // ─── Submit Form (Create or Update) ────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error('Size name is required');

    // Check permission before action
    if (editingId && !can('sizes:edit')) {
      return toast.error('You do not have permission to edit sizes');
    }
    if (!editingId && !can('sizes:create')) {
      return toast.error('You do not have permission to create sizes');
    }

    setIsLoading(true);

    try {
      const result = editingId
        ? await api.put(`/sizes/${editingId}`, formData)     
        : await api.post('/sizes', formData);                

      if (result.success) {
        toast.success(editingId ? 'Updated successfully' : 'Created successfully');
        handleCancel();
        fetchSizes();
      } else {
        toast.error(result.message || 'Operation failed');
      }
    } catch (error) {
      toast.error('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const result = await api.delete(`/sizes/${deleteId}`);  

      if (result.success) {
        toast.success('Size deleted successfully');
        setIsConfirmOpen(false);
        setDeleteId(null);
        fetchSizes();
      } else {
        toast.error(result.message || 'Failed to delete');
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  // ─── Edit Click Handler ────────────────────────────────────────────────────
  const handleEditClick = (row) => {
    if (!can('sizes:edit')) {
      return toast.error('You do not have permission to edit sizes');
    }
    setEditingId(row._id);
    setFormData({ name: row.name });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ─── Delete Click Handler ──────────────────────────────────────────────────
  const handleDeleteClick = (row) => {
    if (!can('sizes:delete')) {
      return toast.error('You do not have permission to delete sizes');
    }
    setDeleteId(row._id);
    setIsConfirmOpen(true);
  };

  // ─── Table Columns ─────────────────────────────────────────────────────────
  const sizeColumns = [
    {
      label: 'SL',
      key: 'serial',
      render: (_, serialNumber) => <span>{serialNumber}</span>,
    },
    { label: 'Size Name', key: 'name' },
    {
      label: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex gap-3">

          <Can permission="sizes:edit">
            <button
              onClick={() => handleEditClick(row)}
              className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 transition"
              title="Edit size"
            >
              <Edit3 size={16} />
            </button>
          </Can>

          <Can permission="sizes:delete">
            <button
              onClick={() => handleDeleteClick(row)}
              className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-500 border border-slate-200 hover:text-rose-500 transition"
              title="Delete size"
            >
              <Trash2 size={16} />
            </button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">

      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Size Lists</h1>
              <p className="text-sm text-slate-500">Manage your product sizes</p>
            </div>
          </div>
        </div>
      </div>

      <Can permissions={['sizes:create', 'sizes:edit']}>
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm mb-8"
        >
          <h2 className="text-base font-bold mb-6 text-slate-900">
            {editingId ? 'Update Size' : 'Add New Size'}
          </h2>

          <div className="flex gap-2">
            <input
              required
              value={formData.name}
              onChange={(e) => setFormData({ name: e.target.value })}
              placeholder="e.g. XL"
              disabled={isLoading}
              className="flex-1 border border-slate-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
            />

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={isLoading}
                className="p-3 border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-60"
              >
                <X size={20} />
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-600 disabled:bg-emerald-300 transition flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : editingId ? (
                'Update'
              ) : (
                'Add'
              )}
            </button>
          </div>
        </form>
      </Can>

      <div className="bg-white border border-slate-200 rounded-2xl p-2 shadow-sm">
        {fetchLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="text-emerald-500 animate-spin" />
          </div>
        ) : sizes.length > 0 ? (
          <DynamicTable data={sizes} columns={sizeColumns} searchKey="name" />
        ) : (
          <div className="p-8 text-center">
            <Ruler size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400">No sizes found.</p>
            <Can permission="sizes:create">
              <p className="text-xs text-slate-500 mt-1">
                Use the form above to add your first size
              </p>
            </Can>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setDeleteId(null);
        }}
        onConfirm={handleDelete}
        title="Delete Size"
        message="Are you sure you want to delete this size? This action cannot be undone."
      />
    </div>
  );
}
"use client";
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Edit3, Trash2, ArrowLeft, X, Palette, Loader2 } from 'lucide-react';

import DynamicTable from '@/components/table/DynamicTable';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import Can from '@/components/auth/Can';                   
import usePermission from '@/hooks/usePermission';          
import { api } from '@/lib/api';                            

export default function ColorManagement() {
  const router = useRouter();
  const { can } = usePermission();                          

  const [colors, setColors] = useState([]);
  const [formData, setFormData] = useState({ name: '' });
  const [editingId, setEditingId] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  // ─── Fetch Colors ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetchColors();
  }, []);

  const fetchColors = async () => {
    setFetchLoading(true);
    try {
      const result = await api.get('/colors');               

      if (result.success) {
        setColors(result.data);
      } else {
        toast.error(result.message || 'Failed to load colors');
      }
    } catch (error) {
      toast.error('Failed to load colors');
    } finally {
      setFetchLoading(false);
    }
  };

  // ─── Reset Form ────────────────────────────────────────────────────────────
  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '' });
  };

  // ─── Submit Form (Create or Update) ────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error('Color name is required');

    // Check permission before action
    if (editingId && !can('colors:edit')) {
      return toast.error('You do not have permission to edit colors');
    }
    if (!editingId && !can('colors:create')) {
      return toast.error('You do not have permission to create colors');
    }

    setIsLoading(true);

    try {
      const result = editingId
        ? await api.put(`/colors/${editingId}`, formData)    
        : await api.post('/colors', formData);               

      if (result.success) {
        toast.success(editingId ? 'Updated successfully' : 'Created successfully');
        handleCancel();
        fetchColors();
      } else {
        toast.error(result.message || 'Operation failed');
      }
    } catch (error) {
      toast.error('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Delete Color ──────────────────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      const result = await api.delete(`/colors/${deleteId}`); // ✅ Delete

      if (result.success) {
        toast.success('Color deleted successfully');
        setIsConfirmOpen(false);
        setDeleteId(null);
        fetchColors();
      } else {
        toast.error(result.message || 'Failed to delete');
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  // ─── Edit Click Handler ────────────────────────────────────────────────────
  const handleEditClick = (row) => {
    if (!can('colors:edit')) {
      return toast.error('You do not have permission to edit colors');
    }
    setEditingId(row._id);
    setFormData({ name: row.name });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ─── Delete Click Handler ──────────────────────────────────────────────────
  const handleDeleteClick = (row) => {
    if (!can('colors:delete')) {
      return toast.error('You do not have permission to delete colors');
    }
    setDeleteId(row._id);
    setIsConfirmOpen(true);
  };

  // ─── Table Columns ─────────────────────────────────────────────────────────
  const colorColumns = [
    {
      label: 'SL',
      key: 'serial',
      render: (_, serialNumber) => <span>{serialNumber}</span>,
    },
    { label: 'Color Name', key: 'name' },
    {
      label: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex gap-3">
          {/* ✅ Edit button - only shown if has permission */}
          <Can permission="colors:edit">
            <button
              onClick={() => handleEditClick(row)}
              className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 transition"
              title="Edit color"
            >
              <Edit3 size={16} />
            </button>
          </Can>

          {/* ✅ Delete button - only shown if has permission */}
          <Can permission="colors:delete">
            <button
              onClick={() => handleDeleteClick(row)}
              className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-500 border border-slate-200 hover:text-rose-500 transition"
              title="Delete color"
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

      {/* ═══════════════ Header ═══════════════ */}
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
              <h1 className="text-xl font-bold text-slate-900">Color Lists</h1>
              <p className="text-sm text-slate-500">Manage your color list</p>
            </div>
          </div>
        </div>
      </div>

      <Can permissions={['colors:create', 'colors:edit']}>
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm mb-8"
        >
          <h2 className="text-base font-bold mb-6 text-slate-900">
            {editingId ? 'Update Color' : 'Add New Color'}
          </h2>

          <div className="flex gap-2">
            <input
              required
              value={formData.name}
              onChange={(e) => setFormData({ name: e.target.value })}
              placeholder="e.g. Emerald"
              disabled={isLoading}
              className="flex-1 border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none disabled:opacity-60"
            />

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={isLoading}
                className="px-4 py-3 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 disabled:opacity-60"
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

      {/* ═══════════════ Colors Table ═══════════════ */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 shadow-sm">
        {fetchLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="text-emerald-500 animate-spin" />
          </div>
        ) : colors.length > 0 ? (
          <DynamicTable data={colors} columns={colorColumns} searchKey="name" />
        ) : (
          <div className="p-8 text-center">
            <Palette size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400">No colors available.</p>
            <Can permission="colors:create">
              <p className="text-xs text-slate-500 mt-1">
                Use the form above to add your first color
              </p>
            </Can>
          </div>
        )}
      </div>

      {/* ═══════════════ Confirm Delete Dialog ═══════════════ */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setDeleteId(null);
        }}
        onConfirm={handleDelete}
        title="Delete Color"
        message="Are you sure you want to delete this color? This action cannot be undone."
      />
    </div>
  );
}
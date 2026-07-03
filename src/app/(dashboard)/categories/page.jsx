"use client";
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit3, Trash2, FolderTree, Loader2 } from 'lucide-react';

import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import Can from '@/components/auth/Can';
import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export default function CategoriesPage() {
  const router = useRouter();
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const result = await api.get('/categories');

      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result?.data)) {
        data = result.data;
      }

      setCategories(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!can('categories:delete')) {
      return toast.error('You do not have permission to delete categories');
    }

    try {
      const result = await api.delete(`/categories/${deleteId}`);

      if (result.success) {
        toast.success('Category deleted successfully');
        setIsConfirmOpen(false);
        setDeleteId(null);
        fetchCategories();
      } else {
        toast.error(result.message || 'Failed to delete');
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleEditClick = (id) => {
    if (!can('categories:edit')) {
      return toast.error('You do not have permission to edit categories');
    }
    router.push(`/categories/edit/${id}`);
  };

  const handleDeleteClick = (id) => {
    if (!can('categories:delete')) {
      return toast.error('You do not have permission to delete categories');
    }
    setDeleteId(id);
    setIsConfirmOpen(true);
  };

  useEffect(() => {
    if (!_hasHydrated) return;
    fetchCategories();
  }, [_hasHydrated]);

  const RenderCategoryTree = ({ currentCategories, depth = 0 }) => (
    <div className={`flex flex-col ${depth === 0 ? '' : 'border-l-2 border-slate-100 ml-6 pl-6'}`}>
      {currentCategories.map((cat) => {
        const children = categories.filter(
          (c) => (c.parentCategory?._id || c.parentCategory) === cat._id
        );
        const hasChildren = children.length > 0;
        const isActive = cat.status !== 'Inactive';

        return (
          <div key={cat._id}>
            <div className="group flex items-center gap-4 px-4 p-2 my-1 rounded-2xl transition-all border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-emerald-200">
              <div className={`rounded-xl ${depth === 0 ? 'bg-slate-200 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <img src={cat.image} alt="Image" className="w-10 h-10 object-cover rounded-xl" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{cat.name}</p>
                <p className="text-xs text-slate-400 font-mono tracking-wide mt-0.5">/{cat.slug}</p>
              </div>

              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}>
                {isActive ? 'Active' : 'Inactive'}
              </span>

              <div className="flex items-center gap-2">
                {depth === 0 ? (
                  <>
                    <Can permission="categories:create">
                      <button
                        title="Add Subcategory"
                        onClick={() => router.push(`/categories/create?parent=${cat._id}`)}
                        className="p-2.5 border border-slate-200 hover:bg-emerald-50 rounded-xl text-slate-500 hover:text-emerald-600 transition"
                      >
                        <Plus size={16} />
                      </button>
                    </Can>

                    <Can permission="categories:edit">
                      <button
                        onClick={() => handleEditClick(cat._id)}
                        className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 transition"
                      >
                        <Edit3 size={16} />
                      </button>
                    </Can>

                    <Can permission="categories:delete">
                      <button
                        onClick={() => handleDeleteClick(cat._id)}
                        className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-500 border border-slate-200 hover:text-rose-500 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </Can>
                  </>
                ) : (
                  <>
                    <Can permission="categories:edit">
                      <button
                        onClick={() => router.push(`/categories/edit/${cat._id}?parent`)}
                        className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 transition"
                      >
                        <Edit3 size={16} />
                      </button>
                    </Can>

                    <Can permission="categories:delete">
                      <button
                        onClick={() => handleDeleteClick(cat._id)}
                        className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-500 border border-slate-200 hover:text-rose-500 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </Can>
                  </>
                )}
              </div>
            </div>
            {hasChildren && <RenderCategoryTree currentCategories={children} depth={depth + 1} />}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
        <div className="flex justify-between items-center pb-8 border-b border-slate-100 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Category</h2>
            <p className="text-sm text-slate-400">Manage your categories</p>
          </div>

          <div className="flex items-center gap-3">
            <Can permission="categories:create">
              <button
                onClick={() => router.push('/categories/create')}
                className="flex items-center gap-2 bg-slate-950 text-white px-5 py-3 rounded-xl max-sm:text-xs text-sm font-bold hover:bg-slate-800 transition"
              >
                <Plus size={14} /> New Category
              </button>
            </Can>

            <Can permission="categories:create">
              <button
                onClick={() => router.push('/categories/create?parent')}
                className="flex items-center gap-2 bg-white border border-slate-200 text-slate-900 px-5 py-3 rounded-xl max-sm:text-xs text-sm font-bold hover:bg-slate-50 transition"
              >
                <Plus size={14} /> New Sub Category
              </button>
            </Can>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={32} className="text-emerald-500 animate-spin" />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-16">
            <FolderTree size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No categories found. Start by creating one.</p>
            <Can permission="categories:create">
              <button
                onClick={() => router.push('/categories/create')}
                className="mt-4 inline-flex items-center gap-2 bg-slate-950 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition"
              >
                <Plus size={14} /> Create First Category
              </button>
            </Can>
          </div>
        ) : (
          <RenderCategoryTree currentCategories={categories.filter((c) => !c.parentCategory)} />
        )}
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setDeleteId(null);
        }}
        onConfirm={handleDelete}
        title="Delete Category"
        message="Are you sure you want to delete this category?"
      />
    </div>
  );
}
"use client";
import { toast } from 'sonner';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Image as ImageIcon, FolderPlus, Globe, Save, X } from 'lucide-react';

import MediaLibraryModal from '@/components/media/MediaLibraryModal';
import { api } from '@/lib/api';
import usePermission from '@/hooks/usePermission';
import useAuthStore from '@/store/useAuthStore';

function EditCategoryContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const editId = params?.id;
  const parentIdFromQuery = searchParams.get('parent');
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState('Active');
  const [parentCategory, setParentCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  useEffect(() => {
    if (!_hasHydrated || !editId) return;

    if (!can('categories:edit')) {
      toast.error('You do not have permission to edit categories');
      router.push('/categories');
      return;
    }

    const fetchData = async () => {
      try {
        const [catResult, detailResult] = await Promise.all([
          api.get('/categories'),
          api.get(`/categories/${editId}`),
        ]);

        let catData = [];
        if (Array.isArray(catResult)) {
          catData = catResult;
        } else if (Array.isArray(catResult?.data)) {
          catData = catResult.data;
        }
        setCategories(catData.filter((cat) => cat._id !== editId));

        if (detailResult.success && detailResult.data) {
          const data = detailResult.data;
          setName(data.name || '');
          setSlug(data.slug || '');
          setStatus(data.status || 'Active');
          setParentCategory(data.parentCategory?._id || data.parentCategory || '');
          setMetaTitle(data.metaTitle || '');
          setMetaDescription(data.metaDescription || '');
          setImagePreview(data.image || null);
        } else {
          toast.error('Category not found');
          router.push('/categories');
        }
      } catch (error) {
        toast.error('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [_hasHydrated, editId, can, router]);

  const handleNameChange = (e) => {
    const value = e.target.value;
    setName(value);
    setSlug(value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!can('categories:edit')) {
      return toast.error('You do not have permission to edit categories');
    }

    setSaveLoading(true);

    const isDuplicate = categories.some(
      (cat) => cat.name.toLowerCase() === name.toLowerCase() && cat._id !== editId
    );

    if (isDuplicate) {
      toast.error('This category name already exists!');
      setSaveLoading(false);
      return;
    }

    const categoryData = {
      name,
      slug,
      status,
      parentCategory: parentCategory || null,
      image: imagePreview,
      metaTitle,
      metaDescription,
    };

    try {
      const result = await api.put(`/categories/${editId}`, categoryData);

      if (result.success) {
        toast.success('Category updated successfully!');
        router.push('/categories');
      } else {
        toast.error(result.message || 'Failed to update');
      }
    } catch (error) {
      toast.error('Connection error!');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) return <div className="text-center py-24 text-slate-400">Loading...</div>;

  return (
    <div className="flex flex-col gap-8 animate-fade transition-all duration-300">
      <div className="flex flex-row justify-between items-center bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => router.push('/categories')}
            className="p-3 bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl transition cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-wider">
              {searchParams.has('parent') ? 'Edit Sub Category' : 'Edit Category'}
            </h1>
            <p className="text-slate-500 text-sm">Modify category details</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <FolderPlus size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wider">General Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">Category Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={handleNameChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:border-emerald-500 transition"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">URL Slug</label>
                <input
                  type="text"
                  value={slug}
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200/40 rounded-xl text-sm font-mono text-slate-500 cursor-not-allowed"
                  readOnly
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              {searchParams.has('parent') && (
                <div>
                  <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">Parent Category</label>
                  <select
                    value={parentCategory || ''}
                    onChange={(e) => setParentCategory(e.target.value)}
                    disabled={!!parentIdFromQuery}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm cursor-pointer"
                  >
                    <option value="">None (Top Level)</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <ImageIcon size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wider">Category Image</h2>
            </div>

            {!imagePreview ? (
              <div
                onClick={() => setIsLibraryOpen(true)}
                className="border-2 border-dashed border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer bg-slate-50 hover:border-emerald-500 transition"
              >
                <ImageIcon size={24} className="text-slate-400" />
                <span className="text-sm font-semibold text-slate-700">Click to Select from Gallery</span>
              </div>
            ) : (
              <div className="relative border border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-center overflow-hidden">
                <img src={imagePreview} alt="Preview" className="max-h-64 object-contain rounded-lg" />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute top-4 right-4 p-2 bg-slate-950/80 text-white rounded-lg hover:bg-rose-600 transition"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6 sticky top-24">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <Globe size={16} className="text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wider">SEO Settings</h2>
            </div>
            <div>
              <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">Meta Title</label>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                maxLength={60}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">Meta Description</label>
              <textarea
                rows={5}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                maxLength={160}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saveLoading}
              className={`w-full inline-flex items-center justify-center gap-3 bg-emerald-500 text-white font-bold text-sm tracking-wider py-4 rounded-xl border border-emerald-500 shadow-sm transition duration-150 active:scale-[0.98] cursor-pointer ${
                saveLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-emerald-600'
              }`}
            >
              <Save size={16} className="text-white-800" />
              {saveLoading ? 'Saving...' : 'Update Category'}
            </button>
          </div>
        </div>
      </form>

      <MediaLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        onSelect={(img) => {
          setImagePreview(img.url);
          setIsLibraryOpen(false);
        }}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="text-center py-24 text-slate-400">Loading...</div>}>
      <EditCategoryContent />
    </Suspense>
  );
}
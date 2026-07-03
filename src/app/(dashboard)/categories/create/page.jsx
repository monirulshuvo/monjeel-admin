"use client";
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Image as ImageIcon, FolderPlus, Globe, X, Save } from 'lucide-react';

import MediaLibraryModal from '@/components/media/MediaLibraryModal';
import { api } from '@/lib/api';
import usePermission from '@/hooks/usePermission';
import useAuthStore from '@/store/useAuthStore';

export default function CreateCategoryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const parentIdFromQuery = searchParams.get('parent');
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState('Active');
  const [parentCategory, setParentCategory] = useState(parentIdFromQuery || '');
  const [categories, setCategories] = useState([]);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  useEffect(() => {
    if (!_hasHydrated) return;

    if (!can('categories:create')) {
      toast.error('You do not have permission to create categories');
      router.push('/categories');
      return;
    }

    const fetchCategories = async () => {
      try {
        const result = await api.get('/categories');

        let data = [];
        if (Array.isArray(result)) {
          data = result;
        } else if (Array.isArray(result?.data)) {
          data = result.data;
        }

        const mainCategories = data.filter((cat) => !cat.parentCategory);
        setCategories(mainCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast.error('Failed to load categories');
      }
    };

    fetchCategories();
  }, [_hasHydrated, can, router]);

  const handleNameChange = (e) => {
    const value = e.target.value;
    setName(value);
    const generatedSlug = value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    setSlug(generatedSlug);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!can('categories:create')) {
      return toast.error('You do not have permission to create categories');
    }

    setSaveLoading(true);

    const isDuplicate = categories.some(
      (cat) => cat.name.toLowerCase() === name.toLowerCase()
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
      image:
        imagePreview ||
        'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60',
      metaTitle: metaTitle || name,
      metaDescription: metaDescription || `Explore best items in ${name}`,
    };

    try {
      const result = await api.post('/categories', categoryData);

      if (result.success) {
        toast.success('Category added successfully!');
        router.push('/categories');
      } else {
        toast.error(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error(error);
      toast.error('Could not connect to backend server!');
    } finally {
      setSaveLoading(false);
    }
  };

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
              {searchParams.has('parent') ? 'Create Sub Category' : 'Create Category'}
            </h1>
            <p className="text-slate-500">
              {searchParams.has('parent') ? 'Add new sub category' : 'Add new category'}
            </p>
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
                  placeholder="e.g. Smart Electronics"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">URL Slug</label>
                <input
                  type="text"
                  value={slug}
                  placeholder="smart-electronics"
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200/40 rounded-xl text-sm font-mono text-slate-500 focus:outline-none cursor-not-allowed"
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
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200 cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              {searchParams.has('parent') && (
                <div>
                  <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">Parent Category</label>
                  <select
                    value={parentCategory}
                    onChange={(e) => setParentCategory(e.target.value)}
                    disabled={!!parentIdFromQuery}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm cursor-pointer"
                    required
                  >
                    <option value="">Select Category</option>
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
                className="border-2 border-dashed border-slate-200/80 hover:border-emerald-500/40 rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer bg-slate-50/50 hover:bg-white transition-all duration-200 group"
              >
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm group-hover:scale-105 transition-transform duration-200">
                  <ImageIcon size={24} className="text-slate-400 group-hover:text-emerald-500" />
                </div>
                <span className="block text-sm font-semibold text-slate-700">Click to Select from Gallery</span>
              </div>
            ) : (
              <div className="relative border border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-center max-h-72 overflow-hidden">
                <img src={imagePreview} alt="Preview" className="max-h-64 object-contain rounded-lg shadow-sm" />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute top-4 right-4 p-2 bg-slate-950/80 text-white hover:bg-rose-600 rounded-lg backdrop-blur-xs transition cursor-pointer shadow-md"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <MediaLibraryModal
            isOpen={isLibraryOpen}
            onClose={() => setIsLibraryOpen(false)}
            onSelect={(selectedImage) => {
              setImagePreview(selectedImage.url);
              setIsLibraryOpen(false);
            }}
          />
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
                placeholder="Meta title (Max 60 chars)"
                maxLength={60}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200"
              />
            </div>
            <div>
              <label className="block text-sm font-bold tracking-wider text-slate-400 mb-2">Meta Description</label>
              <textarea
                rows={5}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Brief summary (Max 160 chars)..."
                maxLength={160}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-emerald-500/50 transition-all duration-200 resize-none"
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
              {saveLoading ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
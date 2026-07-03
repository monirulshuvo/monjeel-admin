'use client';
import { useState, useMemo, useEffect } from 'react';
import {
  Search, Trash2, UploadCloud, Check,
  ChevronLeft, ChevronRight, Loader2, Image as ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';

import MediaUploadModal from '@/components/media/MediaUploadModal';
import Can from '@/components/auth/Can';
import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

function useMedia() {
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trigger, setTrigger] = useState(0);

  const refresh = () => setTrigger((prev) => prev + 1);

  useEffect(() => {
    if (!_hasHydrated) return;

    const fetchMedia = async () => {
      setLoading(true);
      try {
        const result = await api.get('/media');

        let data = [];
        if (Array.isArray(result)) {
          data = result;
        } else if (result.success && Array.isArray(result.data)) {
          data = result.data;
        } else if (Array.isArray(result.files)) {
          data = result.files;
        }

        setMedia(data);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load media');
      } finally {
        setLoading(false);
      }
    };

    fetchMedia();
  }, [_hasHydrated, trigger]);

  return { media, loading, refresh };
}

export default function MediaLibrary() {
  const { can } = usePermission();

  const [selected, setSelected] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { media, loading, refresh } = useMedia();
  const itemsPerPage = 12;

  const filteredMedia = useMemo(() => {
    return media.filter((item) => {
      const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || item.type?.includes(filterType);
      return matchesSearch && matchesType;
    });
  }, [media, searchTerm, filterType]);

  const totalPages = Math.ceil(filteredMedia.length / itemsPerPage);
  const paginatedMedia = filteredMedia.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDelete = async () => {
    if (selected.length === 0) return;

    if (!can('media:delete')) {
      return toast.error('You do not have permission to delete media');
    }

    if (!window.confirm(`Delete ${selected.length} item(s)? This cannot be undone.`)) {
      return;
    }

    setDeleting(true);
    let successCount = 0;
    let failCount = 0;

    try {
      for (const id of selected) {
        const result = await api.delete(`/media/${id}`);
        if (result.success) {
          successCount++;
        } else {
          failCount++;
        }
      }

      if (successCount > 0) {
        toast.success(`${successCount} item(s) deleted successfully`);
      }
      if (failCount > 0) {
        toast.error(`${failCount} item(s) failed to delete`);
      }

      setSelected([]);
      refresh();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete items');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-8 bg-white min-h-screen border border-slate-200 rounded-3xl">

      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Media Library</h2>
          <p className="text-sm text-slate-500 mt-1">Manage all your assets</p>
        </div>

        <Can permission="media:upload">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-sm font-semibold text-sm"
          >
            <UploadCloud size={16} /> Add Media
          </button>
        </Can>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8 bg-slate-50 p-4 rounded-2xl border border-slate-100 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm"
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          {['all', 'image', 'pdf'].map((type) => (
            <button
              key={type}
              onClick={() => {
                setFilterType(type);
                setCurrentPage(1);
              }}
              className={`flex-1 md:flex-none px-6 py-3 rounded-xl capitalize font-bold text-xs transition ${
                filterType === type
                  ? 'bg-slate-950 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {selected.length > 0 && (
          <Can permission="media:delete">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-rose-50 text-rose-600 px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-rose-100 disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              Delete ({selected.length})
            </button>
          </Can>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="text-emerald-500 animate-spin" />
        </div>
      ) : paginatedMedia.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="p-4 rounded-2xl bg-slate-100 mb-4">
            <ImageIcon className="text-slate-400" size={32} />
          </div>
          <h4 className="font-bold text-slate-800">No media found</h4>
          <p className="text-sm text-slate-500 mt-1">
            {searchTerm || filterType !== 'all'
              ? 'Try changing your filters'
              : 'Upload your first image to get started'}
          </p>
          <Can permission="media:upload">
            {!searchTerm && filterType === 'all' && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition text-sm font-semibold"
              >
                <UploadCloud size={16} /> Upload Media
              </button>
            )}
          </Can>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {paginatedMedia.map((item) => (
            <div
              key={item._id}
              onClick={() => toggleSelect(item._id)}
              className={`group relative aspect-square rounded-2xl border-4 cursor-pointer overflow-hidden transition-all ${
                selected.includes(item._id)
                  ? 'border-emerald-500 shadow-xl'
                  : 'border-slate-100 hover:border-emerald-200'
              }`}
            >
              {item.url?.endsWith('.pdf') || item.type === 'application/pdf' ? (
                <div className="flex flex-col items-center justify-center h-full bg-slate-50">
                  <img
                    src="/assets/pdf-icon.png"
                    alt="PDF"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <img
                  src={item.url}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              )}

              {selected.includes(item._id) && (
                <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                  <div className="bg-emerald-500 text-white p-1.5 rounded-full">
                    <Check size={20} />
                  </div>
                </div>
              )}

              <p className="absolute bottom-2 left-2 right-2 bg-white/90 text-[11px] px-2 py-1.5 rounded-lg truncate font-bold text-slate-700 shadow-sm">
                {item.name}
              </p>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-6 mt-12">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="p-3 border rounded-xl hover:bg-slate-50 disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="font-bold text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="p-3 border rounded-xl hover:bg-slate-50 disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      <MediaUploadModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          refresh();
        }}
      />
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import {
  X,
  UploadCloud,
  CheckCircle2,
  Loader2,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export default function MediaLibraryModal({ isOpen, onClose, onSelect }) {
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [activeTab, setActiveTab] = useState('gallery');
  const [gallery, setGallery] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const fetchGallery = async () => {
    setGalleryLoading(true);
    try {
      const result = await api.get('/media');

      let data = [];

      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result?.data)) {
        data = result.data;
      } else if (Array.isArray(result?.files)) {
        data = result.files;
      } else if (result?.success === false) {
        toast.error(result.message || 'Failed to load gallery');
        return;
      }

      setGallery(data);
    } catch (error) {
      console.error('Gallery error:', error);
      toast.error('Failed to load gallery');
    } finally {
      setGalleryLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && _hasHydrated) {
      setActiveTab('gallery');
      fetchGallery();
      setSelectedImage(null);
    }
  }, [isOpen, _hasHydrated]);

  const { getRootProps, getInputProps, open } = useDropzone({
    noClick: true,
    accept: {
      'image/*': []
    },
    onDrop: (acceptedFiles) => {
      const newFiles = acceptedFiles.map((file) =>
        Object.assign(file, {
          preview: URL.createObjectURL(file)
        })
      );

      setFiles((prev) => [...prev, ...newFiles]);
    }
  });

  const removeFile = (idx) => {
    const file = files[idx];
    if (file?.preview) URL.revokeObjectURL(file.preview);
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearFiles = () => {
    files.forEach((file) => {
      if (file?.preview) URL.revokeObjectURL(file.preview);
    });
    setFiles([]);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);

        const result = await api.upload('/upload', formData);

        if (result?.success === false) {
          throw new Error(result.message || 'Upload failed');
        }
      }

      toast.success('Upload successful!');
      clearFiles();
      await fetchGallery();
      setActiveTab('gallery');
    } catch (error) {
      toast.error(`Upload failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUseSelectedImage = () => {
    if (!selectedImage) {
      toast.error('Please select an image');
      return;
    }

    onSelect(selectedImage);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">Media Library</h3>
            <p className="text-sm text-slate-500">
              Select an image
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-100 p-1 rounded-xl flex">
              <button
                type="button"
                onClick={() => setActiveTab('gallery')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === 'gallery'
                    ? 'bg-white text-emerald-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Select Image
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === 'upload'
                    ? 'bg-white text-emerald-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Upload Image
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-full transition"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-[500px]">
          {activeTab === 'gallery' ? (
            <div className="p-8">
              {galleryLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="animate-spin text-emerald-600" size={32} />
                </div>
              ) : gallery.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="p-4 rounded-2xl bg-slate-100 mb-4">
                    <ImageIcon className="text-slate-400" size={32} />
                  </div>
                  <h4 className="font-bold text-slate-800">No images found</h4>
                  <p className="text-sm text-slate-500 mt-1">
                    Upload a new image from the Upload Image tab
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 overflow-y-auto max-h-[500px] sm:grid-cols-3 md:grid-cols-4 gap-5">
                    {gallery.map((item, idx) => {
                      const isSelected =
                        selectedImage?.url === item.url || selectedImage?._id === item._id;

                      return (
                        <button
                          key={item._id || idx}
                          type="button"
                          onClick={() => setSelectedImage(item)}
                          className={`relative overflow-hidden rounded-2xl border-2 bg-slate-50 transition group ${
                            isSelected
                              ? 'border-emerald-500 ring-4 ring-emerald-100'
                              : 'border-slate-200 hover:border-emerald-400'
                          }`}
                        >
                          <img
                            src={item.url}
                            alt={item.name || 'Media image'}
                            className="w-full h-40 object-cover"
                          />

                          <div className="p-3 text-left bg-white border-t border-slate-100">
                            <p className="text-xs font-medium text-slate-700 truncate">
                              {item.name || 'Image'}
                            </p>
                          </div>

                          {isSelected && (
                            <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs shadow">
                              ✓
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end gap-3">
                    <button
                      onClick={onClose}
                      className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleUseSelectedImage}
                      disabled={!selectedImage}
                      className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition disabled:opacity-50"
                    >
                      Use Selected Image
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 min-h-[500px]">
              {/* Upload Area */}
              <div className="p-8 border-r border-slate-100 bg-slate-50/50 flex flex-col justify-center items-center text-center">
                <div
                  {...getRootProps()}
                  className="w-full h-full border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                >
                  <input {...getInputProps()} />
                  <UploadCloud size={64} className="text-emerald-600 mb-6" />
                  <p className="text-lg font-bold text-slate-800">Drag & Drop images here</p>
                  <button
                    type="button"
                    onClick={open}
                    className="mt-6 px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold shadow-sm hover:border-emerald-500 transition"
                  >
                    Browse Files
                  </button>
                </div>
              </div>

              {/* Files Preview */}
              <div className="p-8 overflow-y-auto max-h-[500px]">
                <h4 className="font-bold text-slate-900 mb-4">Files ({files.length})</h4>

                <div className="space-y-4">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm"
                    >
                      <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200">
                        <img
                          src={file.preview}
                          alt="preview"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-bold truncate">{file.name}</p>
                        <p className="text-xs text-slate-400">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>

                      <button
                        onClick={() => removeFile(idx)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-full"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end gap-4">
                  <button
                    onClick={onClose}
                    className="px-8 py-3 rounded-xl font-bold text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleUpload}
                    disabled={isUploading || files.length === 0}
                    className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition disabled:opacity-50"
                  >
                    {isUploading ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <CheckCircle2 size={20} />
                    )}
                    {isUploading
                      ? 'Uploading...'
                      : `Upload ${files.length > 0 ? `(${files.length})` : ''}`}
                  </button>
                </div>
              </div>
          )}
        </div>
      </div>
    </div>
  );
}
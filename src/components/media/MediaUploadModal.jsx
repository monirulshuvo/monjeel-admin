'use client';
import { useState } from 'react';
import { X, UploadCloud, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { api } from '@/lib/api';

export default function MediaUploadModal({ isOpen, onClose }) {
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const { getRootProps, getInputProps, open } = useDropzone({
    noClick: true,
    accept: {
      'image/*': [],
      'application/pdf': ['.pdf']
    },
    onDrop: (acceptedFiles) => {
      const newFiles = acceptedFiles.map(file => Object.assign(file, {
        preview: URL.createObjectURL(file)
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  });

  const handleUpload = async () => {
    if (files.length === 0) return;
    setIsUploading(true);

    let successCount = 0;
    let failCount = 0;

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);

        const result = await api.upload('/upload', formData);

        if (result.success) {
          successCount++;
        } else {
          failCount++;
          toast.error(`Failed: ${file.name} - ${result.message || 'Upload failed'}`);
        }
      }

      if (successCount > 0) {
        toast.success(`${successCount} file(s) uploaded successfully!`);
      }

      if (failCount === 0) {
        setFiles([]);
        onClose();
      }
    } catch (error) {
      toast.error(`Upload failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">Upload Assets</h3>
            <p className="text-sm text-slate-500">Add files to your media library</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition">
            <X size={24} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 min-h-[400px]">
          <div className="p-8 border-r border-slate-100 bg-slate-50/50 flex flex-col justify-center items-center text-center">
            <div {...getRootProps()} className="w-full h-full border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-all">
              <input {...getInputProps()} />
              <UploadCloud size={64} className="text-emerald-600 mb-6" />
              <p className="text-lg font-bold text-slate-800">Drag & Drop files here</p>
              <button type="button" onClick={open} className="mt-6 px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold shadow-sm hover:border-emerald-500 transition">
                Browse Files
              </button>
            </div>
          </div>

          <div className="p-8 overflow-y-auto max-h-[500px]">
            <h4 className="font-bold text-slate-900 mb-4">Files ({files.length})</h4>
            <div className="space-y-4">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm">
                  <div className="w-12 h-12 rounded-xl overflow-hidden">
                    {file.type === 'application/pdf' ? (
                      <div className="flex flex-col items-center justify-center h-full bg-slate-50 rounded-lg border border-slate-200">
                        <img src="/assets/pdf-icon.png" alt="PDF Icon" className="w-full h-full object-cover rounded-lg" />
                      </div>
                    ) : (
                      <img src={file.preview} alt="preview" className="w-full h-full object-cover rounded-lg" />
                    )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold truncate">{file.name}</p>
                    <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={() => { URL.revokeObjectURL(file.preview); setFiles(files.filter((_, i) => i !== idx)); }} className="p-2 text-rose-500 hover:bg-rose-50 rounded-full">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
          <button onClick={onClose} className="px-8 py-3 rounded-xl font-bold text-slate-600 hover:text-slate-900">Cancel</button>
          <button
            onClick={handleUpload}
            disabled={isUploading || files.length === 0}
            className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
            {isUploading ? "Uploading..." : `Upload ${files.length > 0 ? `(${files.length})` : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}
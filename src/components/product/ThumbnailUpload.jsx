// components/product/ThumbnailUpload.jsx
"use client";
import { ImageIcon, X } from 'lucide-react';

export default function ThumbnailUpload({ thumbnail, onSelect, onRemove }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col gap-6">
      <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest pb-4 border-b border-slate-100">
        Thumbnail <span className="text-red-500">*</span>
      </h2>

      {!thumbnail ? (
        <div
          onClick={onSelect}
          className="w-full h-32 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 transition"
        >
          <ImageIcon className="text-slate-400" />
          <span className="text-[10px] mt-2 font-bold uppercase text-slate-500">Select Image</span>
        </div>
      ) : (
        <div className="relative w-full h-32 rounded-xl border border-slate-200 overflow-hidden group">
          <img src={thumbnail} alt="Thumbnail" className="w-full h-full object-contain" />
          <button
            type="button"
            onClick={onRemove}
            className="absolute top-1 right-1 bg-white rounded-full p-1 shadow hover:bg-red-50"
          >
            <X size={12} />
          </button>
          <button
            type="button"
            onClick={onSelect}
            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-white text-xs font-bold uppercase"
          >
            Change Image
          </button>
        </div>
      )}
    </div>
  );
}
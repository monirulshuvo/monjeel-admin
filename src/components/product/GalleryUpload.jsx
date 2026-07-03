"use client";
import { Plus, X } from 'lucide-react';

export default function GalleryUpload({ images, onAdd, onRemove }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col gap-6">
      <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest pb-4 border-b border-slate-100">
        Product Gallery
      </h2>

      <div className="flex flex-wrap gap-4">
        {images.map((url, i) => (
          <div key={i} className="relative w-24 h-24 rounded-xl border border-slate-200 overflow-hidden">
            <img src={url} alt={`gallery-${i}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="absolute top-1 right-1 bg-white rounded-full p-1 shadow hover:bg-red-50"
            >
              <X size={12} />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={onAdd}
          className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center hover:border-emerald-500 transition"
        >
          <Plus size={20} className="text-slate-400" />
          <span className="text-[10px] mt-1 font-bold uppercase text-slate-500">Add</span>
        </button>
      </div>
    </div>
  );
}
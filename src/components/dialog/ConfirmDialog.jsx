"use client";
import { Trash2 } from 'lucide-react';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-all" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        
        {/* Think Red (Garnet/Burgundy) Gradient Header */}
        <div className="relative h-28 bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent" />
          <div className="bg-white/10 p-4 rounded-full border border-white/20 backdrop-blur-md">
            <Trash2 size={32} className="text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="p-8 text-center">
          <h3 className="text-2xl font-bold text-slate-900 mb-2">
            {title}
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
            {message}
          </p>
        </div>

        {/* Action Bar */}
        <div className="px-8 pb-8 grid grid-cols-2 gap-4">
          <button 
            onClick={onClose} 
            className="px-4 py-3.5 rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-all active:scale-95"
          >
            Cancel
          </button>
          {/* Punchy Red Delete Button */}
          <button 
            onClick={() => { onConfirm(); onClose(); }} 
            className="px-4 py-3.5 rounded-2xl bg-red-600 text-white font-bold hover:bg-red-700 hover:shadow-lg hover:shadow-red-600/30 transition-all active:scale-95 border-b-4 border-red-800"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
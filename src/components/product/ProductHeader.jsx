// components/product/ProductHeader.jsx
"use client";
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProductHeader({ title, subtitle }) {
  const router = useRouter();

  return (
    <div className="flex justify-between items-center bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => router.push('/products')}
          className="p-3 bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl transition cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-base font-bold text-slate-900 tracking-wider">{title}</h1>
          <p className="text-slate-500">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}
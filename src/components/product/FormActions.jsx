// components/product/FormActions.jsx
"use client";
import { useRouter } from 'next/navigation';

export default function FormActions({ loading, mode = 'create' }) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => router.push('/products')}
          className="w-full bg-white border border-slate-200 text-slate-700 cursor-pointer font-bold text-xs uppercase py-4 rounded-xl hover:bg-slate-50 transition"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-500 text-white font-bold text-xs cursor-pointer uppercase py-4 rounded-xl hover:bg-emerald-600 transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {isEdit ? 'Updating…' : 'Saving…'}
            </>
          ) : (
            isEdit ? 'Update Product' : 'Save Product'
          )}
        </button>
      </div>
    </div>
  );
}
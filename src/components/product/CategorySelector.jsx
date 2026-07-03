// components/product/CategorySelector.jsx
"use client";

export default function CategorySelector({
  categories,
  subCategories,
  mainCategory,
  subCategory,
  setMainCategory,
  setSubCategory,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
      <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest pb-4 border-b border-slate-100">
        Categorization <span className="text-red-500">*</span>
      </h2>

      <div>
        <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">
          Main Category <span className="text-red-500">*</span>
        </label>
        <select
          value={mainCategory}
          onChange={(e) => {
            setMainCategory(e.target.value);
            setSubCategory('');
          }}
          className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
        >
          <option value="">— Select Category —</option>
          {categories.map(cat => (
            <option key={cat._id} value={cat._id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">Sub Category</label>
        <select
          value={subCategory}
          onChange={(e) => setSubCategory(e.target.value)}
          disabled={subCategories.length === 0}
          className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition disabled:opacity-50"
        >
          <option value="">— Select Sum Category —</option>
          {subCategories.map(sub => (
            <option key={sub._id} value={sub._id}>{sub.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
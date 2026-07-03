"use client";
import Select from 'react-select';
import { selectStyles } from './hooks/useProductData';

export default function GeneralInfo({ productData, setProductData, sizes, slugReadOnly = false }) {

  const handleField = (field, value) =>
    setProductData(prev => ({ ...prev, [field]: value }));

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (slugReadOnly) {
      // create mode: auto-generate slug
      setProductData(prev => ({
        ...prev,
        name: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      }));
    } else {
      // edit mode: only update name
      handleField('name', value);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col gap-6">
      <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest pb-4 border-b border-slate-100">
        General Info
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">
            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={productData.name}
            onChange={handleNameChange}
            placeholder="e.g. Running Shoes"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
            required
          />
        </div>

        {/* Slug */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">Slug</label>
          <input
            type="text"
            value={productData.slug}
            readOnly={slugReadOnly}
            onChange={(e) => handleField('slug', e.target.value)}
            placeholder="auto-generated"
            className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition ${slugReadOnly ? 'text-slate-500' : ''}`}
          />
        </div>

        {/* Stock Status */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">Stock Status</label>
          <select
            value={productData.stockStatus}
            onChange={(e) => handleField('stockStatus', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
          >
            <option value="In Stock">In Stock</option>
            <option value="Out of Stock">Out of Stock</option>
            <option value="Pre-order">Pre-order</option>
          </select>
        </div>

         {/* Status */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">Status</label>
          <select
            value={productData.status}
            onChange={(e) => handleField('status', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Regular Price */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">
            Regular Price <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">৳</span>
            <input
              type="number"
              min="0"
              value={productData.regularPrice}
              onChange={(e) => handleField('regularPrice', e.target.value)}
              placeholder="0.00"
              className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
            />
          </div>
        </div>

        {/* Sale Price */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">Sale Price</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">৳</span>
            <input
              type="number"
              min="0"
              value={productData.salePrice ?? ''}
              onChange={(e) => handleField('salePrice', e.target.value)}
              placeholder="0.00"
              className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
            />
          </div>
        </div>

        {/* SKU */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">
            SKU <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={productData.sku}
            onChange={(e) => handleField('sku', e.target.value)}
            placeholder="e.g. SKU-12345"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
            required
          />
        </div>

        {/* Sizes */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-400 mb-2 block">Size Options</label>
          <Select
            instanceId="sizes-select"
            isMulti
            isLoading={sizes.length === 0}
            options={sizes.map(item => ({ value: item.name, label: item.name }))}
            value={productData.sizes.map(item => ({ value: item, label: item }))}
            onChange={(selected) => handleField('sizes', selected.map(opt => opt.value))}
            placeholder="Select sizes..."
            className="text-sm"
            classNamePrefix="react-select"
            styles={selectStyles()}
          />
        </div>
      </div>
    </section>
  );
}
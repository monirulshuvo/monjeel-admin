"use client";
import Select from 'react-select';
import { ImageIcon, Plus, X } from 'lucide-react';
import { selectStyles } from './hooks/useProductData';

export default function ColorVariants({
  productData,
  setProductData,
  colors,
  showColorVariants,
  setShowColorVariants,
  openMediaForVariant,
}) {
  const addColor = () =>
    setProductData(prev => ({
      ...prev,
      colors: [...prev.colors, { name: '', image: '', stockStatus: 'In Stock' }],
    }));

  const removeColor = (index) =>
    setProductData(prev => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index),
    }));

  const updateColor = (index, field, value) =>
    setProductData(prev => ({
      ...prev,
      colors: prev.colors.map((c, i) =>
        i === index ? { ...c, [field]: value } : c
      ),
    }));

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showColorVariants}
            onChange={(e) => setShowColorVariants(e.target.checked)}
            className="h-4 w-4 rounded"
          />
          <span className="text-xs font-bold text-slate-900 uppercase tracking-widest">
            Add Color Variants
          </span>
        </label>

        {showColorVariants && (
          <button
            type="button"
            onClick={addColor}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg transition"
          >
            <Plus size={13} /> Add Color
          </button>
        )}
      </div>

      {showColorVariants && (
        <div className="flex flex-col gap-4 pt-5 border-t border-slate-100">
          {productData.colors.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">
              No color variants added yet.
            </p>
          )}

          {productData.colors.map((colorItem, index) => (
            <div
              key={index}
              className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 relative"
            >
              <button
                type="button"
                onClick={() => removeColor(index)}
                className="absolute top-2 right-2 p-1 rounded-full hover:bg-slate-200 transition"
              >
                <X size={12} className="text-slate-500" />
              </button>

              {/* Image */}
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Image</label>
                <button
                  type="button"
                  onClick={() => openMediaForVariant(index)}
                  className={`w-full h-10 flex items-center justify-center border-2 border-dashed rounded-xl transition-all overflow-hidden ${
                    colorItem.image
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50 hover:border-emerald-400'
                  }`}
                >
                  {colorItem.image ? (
                    <img src={colorItem.image} alt="variant" className="w-full h-full object-contain" />
                  ) : (
                    <div className="flex flex-col items-center text-slate-400">
                      <ImageIcon size={18} />
                      <span className="text-[10px] font-bold uppercase mt-1">Select</span>
                    </div>
                  )}
                </button>
              </div>

              {/* Color */}
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">
                  Color <span className="text-red-400">*</span>
                </label>
                <Select
                  instanceId={`color-name-${index}`}
                  options={colors.map(c => ({ value: c.name, label: c.name }))}
                  value={colorItem.name ? { value: colorItem.name, label: colorItem.name } : null}
                  onChange={(selected) => updateColor(index, 'name', selected ? selected.value : '')}
                  placeholder="Select color"
                  className="text-sm"
                  classNamePrefix="react-select"
                  styles={selectStyles('0.5rem', '1px')}
                />
              </div>

              {/* Stock Status */}
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Stock Status</label>
                <Select
                  instanceId={`color-stock-${index}`}
                  options={[
                    { value: 'In Stock', label: 'In Stock' },
                    { value: 'Out of Stock', label: 'Out of Stock' },
                    { value: 'Pre-order', label: 'Pre-order' },
                  ]}
                  value={
                    colorItem.stockStatus
                      ? { value: colorItem.stockStatus, label: colorItem.stockStatus }
                      : { value: 'In Stock', label: 'In Stock' }
                  }
                  onChange={(selected) =>
                    updateColor(index, 'stockStatus', selected ? selected.value : 'In Stock')
                  }
                  className="text-sm"
                  classNamePrefix="react-select"
                  styles={selectStyles('0.5rem', '1px')}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
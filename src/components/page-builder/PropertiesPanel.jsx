"use client";
import { useState } from 'react';
import { X, Trash2, Image as ImageIcon, Plus } from 'lucide-react';
import useBuilderStore from '@/store/useBuilderStore';
import { getSectionLabel } from './sectionTypes';
import ProductPicker from './ProductPicker';
import MediaLibraryModal from '@/components/media/MediaLibraryModal';

export default function PropertiesPanel() {
  const { getSelectedSection, updateSectionData, clearSelection, removeSection } = useBuilderStore();
  const section = getSelectedSection();

  const [isProductPickerOpen, setIsProductPickerOpen] = useState(false);
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [mediaField, setMediaField] = useState(null);

  if (!section) return null;

  const { type, data } = section;

  const update = (key, value) => updateSectionData(section.id, key, value);

  const openMedia = (field) => {
    setMediaField(field);
    setIsMediaOpen(true);
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          {getSectionLabel(type)}
        </h3>
        <div className="flex items-center gap-1">
          <button onClick={() => removeSection(section.id)} className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg">
            <Trash2 size={14} />
          </button>
          <button onClick={clearSelection} className="p-1.5 hover:bg-slate-100 rounded-lg">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-4">

        {/* Common: Title */}
        {['hero', 'features', 'cta', 'testimonial', 'faq', 'social-proof', 'product-grid', 'pricing', 'text-block', 'newsletter', 'countdown', 'video'].includes(type) && (
          <Field label="Title" value={data.title} onChange={(v) => update('title', v)} />
        )}

        {/* Common: Subtitle */}
        {['hero', 'features', 'cta', 'product-grid', 'faq', 'newsletter'].includes(type) && (
          <Field label="Subtitle" value={data.subtitle} onChange={(v) => update('subtitle', v)} />
        )}

        {/* Hero */}
        {type === 'hero' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Button Text" value={data.buttonText} onChange={(v) => update('buttonText', v)} />
              <Field label="Button Link" value={data.buttonLink} onChange={(v) => update('buttonLink', v)} />
            </div>
            <ImageField label="Background Image" value={data.image} onSelect={() => openMedia('image')} onRemove={() => update('image', '')} />
            <div className="grid grid-cols-2 gap-2">
              <ColorField label="BG Color" value={data.bgColor} onChange={(v) => update('bgColor', v)} />
              <ColorField label="Text Color" value={data.textColor} onChange={(v) => update('textColor', v)} />
            </div>
            <SelectField label="Height" value={data.height} onChange={(v) => update('height', v)}
              options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }]} />
          </>
        )}

        {/* Single Product */}
        {type === 'single-product' && (
          <>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">Product</label>
              {data.product ? (
                <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="w-12 h-12 bg-white rounded-lg overflow-hidden">
                    {data.product.thumbnail && <img src={data.product.thumbnail} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{data.product.name}</p>
                    <p className="text-xs text-emerald-600">৳{data.product.salePrice || data.product.regularPrice}</p>
                  </div>
                  <button onClick={() => setIsProductPickerOpen(true)} className="text-xs font-bold text-emerald-600">Change</button>
                </div>
              ) : (
                <button onClick={() => setIsProductPickerOpen(true)}
                  className="w-full py-6 border-2 border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:border-emerald-500 hover:text-emerald-600 transition">
                  📦 Select Product
                </button>
              )}
            </div>
            <SelectField label="Layout" value={data.layout} onChange={(v) => update('layout', v)}
              options={[{ value: 'side-by-side', label: 'Side by Side' }, { value: 'stacked', label: 'Stacked' }]} />
            <SelectField label="Image Position" value={data.imagePosition} onChange={(v) => update('imagePosition', v)}
              options={[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]} />
            <Field label="Button Text" value={data.buttonText} onChange={(v) => update('buttonText', v)} />
            <CheckboxField label="Show Price" checked={data.showPrice} onChange={(v) => update('showPrice', v)} />
            <CheckboxField label="Show Description" checked={data.showDescription} onChange={(v) => update('showDescription', v)} />
          </>
        )}

        {/* Product Grid */}
        {type === 'product-grid' && (
          <>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">
                Products ({(data.products || []).length})
              </label>
              <button onClick={() => setIsProductPickerOpen(true)}
                className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-xs font-bold text-slate-500 hover:border-emerald-500 hover:text-emerald-600 transition">
                🛍️ {(data.products || []).length > 0 ? 'Change Products' : 'Select Products'}
              </button>
              {(data.products || []).length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {data.products.slice(0, 4).map((p, i) => (
                    <div key={i} className="w-8 h-8 rounded bg-slate-100 overflow-hidden">
                      {p.thumbnail && <img src={p.thumbnail} alt="" className="w-full h-full object-cover" />}
                    </div>
                  ))}
                  {data.products.length > 4 && (
                    <div className="w-8 h-8 rounded bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">
                      +{data.products.length - 4}
                    </div>
                  )}
                </div>
              )}
            </div>
            <SelectField label="Columns" value={data.columns} onChange={(v) => update('columns', Number(v))}
              options={[{ value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4' }]} />
            <Field label="Button Text" value={data.buttonText} onChange={(v) => update('buttonText', v)} />
            <CheckboxField label="Show Price" checked={data.showPrice} onChange={(v) => update('showPrice', v)} />
            <CheckboxField label="Show Button" checked={data.showButton} onChange={(v) => update('showButton', v)} />
          </>
        )}

        {/* CTA */}
        {type === 'cta' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Button Text" value={data.buttonText} onChange={(v) => update('buttonText', v)} />
              <Field label="Button Link" value={data.buttonLink} onChange={(v) => update('buttonLink', v)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <ColorField label="BG Color" value={data.bgColor} onChange={(v) => update('bgColor', v)} />
              <ColorField label="Text Color" value={data.textColor} onChange={(v) => update('textColor', v)} />
            </div>
          </>
        )}

        {/* Features */}
        {type === 'features' && (
          <>
            <SelectField label="Columns" value={data.columns} onChange={(v) => update('columns', Number(v))}
              options={[{ value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4' }]} />
            {(data.items || []).map((item, i) => (
              <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Feature {i + 1}</span>
                  <button onClick={() => update('items', data.items.filter((_, idx) => idx !== i))} className="text-rose-500"><Trash2 size={10} /></button>
                </div>
                <Field label="Icon" value={item.icon} onChange={(v) => { const items = [...data.items]; items[i] = { ...items[i], icon: v }; update('items', items); }} />
                <Field label="Title" value={item.title} onChange={(v) => { const items = [...data.items]; items[i] = { ...items[i], title: v }; update('items', items); }} />
                <Field label="Description" value={item.description} onChange={(v) => { const items = [...data.items]; items[i] = { ...items[i], description: v }; update('items', items); }} />
              </div>
            ))}
            <button onClick={() => update('items', [...(data.items || []), { icon: '⭐', title: '', description: '' }])} className="text-xs font-bold text-emerald-600">+ Add Feature</button>
          </>
        )}

        {/* Text Block */}
        {type === 'text-block' && (
          <>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Content</label>
              <textarea value={data.content || ''} onChange={(e) => update('content', e.target.value)} rows={6}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none" />
            </div>
            <SelectField label="Alignment" value={data.alignment} onChange={(v) => update('alignment', v)}
              options={[{ value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }]} />
          </>
        )}

        {/* Image Banner */}
        {type === 'image-banner' && (
          <>
            <ImageField label="Image" value={data.image} onSelect={() => openMedia('image')} onRemove={() => update('image', '')} />
            <Field label="Link URL" value={data.link} onChange={(v) => update('link', v)} />
          </>
        )}

        {/* FAQ */}
        {type === 'faq' && (
          <>
            {(data.items || []).map((item, i) => (
              <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-500">FAQ {i + 1}</span>
                  <button onClick={() => update('items', data.items.filter((_, idx) => idx !== i))} className="text-rose-500"><Trash2 size={10} /></button>
                </div>
                <Field label="Question" value={item.question} onChange={(v) => { const items = [...data.items]; items[i] = { ...items[i], question: v }; update('items', items); }} />
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Answer</label>
                  <textarea value={item.answer || ''} rows={2} onChange={(e) => { const items = [...data.items]; items[i] = { ...items[i], answer: e.target.value }; update('items', items); }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm resize-none" />
                </div>
              </div>
            ))}
            <button onClick={() => update('items', [...(data.items || []), { question: '', answer: '' }])} className="text-xs font-bold text-emerald-600">+ Add FAQ</button>
          </>
        )}

        {/* Testimonial */}
        {type === 'testimonial' && (
          <>
            {(data.items || []).map((item, i) => (
              <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Review {i + 1}</span>
                  <button onClick={() => update('items', data.items.filter((_, idx) => idx !== i))} className="text-rose-500"><Trash2 size={10} /></button>
                </div>
                <Field label="Name" value={item.name} onChange={(v) => { const items = [...data.items]; items[i] = { ...items[i], name: v }; update('items', items); }} />
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Review</label>
                  <textarea value={item.text || ''} rows={2} onChange={(e) => { const items = [...data.items]; items[i] = { ...items[i], text: e.target.value }; update('items', items); }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm resize-none" />
                </div>
              </div>
            ))}
            <button onClick={() => update('items', [...(data.items || []), { name: '', text: '', rating: 5 }])} className="text-xs font-bold text-emerald-600">+ Add Review</button>
          </>
        )}

        {/* Spacer */}
        {type === 'spacer' && (
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Height (px)</label>
            <input type="number" value={data.height || 40} min="10" max="300"
              onChange={(e) => update('height', Number(e.target.value))}
              className="w-24 px-3 py-2 border border-slate-200 rounded-lg text-sm" />
          </div>
        )}
      </div>

      {/* Product Picker */}
      <ProductPicker
        isOpen={isProductPickerOpen}
        onClose={() => setIsProductPickerOpen(false)}
        multiple={type === 'product-grid'}
        selectedProducts={type === 'product-grid' ? (data.products || []) : data.product ? [data.product] : []}
        onSelect={(selected) => {
          if (type === 'product-grid') {
            update('products', selected);
          } else {
            update('product', selected);
          }
        }}
      />

      {/* Media Library */}
      <MediaLibraryModal
        isOpen={isMediaOpen}
        onClose={() => { setIsMediaOpen(false); setMediaField(null); }}
        onSelect={(img) => {
          if (mediaField) update(mediaField, img.url);
          setIsMediaOpen(false);
        }}
      />
    </div>
  );
}

// ─── Helper Components ───────────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">{label}</label>
      <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500" />
    </div>
  );
}

function ColorField({ label, value, onChange }) {
  return (
    <div>
      <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">{label}</label>
      <div className="flex gap-1.5">
        <input type="color" value={value || '#000000'} onChange={(e) => onChange(e.target.value)} className="w-8 h-8 rounded border cursor-pointer" />
        <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} className="flex-1 px-2 py-1 border border-slate-200 rounded-lg text-[10px] font-mono" />
      </div>
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">{label}</label>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm cursor-pointer">
        {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );
}

function CheckboxField({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input type="checkbox" checked={checked || false} onChange={(e) => onChange(e.target.checked)} className="accent-emerald-500 rounded" />
      <span className="text-xs text-slate-700">{label}</span>
    </label>
  );
}

function ImageField({ label, value, onSelect, onRemove }) {
  return (
    <div>
      <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">{label}</label>
      {value ? (
        <div className="relative h-24 rounded-lg overflow-hidden group border">
          <img src={value} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition">
            <button type="button" onClick={onSelect} className="px-2 py-1 bg-white text-[10px] font-bold rounded">Change</button>
            <button type="button" onClick={onRemove} className="p-1 bg-rose-500 text-white rounded"><X size={10} /></button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={onSelect} className="w-full h-20 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center hover:border-emerald-500 transition">
          <ImageIcon size={20} className="text-slate-400" />
        </button>
      )}
    </div>
  );
}
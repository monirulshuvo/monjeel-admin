// components/product/DescriptionEditor.jsx
"use client";
import { forwardRef } from 'react';
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-40 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-sm text-slate-400">
      Loading editor...
    </div>
  ),
});

const DescriptionEditor = forwardRef(({ value, onChange, imageHandler }, ref) => {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col gap-6">
      <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest pb-4 border-b border-slate-100">
        Description
      </h2>
      <ReactQuill
        ref={ref}
        theme="snow"
        value={value}
        onChange={onChange}
        placeholder="Write a detailed product description..."
        className="w-full bg-slate-50 border border-slate-200 rounded-xl text-sm"
        modules={{
          toolbar: {
            container: [
              [{ header: [1, 2, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              ['link', 'image'],
              ['clean'],
            ],
            handlers: { image: imageHandler },
          },
        }}
      />
    </section>
  );
});

DescriptionEditor.displayName = 'DescriptionEditor';
export default DescriptionEditor;
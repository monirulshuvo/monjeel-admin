"use client";
import { Plus } from 'lucide-react';
import useBuilderStore from '@/store/useBuilderStore';
import CanvasSection from './CanvasSection';

export default function Canvas({ previewMode }) {
  const sections = useBuilderStore((state) => state.sections);

  return (
    <div className={`min-h-full bg-slate-100 rounded-2xl p-4 ${
      previewMode === 'mobile' ? 'max-w-[375px] mx-auto' : ''
    }`}>
      {sections.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed border-slate-300 rounded-2xl bg-white">
          <div className="text-5xl mb-4">🎨</div>
          <h3 className="text-base font-bold text-slate-900 mb-1">Start Building</h3>
          <p className="text-sm text-slate-500 text-center max-w-xs">
            Click on sections from the left panel to add them to your page
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {sections.map((section, index) => (
            <CanvasSection
              key={section.id}
              section={section}
              index={index}
              previewMode={previewMode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
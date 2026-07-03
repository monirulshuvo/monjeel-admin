"use client";
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit3, Eye, EyeOff, Copy, Trash2 } from 'lucide-react';
import useBuilderStore from '@/store/useBuilderStore';
import SectionRenderer from './SectionRenderer';
import { getSectionLabel } from './sectionTypes';

export default function CanvasSection({ section, index, previewMode }) {
  const { selectSection, removeSection, duplicateSection, toggleVisibility, selectedSectionId } = useBuilderStore();

  const isSelected = selectedSectionId === section.id;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group rounded-xl overflow-hidden transition-all ${
        isDragging ? 'shadow-2xl' : ''
      } ${isSelected ? 'ring-2 ring-emerald-500' : 'ring-1 ring-slate-200 hover:ring-emerald-300'} ${
        !section.isVisible ? 'opacity-40' : ''
      }`}
      onClick={() => selectSection(section.id)}
    >
      {/* Toolbar */}
      <div className={`absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-2 py-1.5 bg-white/90 backdrop-blur border-b border-slate-100 transition ${
        isSelected || isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
      }`}>
        <div className="flex items-center gap-1.5">
          <button {...attributes} {...listeners} className="p-1 cursor-grab active:cursor-grabbing hover:bg-slate-100 rounded">
            <GripVertical size={14} className="text-slate-400" />
          </button>
          <span className="text-[10px] font-bold text-slate-700">
            {getSectionLabel(section.type)}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <button onClick={(e) => { e.stopPropagation(); selectSection(section.id); }} className="p-1 hover:bg-blue-50 text-blue-600 rounded" title="Edit">
            <Edit3 size={12} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); toggleVisibility(section.id); }} className="p-1 hover:bg-slate-100 rounded" title="Toggle">
            {section.isVisible ? <Eye size={12} className="text-slate-500" /> : <EyeOff size={12} className="text-slate-400" />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); duplicateSection(section.id); }} className="p-1 hover:bg-slate-100 text-slate-500 rounded" title="Duplicate">
            <Copy size={12} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); removeSection(section.id); }} className="p-1 hover:bg-rose-50 text-rose-500 rounded" title="Delete">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Live Preview */}
      {section.isVisible && (
        <div className="bg-white">
          <SectionRenderer section={section} previewMode={previewMode} />
        </div>
      )}

      {!section.isVisible && (
        <div className="bg-slate-50 py-8 text-center">
          <p className="text-xs text-slate-400">Section hidden</p>
        </div>
      )}
    </div>
  );
}
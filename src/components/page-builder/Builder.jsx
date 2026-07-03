"use client";
import { useCallback } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import useBuilderStore from '@/store/useBuilderStore';
import SectionLibrary from './SectionLibrary';
import Canvas from './Canvas';
import PropertiesPanel from './PropertiesPanel';

export default function Builder() {
  const { sections, reorderSections, previewMode, setPreviewMode, selectedSectionId } = useBuilderStore();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    reorderSections(arrayMove(sections, oldIndex, newIndex));
  }, [sections, reorderSections]);

  return (
    <div className="flex h-[calc(100vh-200px)] gap-4 overflow-hidden">

      {/* Left: Section Library */}
      <div className="w-64 flex-shrink-0 overflow-y-auto bg-white border border-slate-200 rounded-2xl">
        <SectionLibrary />
      </div>

      {/* Center: Canvas */}
      <div className="flex-1 overflow-y-auto">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <Canvas previewMode={previewMode} />
          </SortableContext>
        </DndContext>
      </div>

      {/* Right: Properties Panel */}
      {selectedSectionId && (
        <div className="w-80 flex-shrink-0 overflow-y-auto bg-white border border-slate-200 rounded-2xl">
          <PropertiesPanel />
        </div>
      )}
    </div>
  );
}
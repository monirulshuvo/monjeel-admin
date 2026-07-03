import { create } from 'zustand';

const useBuilderStore = create((set, get) => ({
  // Canvas sections
  sections: [],
  selectedSectionId: null,
  previewMode: 'desktop',
  isDirty: false,

  // Page info
  pageTitle: '',
  pageSlug: '',
  pageStatus: 'Draft',
  metaTitle: '',
  metaDescription: '',

  // Set page info
  setPageInfo: (data) => set({ ...data, isDirty: true }),

  // Set sections (for loading from API)
  setSections: (sections) => set({ sections, isDirty: false }),

  // Add section
  addSection: (section) => {
    set((state) => ({
      sections: [...state.sections, {
        ...section,
        id: `section-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        order: state.sections.length,
      }],
      selectedSectionId: section.id,
      isDirty: true,
    }));
  },

  // Insert section at index
  insertSection: (section, index) => {
    set((state) => {
      const newSections = [...state.sections];
      newSections.splice(index, 0, {
        ...section,
        id: `section-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      });
      return { sections: newSections, isDirty: true };
    });
  },

  // Update section
  updateSection: (id, updates) => {
    set((state) => ({
      sections: state.sections.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
      isDirty: true,
    }));
  },

  // Update section data
  updateSectionData: (id, key, value) => {
    set((state) => ({
      sections: state.sections.map((s) =>
        s.id === id
          ? { ...s, data: { ...s.data, [key]: value } }
          : s
      ),
      isDirty: true,
    }));
  },

  // Remove section
  removeSection: (id) => {
    set((state) => ({
      sections: state.sections.filter((s) => s.id !== id),
      selectedSectionId: state.selectedSectionId === id ? null : state.selectedSectionId,
      isDirty: true,
    }));
  },

  // Duplicate section
  duplicateSection: (id) => {
    set((state) => {
      const original = state.sections.find((s) => s.id === id);
      if (!original) return state;

      const duplicate = {
        ...JSON.parse(JSON.stringify(original)),
        id: `section-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };

      const index = state.sections.findIndex((s) => s.id === id);
      const newSections = [...state.sections];
      newSections.splice(index + 1, 0, duplicate);

      return { sections: newSections, isDirty: true };
    });
  },

  // Reorder sections
  reorderSections: (newSections) => {
    set({ sections: newSections, isDirty: true });
  },

  // Toggle visibility
  toggleVisibility: (id) => {
    set((state) => ({
      sections: state.sections.map((s) =>
        s.id === id ? { ...s, isVisible: !s.isVisible } : s
      ),
      isDirty: true,
    }));
  },

  // Select section
  selectSection: (id) => set({ selectedSectionId: id }),
  clearSelection: () => set({ selectedSectionId: null }),

  // Preview mode
  setPreviewMode: (mode) => set({ previewMode: mode }),

  // Get selected section
  getSelectedSection: () => {
    const state = get();
    return state.sections.find((s) => s.id === state.selectedSectionId) || null;
  },

  // Reset
  reset: () => set({
    sections: [],
    selectedSectionId: null,
    previewMode: 'desktop',
    isDirty: false,
    pageTitle: '',
    pageSlug: '',
    pageStatus: 'Draft',
    metaTitle: '',
    metaDescription: '',
  }),
}));

export default useBuilderStore;
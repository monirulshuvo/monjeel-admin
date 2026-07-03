"use client";
import { useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { SECTION_CATEGORIES, getSectionDefaults } from './sectionTypes';
import useBuilderStore from '@/store/useBuilderStore';

export default function SectionLibrary() {
  const addSection = useBuilderStore((state) => state.addSection);
  const [search, setSearch] = useState('');
  const [expandedCats, setExpandedCats] = useState(
    SECTION_CATEGORIES.reduce((acc, cat) => ({ ...acc, [cat.id]: true }), {})
  );

  const toggleCategory = (id) => {
    setExpandedCats((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddSection = (type) => {
    addSection({
      type,
      isVisible: true,
      settings: {
        fullWidth: false,
        bgColor: '#ffffff',
        padding: 'medium',
      },
      data: getSectionDefaults(type),
    });
  };

  const filteredCategories = SECTION_CATEGORIES.map((cat) => ({
    ...cat,
    sections: cat.sections.filter(
      (s) =>
        s.label.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.sections.length > 0);

  return (
    <div className="p-4">
      <h3 className="text-xs font-bold uppercase text-slate-900 tracking-wider mb-3">
        Sections
      </h3>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search sections..."
          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Categories */}
      <div className="space-y-3">
        {filteredCategories.map((cat) => (
          <div key={cat.id}>
            <button
              onClick={() => toggleCategory(cat.id)}
              className="flex items-center justify-between w-full text-left py-1.5"
            >
              <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                <span>{cat.icon}</span> {cat.label}
              </span>
              <ChevronDown
                size={12}
                className={`text-slate-400 transition ${expandedCats[cat.id] ? 'rotate-180' : ''}`}
              />
            </button>

            {expandedCats[cat.id] && (
              <div className="space-y-1 mt-1">
                {cat.sections.map((section) => (
                  <button
                    key={section.type}
                    onClick={() => handleAddSection(section.type)}
                    className="w-full flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition text-left group"
                  >
                    <span className="text-lg mt-0.5">{section.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                        {section.label}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                        {section.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
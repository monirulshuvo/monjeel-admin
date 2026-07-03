"use client";
import { useState, useEffect } from 'react';
import { Check, ChevronDown, Shield, Loader2, Search } from 'lucide-react';
import { api } from '@/lib/api';

export default function PermissionSelector({ value = [], onChange, disabled = false }) {
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState({});
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const result = await api.get('/admin/roles/permissions');
        if (result.success) {
          setPermissions(result.data);
          const expanded = {};
          Object.keys(result.data).forEach((key) => (expanded[key] = true));
          setExpandedGroups(expanded);
        }
      } catch (err) {
        console.error('Failed to load permissions');
      } finally {
        setLoading(false);
      }
    };
    fetchPermissions();
  }, []);

  const toggleGroup = (key) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const togglePermission = (key) => {
    if (disabled) return;
    if (value.includes(key)) {
      onChange(value.filter((p) => p !== key));
    } else {
      onChange([...value, key]);
    }
  };

  const toggleGroupAll = (group) => {
    if (disabled) return;
    const groupKeys = group.actions.map((a) => a.key);
    const allSelected = groupKeys.every((k) => value.includes(k));

    if (allSelected) {
      onChange(value.filter((p) => !groupKeys.includes(p)));
    } else {
      onChange([...new Set([...value, ...groupKeys])]);
    }
  };

  const selectAll = () => {
    if (disabled) return;
    const all = [];
    Object.values(permissions).forEach((group) => {
      group.actions.forEach((a) => all.push(a.key));
    });
    onChange(all);
  };

  const clearAll = () => {
    if (disabled) return;
    onChange([]);
  };

  const expandAll = () => {
    const expanded = {};
    Object.keys(permissions).forEach((key) => (expanded[key] = true));
    setExpandedGroups(expanded);
  };

  const collapseAll = () => {
    setExpandedGroups({});
  };

  // Filter groups by search
  const filteredPermissions = Object.entries(permissions).filter(([key, group]) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    if (group.label.toLowerCase().includes(searchLower)) return true;
    return group.actions.some(
      (a) =>
        a.label.toLowerCase().includes(searchLower) ||
        a.key.toLowerCase().includes(searchLower)
    );
  });

  const totalPermissions = Object.values(permissions).reduce(
    (sum, g) => sum + g.actions.length,
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 size={24} className="text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">

      {/* Header with stats */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-100 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-emerald-500 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/30">
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {value.length} of {totalPermissions} Permissions Selected
            </p>
            <p className="text-xs text-slate-600">
              Check items to grant access to features
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={selectAll}
            disabled={disabled}
            className="text-xs font-bold uppercase tracking-wider text-emerald-700 hover:text-emerald-800 disabled:opacity-50 px-3 py-1.5 hover:bg-emerald-100 rounded-lg transition"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={disabled}
            className="text-xs font-bold uppercase tracking-wider text-rose-600 hover:text-rose-700 disabled:opacity-50 px-3 py-1.5 hover:bg-rose-50 rounded-lg transition"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Search + Expand controls */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search permissions..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>
        <button
          type="button"
          onClick={expandAll}
          className="text-xs font-bold uppercase text-slate-600 hover:text-slate-900 px-3 py-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition"
        >
          Expand All
        </button>
        <button
          type="button"
          onClick={collapseAll}
          className="text-xs font-bold uppercase text-slate-600 hover:text-slate-900 px-3 py-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition"
        >
          Collapse
        </button>
      </div>

      {/* Permission Groups */}
      {filteredPermissions.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-2xl">
          <p className="text-sm text-slate-500">No permissions found</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredPermissions.map(([key, group]) => {
            const groupKeys = group.actions.map((a) => a.key);
            const selectedCount = groupKeys.filter((k) => value.includes(k)).length;
            const isAllSelected = selectedCount === groupKeys.length;
            const isSomeSelected = selectedCount > 0 && selectedCount < groupKeys.length;
            const isExpanded = expandedGroups[key];

            return (
              <div
                key={key}
                className={`bg-white border-2 rounded-2xl overflow-hidden transition-all ${
                  isAllSelected ? 'border-emerald-200' : 'border-slate-200'
                }`}
              >
                {/* Group Header */}
                <div className="flex items-center justify-between p-4 hover:bg-slate-50 transition">
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = isSomeSelected;
                      }}
                      onChange={() => toggleGroupAll(group)}
                      disabled={disabled}
                      className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">
                          {group.label}
                        </h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                          isAllSelected
                            ? 'bg-emerald-100 text-emerald-700'
                            : selectedCount > 0
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {selectedCount}/{groupKeys.length}
                        </span>
                      </div>
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={() => toggleGroup(key)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg transition"
                  >
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Actions */}
                {isExpanded && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 pt-0 border-t border-slate-100">
                    {group.actions.map((action) => {
                      const isChecked = value.includes(action.key);
                      return (
                        <label
                          key={action.key}
                          className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border-2 ${
                            isChecked
                              ? 'bg-emerald-50 border-emerald-200'
                              : 'bg-slate-50 border-transparent hover:bg-slate-100'
                          } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePermission(action.key)}
                            disabled={disabled}
                            className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {action.label}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                              {action.key}
                            </p>
                          </div>
                          {isChecked && (
                            <Check size={14} className="text-emerald-600 flex-shrink-0" />
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
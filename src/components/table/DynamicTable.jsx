"use client";
import { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function DynamicTable({ columns, data = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

    const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const lowerTerm = searchTerm.toLowerCase();
    return data.filter((row) => {
      const rowValues = Object.values(row)
        .map(val => (typeof val === 'object' ? JSON.stringify(val) : String(val)))
        .join(' ')
        .toLowerCase();
      
      return rowValues.includes(lowerTerm);
    });
  }, [data, searchTerm]);

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const sanitizedCurrentPage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (sanitizedCurrentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, sanitizedCurrentPage, itemsPerPage]);

  const getVisiblePages = () => {
    let pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= sanitizedCurrentPage - 1 && i <= sanitizedCurrentPage + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-row justify-between items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200/50">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-3 text-slate-400" size={15} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Search entries..." 
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>
        <select 
          value={itemsPerPage}
          onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold"
        >
          {[20, 50, 100].map(val => <option key={val} value={val}>{val} rows</option>)}
        </select>
      </div>

      <div className="overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {columns.map((col) => (
                <th key={col.key} className="p-4 font-bold text-slate-800">{col.label}</th>
              ))}
            </tr>
          </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => {
                  const serialNumber = (sanitizedCurrentPage - 1) * itemsPerPage + index + 1;
                  const rowKey = row._id || `row-${index}`; 
                  return (
                    <tr key={rowKey} className="border-b border-slate-50 hover:bg-slate-50/50">
                      {columns.map((col, colIndex) => (
                        <td key={col.key || colIndex} className="p-4 text-slate-800">
                          {col.render ? col.render(row, serialNumber) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                  );
                })
              ) : (
                <tr key="no-data">
                  <td colSpan={columns.length} className="p-8 text-center text-slate-400">
                    No data found
                  </td>
                </tr>
              )}
            </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center pt-2">
        <span className="text-sm text-slate-400">Showing page {sanitizedCurrentPage} of {totalPages}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={sanitizedCurrentPage === 1} className="p-2 border rounded-lg disabled:opacity-30"><ChevronLeft size={14}/></button>
          {getVisiblePages().map((page, idx) => (
            <button 
              key={idx} 
              onClick={() => page !== '...' && setCurrentPage(page)}
              className={`w-8 h-8 rounded-lg text-xs font-bold ${sanitizedCurrentPage === page ? 'bg-slate-900 text-white' : 'bg-white border'}`}
            >
              {page}
            </button>
          ))}
          <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={sanitizedCurrentPage === totalPages} className="p-2 border rounded-lg disabled:opacity-30"><ChevronRight size={14}/></button>
        </div>
      </div>
    </div>
  );
}
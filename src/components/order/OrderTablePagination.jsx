export default function OrderTablePagination({ currentPage, setCurrentPage, totalPages, filteredData, rowsPerPage, isSearching }) {
  if (filteredData.length === 0) return null;

  if (filteredData.length <= rowsPerPage) {
    return (
      <div className="px-5 py-3 border-t border-slate-100 text-sm text-slate-400">
        {filteredData.length} {isSearching ? 'result' : 'order'}{filteredData.length !== 1 ? 's' : ''}
        {isSearching && <span className="text-indigo-500 font-medium"> across all statuses</span>}
      </div>
    );
  }

  return (
    <div className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
      <p>
        Showing <span className="font-semibold text-slate-700">{(currentPage - 1) * rowsPerPage + 1}</span>
        {' – '}
        <span className="font-semibold text-slate-700">{Math.min(currentPage * rowsPerPage, filteredData.length)}</span>
        {' of '}<span className="font-semibold text-slate-700">{filteredData.length}</span>
        {' '}{isSearching ? 'results' : 'orders'}
      </p>
      <div className="flex items-center gap-2">
        <button disabled={currentPage === 1} onClick={function () { setCurrentPage(function (p) { return p - 1; }); }}
          className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition font-medium">Prev</button>
        <div className="flex gap-1">
          {Array.from({ length: totalPages }, function (_, i) { return i + 1; }).map(function (pg) {
            if (pg === 1 || pg === totalPages || (pg >= currentPage - 1 && pg <= currentPage + 1)) {
              return (
                <button key={pg} onClick={function () { setCurrentPage(pg); }}
                  className={'w-9 h-9 rounded-xl text-sm font-semibold transition ' + (currentPage === pg ? 'bg-slate-900 text-white' : 'border border-slate-200 hover:bg-slate-50 text-slate-600')}>
                  {pg}
                </button>
              );
            }
            if (pg === currentPage - 2 || pg === currentPage + 2) {
              return <span key={pg} className="w-9 h-9 flex items-center justify-center text-slate-400">…</span>;
            }
            return null;
          })}
        </div>
        <button disabled={currentPage >= totalPages} onClick={function () { setCurrentPage(function (p) { return p + 1; }); }}
          className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition font-medium">Next</button>
      </div>
    </div>
  );
}
import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export default function useOrders() {
  var searchParams = useSearchParams();
  var statusFilter = searchParams.get('status') || 'all';
  var _hasHydrated = useAuthStore(function (s) { return s._hasHydrated; });

  var _a = useState([]), allOrders = _a[0], setAllOrders = _a[1];
  var _b = useState([]), filteredByStatus = _b[0], setFilteredByStatus = _b[1];
  var _c = useState({}), stats = _c[0], setStats = _c[1];
  var _d = useState(true), loading = _d[0], setLoading = _d[1];
  var _e = useState(false), refreshing = _e[0], setRefreshing = _e[1];
  var _f = useState(''), searchQuery = _f[0], setSearchQuery = _f[1];
  var _g = useState([]), selectedRows = _g[0], setSelectedRows = _g[1];
  var _h = useState(''), bulkStatus = _h[0], setBulkStatus = _h[1];
  var _i = useState(false), bulkLoading = _i[0], setBulkLoading = _i[1];
  var _j = useState(1), currentPage = _j[0], setCurrentPage = _j[1];
  var rowsPerPage = 10;

  var filteredData = useMemo(function () {
    var q = searchQuery.toLowerCase().trim();
    if (q) return allOrders.filter(function (o) {
      return (o.orderNumber || '').toLowerCase().includes(q) ||
        (o.customerInfo?.name || '').toLowerCase().includes(q) ||
        (o.customerInfo?.phone || '').toLowerCase().includes(q) ||
        (o.customerInfo?.city || '').toLowerCase().includes(q);
    });
    return filteredByStatus;
  }, [allOrders, filteredByStatus, searchQuery]);

  var totalPages = Math.ceil(filteredData.length / rowsPerPage);
  var paginatedData = filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  var isAllSelected = paginatedData.length > 0 && paginatedData.every(function (o) { return selectedRows.includes(o._id); });
  var isIndeterminate = selectedRows.length > 0 && !isAllSelected;
  var isSearching = searchQuery.trim().length > 0;

  var fetchAllOrders = async function () {
    try {
      var r = await api.get('/admin/orders?limit=1000');
      if (r.success) { setAllOrders(r.data); if (r.stats) setStats(r.stats); }
    } catch (e) { /* silent */ }
  };

  var fetchOrdersByStatus = async function (silent) {
    silent ? setRefreshing(true) : setLoading(true);
    try {
      var params = new URLSearchParams({ limit: '1000' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      var r = await api.get('/admin/orders?' + params.toString());
      if (r.success) { setFilteredByStatus(r.data); }
    } catch (e) { toast.error('Failed to load orders'); }
    finally { setLoading(false); setRefreshing(false); }
  };

  var refreshAll = function (silent) {
    return Promise.all([fetchAllOrders(), fetchOrdersByStatus(silent !== undefined ? silent : true)]);
  };

  useEffect(function () { setCurrentPage(1); }, [statusFilter, searchQuery]);
  useEffect(function () { setSelectedRows([]); }, [statusFilter, currentPage]);
  useEffect(function () { if (_hasHydrated) { fetchAllOrders(); fetchOrdersByStatus(); } }, [_hasHydrated]);
  useEffect(function () { if (_hasHydrated) fetchOrdersByStatus(); }, [statusFilter]);

  var toggleSelectAll = function () {
    if (isAllSelected) setSelectedRows(function (p) { return p.filter(function (id) { return !paginatedData.some(function (o) { return o._id === id; }); }); });
    else setSelectedRows(function (p) { return Array.from(new Set(p.concat(paginatedData.map(function (o) { return o._id; })))); });
  };

  var toggleRow = function (id) {
    setSelectedRows(function (p) { return p.includes(id) ? p.filter(function (i) { return i !== id; }) : p.concat([id]); });
  };

  var clearSelection = function () { setSelectedRows([]); setBulkStatus(''); };

  var handleBulkStatusUpdate = async function (statusValue) {
    if (!selectedRows.length || !statusValue) return;
    setBulkLoading(true);
    try {
      var r = await api.post('/admin/orders/bulk-status', { ids: selectedRows, status: statusValue });
      if (r.success) { toast.success(r.message || selectedRows.length + ' orders updated'); clearSelection(); await refreshAll(); }
      else toast.error(r.message || 'Failed');
    } catch (e) { toast.error('Failed to update'); }
    finally { setBulkLoading(false); }
  };

  return {
    allOrders: allOrders, filteredData: filteredData, paginatedData: paginatedData,
    stats: stats, loading: loading, refreshing: refreshing,
    searchQuery: searchQuery, setSearchQuery: setSearchQuery,
    selectedRows: selectedRows, bulkStatus: bulkStatus, setBulkStatus: setBulkStatus,
    bulkLoading: bulkLoading, currentPage: currentPage, setCurrentPage: setCurrentPage,
    totalPages: totalPages, rowsPerPage: rowsPerPage,
    isAllSelected: isAllSelected, isIndeterminate: isIndeterminate,
    isSearching: isSearching, statusFilter: statusFilter,
    toggleSelectAll: toggleSelectAll, toggleRow: toggleRow,
    clearSelection: clearSelection, handleBulkStatusUpdate: handleBulkStatusUpdate,
    refreshAll: refreshAll,
  };
}
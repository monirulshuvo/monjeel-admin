"use client";
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import useAuthStore from '@/store/useAuthStore';
import { api } from '@/lib/api';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, token, logout, updateUser, _hasHydrated } = useAuthStore();
  const [verified, setVerified] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!_hasHydrated || !isMounted) return;

    const verify = async () => {
      if (!token || !isAuthenticated) {
        router.replace(`/login?from=${encodeURIComponent(pathname)}`);
        return;
      }
      try {
        const result = await api.get('/admin/auth/me');
        if (result.success) {
          updateUser(result.user);
          setVerified(true);
        } else {
          logout();
          router.replace(`/login?from=${encodeURIComponent(pathname)}`);
        }
      } catch {
        logout();
        router.replace(`/login?from=${encodeURIComponent(pathname)}`);
      }
    };
    verify();
  }, [_hasHydrated, isMounted, token, isAuthenticated, pathname, router, logout, updateUser]);

  if (!isMounted || !_hasHydrated || !verified) {
    return <PageSkeletonLoader />;
  }

  return <>{children}</>;
}

// ─── Original Design Preserved ──────────────────────────────────────────────
function PageSkeletonLoader() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <div className="hidden lg:flex w-64 bg-slate-950 flex-col p-5 gap-3">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-900 mb-2">
          <div className="w-9 h-9 bg-slate-800 rounded-lg animate-pulse" />
          <div className="h-5 w-24 bg-slate-800 rounded animate-pulse" />
        </div>

        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 py-3 px-4 rounded-xl animate-pulse"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="w-4 h-4 bg-slate-800 rounded" />
            <div
              className="h-3 bg-slate-800 rounded"
              // FIXED: Changed Math.random() to a stable calculation
              style={{ width: `${60 + (i % 3) * 15}%` }}
            />
          </div>
        ))}
        <div className="mt-auto bg-slate-900/50 border border-slate-900 p-3.5 rounded-xl flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div className="h-3 w-20 bg-slate-800 rounded animate-pulse" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="lg:hidden w-8 h-8 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-slate-200 rounded-xl animate-pulse" />
            <div className="w-9 h-9 bg-slate-200 rounded-xl animate-pulse" />
            <div className="w-9 h-9 bg-slate-200 rounded-full animate-pulse" />
          </div>
        </div>

        <div className="flex-1 p-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-200 rounded-xl animate-pulse" />
              <div className="flex flex-col gap-2">
                <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
                <div className="h-3 w-48 bg-slate-100 rounded animate-pulse" />
              </div>
            </div>
            <div className="h-10 w-32 bg-slate-200 rounded-xl animate-pulse" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 h-24 animate-pulse" />
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-64 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
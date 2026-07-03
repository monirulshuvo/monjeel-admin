"use client";
import { useRouter } from 'next/navigation';
import { LogOut, User, Shield } from 'lucide-react';
import useAuthStore from '@/store/useAuthStore';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const { user, permissions, logout } = useAuthStore();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      toast.success('Logged out successfully');
      router.push('/login');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back! 👋</h1>
            <p className="text-slate-500 mt-1">You're successfully logged in</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition"
          >
            <LogOut size={16} />
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>

        {/* User Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-50 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <User size={18} className="text-slate-600" />
              <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                User Info
              </h3>
            </div>
            <p className="text-sm text-slate-700">
              <span className="font-bold">Name:</span> {user?.name}
            </p>
            <p className="text-sm text-slate-700 mt-1">
              <span className="font-bold">Email:</span> {user?.email}
            </p>
            <p className="text-sm text-slate-700 mt-1">
              <span className="font-bold">Role:</span> {user?.role?.name}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Shield size={18} className="text-slate-600" />
              <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Permissions
              </h3>
            </div>
            <p className="text-2xl font-bold text-emerald-600">
              {permissions.length}
            </p>
            <p className="text-xs text-slate-500">total permissions granted</p>
          </div>
        </div>

        {/* Permissions List */}
        <div>
          <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">
            Your Permissions
          </h3>
          <div className="flex flex-wrap gap-2">
            {permissions.map((p) => (
              <span
                key={p}
                className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-mono font-semibold rounded-full"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
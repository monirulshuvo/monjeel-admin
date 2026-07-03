"use client";
import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Menu, Bell, Shield, LogOut, ChevronDown, Radio, User, Settings } from 'lucide-react';
import useAuthStore from '@/store/useAuthStore';

const Header = ({ toggleSidebar }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotif(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    if (pathname === '/') return 'Dashboard';
    if (pathname === '/products') return 'Products';
    if (pathname === '/products/create') return 'Add New Product';
    if (pathname.startsWith('/products/edit')) return 'Edit Product';
    if (pathname === '/sizes') return 'Sizes';
    if (pathname === '/colors') return 'Colors';
    if (pathname === '/categories') return 'Categories';
    if (pathname === '/categories/create') return 'Add New Category';
    if (pathname.startsWith('/categories/edit')) return 'Edit Category';
    if (pathname === '/media') return 'Media Library';
    if (pathname === '/orders') return 'Orders';
    if (pathname.startsWith('/orders/')) return 'Order Details';
    if (pathname === '/customers') return 'Customers';
    if (pathname === '/coupons') return 'Coupons';
    if (pathname === '/coupons/create') return 'Create Coupon';
    if (pathname.startsWith('/coupons/edit')) return 'Edit Coupon';
    if (pathname === '/users') return 'Admin Users';
    if (pathname === '/users/create') return 'Create User';
    if (pathname.startsWith('/users/edit')) return 'Edit User';
    if (pathname === '/roles') return 'Roles & Permissions';
    if (pathname === '/roles/create') return 'Create Role';
    if (pathname.startsWith('/roles/edit')) return 'Edit Role';
    if (pathname === '/profile') return 'My Profile';
    if (pathname === '/settings') return 'Settings';
    return 'Admin Console';
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      toast.success('Logged out successfully');
      router.push('/login');
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <header className="h-16 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 fixed top-0 right-0 left-0 lg:left-64 flex items-center justify-between px-4 sm:px-8 z-30">

      {/* Left: Hamburger + Page Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 lg:hidden hover:bg-slate-800 transition"
        >
          <Menu size={18} />
        </button>

        <h1 className="text-sm sm:text-base font-black uppercase tracking-wider text-white">
          {getPageTitle()}
        </h1>
      </div>

      {/* Right: Live Status + Notifications + Profile */}
      <div className="flex items-center space-x-4">

        <div className="hidden md:flex items-center space-x-2 bg-slate-900/60 border border-slate-800 px-3 py-1.5 rounded-xl">
          <Radio size={12} className="text-emerald-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Live Server</span>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotif(!showNotif);
              setShowProfile(false);
            }}
            className={`p-2.5 rounded-xl border transition-all ${
              showNotif
                ? 'bg-slate-900 border-slate-700 text-white'
                : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Bell size={16} />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-emerald-500 rounded-full"></span>
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-3 w-80 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-200 py-2 z-50">
              <div className="px-4 py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-900">
                System Logs
              </div>
              <div className="max-h-60 overflow-y-auto text-xs divide-y divide-slate-900/50">
                <div className="p-3 hover:bg-slate-900/40 cursor-pointer">
                  <p className="text-slate-300">🛒 New order log created</p>
                  <p className="text-[10px] text-slate-500 mt-1">2 minutes ago</p>
                </div>
                <div className="p-3 hover:bg-slate-900/40 cursor-pointer">
                  <p className="text-slate-300">👤 New customer registered</p>
                  <p className="text-[10px] text-slate-500 mt-1">15 minutes ago</p>
                </div>
                <div className="p-3 hover:bg-slate-900/40 cursor-pointer">
                  <p className="text-slate-300">📦 Product stock updated</p>
                  <p className="text-[10px] text-slate-500 mt-1">1 hour ago</p>
                </div>
              </div>
              <div className="px-4 py-2 border-t border-slate-900 text-center">
                <button className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300">
                  View All Notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotif(false);
            }}
            className="flex items-center space-x-2.5 bg-slate-900/40 border border-slate-800 pl-2 sm:pr-3 py-1.5 rounded-xl hover:border-slate-700 transition"
          >
            {user?.avatar ? (
              <img
                className="h-7 w-7 rounded-lg border border-slate-700 object-cover"
                src={user.avatar}
                alt={user.name}
              />
            ) : (
              <div className="h-7 w-7 rounded-lg border border-slate-700 bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-xs">
                {getInitials(user?.name)}
              </div>
            )}
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-white leading-none">
                {user?.name || 'User'}
              </p>
              <p className="text-[9px] text-slate-500 font-medium mt-0.5 capitalize">
                {user?.role?.name || 'Admin'}
              </p>
            </div>
            <ChevronDown size={12} className="text-slate-500 hidden sm:block" />
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-3 w-64 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-200 py-1.5 z-50 text-xs">

              {/* User info header */}
              <div className="px-4 py-3 border-b border-slate-900 bg-slate-900/20">
                <div className="flex items-center gap-3">
                  {user?.avatar ? (
                    <img
                      className="h-10 w-10 rounded-lg border border-slate-700 object-cover"
                      src={user.avatar}
                      alt={user.name}
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-lg border border-slate-700 bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm">
                      {getInitials(user?.name)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white truncate">{user?.name || 'User'}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>
                <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                  <Shield size={10} className="text-emerald-400" />
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                    {user?.role?.name || 'Admin'}
                  </span>
                </div>
              </div>

              {/* Menu items */}
              <Link
                href="/profile"
                onClick={() => setShowProfile(false)}
                className="w-full text-left px-4 py-2.5 hover:bg-slate-900 flex items-center space-x-2 text-slate-400 hover:text-white transition"
              >
                <User size={14} />
                <span>My Profile</span>
              </Link>

              <Link
                href="/settings"
                onClick={() => setShowProfile(false)}
                className="w-full text-left px-4 py-2.5 hover:bg-slate-900 flex items-center space-x-2 text-slate-400 hover:text-white transition"
              >
                <Settings size={14} />
                <span>Settings</span>
              </Link>

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 flex items-center space-x-2 border-t border-slate-900 transition"
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
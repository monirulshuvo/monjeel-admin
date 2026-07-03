"use client";
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, ShoppingBag, FolderOpen, Images, ShoppingCart,
  Users, Ticket, Settings, X, Terminal, ChevronDown, User
} from 'lucide-react';

import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const pathname = usePathname();
  const { can } = usePermission();
  const [openSubMenu, setOpenSubMenu] = useState(null);
  const [siteName, setSiteName] = useState('Bonolota');
  const [logo, setLogo] = useState('');

  // Fetch settings for logo and site name
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const result = await api.get('/admin/settings');
        if (result.success && result.data?.general) {
          setSiteName(result.data.general.siteName || 'Bonolota');
          setLogo(result.data.general.logo || '');
        }
      } catch {
        // Keep default values
      }
    };

    fetchSettings();
  }, []);

  const allMenuItems = [
    {
      label: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      permission: 'dashboard:view',
    },
    {
      label: 'Products',
      icon: ShoppingBag,
      subItems: [
        { label: 'All Products', path: '/products', permission: 'products:view' },
        { label: 'Size List', path: '/products/sizes', permission: 'sizes:view' },
        { label: 'Color List', path: '/products/colors', permission: 'colors:view' },
      ],
    },
    {
      label: 'Categories',
      icon: FolderOpen,
      subItems: [
        { label: 'Categories List', path: '/categories', permission: 'categories:view' },
        { label: 'Add Categories', path: '/categories/create', permission: 'categories:create' },
      ],
    },
    {
      label: 'Media',
      path: '/media',
      icon: Images,
      permission: 'media:view',
    },
    {
      label: 'Orders',
      icon: ShoppingCart,
      subItems: [
        { label: 'All Orders', path: '/orders', permission: 'orders:view' },
      ],
    },
    {
      label: 'Customers',
      path: '/customers',
      icon: Users,
      permission: 'customers:view',
    },
    {
      label: 'Coupons',
      path: '/coupons',
      icon: Ticket,
      permission: 'coupons:view',
    },
    {
      label: 'Users',
      icon: User,
      subItems: [
        { label: 'User List', path: '/users', permission: 'users:view' },
        { label: 'Role', path: '/roles', permission: 'roles:view' },
      ],
    },
    {
      label: 'Settings',
      path: '/settings',
      icon: Settings,
      permission: 'settings:view',
    },
  ];

  const menuItems = useMemo(() => {
    return allMenuItems
      .map((item) => {
        if (item.subItems) {
          const allowedSubItems = item.subItems.filter((sub) =>
            !sub.permission || can(sub.permission)
          );
          if (allowedSubItems.length === 0) return null;
          return { ...item, subItems: allowedSubItems };
        }
        if (!item.permission || can(item.permission)) return item;
        return null;
      })
      .filter(Boolean);
  }, [can]);

  const toggleSubMenu = (label) => {
    setOpenSubMenu(openSubMenu === label ? null : label);
  };

  const isLinkActive = (path, isSubItem = false) => {
    if (path === '/') return pathname === '/';
    if (isSubItem) return pathname === path;
    return pathname.startsWith(path);
  };

  const linkClass = (isActive) => {
    const base = "flex items-center justify-between w-full py-3 px-4 rounded-xl transition-all duration-300 font-medium text-sm tracking-wider relative group cursor-pointer ";
    return isActive
      ? base + "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 font-bold"
      : base + "text-slate-200 hover:bg-slate-900 hover:text-slate-100";
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-40 lg:hidden" onClick={toggleSidebar} />
      )}

      <div className={`w-64 bg-slate-950 text-slate-100 h-screen fixed top-0 left-0 p-5 border-r border-slate-900 z-50 transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col justify-between`}>
        <div className="overflow-y-auto">

          {/* ═══════════ LOGO SECTION ═══════════ */}
          <div className="flex items-center justify-between mb-5 px-2 pt-2 border-b border-slate-900 pb-5">

            <Link href="/" className="flex items-center space-x-2.5 text-white">
              {logo ? (
                <img
                  src={logo} alt={siteName} className="h-10 w-auto max-w-[140px] object-contain" onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="text-lg font-black tracking-widest flex items-center space-x-2.5">
                  <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 p-1.5 rounded-lg text-slate-950">
                    <Terminal size={18} />
                  </div>
                  <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                    {siteName}
                  </span>
                </div>
              )}
            </Link>

            <button onClick={toggleSidebar} className="lg:hidden text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
              <X size={14} />
            </button>
          </div>

          {/* ═══════════ NAVIGATION ═══════════ */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const hasSub = !!item.subItems;

              const isParentActive = hasSub
                ? item.subItems.some(sub => isLinkActive(sub.path, true))
                : isLinkActive(item.path, false);

              if (hasSub) {
                const isDropdownOpen = openSubMenu === item.label || isParentActive;
                return (
                  <div key={item.label} className="space-y-1">
                    <button onClick={() => toggleSubMenu(item.label)} className={linkClass(isParentActive)}>
                      <div className="flex items-center space-x-3">
                        <Icon size={16} className={isParentActive ? "text-white" : "text-slate-200 group-hover:text-emerald-400"} />
                        <span>{item.label}</span>
                      </div>
                      <ChevronDown size={14} className={`transform transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isDropdownOpen && (
                      <div className="pl-2 space-y-1 pt-1 border-l border-slate-900 ml-6">
                        {item.subItems.map((sub) => {
                          const isSubActive = isLinkActive(sub.path, true);
                          return (
                            <Link
                              key={sub.path}
                              href={sub.path}
                              onClick={() => isOpen && toggleSidebar()}
                              className={`block py-2 px-4 rounded-lg text-xs font-bold tracking-wider transition-colors ${
                                isSubActive
                                  ? 'text-emerald-400 bg-slate-900/50 font-extrabold'
                                  : 'text-slate-300 hover:text-slate-300'
                              }`}
                            >
                              • {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link key={item.path} href={item.path} onClick={() => isOpen && toggleSidebar()} className={linkClass(isParentActive)}>
                  <div className="flex items-center space-x-3">
                    <Icon size={16} className={isParentActive ? "text-white" : "text-slate-200 group-hover:text-emerald-400"} />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* ═══════════ BOTTOM BAR ═══════════ */}
        <div className="bg-slate-900/50 border border-slate-900 p-3.5 rounded-xl flex items-center space-x-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div className="text-[10px] font-mono tracking-wider text-slate-500 uppercase">
            Console <span className="text-slate-300">v1.0.0</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
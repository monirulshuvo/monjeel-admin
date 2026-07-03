"use client";
import { useState } from 'react';
import Sidebar from '@/components/header/Sidebar';
import Header from '@/components/header/Header';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen overflow-hidden">
        
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

        <div className="flex-1 flex flex-col min-w-0 lg:pl-64 h-screen overflow-y-auto bg-slate-50/50">
          
          <Header toggleSidebar={toggleSidebar} />

          <main className="p-4 pt-24">
            {children}
          </main>
          
        </div>
      </div>
    </ProtectedRoute>
  );
}
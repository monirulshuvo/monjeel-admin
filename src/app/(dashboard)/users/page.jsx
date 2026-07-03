"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Mail, Shield, ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import Can from '@/components/auth/Can';
import useAuthStore from '@/store/useAuthStore';
import DynamicTable from '@/components/table/DynamicTable'; 
import ConfirmDialog from '@/components/dialog/ConfirmDialog'; 

export default function UsersPage() {
  const router = useRouter();
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const result = await api.get('/admin/users');
      if (result.success) setUsers(result.data);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (user) => {
    if (user._id === currentUser?._id) return toast.error('You cannot delete your own account');
    setUserToDelete(user);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      const result = await api.delete(`/admin/users/${userToDelete._id}`);
      if (result.success) {
        toast.success('User deleted successfully');
        fetchUsers();
        setIsConfirmOpen(false);
        setUserToDelete(null);
      }
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const columns = [
    {
      key: 'user',
      label: 'User',
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white font-bold text-sm">
            {u.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {u.name} 
              {u._id === currentUser?._id && <span className="text-[10px] ml-1 bg-emerald-100 px-2 py-0.5 rounded-full text-emerald-700">You</span>}
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-1"><Mail size={10} /> {u.email}</p>
          </div>
        </div>
      )
    },
    { key: 'role', label: 'Role', render: (u) => <div className="flex items-center gap-2 text-slate-700 font-semibold text-sm"><Shield size={14} className="text-indigo-500" /> {u.role?.name || 'N/A'}</div> },
    { key: 'status', label: 'Status', render: (u) => <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{u.status}</span> },
    {
      key: 'actions', 
      label: 'Actions',
      render: (u) => (
        <div className="flex items-center gap-3">
          <Can permission="users:edit">
            <Link href={`/users/edit/${u._id}`} className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 transition"><Edit2 size={16} /></Link>
          </Can>
          <Can permission="users:delete">
            <button onClick={() => confirmDelete(u)} className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-500 border border-slate-200 hover:text-rose-500 transition"><Trash2 size={16} /></button>
          </Can>
        </div>
      )
    }
  ];

  return (
    <div className="w-full mx-auto px-5 max-sm:px-1 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition"><ArrowLeft size={16} /></button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">User Lists</h1>
            <p className="text-sm text-slate-500">Manage your users</p>
          </div>
        </div>
        <Can permission="users:create">
          <Link href="/users/create" className="inline-flex gap-2 items-center bg-slate-950 hover:bg-slate-800 text-white font-bold tracking-wider px-5 py-3 rounded-xl transition"><Plus size={16} /> Create User</Link>
        </Can>
      </div>

      <div className="bg-white border border-slate-200 sm:p-8 rounded-2xl shadow-sm overflow-hidden p-2">
        <DynamicTable data={users} columns={columns} loading={loading} searchKey="name" searchPlaceholder="Search by name or email..." />
      </div>

      <ConfirmDialog 
        isOpen={isConfirmOpen} 
        onClose={() => setIsConfirmOpen(false)} 
        onConfirm={handleConfirmDelete}
        title="Delete User"
        message={`Are you sure you want to delete "${userToDelete?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}
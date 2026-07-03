"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import RoleForm from '@/components/role/RoleForm';
import { api } from '@/lib/api';

export default function EditRolePage() {
  const router = useRouter();
  const params = useParams();
  const roleId = params?.id;

  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const result = await api.get(`/admin/roles/${roleId}`);
        if (result.success) {
          setRole(result.data);
        } else {
          toast.error('Role not found');
          router.push('/roles');
        }
      } catch {
        toast.error('Failed to load role');
      } finally {
        setLoading(false);
      }
    };
    fetchRole();
  }, [roleId, router]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!role) return null;

  return <RoleForm mode="edit" roleId={roleId} initialData={role} />;
}
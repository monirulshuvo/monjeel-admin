"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import UserForm from '@/components/user/UserForm';
import { api } from '@/lib/api';

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params?.id;

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const result = await api.get(`/admin/users/${userId}`);
        if (result.success) {
          setUser(result.data);
        } else {
          toast.error('User not found');
          router.push('/users');
        }
      } catch {
        toast.error('Failed to load user');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId, router]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return <UserForm mode="edit" userId={userId} initialData={user} />;
}
"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import CouponForm from '@/components/coupon/CouponForm';
import { api } from '@/lib/api';

export default function EditCouponPage() {
  const router = useRouter();
  const params = useParams();
  const couponId = params?.id;

  const [loading, setLoading] = useState(true);
  const [coupon, setCoupon] = useState(null);

  useEffect(() => {
    const fetchCoupon = async () => {
      try {
        const result = await api.get(`/admin/coupons/${couponId}`);
        if (result.success) {
          setCoupon(result.data);
        } else {
          toast.error('Coupon not found');
          router.push('/coupons');
        }
      } catch {
        toast.error('Failed to load coupon');
      } finally {
        setLoading(false);
      }
    };
    fetchCoupon();
  }, [couponId, router]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!coupon) return null;

  return <CouponForm mode="edit" couponId={couponId} initialData={coupon} />;
}
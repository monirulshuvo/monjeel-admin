"use client";
import usePermission from '@/hooks/usePermission';

export default function Can({ permission, permissions, fallback = null, children }) {
  const { can, canAny } = usePermission();

  if (permission && !can(permission)) return fallback;
  if (permissions && !canAny(...permissions)) return fallback;

  return <>{children}</>;
}
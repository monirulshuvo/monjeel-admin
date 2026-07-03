import useAuthStore from '@/store/useAuthStore';

const usePermission = () => {
  const { permissions, hasPermission, hasAnyPermission, hasAllPermissions } = useAuthStore();

  return {
    permissions,
    can: hasPermission,
    canAny: hasAnyPermission,
    canAll: hasAllPermissions,
  };
};

export default usePermission;
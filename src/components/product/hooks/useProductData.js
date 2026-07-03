"use client";
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

export const useProductData = () => {
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  useEffect(() => {
    if (!_hasHydrated) return;

    const fetchCategories = async () => {
      try {
        const result = await api.get('/categories?parentCategory=null');
        if (result.success) {
          setCategories(result.data || []);
        }
      } catch {
        toast.error('Failed to load categories');
      }
    };
    fetchCategories();
  }, [_hasHydrated]);

  useEffect(() => {
    if (!_hasHydrated) return;

    const fetchSizes = async () => {
      try {
        const result = await api.get('/sizes');
        if (result.success) {
          setSizes(result.data || []);
        }
      } catch {
        toast.error('Failed to load sizes');
      }
    };
    fetchSizes();
  }, [_hasHydrated]);

  useEffect(() => {
    if (!_hasHydrated) return;

    const fetchColors = async () => {
      try {
        const result = await api.get('/colors');
        if (result.success) {
          setColors(result.data || []);
        }
      } catch {
        toast.error('Failed to load colors');
      }
    };
    fetchColors();
  }, [_hasHydrated]);

  return { categories, sizes, colors };
};

export const useSubCategories = (mainCategory) => {
  const [subCategories, setSubCategories] = useState([]);
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  useEffect(() => {
    if (!_hasHydrated) return;

    if (!mainCategory) {
      setSubCategories([]);
      return;
    }

    const fetchSubCategories = async () => {
      try {
        const result = await api.get(`/categories?parentCategory=${mainCategory}`);
        if (result.success) {
          setSubCategories(result.data || []);
        }
      } catch {
        setSubCategories([]);
      }
    };
    fetchSubCategories();
  }, [_hasHydrated, mainCategory]);

  return subCategories;
};

export const selectStyles = (borderRadius = '0.75rem', padding = '4px') => ({
  control: (base) => ({
    ...base,
    padding,
    borderRadius,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    boxShadow: 'none',
    '&:hover': { borderColor: '#cbd5e1' },
  }),
});
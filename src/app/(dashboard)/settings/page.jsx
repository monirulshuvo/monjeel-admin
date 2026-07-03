"use client";
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Settings, Globe, Phone, Share2, CreditCard, Truck,
  Search, Mail, Bell, Loader2, Save, AlertTriangle,
} from 'lucide-react';

import usePermission from '@/hooks/usePermission';
import { api } from '@/lib/api';
import useAuthStore from '@/store/useAuthStore';

import GeneralSettings from '@/components/settings/GeneralSettings';
import ContactSettings from '@/components/settings/ContactSettings';
import PaymentSettings from '@/components/settings/PaymentSettings';
import ShippingSettings from '@/components/settings/ShippingSettings';
import SeoSettings from '@/components/settings/SeoSettings';
import SocialSettings from '@/components/settings/SocialSettings';

export default function SettingsPage() {
  const { can } = usePermission();
  const _hasHydrated = useAuthStore((state) => state._hasHydrated);

  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    if (!_hasHydrated) return;

    if (!can('settings:view')) {
      toast.error('You do not have permission to view settings');
      return;
    }

    fetchSettings();
  }, [_hasHydrated, can]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const result = await api.get('/admin/settings');
      if (result.success) {
        setSettings(result.data);
      }
    } catch {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (section, data) => {
    if (!can('settings:edit')) {
      toast.error('You do not have permission to edit settings');
      return false;
    }

    try {
      const result = await api.put(`/admin/settings/${section}`, data);

      if (result.success) {
        toast.success(result.message);
        setSettings((prev) => ({ ...prev, [section]: result.data }));
        return true;
      } else {
        toast.error(result.message);
        return false;
      }
    } catch {
      toast.error('Failed to update settings');
      return false;
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'contact', label: 'Contact', icon: Phone },
    { id: 'social', label: 'Social Media', icon: Share2 },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'seo', label: 'SEO', icon: Search },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="w-12 h-12 bg-gradient-to-br from-slate-700 to-slate-900 rounded-xl flex items-center justify-center shadow-lg">
          <Settings size={22} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900">Shop Settings</h1>
          <p className="text-sm text-slate-500">Configure your store's settings</p>
        </div>
      </div>

        {/* Optimized Tabs Navigation */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center whitespace-nowrap gap-2 px-4 py-2.5 border border-emerald-500 text-sm font-medium rounded-xl transition-all duration-200 ease-in-out ${
                      isActive
                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                        : 'text-slate-600 hover:text-emerald-600 hover:bg-emerald-50'
                    }`}
                  >
                    <Icon size={16} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'general' && (
            <GeneralSettings
              data={settings.general}
              onSave={(data) => handleUpdate('general', data)}
            />
          )}
          {activeTab === 'contact' && (
            <ContactSettings
              data={settings.contact}
              onSave={(data) => handleUpdate('contact', data)}
            />
          )}
          {activeTab === 'social' && (
            <SocialSettings
              data={settings.social}
              onSave={(data) => handleUpdate('social', data)}
            />
          )}
          {activeTab === 'payment' && (
            <PaymentSettings
              data={settings.payment}
              onSave={(data) => handleUpdate('payment', data)}
            />
          )}
          {activeTab === 'shipping' && (
            <ShippingSettings
              data={settings.shipping}
              onSave={(data) => handleUpdate('shipping', data)}
            />
          )}
          {activeTab === 'seo' && (
            <SeoSettings
              data={settings.seo}
              onSave={(data) => handleUpdate('seo', data)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
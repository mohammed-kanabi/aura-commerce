import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SiteSettings {
  siteName: string;
  siteTagline: string;
  siteDescription: string;
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  currency: string;
  deliveryNote: string;
  logoUrl: string;
}

interface SiteSettingsStore {
  settings: SiteSettings;
  updateSettings: (partial: Partial<SiteSettings>) => void;
  resetSettings: () => void;
}

const defaultSettings: SiteSettings = {
  siteName: 'Sami Market',
  siteTagline: 'Your local fresh market',
  siteDescription: 'Farm-fresh produce, quality meats, artisan bakery, and pantry essentials.',
  phone: '+964 750 123 4567',
  email: 'info@samimarket.com',
  address: 'Erbil, Kurdistan Region, Iraq',
  whatsapp: '+964 750 123 4567',
  currency: 'USD',
  deliveryNote: 'Order before 2pm for same-day delivery',
  logoUrl: '',
};

export const useSiteSettings = create<SiteSettingsStore>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      updateSettings: (partial) =>
        set((state) => ({ settings: { ...state.settings, ...partial } })),
      resetSettings: () => set({ settings: defaultSettings }),
    }),
    { name: 'site-settings' }
  )
);

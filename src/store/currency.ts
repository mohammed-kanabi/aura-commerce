import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CurrencyCode = 'USD' | 'IQD';

interface CurrencyStore {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

// 1 USD ≈ 1,310 IQD (approximate rate)
export const IQD_RATE = 1310;

export const useCurrencyStore = create<CurrencyStore>()(
  persist(
    (set) => ({
      currency: 'USD',
      setCurrency: (currency) => set({ currency }),
    }),
    { name: 'sami-market-currency' }
  )
);

export const formatPrice = (amountUSD: number, currency: CurrencyCode): string => {
  if (currency === 'IQD') {
    const iqd = Math.round(amountUSD * IQD_RATE);
    return new Intl.NumberFormat('ar-IQ', {
      style: 'decimal',
      maximumFractionDigits: 0,
    }).format(iqd) + ' د.ع';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amountUSD);
};

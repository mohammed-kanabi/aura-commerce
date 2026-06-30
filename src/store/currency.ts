import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CurrencyCode = 'IQD';

interface CurrencyStore {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

export const useCurrencyStore = create<CurrencyStore>()(
  persist(
    (set) => ({
      currency: 'IQD',
      setCurrency: (currency) => set({ currency }),
    }),
    { name: 'sami-market-currency' }
  )
);

/** Format price in Iraqi Dinar. Prices are stored directly in IQD. */
export const formatPrice = (amountIQD: number, _currency?: CurrencyCode): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amountIQD) + ' د.ع';
};

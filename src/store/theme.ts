import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ThemeColors {
  primary: string;
  accent: string;
  background: string;
  card: string;
  foreground: string;
}

const defaultTheme: ThemeColors = {
  primary: '142 60% 38%',
  accent: '34 90% 55%',
  background: '60 20% 97%',
  card: '60 20% 100%',
  foreground: '150 30% 10%',
};

export const themePresets: Record<string, ThemeColors> = {
  'Fresh Green': defaultTheme,
  'Ocean Blue': {
    primary: '210 70% 45%',
    accent: '30 85% 55%',
    background: '210 15% 97%',
    card: '210 15% 100%',
    foreground: '210 30% 10%',
  },
  'Berry Purple': {
    primary: '270 60% 50%',
    accent: '340 80% 55%',
    background: '270 10% 97%',
    card: '270 10% 100%',
    foreground: '270 30% 12%',
  },
  'Sunset Orange': {
    primary: '20 85% 50%',
    accent: '45 90% 50%',
    background: '30 20% 97%',
    card: '30 20% 100%',
    foreground: '20 30% 10%',
  },
  'Rose Pink': {
    primary: '340 65% 50%',
    accent: '280 60% 55%',
    background: '340 10% 97%',
    card: '340 10% 100%',
    foreground: '340 30% 10%',
  },
  'Golden Harvest': {
    primary: '45 80% 45%',
    accent: '15 75% 50%',
    background: '45 20% 97%',
    card: '45 20% 100%',
    foreground: '45 40% 10%',
  },
};

interface ThemeStore {
  theme: ThemeColors;
  presetName: string;
  setTheme: (theme: ThemeColors, name?: string) => void;
  setPreset: (name: string) => void;
  resetTheme: () => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: defaultTheme,
      presetName: 'Fresh Green',
      setTheme: (theme, name) => set({ theme, presetName: name || 'Custom' }),
      setPreset: (name) => {
        const preset = themePresets[name];
        if (preset) set({ theme: preset, presetName: name });
      },
      resetTheme: () => set({ theme: defaultTheme, presetName: 'Fresh Green' }),
    }),
    { name: 'sami-market-theme' }
  )
);

// Apply theme to CSS variables — only overrides primary/accent colors.
// Uses a style element instead of inline styles so .dark !important can override.
export function applyTheme(theme: ThemeColors) {
  let style = document.getElementById('sami-theme-vars') as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = 'sami-theme-vars';
    document.head.appendChild(style);
  }
  style.textContent = `
    :root {
      --primary: ${theme.primary};
      --ring: ${theme.primary};
      --accent: ${theme.accent};
      --sidebar-primary: ${theme.primary};
    }
  `;
}

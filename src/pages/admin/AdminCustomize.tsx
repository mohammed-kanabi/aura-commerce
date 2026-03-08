import { useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, RotateCcw, Check, Paintbrush, Eye } from 'lucide-react';
import { useThemeStore, themePresets, applyTheme, type ThemeColors } from '@/store/theme';
import { toast } from 'sonner';

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  // Parse HSL string to hex for the color picker
  const hslToHex = (hsl: string) => {
    const parts = hsl.match(/(\d+)\s+(\d+)%?\s+(\d+)%?/);
    if (!parts) return '#22c55e';
    const h = parseInt(parts[1]) / 360;
    const s = parseInt(parts[2]) / 100;
    const l = parseInt(parts[3]) / 100;
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const r = Math.round(hue2rgb(p, q, h + 1 / 3) * 255);
    const g = Math.round(hue2rgb(p, q, h) * 255);
    const b = Math.round(hue2rgb(p, q, h - 1 / 3) * 255);
    return `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')}`;
  };

  const hexToHsl = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <div className="w-10 h-10 rounded-xl border-2 border-border overflow-hidden cursor-pointer"
          style={{ backgroundColor: `hsl(${value})` }}>
          <input
            type="color"
            value={hslToHex(value)}
            onChange={e => onChange(hexToHsl(e.target.value))}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
        </div>
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground font-mono">{value}</p>
      </div>
    </div>
  );
}

export default function AdminCustomize() {
  const { theme, presetName, setTheme, setPreset, resetTheme } = useThemeStore();
  const [localTheme, setLocalTheme] = useState<ThemeColors>(theme);
  const [activePreset, setActivePreset] = useState(presetName);

  const handlePresetClick = (name: string) => {
    const preset = themePresets[name];
    if (preset) {
      setLocalTheme(preset);
      setActivePreset(name);
      applyTheme(preset);
    }
  };

  const handleColorChange = (key: keyof ThemeColors, value: string) => {
    const newTheme = { ...localTheme, [key]: value };
    setLocalTheme(newTheme);
    setActivePreset('Custom');
    applyTheme(newTheme);
  };

  const handleSave = () => {
    setTheme(localTheme, activePreset);
    applyTheme(localTheme);
    toast.success('Theme saved!');
  };

  const handleReset = () => {
    resetTheme();
    setLocalTheme(themePresets['Fresh Green']);
    setActivePreset('Fresh Green');
    applyTheme(themePresets['Fresh Green']);
    toast.success('Theme reset to default');
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Palette className="w-6 h-6 text-primary" /> Customize Website
          </h1>
          <p className="text-sm text-muted-foreground">Change your store's colors and theme</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
            <Check className="w-4 h-4" /> Save Theme
          </button>
        </div>
      </div>

      {/* Theme Presets */}
      <div className="bg-card rounded-3xl border border-border p-6 mb-6">
        <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
          <Paintbrush className="w-4 h-4" /> Theme Presets
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Object.entries(themePresets).map(([name, preset]) => (
            <motion.button
              key={name}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handlePresetClick(name)}
              className={`relative p-4 rounded-2xl border-2 transition-all ${
                activePreset === name ? 'border-primary shadow-md' : 'border-border hover:border-muted-foreground'
              }`}
            >
              {activePreset === name && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" />
                </div>
              )}
              <div className="flex gap-1.5 mb-3">
                <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: `hsl(${preset.primary})` }} />
                <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: `hsl(${preset.accent})` }} />
                <div className="w-8 h-8 rounded-lg border border-border" style={{ backgroundColor: `hsl(${preset.background})` }} />
              </div>
              <p className="text-xs font-semibold text-foreground text-left">{name}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Custom Colors */}
      <div className="bg-card rounded-3xl border border-border p-6 mb-6">
        <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
          <Eye className="w-4 h-4" /> Custom Colors
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <ColorInput label="Primary Color" value={localTheme.primary} onChange={v => handleColorChange('primary', v)} />
          <ColorInput label="Accent Color" value={localTheme.accent} onChange={v => handleColorChange('accent', v)} />
          <ColorInput label="Background" value={localTheme.background} onChange={v => handleColorChange('background', v)} />
          <ColorInput label="Card Background" value={localTheme.card} onChange={v => handleColorChange('card', v)} />
          <ColorInput label="Text Color" value={localTheme.foreground} onChange={v => handleColorChange('foreground', v)} />
        </div>
      </div>

      {/* Live Preview */}
      <div className="bg-card rounded-3xl border border-border p-6">
        <h2 className="text-base font-semibold text-foreground mb-4">Live Preview</h2>
        <div className="rounded-2xl border border-border overflow-hidden" style={{ backgroundColor: `hsl(${localTheme.background})` }}>
          <div className="p-4" style={{ background: `linear-gradient(135deg, hsl(${localTheme.primary}), hsl(${localTheme.accent}))` }}>
            <p className="text-white font-bold text-lg">Sami Market</p>
            <p className="text-white/80 text-sm">Fresh groceries delivered</p>
          </div>
          <div className="p-4 space-y-3">
            <div className="p-3 rounded-xl" style={{ backgroundColor: `hsl(${localTheme.card})` }}>
              <p className="text-sm font-semibold" style={{ color: `hsl(${localTheme.foreground})` }}>Sample Product Card</p>
              <p className="text-xs" style={{ color: `hsl(${localTheme.foreground} / 0.6)` }}>This is how your content will look</p>
              <div className="mt-2 flex gap-2">
                <button className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: `hsl(${localTheme.primary})` }}>
                  Add to Cart
                </button>
                <button className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: `hsl(${localTheme.accent})` }}>
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

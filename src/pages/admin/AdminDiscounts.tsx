import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Percent, Clock, Gift, Package, Zap, X, Save, Tag, Trash2, Edit, Plus } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useBundles } from '@/hooks/useBundles';
import { useUpdateDiscount, useAdminBundles } from '@/hooks/useAdminProducts';
import { Product, Bundle } from '@/types';
import { formatPrice } from '@/store/currency';
import { toast } from 'sonner';

type DiscountTab = 'normal' | 'timed' | 'buyXGetY' | 'flash' | 'bundle';

const tabs: { id: DiscountTab; label: string; icon: typeof Percent }[] = [
  { id: 'normal', label: 'Normal', icon: Tag },
  { id: 'timed', label: 'Timed', icon: Clock },
  { id: 'buyXGetY', label: 'Buy X Get Y', icon: Gift },
  { id: 'flash', label: 'Flash Deal', icon: Zap },
  { id: 'bundle', label: 'Bundles', icon: Package },
];

export default function AdminDiscounts() {
  const { data: productList = [] } = useProducts();
  const { data: bundleList = [] } = useBundles();
  const updateDiscount = useUpdateDiscount();
  const adminBundles = useAdminBundles();
  const [activeTab, setActiveTab] = useState<DiscountTab>('normal');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Normal discount form
  const [normalPercent, setNormalPercent] = useState('');

  // Timed discount form
  const [timedPercent, setTimedPercent] = useState('');
  const [timedHours, setTimedHours] = useState('');

  // Buy X Get Y form
  const [buyQty, setBuyQty] = useState('2');
  const [freeQty, setFreeQty] = useState('1');

  // Flash deal form
  const [flashPercent, setFlashPercent] = useState('');
  const [flashHours, setFlashHours] = useState('');

  // Bundle form
  const [bundleName, setBundleName] = useState('');
  const [bundleDesc, setBundleDesc] = useState('');
  const [bundlePrice, setBundlePrice] = useState('');
  const [bundleProductIds, setBundleProductIds] = useState<string[]>([]);
  const [showBundleModal, setShowBundleModal] = useState(false);
  const [editingBundleId, setEditingBundleId] = useState<string | null>(null);

  const filtered = productList.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  // ─── Normal Discount ───
  const applyNormal = (productId: string) => {
    const pct = Number(normalPercent);
    if (!pct || pct <= 0 || pct >= 100) { toast.error('Enter 1-99%'); return; }
    const p = productList.find(x => x.id === productId);
    if (!p) return;
    const orig = p.originalPrice || p.price;
    const newPrice = Math.round(orig * (1 - pct / 100));
    updateDiscount.mutate({ id: productId, price: newPrice, original_price: orig });
    setEditingId(null);
    setNormalPercent('');
    toast.success('Discount applied');
  };

  const removeNormal = (productId: string) => {
    const p = productList.find(x => x.id === productId);
    if (!p) return;
    updateDiscount.mutate({ id: productId, price: p.originalPrice || p.price, original_price: null });
    toast.success('Discount removed');
  };

  // ─── Timed Discount ───
  const applyTimed = (productId: string) => {
    const pct = Number(timedPercent);
    const hrs = Number(timedHours);
    if (!pct || pct <= 0 || pct >= 100) { toast.error('Enter 1-99%'); return; }
    if (!hrs || hrs <= 0) { toast.error('Enter hours > 0'); return; }
    const p = productList.find(x => x.id === productId);
    if (!p) return;
    const orig = p.originalPrice || p.price;
    const newPrice = Math.round(orig * (1 - pct / 100));
    const discountEndsAt = new Date(Date.now() + hrs * 3600000).toISOString();
    updateDiscount.mutate({ id: productId, price: newPrice, original_price: orig, discount_ends_at: discountEndsAt });
    setEditingId(null);
    setTimedPercent('');
    setTimedHours('');
    toast.success('Timed discount applied');
  };

  const removeTimed = (productId: string) => {
    const p = productList.find(x => x.id === productId);
    if (!p) return;
    updateDiscount.mutate({ id: productId, price: p.originalPrice || p.price, original_price: null, discount_ends_at: null });
    toast.success('Timed discount removed');
  };

  // ─── Buy X Get Y ───
  const applyBuyXGetY = (productId: string) => {
    const b = Number(buyQty);
    const f = Number(freeQty);
    if (!b || b < 1 || !f || f < 1) { toast.error('Enter valid quantities'); return; }
    updateDiscount.mutate({ id: productId, buy_x: b, get_y_free: f });
    setEditingId(null);
    setBuyQty('2');
    setFreeQty('1');
    toast.success(`Buy ${b} Get ${f} Free applied`);
  };

  const removeBuyXGetY = (productId: string) => {
    updateDiscount.mutate({ id: productId, buy_x: null, get_y_free: null });
    toast.success('Offer removed');
  };

  // ─── Flash Deal ───
  const applyFlash = (productId: string) => {
    const pct = Number(flashPercent);
    const hrs = Number(flashHours);
    if (!pct || pct <= 0 || pct >= 100) { toast.error('Enter 1-99%'); return; }
    if (!hrs || hrs <= 0) { toast.error('Enter hours > 0'); return; }
    // Remove flash from all other products first
    productList.forEach(p => {
      if (p.isFlashDeal && p.id !== productId) {
        updateDiscount.mutate({ id: p.id, is_flash_deal: false });
      }
    });
    const p = productList.find(x => x.id === productId);
    if (!p) return;
    const orig = p.originalPrice || p.price;
    const newPrice = Math.round(orig * (1 - pct / 100));
    const discountEndsAt = new Date(Date.now() + hrs * 3600000).toISOString();
    updateDiscount.mutate({ id: productId, price: newPrice, original_price: orig, discount_ends_at: discountEndsAt, is_flash_deal: true });
    setEditingId(null);
    setFlashPercent('');
    setFlashHours('');
    toast.success('⚡ Flash Deal activated');
  };

  const removeFlash = (productId: string) => {
    const p = productList.find(x => x.id === productId);
    if (!p) return;
    updateDiscount.mutate({ id: productId, price: p.originalPrice || p.price, original_price: null, discount_ends_at: null, is_flash_deal: false });
    toast.success('Flash deal removed');
  };

  // ─── Bundle ───
  const openBundleModal = (bundle?: Bundle) => {
    if (bundle) {
      setEditingBundleId(bundle.id);
      setBundleName(bundle.name);
      setBundleDesc(bundle.description);
      setBundlePrice(String(bundle.bundlePrice));
      setBundleProductIds(bundle.productIds);
    } else {
      setEditingBundleId(null);
      setBundleName('');
      setBundleDesc('');
      setBundlePrice('');
      setBundleProductIds([]);
    }
    setShowBundleModal(true);
  };

  const saveBundle = () => {
    if (!bundleName) { toast.error('Enter bundle name'); return; }
    if (!bundlePrice || Number(bundlePrice) <= 0) { toast.error('Enter valid price'); return; }
    if (bundleProductIds.length < 2) { toast.error('Select at least 2 products'); return; }

    if (editingBundleId) {
      adminBundles.update.mutate({
        id: editingBundleId, name: bundleName, description: bundleDesc,
        bundle_price: Number(bundlePrice), product_ids: bundleProductIds,
      });
    } else {
      adminBundles.create.mutate({
        name: bundleName, description: bundleDesc,
        bundle_price: Number(bundlePrice), product_ids: bundleProductIds,
      });
    }
    setShowBundleModal(false);
  };

  const deleteBundle = (id: string) => {
    adminBundles.remove.mutate(id);
  };

  const toggleBundleProduct = (id: string) => {
    setBundleProductIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // ─── Render helpers ───
  const renderProductRow = (p: Product) => {
    const isEditing = editingId === p.id;
    const hasPctDiscount = p.originalPrice && p.originalPrice > p.price;
    const pctOff = hasPctDiscount ? Math.round(((p.originalPrice! - p.price) / p.originalPrice!) * 100) : 0;

    return (
      <div key={p.id} className="bg-card rounded-2xl border border-border/40 overflow-hidden">
        {/* Product info row */}
        <div className="flex items-center gap-3 p-3.5">
          <img src={p.image} alt={p.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{p.name}</p>
            <p className="text-[11px] text-muted-foreground">{p.category}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm font-bold text-foreground">{formatPrice(p.price)}</span>
              {p.originalPrice && p.originalPrice > p.price && (
                <span className="text-[11px] text-muted-foreground line-through">{formatPrice(p.originalPrice)}</span>
              )}
            </div>
          </div>

          {/* Status badges */}
          <div className="flex flex-col gap-1 items-end flex-shrink-0">
            {activeTab === 'normal' && hasPctDiscount && (
              <span className="px-2 py-0.5 rounded-lg bg-destructive/10 text-destructive text-[10px] font-bold">{pctOff}% OFF</span>
            )}
            {activeTab === 'timed' && p.discountEndsAt && (
              <span className="px-2 py-0.5 rounded-lg bg-warning/10 text-warning text-[10px] font-bold">⏰ Active</span>
            )}
            {activeTab === 'buyXGetY' && p.buyXGetY && (
              <span className="px-2 py-0.5 rounded-lg bg-success/10 text-success text-[10px] font-bold">{p.buyXGetY.buy}+{p.buyXGetY.getFree} 🎁</span>
            )}
            {activeTab === 'flash' && p.isFlashDeal && (
              <span className="px-2 py-0.5 rounded-lg bg-destructive/10 text-destructive text-[10px] font-bold">⚡ Flash</span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-1 flex-shrink-0">
            {!isEditing ? (
              <>
                <button onClick={() => setEditingId(p.id)} className="p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                {((activeTab === 'normal' && hasPctDiscount) ||
                  (activeTab === 'timed' && p.discountEndsAt) ||
                  (activeTab === 'buyXGetY' && p.buyXGetY) ||
                  (activeTab === 'flash' && p.isFlashDeal)) && (
                  <button onClick={() => {
                    if (activeTab === 'normal') removeNormal(p.id);
                    if (activeTab === 'timed') removeTimed(p.id);
                    if (activeTab === 'buyXGetY') removeBuyXGetY(p.id);
                    if (activeTab === 'flash') removeFlash(p.id);
                  }} className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            ) : (
              <button onClick={() => setEditingId(null)} className="p-2 rounded-xl bg-secondary text-muted-foreground hover:bg-secondary/80 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Editing form - expands below */}
        {isEditing && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="overflow-hidden border-t border-border/40">
            <div className="p-4 bg-secondary/20 space-y-3">
              {activeTab === 'normal' && (
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Discount %</label>
                    <input value={normalPercent} onChange={e => setNormalPercent(e.target.value)} type="number" placeholder="25" min="1" max="99"
                      className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div className="text-xs text-muted-foreground pb-3">
                    {normalPercent && Number(normalPercent) > 0 && (
                      <span>New: <b className="text-foreground">{formatPrice(Math.round((p.originalPrice || p.price) * (1 - Number(normalPercent) / 100)))}</b></span>
                    )}
                  </div>
                  <button onClick={() => applyNormal(p.id)} className="px-4 py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all">
                    <Save className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {activeTab === 'timed' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Discount %</label>
                      <input value={timedPercent} onChange={e => setTimedPercent(e.target.value)} type="number" placeholder="30" min="1" max="99"
                        className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Duration (hours)</label>
                      <input value={timedHours} onChange={e => setTimedHours(e.target.value)} type="number" placeholder="24" min="1"
                        className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                  </div>
                  {timedPercent && timedHours && (
                    <p className="text-[11px] text-muted-foreground">
                      Price: <b className="text-foreground">{formatPrice(Math.round((p.originalPrice || p.price) * (1 - Number(timedPercent) / 100)))}</b> for {timedHours} hours
                    </p>
                  )}
                  <button onClick={() => applyTimed(p.id)} className="w-full py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all flex items-center justify-center gap-2">
                    <Clock className="w-3.5 h-3.5" /> Apply Timed Discount
                  </button>
                </div>
              )}

              {activeTab === 'buyXGetY' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Buy quantity</label>
                      <input value={buyQty} onChange={e => setBuyQty(e.target.value)} type="number" placeholder="2" min="1"
                        className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Get free</label>
                      <input value={freeQty} onChange={e => setFreeQty(e.target.value)} type="number" placeholder="1" min="1"
                        className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Customer buys <b>{buyQty}</b> and gets <b>{freeQty}</b> free</p>
                  <button onClick={() => applyBuyXGetY(p.id)} className="w-full py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all flex items-center justify-center gap-2">
                    <Gift className="w-3.5 h-3.5" /> Apply Offer
                  </button>
                </div>
              )}

              {activeTab === 'flash' && (
                <div className="space-y-3">
                  <p className="text-[11px] text-warning font-medium bg-warning/5 rounded-lg p-2">⚠️ Only 1 Flash Deal active at a time. This will replace the current one.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Discount %</label>
                      <input value={flashPercent} onChange={e => setFlashPercent(e.target.value)} type="number" placeholder="40" min="1" max="99"
                        className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Duration (hours)</label>
                      <input value={flashHours} onChange={e => setFlashHours(e.target.value)} type="number" placeholder="6" min="1"
                        className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                  </div>
                  {flashPercent && flashHours && (
                    <p className="text-[11px] text-muted-foreground">
                      Flash price: <b className="text-foreground">{formatPrice(Math.round((p.originalPrice || p.price) * (1 - Number(flashPercent) / 100)))}</b> for {flashHours}h
                    </p>
                  )}
                  <button onClick={() => applyFlash(p.id)} className="w-full py-2.5 rounded-xl bg-destructive text-destructive-foreground text-xs font-bold active:scale-95 transition-all flex items-center justify-center gap-2">
                    <Zap className="w-3.5 h-3.5" /> Set as Flash Deal
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    );
  };

  // ─── Main Render ───
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Discounts</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage all discount types for your products</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setEditingId(null); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-card border border-border/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab info */}
      <div className="p-3.5 rounded-2xl bg-card border border-border/40">
        {activeTab === 'normal' && <p className="text-xs text-muted-foreground"><b className="text-foreground">Normal Discount:</b> Set a % off on any product. Original price shows crossed out.</p>}
        {activeTab === 'timed' && <p className="text-xs text-muted-foreground"><b className="text-foreground">Timed Discount:</b> Discount expires after X hours. Countdown timer shows on product card.</p>}
        {activeTab === 'buyXGetY' && <p className="text-xs text-muted-foreground"><b className="text-foreground">Buy X Get Y Free:</b> Customer buys X items, gets Y free. Calculated automatically in cart.</p>}
        {activeTab === 'flash' && <p className="text-xs text-muted-foreground"><b className="text-foreground">Flash Deal:</b> One big deal shown on homepage. Only 1 active at a time with a countdown.</p>}
        {activeTab === 'bundle' && <p className="text-xs text-muted-foreground"><b className="text-foreground">Bundles:</b> Group products together at a lower combined price. Shows on homepage carousel.</p>}
      </div>

      {/* Bundle tab content */}
      {activeTab === 'bundle' ? (
        <div className="space-y-4">
          <button onClick={() => openBundleModal()} className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all">
            <Plus className="w-3.5 h-3.5" /> Create Bundle
          </button>

          {bundleList.map(bundle => {
            const bProducts = bundle.productIds.map(id => productList.find(p => p.id === id)).filter(Boolean) as Product[];
            const individualTotal = bProducts.reduce((s, p) => s + p.price, 0);
            return (
              <div key={bundle.id} className="bg-card rounded-2xl border border-border/40 p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{bundle.name}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{bundle.description}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openBundleModal(bundle)} className="p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteBundle(bundle.id)} className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 mb-3">
                  {bProducts.map(p => (
                    <img key={p.id} src={p.image} alt={p.name} className="w-9 h-9 rounded-lg object-cover ring-1 ring-border/30" />
                  ))}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-foreground">{formatPrice(bundle.bundlePrice)}</span>
                  <span className="text-muted-foreground line-through">{formatPrice(individualTotal)}</span>
                  <span className="px-2 py-0.5 rounded-lg bg-primary/10 text-primary font-bold">Save {formatPrice(individualTotal - bundle.bundlePrice)}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {/* Search for product tabs */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-card border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          {/* Product list */}
          <div className="space-y-2.5">
            {filtered.map(p => renderProductRow(p))}
          </div>
        </>
      )}

      {/* Bundle Modal */}
      <AnimatePresence>
        {showBundleModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-md"
            onClick={() => setShowBundleModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-2xl border border-border/60 p-5 w-full max-w-md max-h-[85vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-foreground">{editingBundleId ? 'Edit Bundle' : 'Create Bundle'}</h2>
                <button onClick={() => setShowBundleModal(false)} className="p-2 rounded-lg hover:bg-secondary"><X className="w-4 h-4 text-muted-foreground" /></button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">Bundle Name *</label>
                  <input value={bundleName} onChange={e => setBundleName(e.target.value)} placeholder="Breakfast Bundle"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">Description</label>
                  <input value={bundleDesc} onChange={e => setBundleDesc(e.target.value)} placeholder="Great combo for..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">Bundle Price (د.ع) *</label>
                  <input value={bundlePrice} onChange={e => setBundlePrice(e.target.value)} type="number" placeholder="15000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  {bundleProductIds.length > 0 && (
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Individual total: {formatPrice(bundleProductIds.reduce((s, id) => s + (productList.find(p => p.id === id)?.price || 0), 0))}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-foreground mb-2 block">Select Products ({bundleProductIds.length} selected)</label>
                  <div className="max-h-48 overflow-y-auto space-y-1.5 rounded-xl border border-border/40 p-2">
                    {productList.map(p => (
                      <button key={p.id} onClick={() => toggleBundleProduct(p.id)}
                        className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-start transition-all ${
                          bundleProductIds.includes(p.id) ? 'bg-primary/10 border border-primary/30' : 'hover:bg-secondary/60'
                        }`}>
                        <img src={p.image} alt="" className="w-8 h-8 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                          <p className="text-[10px] text-muted-foreground">{formatPrice(p.price)}</p>
                        </div>
                        {bundleProductIds.includes(p.id) && (
                          <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={saveBundle} className="w-full py-3 rounded-xl gradient-primary text-primary-foreground text-sm font-bold active:scale-[0.97] transition-all flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" /> {editingBundleId ? 'Update Bundle' : 'Create Bundle'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

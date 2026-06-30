import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Send, ShoppingBasket } from 'lucide-react';
import { useCustomOrderStore } from '@/store';
import { FileUpload } from '@/components/FileUpload';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export default function CustomOrderPage() {
  const { t } = useTranslation();
  const { items, addItem, removeItem, clearItems } = useCustomOrderStore();
  const [name, setName] = useState('');
  const [qty, setQty] = useState(1);
  const [desc, setDesc] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  const handleAdd = () => {
    if (!name.trim()) { toast.error(t('customOrder.enterName')); return; }
    addItem({ name: name.trim(), quantity: qty, description: desc.trim(), photo: photo || undefined });
    setName(''); setQty(1); setDesc(''); setPhoto(null);
    toast.success(t('customOrder.itemAdded'));
  };

  const handleSubmit = () => {
    if (items.length === 0) { toast.error(t('customOrder.addAtLeast')); return; }
    toast.success(t('customOrder.submitted'));
    clearItems();
  };

  return (
    <div className="px-5 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-3">
            <ShoppingBasket className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-1.5">{t('customOrder.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('customOrder.subtitle')}</p>
        </div>

        {/* Add item form */}
        <div className="bg-card rounded-3xl border border-border/50 p-5 mb-6">
          <h2 className="text-base font-bold text-foreground mb-4">{t('customOrder.addItem')}</h2>
          <div className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('customOrder.productName')} *</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={t('customOrder.productNamePlaceholder')}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('customOrder.quantity')}</label>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={e => setQty(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('customOrder.description')}</label>
              <textarea
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder={t('customOrder.descPlaceholder')}
                rows={3}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('customOrder.refImage')}</label>
              <FileUpload
                onFileSelect={(f) => {
                  if (f) {
                    const r = new FileReader();
                    r.onload = () => setPhoto(r.result as string);
                    r.readAsDataURL(f);
                  } else {
                    setPhoto(null);
                  }
                }}
                preview={photo}
              />
            </div>
            <button
              onClick={handleAdd}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all"
            >
              <Plus className="w-4 h-4" /> {t('customOrder.addToRequest')}
            </button>
          </div>
        </div>

        {/* Items list */}
        {items.length > 0 && (
          <div className="bg-card rounded-3xl border border-border/50 p-5">
            <h2 className="text-base font-bold text-foreground mb-4">{t('customOrder.yourItems')} ({items.length})</h2>
            <div className="space-y-2.5">
              <AnimatePresence>
                {items.map(item => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-background border border-border/40"
                  >
                    {item.photo && (
                      <img src={item.photo} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{item.name}</p>
                      <p className="text-[11px] text-muted-foreground">{t('customOrder.qty')}: {item.quantity}</p>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors active:scale-90">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full flex items-center justify-center gap-2 py-3.5 mt-5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all shadow-md shadow-primary/20"
            >
              <Send className="w-4 h-4" /> {t('customOrder.submitRequest')}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

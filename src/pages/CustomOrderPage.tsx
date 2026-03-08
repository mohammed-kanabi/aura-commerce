import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Send, ShoppingBasket } from 'lucide-react';
import { useCustomOrderStore } from '@/store';
import { FileUpload } from '@/components/FileUpload';
import { toast } from 'sonner';

export default function CustomOrderPage() {
  const { items, addItem, removeItem, clearItems } = useCustomOrderStore();
  const [name, setName] = useState('');
  const [qty, setQty] = useState(1);
  const [desc, setDesc] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  const handleAdd = () => {
    if (!name.trim()) { toast.error('Please enter an item name'); return; }
    addItem({ name: name.trim(), quantity: qty, description: desc.trim(), photo: photo || undefined });
    setName(''); setQty(1); setDesc(''); setPhoto(null);
    toast.success('Item added to your request');
  };

  const handleSubmit = () => {
    if (items.length === 0) { toast.error('Add at least one item'); return; }
    toast.success('Special order submitted! We\'ll contact you within 24 hours.');
    clearItems();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
            <ShoppingBasket className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Special Order</h1>
          <p className="text-muted-foreground">Need bulk quantities, specialty items, or hard-to-find produce? We'll source it for you.</p>
        </div>

        {/* Add item form */}
        <div className="bg-card rounded-3xl border border-border p-6 mb-8">
          <h2 className="text-lg font-semibold text-card-foreground mb-4">Add Item to Request</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Product Name *</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g., Dragon Fruit, Truffle Oil, Wagyu Beef"
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={e => setQty(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Description / Notes</label>
              <textarea
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Preferred brand, size, organic/conventional, ripeness, etc."
                rows={3}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Reference Image (optional)</label>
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
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5" /> Add to Request
            </button>
          </div>
        </div>

        {/* Items list */}
        {items.length > 0 && (
          <div className="bg-card rounded-3xl border border-border p-6 mb-8">
            <h2 className="text-lg font-semibold text-card-foreground mb-4">Your Items ({items.length})</h2>
            <div className="space-y-3">
              <AnimatePresence>
                {items.map(item => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-background border border-border"
                  >
                    {item.photo && (
                      <img src={item.photo} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      {item.description && (
                        <p className="text-sm text-muted-foreground truncate">{item.description}</p>
                      )}
                    </div>
                    <button onClick={() => removeItem(item.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full flex items-center justify-center gap-2 py-4 mt-6 rounded-2xl gradient-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity"
            >
              <Send className="w-5 h-5" /> Submit Request
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

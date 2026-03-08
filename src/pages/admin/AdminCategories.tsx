import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import { categories as initialCategories } from '@/data/mock';
import { Category } from '@/types';
import { toast } from 'sonner';

export default function AdminCategories() {
  const [cats, setCats] = useState(initialCategories);
  const [showModal, setShowModal] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', icon: '📦' });

  const openAdd = () => {
    setEditingCat(null);
    setForm({ name: '', icon: '📦' });
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCat(cat);
    setForm({ name: cat.name, icon: cat.icon });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    if (editingCat) {
      setCats(cats.map(c => c.id === editingCat.id ? { ...c, name: form.name.trim(), icon: form.icon } : c));
      toast.success('Category updated');
    } else {
      setCats([...cats, { id: String(Date.now()), name: form.name.trim(), icon: form.icon, count: 0 }]);
      toast.success('Category added');
    }
    setShowModal(false);
    setEditingCat(null);
    setForm({ name: '', icon: '📦' });
  };

  const handleDelete = (id: string) => {
    setCats(cats.filter(c => c.id !== id));
    toast.success('Category deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Categories</h1>
          <p className="text-muted-foreground">{cats.length} categories</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border border-border p-5 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl">{cat.icon}</div>
              <div>
                <p className="font-semibold text-foreground">{cat.name}</p>
                <p className="text-sm text-muted-foreground">{cat.count} items</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => openEdit(cat)} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground" title="Edit"><Edit className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(cat.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()} className="bg-card rounded-3xl border border-border p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-card-foreground">{editingCat ? 'Edit Category' : 'Add Category'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-secondary"><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Category name" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Icon (emoji)</label>
                  <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-2xl" />
                </div>
                <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                  {editingCat ? <><Save className="w-4 h-4" /> Update Category</> : 'Add Category'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, X, Save, Tag, SmilePlus } from 'lucide-react';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { useCategories } from '@/hooks/useCategories';
import { useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/useAdminCategories';
import { Category } from '@/types';
import { toast } from 'sonner';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminCategories() {
  const { data: cats = [] } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [showModal, setShowModal] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', icon: '📦' });

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const onEmojiClick = (emojiData: EmojiClickData) => {
    setForm(prev => ({ ...prev, icon: emojiData.emoji }));
    setShowEmojiPicker(false);
  };

  const openAdd = () => { setEditingCat(null); setForm({ name: '', icon: '📦' }); setShowModal(true); setShowEmojiPicker(false); };
  const openEdit = (cat: Category) => { setEditingCat(cat); setForm({ name: cat.name, icon: cat.icon }); setShowModal(true); };

  const handleSave = () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    if (editingCat) {
      updateCategory.mutate({ id: editingCat.id, name: form.name.trim(), icon: form.icon });
    } else {
      createCategory.mutate({ name: form.name.trim(), icon: form.icon });
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => { deleteCategory.mutate(id); };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Categories</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{cats.length} categories</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-md shadow-primary/20">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map((cat, i) => (
          <motion.div key={cat.id} variants={item}
            className="group bg-card rounded-2xl border border-border/60 p-5 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <div>
                  <p className="font-bold text-foreground">{cat.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{cat.count} items</p>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(cat)} className="p-2 rounded-lg hover:bg-secondary/80 transition-colors text-muted-foreground"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(cat.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-md" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-2xl border border-border/60 p-6 w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">{editingCat ? 'Edit Category' : 'Add Category'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-secondary"><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Category name"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="relative">
                  <label className="text-sm font-semibold text-foreground mb-2 block">Icon (emoji)</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="w-14 h-14 rounded-xl bg-background border border-border/60 flex items-center justify-center text-3xl hover:bg-secondary/50 transition-colors"
                    >
                      {form.icon || <SmilePlus className="w-6 h-6 text-muted-foreground" />}
                    </button>
                    <p className="text-xs text-muted-foreground">Click to pick an emoji</p>
                  </div>
                  {showEmojiPicker && (
                    <div className="absolute z-50 mt-2 left-0">
                      <EmojiPicker onEmojiClick={onEmojiClick} width={320} height={400} />
                    </div>
                  )}
                </div>
                <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-md shadow-primary/20">
                  {editingCat ? <><Save className="w-4 h-4" /> Update</> : <><Plus className="w-4 h-4" /> Add Category</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

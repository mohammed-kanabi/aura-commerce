import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit, Trash2, X, Save, Package, Image } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/useAdminProducts';
import { Product } from '@/types';
import { formatPrice, useCurrencyStore } from '@/store/currency';
import { FileUpload } from '@/components/FileUpload';
import { toast } from 'sonner';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminProducts() {
  const { data: productList = [] } = useProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const [search, setSearch] = useState('');
  const currency = useCurrencyStore(s => s.currency);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: '', price: '', originalPrice: '', discountHours: '', category: 'Fruits', description: '', stock: '' });

  const filtered = productList.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = productList.filter(p => p.status === 'active').length;
  const draftCount = productList.filter(p => p.status === 'draft').length;

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({ name: '', price: '', originalPrice: '', discountHours: '', category: 'Fruits', description: '', stock: '' });
    setShowModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    // Calculate remaining hours if discount is active
    let discountHours = '';
    if (product.discountEndsAt) {
      const remaining = (new Date(product.discountEndsAt).getTime() - Date.now()) / (1000 * 60 * 60);
      if (remaining > 0) discountHours = String(Math.round(remaining));
    }
    setForm({
      name: product.name,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      discountHours,
      category: product.category,
      description: product.description || '',
      stock: String(product.stock),
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    const original_price = form.originalPrice ? Number(form.originalPrice) : null;
    const discount_ends_at = form.discountHours ? new Date(Date.now() + Number(form.discountHours) * 60 * 60 * 1000).toISOString() : null;

    if (editingProduct) {
      updateProduct.mutate({
        id: editingProduct.id,
        name: form.name,
        price: Number(form.price),
        original_price,
        discount_ends_at,
        category: form.category,
        description: form.description,
        stock: Number(form.stock) || 0,
      });
    } else {
      createProduct.mutate({
        name: form.name,
        price: Number(form.price),
        original_price,
        discount_ends_at,
        category: form.category,
        description: form.description,
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop',
        stock: Number(form.stock) || 0,
      });
    }
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleDelete = (id: string) => {
    deleteProduct.mutate(id);
  };

  const toggleStatus = (id: string) => {
    const product = productList.find(p => p.id === id);
    if (product) {
      updateProduct.mutate({
        id,
        name: product.name,
        price: product.price,
        category: product.category,
        status: product.status === 'active' ? 'draft' : 'active',
      });
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{productList.length} products total</p>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-md shadow-primary/20">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </motion.div>

      {/* Quick Stats */}
      <motion.div variants={item} className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border/60 p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-foreground">{productList.length}</p>
            <p className="text-[11px] text-muted-foreground">Total</p>
          </div>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-4 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-success" />
          <div>
            <p className="text-xl font-extrabold text-foreground">{activeCount}</p>
            <p className="text-[11px] text-muted-foreground">Active</p>
          </div>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-4 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-warning" />
          <div>
            <p className="text-xl font-extrabold text-foreground">{draftCount}</p>
            <p className="text-[11px] text-muted-foreground">Draft</p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-card border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm" />
      </motion.div>

      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/60 bg-secondary/30">
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Product</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">Category</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Price</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">Stock</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="text-right py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/20 transition-colors">
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt="" className="w-10 h-10 rounded-xl object-cover shadow-sm" />
                      <span className="text-sm font-semibold text-foreground line-clamp-1">{p.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-6 hidden md:table-cell">
                    <span className="text-xs font-medium text-muted-foreground bg-secondary/60 px-2.5 py-1 rounded-lg">{p.category}</span>
                  </td>
                  <td className="py-3 px-6 text-sm font-bold text-foreground">{formatPrice(p.price, currency)}</td>
                  <td className="py-3 px-6 text-sm text-muted-foreground hidden md:table-cell">
                    <span className={p.stock < 10 ? 'text-destructive font-semibold' : ''}>{p.stock}</span>
                  </td>
                  <td className="py-3 px-6">
                    <button onClick={() => toggleStatus(p.id)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide cursor-pointer transition-colors ${
                      p.status === 'active' ? 'bg-success/10 text-success hover:bg-success/20' : 'bg-warning/10 text-warning hover:bg-warning/20'
                    }`}>{p.status}</button>
                  </td>
                  <td className="py-3 px-6 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEditModal(p)} className="p-2 rounded-lg hover:bg-secondary/80 transition-colors text-muted-foreground"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-md"
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-2xl border border-border/60 p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-secondary transition-colors"><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-4">
                {!editingProduct && (
                  <div>
                    <label className="text-sm font-semibold text-foreground mb-2 block">Product Image</label>
                    <FileUpload onFileSelect={() => {}} />
                  </div>
                )}
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Product name"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-foreground mb-2 block">Price (د.ع) *</label>
                    <input value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} type="number" placeholder="5000"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-foreground mb-2 block">Stock</label>
                    <input value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} type="number" placeholder="0"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>

                {/* Discount section */}
                <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/10 space-y-3">
                  <p className="text-sm font-bold text-foreground flex items-center gap-2">
                    🔥 Timed Discount <span className="text-[10px] font-medium text-muted-foreground">(optional)</span>
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">Original Price (د.ع)</label>
                      <input value={form.originalPrice} onChange={e => setForm({ ...form, originalPrice: e.target.value })} type="number" placeholder="7500"
                        className="w-full px-3 py-2.5 rounded-lg bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">Discount Duration (hours)</label>
                      <input value={form.discountHours} onChange={e => setForm({ ...form, discountHours: e.target.value })} type="number" placeholder="24"
                        className="w-full px-3 py-2.5 rounded-lg bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Set original price higher than sale price. Timer will count down the hours you set.</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                    <option>Fruits</option><option>Vegetables</option><option>Dairy & Eggs</option><option>Meat & Fish</option><option>Bakery</option><option>Pantry</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Description</label>
                  <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Product description..."
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
                </div>
                <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-md shadow-primary/20">
                  {editingProduct ? <><Save className="w-4 h-4" /> Update Product</> : <><Plus className="w-4 h-4" /> Add Product</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

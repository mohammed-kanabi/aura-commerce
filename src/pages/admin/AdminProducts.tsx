import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit, Trash2, X, Save } from 'lucide-react';
import { products as mockProducts } from '@/data/mock';
import { Product } from '@/types';
import { formatPrice, useCurrencyStore } from '@/store/currency';
import { FileUpload } from '@/components/FileUpload';
import { toast } from 'sonner';

export default function AdminProducts() {
  const [productList, setProductList] = useState<Product[]>(mockProducts);
  const [search, setSearch] = useState('');
  const currency = useCurrencyStore(s => s.currency);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: '', price: '', category: 'Fruits', description: '', stock: '' });

  const filtered = productList.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({ name: '', price: '', category: 'Fruits', description: '', stock: '' });
    setShowModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      price: String(product.price),
      category: product.category,
      description: product.description || '',
      stock: String(product.stock),
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }

    if (editingProduct) {
      setProductList(productList.map(p =>
        p.id === editingProduct.id
          ? { ...p, name: form.name, price: Number(form.price), category: form.category, description: form.description, stock: Number(form.stock) || 0 }
          : p
      ));
      toast.success('Product updated successfully');
    } else {
      const newProduct: Product = {
        id: String(Date.now()),
        name: form.name, price: Number(form.price), category: form.category, description: form.description,
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop',
        rating: 0, reviewCount: 0, stock: Number(form.stock) || 0, status: 'active', createdAt: new Date().toISOString(),
      };
      setProductList([newProduct, ...productList]);
      toast.success('Product added successfully');
    }
    setShowModal(false);
    setEditingProduct(null);
    setForm({ name: '', price: '', category: 'Fruits', description: '', stock: '' });
  };

  const handleDelete = (id: string) => {
    setProductList(productList.filter(p => p.id !== id));
    toast.success('Product deleted');
  };

  const toggleStatus = (id: string) => {
    setProductList(productList.map(p =>
      p.id === id ? { ...p, status: p.status === 'active' ? 'draft' : 'active' } : p
    ));
    toast.success('Status updated');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground">{productList.length} products total</p>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 px-5 py-2.5 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
          className="w-full pl-12 pr-4 py-3 rounded-2xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Product</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden md:table-cell">Category</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Price</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden md:table-cell">Stock</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      <span className="text-sm font-medium text-foreground line-clamp-1">{p.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground hidden md:table-cell">{p.category}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-foreground">{formatPrice(p.price, currency)}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground hidden md:table-cell">{p.stock}</td>
                  <td className="py-3 px-4">
                    <button onClick={() => toggleStatus(p.id)} className={`px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      p.status === 'active' ? 'bg-success/10 text-success hover:bg-success/20' : p.status === 'draft' ? 'bg-warning/10 text-warning hover:bg-warning/20' : 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                    }`}>{p.status}</button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEditModal(p)} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground" title="Edit"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-3xl border border-border p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-card-foreground">{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-secondary transition-colors"><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-4">
                {!editingProduct && (
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">Product Image</label>
                    <FileUpload onFileSelect={() => {}} />
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Product name" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">Price *</label>
                    <input value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} type="number" placeholder="0.00" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">Stock</label>
                    <input value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} type="number" placeholder="0" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                    <option>Fruits</option><option>Vegetables</option><option>Dairy & Eggs</option><option>Meat & Fish</option><option>Bakery</option><option>Pantry</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Description</label>
                  <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Product description..." className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
                </div>
                <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                  {editingProduct ? <><Save className="w-4 h-4" /> Update Product</> : 'Add Product'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

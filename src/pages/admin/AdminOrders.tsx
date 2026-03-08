import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Eye, ChevronDown } from 'lucide-react';
import { sampleOrders } from '@/data/mock';
import { formatPrice, useCurrencyStore } from '@/store/currency';
import { toast } from 'sonner';

const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState(sampleOrders);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const currency = useCurrencyStore(s => s.currency);

  const filtered = orders.filter(o =>
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    o.address.fullName.toLowerCase().includes(search.toLowerCase())
  );

  const updateStatus = (orderId: string, status: string) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: status as any, updatedAt: new Date().toISOString() } : o));
    toast.success(`Order ${orderId} status updated to ${status}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Orders</h1>
        <p className="text-muted-foreground">{orders.length} orders total</p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by order ID or customer name..."
          className="w-full pl-12 pr-4 py-3 rounded-2xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-4">
        {filtered.map((order, i) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border border-border overflow-hidden"
          >
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary/30 transition-colors"
              onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
            >
              <div className="flex items-center gap-4">
                <div className="flex flex-col">
                  <span className="font-semibold text-foreground">{order.id}</span>
                  <span className="text-sm text-muted-foreground">{order.address.fullName}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-foreground">{formatPrice(order.total, currency)}</span>
                <select
                  value={order.status}
                  onChange={e => { e.stopPropagation(); updateStatus(order.id, e.target.value); }}
                  onClick={e => e.stopPropagation()}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer focus:outline-none ${
                    order.status === 'delivered' ? 'bg-success/10 text-success' :
                    order.status === 'shipped' ? 'bg-primary/10 text-primary' :
                    order.status === 'cancelled' ? 'bg-destructive/10 text-destructive' :
                    'bg-warning/10 text-warning'
                  }`}
                >
                  {statusOptions.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${expandedId === order.id ? 'rotate-180' : ''}`} />
              </div>
            </div>

            {expandedId === order.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="border-t border-border p-4"
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Items</h4>
                    {order.items.map(item => (
                      <div key={item.product.id} className="flex items-center gap-3 py-2">
                        <img src={item.product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.product.price, currency)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Shipping</h4>
                    <p className="text-sm text-muted-foreground">{order.address.fullName}</p>
                    <p className="text-sm text-muted-foreground">{order.address.street}</p>
                    <p className="text-sm text-muted-foreground">{order.address.city}, {order.address.state} {order.address.zipCode}</p>
                    <p className="text-sm text-muted-foreground">{order.address.phone}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">No orders found</div>
        )}
      </div>
    </div>
  );
}

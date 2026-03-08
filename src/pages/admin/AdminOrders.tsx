import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronDown, Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react';
import { sampleOrders } from '@/data/mock';
import { formatPrice, useCurrencyStore } from '@/store/currency';
import { toast } from 'sonner';

const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const statusIcons: Record<string, any> = {
  pending: Clock,
  confirmed: CheckCircle,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  cancelled: XCircle,
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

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
    toast.success(`Order ${orderId} updated to ${status}`);
  };

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const shippedCount = orders.filter(o => o.status === 'shipped').length;
  const deliveredCount = orders.filter(o => o.status === 'delivered').length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{orders.length} orders total</p>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div variants={item} className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border/60 p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg">
            <Clock className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-foreground">{pendingCount}</p>
            <p className="text-[11px] text-muted-foreground">Pending</p>
          </div>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg">
            <Truck className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-foreground">{shippedCount}</p>
            <p className="text-[11px] text-muted-foreground">Shipped</p>
          </div>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
            <CheckCircle className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-foreground">{deliveredCount}</p>
            <p className="text-[11px] text-muted-foreground">Delivered</p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by order ID or customer name..."
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-card border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
        />
      </motion.div>

      <div className="space-y-3">
        {filtered.map((order, i) => (
          <motion.div key={order.id} variants={item}
            className="bg-card rounded-2xl border border-border/60 overflow-hidden hover:shadow-md transition-shadow">
            <div
              className="flex items-center justify-between p-5 cursor-pointer hover:bg-secondary/20 transition-colors"
              onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
            >
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-xl ${
                  order.status === 'delivered' ? 'bg-success/10' :
                  order.status === 'shipped' ? 'bg-primary/10' :
                  order.status === 'cancelled' ? 'bg-destructive/10' :
                  'bg-warning/10'
                }`}>
                  {(() => { const Icon = statusIcons[order.status] || Clock; return <Icon className={`w-4 h-4 ${
                    order.status === 'delivered' ? 'text-success' :
                    order.status === 'shipped' ? 'text-primary' :
                    order.status === 'cancelled' ? 'text-destructive' :
                    'text-warning'
                  }`} />; })()}
                </div>
                <div>
                  <span className="font-bold text-foreground text-sm">{order.id}</span>
                  <p className="text-xs text-muted-foreground">{order.address.fullName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-foreground">{formatPrice(order.total, currency)}</span>
                <select
                  value={order.status}
                  onChange={e => { e.stopPropagation(); updateStatus(order.id, e.target.value); }}
                  onClick={e => e.stopPropagation()}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide border-0 cursor-pointer focus:outline-none ${
                    order.status === 'delivered' ? 'bg-success/10 text-success' :
                    order.status === 'shipped' ? 'bg-primary/10 text-primary' :
                    order.status === 'cancelled' ? 'bg-destructive/10 text-destructive' :
                    'bg-warning/10 text-warning'
                  }`}
                >
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${expandedId === order.id ? 'rotate-180' : ''}`} />
              </div>
            </div>

            {expandedId === order.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="border-t border-border/60 p-5 bg-secondary/10"
              >
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Order Items</h4>
                    <div className="space-y-2">
                      {order.items.map(item => (
                        <div key={item.product.id} className="flex items-center gap-3 p-2 rounded-xl bg-card">
                          <img src={item.product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">{item.product.name}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.product.price, currency)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Shipping Details</h4>
                    <div className="p-3 rounded-xl bg-card space-y-1.5">
                      <p className="text-sm font-semibold text-foreground">{order.address.fullName}</p>
                      <p className="text-sm text-muted-foreground">{order.address.street}</p>
                      <p className="text-sm text-muted-foreground">{order.address.city}, {order.address.state} {order.address.zipCode}</p>
                      <p className="text-sm text-muted-foreground">{order.address.phone}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No orders found</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

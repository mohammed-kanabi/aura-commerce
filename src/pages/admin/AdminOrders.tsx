import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronDown, Package, Truck, CheckCircle, Clock, XCircle, MapPin, CreditCard } from 'lucide-react';
import { useAdminOrders } from '@/hooks/useOrders';
import { formatPrice } from '@/store/currency';
import { toast } from 'sonner';

const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const statusStyle: Record<string, string> = {
  pending: 'bg-warning/10 text-warning',
  confirmed: 'bg-primary/10 text-primary',
  processing: 'bg-blue-500/10 text-blue-500',
  shipped: 'bg-indigo-500/10 text-indigo-500',
  delivered: 'bg-success/10 text-success',
  cancelled: 'bg-destructive/10 text-destructive',
};

const statusIcon: Record<string, any> = {
  pending: Clock,
  confirmed: CheckCircle,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  cancelled: XCircle,
};

export default function AdminOrders() {
  const { data: orders = [], updateStatus } = useAdminOrders();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = orders.filter(o =>
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    (o.phone || '').includes(search) ||
    (o.address || '').toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const shippedCount = orders.filter(o => o.status === 'shipped').length;
  const deliveredCount = orders.filter(o => o.status === 'delivered').length;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{orders.length} orders total</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Pending', count: pendingCount, icon: Clock, color: 'from-amber-500 to-orange-500' },
          { label: 'Shipped', count: shippedCount, icon: Truck, color: 'from-blue-500 to-indigo-500' },
          { label: 'Delivered', count: deliveredCount, icon: CheckCircle, color: 'from-emerald-500 to-teal-500' },
        ].map(s => (
          <div key={s.label} className="bg-card rounded-2xl border border-border/50 p-4 flex items-center gap-3">
            <div className={`p-2 rounded-xl bg-gradient-to-br ${s.color} shadow-sm`}>
              <s.icon className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-xl font-bold text-foreground">{s.count}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by ID, phone or address..."
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-card border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No orders found</p>
          </div>
        )}

        {filtered.map(order => {
          const Icon = statusIcon[order.status] || Clock;
          const style = statusStyle[order.status] || statusStyle.pending;
          const isExpanded = expandedId === order.id;
          const items = Array.isArray(order.items) ? order.items : [];

          return (
            <div key={order.id} className="bg-card rounded-2xl border border-border/40 overflow-hidden">
              {/* Header row */}
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary/20 transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : order.id)}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${style.split(' ')[0]}/20`}>
                    <Icon className={`w-4 h-4 ${style.split(' ')[1]}`} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">#{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-[11px] text-muted-foreground">{order.phone || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">{formatPrice(order.total)}</span>
                  <select
                    value={order.status}
                    onChange={e => { e.stopPropagation(); updateStatus.mutate({ id: order.id, status: e.target.value }); toast.success('Updated'); }}
                    onClick={e => e.stopPropagation()}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase border-0 cursor-pointer focus:outline-none ${style}`}
                  >
                    {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {/* Expanded detail */}
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="border-t border-border/40 bg-secondary/10"
                >
                  <div className="p-4 space-y-4">
                    {/* Delivery info */}
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-foreground">{order.phone}</p>
                        <p className="text-xs text-muted-foreground">{order.address || 'No address'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <p className="text-xs text-muted-foreground capitalize">{order.payment_method || 'cash'}</p>
                      <span className="text-xs text-muted-foreground ml-auto">{new Date(order.created_at).toLocaleDateString()}</span>
                    </div>

                    {/* Order items */}
                    {items.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Items ({items.length})</p>
                        <div className="space-y-2">
                          {items.map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-3 p-2.5 bg-card rounded-xl">
                              {item.image && (
                                <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-foreground truncate">{item.name || item.productId}</p>
                                <p className="text-[10px] text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.price || 0)}</p>
                              </div>
                              <span className="text-xs font-bold text-foreground flex-shrink-0">
                                {formatPrice((item.price || 0) * (item.quantity || 1))}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Total */}
                    <div className="flex justify-between items-center pt-2 border-t border-border/40">
                      <span className="text-sm font-bold text-foreground">Total</span>
                      <span className="text-base font-bold text-primary">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

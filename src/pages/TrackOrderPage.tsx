import { motion } from 'framer-motion';
import { useState } from 'react';
import { Search, Package, CheckCircle, Truck, MapPin, Clock } from 'lucide-react';
import { useOrders } from '@/hooks/useOrders';

const statusSteps = [
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: MapPin },
];

const statusIndex: Record<string, number> = { pending: -1, confirmed: 0, processing: 1, shipped: 2, delivered: 3, cancelled: -1 };

export default function TrackOrderPage() {
  const { data: orders = [] } = useOrders();
  const [trackingId, setTrackingId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any>(orders[0] || null);

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Track Your Order</h1>
          <p className="text-muted-foreground">Enter your order ID to check the latest status.</p>
        </div>

        {/* Search */}
        <div className="flex gap-3 mb-10">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              value={trackingId}
              onChange={e => setTrackingId(e.target.value)}
              placeholder="Enter Order ID (e.g., ORD-001)"
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button className="px-6 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
            Track
          </button>
        </div>

        {/* Recent orders */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent Orders</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {orders.map(order => (
              <button
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className={`shrink-0 px-4 py-3 rounded-2xl border text-left transition-colors ${
                  selectedOrder.id === order.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-secondary'
                }`}
              >
                <p className="text-sm font-semibold text-foreground">{order.id}</p>
                <p className="text-xs text-muted-foreground capitalize">{order.status}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Timeline */}
        {selectedOrder && (
          <motion.div
            key={selectedOrder.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-card rounded-3xl border border-border p-6"
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-semibold text-card-foreground">{selectedOrder.id}</h3>
                <p className="text-sm text-muted-foreground">
                  <Clock className="w-3 h-3 inline mr-1" />
                  {new Date(selectedOrder.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                selectedOrder.status === 'delivered' ? 'bg-success/10 text-success' :
                selectedOrder.status === 'shipped' ? 'bg-primary/10 text-primary' :
                selectedOrder.status === 'cancelled' ? 'bg-destructive/10 text-destructive' :
                'bg-warning/10 text-warning'
              }`}>
                {selectedOrder.status}
              </span>
            </div>

            {/* Steps */}
            <div className="space-y-6">
              {statusSteps.map((s, i) => {
                const currentIdx = statusIndex[selectedOrder.status];
                const done = i <= currentIdx;
                const active = i === currentIdx;
                return (
                  <div key={s.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        done ? 'gradient-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                      } ${active ? 'animate-pulse-glow' : ''}`}>
                        <s.icon className="w-5 h-5" />
                      </div>
                      {i < statusSteps.length - 1 && (
                        <div className={`w-0.5 h-8 mt-2 ${done ? 'bg-primary' : 'bg-border'}`} />
                      )}
                    </div>
                    <div className="pt-2">
                      <p className={`font-semibold ${done ? 'text-foreground' : 'text-muted-foreground'}`}>{s.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {done ? 'Completed' : 'Pending'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order items */}
            <div className="mt-8 pt-6 border-t border-border">
              <h4 className="text-sm font-semibold text-foreground mb-3">Items</h4>
              {selectedOrder.items.map(item => (
                <div key={item.product.id} className="flex items-center gap-3 py-2">
                  <img src={item.product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  <span className="text-sm text-foreground flex-1">{item.product.name}</span>
                  <span className="text-sm text-muted-foreground">x{item.quantity}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

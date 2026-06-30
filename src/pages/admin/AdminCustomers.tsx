import { motion } from 'framer-motion';
import { Users, Phone, MapPin, Search, Package } from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatPrice } from '@/store/currency';

interface CustomerProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  address: string | null;
  avatar_url: string | null;
  created_at: string;
}

const gradients = [
  'from-emerald-500 to-teal-600',
  'from-blue-500 to-indigo-600',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminCustomers() {
  const [search, setSearch] = useState('');

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as CustomerProfile[];
    },
  });

  // Fetch orders for stats
  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders-for-customers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('orders').select('user_id, total');
      if (error) throw error;
      return data || [];
    },
  });

  // Compute per-customer order stats
  const customerStats = (userId: string) => {
    const userOrders = orders.filter(o => o.user_id === userId);
    return {
      orderCount: userOrders.length,
      totalSpent: userOrders.reduce((s, o) => s + Number(o.total), 0),
    };
  };

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);

  const filtered = customers.filter(c => {
    const name = (c.full_name || '').toLowerCase();
    const phone = (c.phone || '').toLowerCase();
    const city = (c.city || '').toLowerCase();
    return name.includes(search.toLowerCase()) || phone.includes(search.toLowerCase()) || city.includes(search.toLowerCase());
  });

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 30) return `${days} days ago`;
    return `${Math.floor(days / 30)} months ago`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Customers</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{customers.length} registered customers</p>
        </div>
      </motion.div>

      <motion.div variants={item} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..."
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-card border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm" />
      </motion.div>

      {/* Stats */}
      <motion.div variants={item} className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">{customers.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Customers</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">{orders.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Orders</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">{formatPrice(totalRevenue)}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Revenue</p>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/60 bg-secondary/30">
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Customer</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">Phone</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">City</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Orders</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Spent</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden lg:table-cell">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => {
                  const stats = customerStats(c.user_id);
                  return (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-border/40 last:border-0 hover:bg-secondary/20 transition-colors"
                    >
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          {c.avatar_url ? (
                            <img src={c.avatar_url} alt="" className="w-9 h-9 rounded-xl object-cover" />
                          ) : (
                            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradients[i % gradients.length]} flex items-center justify-center text-white text-sm font-bold shadow-sm`}>
                              {(c.full_name || '?').charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-foreground">{c.full_name || 'No name'}</p>
                            <p className="text-[10px] text-muted-foreground">{c.phone || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-sm text-muted-foreground hidden md:table-cell">{c.phone || '—'}</td>
                      <td className="py-3.5 px-6 hidden md:table-cell">
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" /> {c.city || '—'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-sm font-bold text-foreground">{stats.orderCount}</td>
                      <td className="py-3.5 px-6 text-sm font-bold text-foreground">{formatPrice(stats.totalSpent)}</td>
                      <td className="py-3.5 px-6 text-xs text-muted-foreground hidden lg:table-cell">{timeAgo(c.created_at)}</td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <Users className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No customers yet</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

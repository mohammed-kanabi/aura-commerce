import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { Calendar, ShoppingCart, Users, Package, DollarSign } from 'lucide-react';
import { useAdminOrders } from '@/hooks/useOrders';
import { useProducts } from '@/hooks/useProducts';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatPrice } from '@/store/currency';

export default function AdminAnalytics() {
  const { data: orders = [] } = useAdminOrders();
  const { data: products = [] } = useProducts();
  const { data: customerCount = 0 } = useQuery({
    queryKey: ['analytics-customers'],
    queryFn: async () => {
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      return count || 0;
    },
  });

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);
  const completedOrders = orders.filter(o => o.status === 'delivered').length;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;

  // Build daily revenue data from real orders (last 30 days)
  const dailyData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    const dayStr = date.toISOString().split('T')[0];
    const dayOrders = orders.filter(o => o.created_at.startsWith(dayStr));
    return {
      day: date.getDate(),
      revenue: dayOrders.reduce((s, o) => s + Number(o.total), 0),
      orders: dayOrders.length,
    };
  });

  const stats = [
    { title: 'Total Revenue', value: formatPrice(totalRevenue), icon: DollarSign, gradient: 'from-emerald-500 to-teal-600' },
    { title: 'Total Orders', value: String(orders.length), icon: ShoppingCart, gradient: 'from-blue-500 to-indigo-600' },
    { title: 'Customers', value: String(customerCount), icon: Users, gradient: 'from-violet-500 to-purple-600' },
    { title: 'Products', value: String(products.length), icon: Package, gradient: 'from-amber-500 to-orange-600' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Performance overview</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-border/50 text-xs text-muted-foreground">
          <Calendar className="w-3.5 h-3.5" /> Last 30 days
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map(s => (
          <div key={s.title} className="bg-card rounded-2xl border border-border/50 p-4">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-3`}>
              <s.icon className="w-4 h-4 text-white" />
            </div>
            <p className="text-xl font-bold text-foreground">{s.value}</p>
            <p className="text-[11px] text-muted-foreground">{s.title}</p>
          </div>
        ))}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card rounded-2xl border border-border/50 p-4 text-center">
          <p className="text-lg font-bold text-success">{completedOrders}</p>
          <p className="text-[10px] text-muted-foreground">Delivered</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/50 p-4 text-center">
          <p className="text-lg font-bold text-warning">{pendingOrders}</p>
          <p className="text-[10px] text-muted-foreground">Pending</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/50 p-4 text-center">
          <p className="text-lg font-bold text-foreground">{orders.length > 0 ? formatPrice(Math.round(totalRevenue / orders.length)) : '0'}</p>
          <p className="text-[10px] text-muted-foreground">Avg Order</p>
        </div>
      </div>

      {/* Revenue chart */}
      <div className="bg-card rounded-2xl border border-border/50 p-5">
        <h3 className="text-sm font-bold text-foreground mb-1">Daily Revenue</h3>
        <p className="text-[11px] text-muted-foreground mb-4">Last 30 days</p>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.4} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.4} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }} />
              <Area type="monotone" dataKey="revenue" fill="url(#revGrad)" stroke="hsl(var(--primary))" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

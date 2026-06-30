import { motion } from 'framer-motion';
import { DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight, Package, Clock } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { useSiteSettings } from '@/store/siteSettings';
import { useAdminOrders } from '@/hooks/useOrders';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { formatPrice } from '@/store/currency';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminDashboard() {
  const { settings: site } = useSiteSettings();
  const { data: orders = [] } = useAdminOrders();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();

  // Fetch customer count
  const { data: customerCount = 0 } = useQuery({
    queryKey: ['admin-customer-count'],
    queryFn: async () => {
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      return count || 0;
    },
  });

  // Computed stats
  const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);
  const avgOrder = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;

  const stats = [
    { title: 'Total Revenue', value: formatPrice(totalRevenue), icon: DollarSign, gradient: 'from-emerald-500 to-teal-600' },
    { title: 'Orders', value: String(orders.length), icon: ShoppingBag, gradient: 'from-blue-500 to-indigo-600' },
    { title: 'Customers', value: String(customerCount), icon: Users, gradient: 'from-violet-500 to-purple-600' },
    { title: 'Avg. Order', value: formatPrice(avgOrder), icon: TrendingUp, gradient: 'from-amber-500 to-orange-600' },
  ];

  // Category distribution from products
  const categoryData = categories.map(cat => {
    const count = products.filter(p => p.category === cat.name).length;
    return { name: cat.name, value: count };
  }).filter(c => c.value > 0);

  const categoryColors = ['hsl(var(--primary))', 'hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--destructive))', 'hsl(var(--accent))', 'hsl(var(--muted-foreground))'];

  // Recent orders (last 5)
  const recentOrders = orders.slice(0, 5);

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Welcome Banner */}
      <motion.div variants={item} className="relative overflow-hidden rounded-3xl gradient-primary p-6 md:p-8">
        <div className="relative z-10">
          <p className="text-primary-foreground/70 text-sm font-medium mb-1">Welcome back 👋</p>
          <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-2">{site.siteName} Dashboard</h1>
          <p className="text-primary-foreground/60 text-sm max-w-md">
            {pendingOrders > 0
              ? <>You have <span className="text-primary-foreground font-semibold">{pendingOrders} pending orders</span> to process.</>
              : 'All caught up! No pending orders.'}
          </p>
        </div>
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-primary-foreground/10 blur-2xl" />
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <motion.div key={s.title} variants={item}
            className="bg-card rounded-2xl border border-border/60 p-5 hover:shadow-lg transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-foreground tracking-tight">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Products overview */}
        <motion.div variants={item} className="lg:col-span-3 bg-card rounded-2xl border border-border/60 p-6">
          <h3 className="font-bold text-foreground mb-1">Store Overview</h3>
          <p className="text-xs text-muted-foreground mb-6">Products: {products.length} | Categories: {categories.length} | Orders: {orders.length}</p>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-primary/5 text-center">
              <p className="text-2xl font-bold text-primary">{products.filter(p => p.status === 'active').length}</p>
              <p className="text-[11px] text-muted-foreground mt-1">Active Products</p>
            </div>
            <div className="p-4 rounded-xl bg-warning/5 text-center">
              <p className="text-2xl font-bold text-warning">{products.filter(p => p.stock < 10).length}</p>
              <p className="text-[11px] text-muted-foreground mt-1">Low Stock</p>
            </div>
            <div className="p-4 rounded-xl bg-success/5 text-center">
              <p className="text-2xl font-bold text-success">{orders.filter(o => o.status === 'delivered').length}</p>
              <p className="text-[11px] text-muted-foreground mt-1">Delivered</p>
            </div>
          </div>
        </motion.div>

        {/* Pie Chart - categories */}
        <motion.div variants={item} className="lg:col-span-2 bg-card rounded-2xl border border-border/60 p-6">
          <h3 className="font-bold text-foreground mb-1">Products by Category</h3>
          <p className="text-xs text-muted-foreground mb-4">Distribution</p>
          {categoryData.length > 0 ? (
            <>
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value" strokeWidth={0}>
                      {categoryData.map((_, i) => <Cell key={i} fill={categoryColors[i % categoryColors.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {categoryData.slice(0, 5).map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: categoryColors[i % categoryColors.length] }} />
                      <span className="text-xs text-muted-foreground">{c.name}</span>
                    </div>
                    <span className="text-xs font-bold text-foreground">{c.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[160px] flex items-center justify-center">
              <p className="text-xs text-muted-foreground">No products yet</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h3 className="font-bold text-foreground">Recent Orders</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Latest customer orders</p>
          </div>
        </div>
        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-y border-border/60 bg-secondary/30">
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Order</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Phone</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">Time</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Total</th>
                  <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/20 transition-colors">
                    <td className="py-3.5 px-6">
                      <span className="text-sm font-bold text-foreground">{o.id.slice(0, 8)}</span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="text-sm text-foreground">{o.phone || '—'}</span>
                    </td>
                    <td className="py-3.5 px-6 hidden md:table-cell">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {timeAgo(o.created_at)}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="text-sm font-bold text-foreground">{formatPrice(Number(o.total))}</span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide ${
                        o.status === 'delivered' ? 'bg-success/10 text-success' :
                        o.status === 'shipped' ? 'bg-primary/10 text-primary' :
                        o.status === 'pending' ? 'bg-warning/10 text-warning' :
                        'bg-secondary text-muted-foreground'
                      }`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <Package className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No orders yet</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

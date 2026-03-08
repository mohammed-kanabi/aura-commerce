import { motion } from 'framer-motion';
import { DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight, ArrowDownRight, Package, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { useSiteSettings } from '@/store/siteSettings';

const stats = [
  { title: 'Total Revenue', value: '$12,840', change: '+15.3%', up: true, icon: DollarSign, gradient: 'from-emerald-500 to-teal-600' },
  { title: 'Orders', value: '284', change: '+9.7%', up: true, icon: ShoppingBag, gradient: 'from-blue-500 to-indigo-600' },
  { title: 'Customers', value: '892', change: '+21.5%', up: true, icon: Users, gradient: 'from-violet-500 to-purple-600' },
  { title: 'Avg. Order', value: '$45.21', change: '-2.1%', up: false, icon: TrendingUp, gradient: 'from-amber-500 to-orange-600' },
];

const monthlyData = [
  { month: 'Jan', revenue: 1800, orders: 38 },
  { month: 'Feb', revenue: 2100, orders: 42 },
  { month: 'Mar', revenue: 1950, orders: 40 },
  { month: 'Apr', revenue: 2600, orders: 52 },
  { month: 'May', revenue: 2900, orders: 58 },
  { month: 'Jun', revenue: 3200, orders: 64 },
  { month: 'Jul', revenue: 3100, orders: 62 },
];

const categoryData = [
  { name: 'Fruits', value: 28, color: 'hsl(var(--primary))' },
  { name: 'Vegetables', value: 24, color: 'hsl(var(--success))' },
  { name: 'Dairy', value: 18, color: 'hsl(var(--warning))' },
  { name: 'Meat', value: 16, color: 'hsl(var(--destructive))' },
  { name: 'Bakery', value: 8, color: 'hsl(var(--accent))' },
  { name: 'Pantry', value: 6, color: 'hsl(var(--muted-foreground))' },
];

const recentOrders = [
  { id: 'ORD-284', customer: 'Sarah Johnson', total: '$42.97', status: 'shipped', time: '2 min ago' },
  { id: 'ORD-283', customer: 'Mike Chen', total: '$28.49', status: 'processing', time: '15 min ago' },
  { id: 'ORD-282', customer: 'Emily Davis', total: '$67.46', status: 'delivered', time: '1 hr ago' },
  { id: 'ORD-281', customer: 'James Wilson', total: '$15.98', status: 'pending', time: '2 hrs ago' },
  { id: 'ORD-280', customer: 'Lisa Brown', total: '$34.97', status: 'delivered', time: '3 hrs ago' },
];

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

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Welcome Banner */}
      <motion.div variants={item} className="relative overflow-hidden rounded-3xl gradient-primary p-6 md:p-8">
        <div className="relative z-10">
          <p className="text-primary-foreground/70 text-sm font-medium mb-1">Welcome back 👋</p>
          <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-2">{site.siteName} Dashboard</h1>
          <p className="text-primary-foreground/60 text-sm max-w-md">
            Here's what's happening with your store today. You have <span className="text-primary-foreground font-semibold">12 new orders</span> to process.
          </p>
        </div>
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-primary-foreground/10 blur-2xl" />
        <div className="absolute -bottom-16 -right-8 w-40 h-40 rounded-full bg-primary-foreground/5 blur-xl" />
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.title} variants={item}
            className="group relative bg-card rounded-2xl border border-border/60 p-5 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-lg ${
                s.up ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
              }`}>
                {s.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {s.change}
              </span>
            </div>
            <p className="text-2xl font-extrabold text-foreground tracking-tight">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Revenue Chart */}
        <motion.div variants={item} className="lg:col-span-3 bg-card rounded-2xl border border-border/60 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-foreground">Revenue Overview</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Monthly revenue for 2024</p>
            </div>
            <div className="flex gap-1 bg-secondary/60 rounded-lg p-0.5">
              <button className="px-3 py-1.5 rounded-md text-xs font-medium bg-card text-foreground shadow-sm">Monthly</button>
              <button className="px-3 py-1.5 rounded-md text-xs font-medium text-muted-foreground">Weekly</button>
            </div>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid hsl(var(--border))',
                    backgroundColor: 'hsl(var(--card))',
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)',
                  }}
                />
                <Area type="monotone" dataKey="revenue" fill="url(#revenueGradient)" stroke="hsl(var(--primary))" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Pie Chart */}
        <motion.div variants={item} className="lg:col-span-2 bg-card rounded-2xl border border-border/60 p-6">
          <h3 className="font-bold text-foreground mb-1">Sales by Category</h3>
          <p className="text-xs text-muted-foreground mb-4">Product distribution</p>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value" strokeWidth={0}>
                  {categoryData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2.5 mt-2">
            {categoryData.map(c => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                  <span className="text-xs text-muted-foreground">{c.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${c.value}%`, background: c.color }} />
                  </div>
                  <span className="text-xs font-bold text-foreground w-8 text-right">{c.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h3 className="font-bold text-foreground">Recent Orders</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Latest customer orders</p>
          </div>
          <button className="text-xs font-semibold text-primary hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-y border-border/60 bg-secondary/30">
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Order</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">Time</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Total</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o, i) => (
                <tr key={o.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/20 transition-colors">
                  <td className="py-3.5 px-6">
                    <span className="text-sm font-bold text-foreground">{o.id}</span>
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-xs font-bold text-foreground">
                        {o.customer.charAt(0)}
                      </div>
                      <span className="text-sm text-foreground">{o.customer}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 hidden md:table-cell">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {o.time}
                    </span>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="text-sm font-bold text-foreground">{o.total}</span>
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
      </motion.div>
    </motion.div>
  );
}

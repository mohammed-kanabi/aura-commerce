import { motion } from 'framer-motion';
import { DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const stats = [
  { title: 'Revenue', value: '$48,290', change: '+12.5%', icon: DollarSign, color: 'text-primary' },
  { title: 'Orders', value: '384', change: '+8.2%', icon: ShoppingBag, color: 'text-success' },
  { title: 'Customers', value: '1,429', change: '+24.1%', icon: Users, color: 'text-warning' },
  { title: 'Avg. Order', value: '$125.75', change: '+3.8%', icon: TrendingUp, color: 'text-primary' },
];

const monthlyData = [
  { month: 'Jan', revenue: 4200, orders: 42 },
  { month: 'Feb', revenue: 5100, orders: 48 },
  { month: 'Mar', revenue: 4800, orders: 45 },
  { month: 'Apr', revenue: 6200, orders: 58 },
  { month: 'May', revenue: 7100, orders: 65 },
  { month: 'Jun', revenue: 8400, orders: 72 },
  { month: 'Jul', revenue: 7800, orders: 68 },
];

const categoryData = [
  { name: 'Laptops', value: 35, color: 'hsl(221, 83%, 53%)' },
  { name: 'Phones', value: 28, color: 'hsl(250, 83%, 60%)' },
  { name: 'Audio', value: 20, color: 'hsl(142, 76%, 36%)' },
  { name: 'Wearables', value: 10, color: 'hsl(38, 92%, 50%)' },
  { name: 'Other', value: 7, color: 'hsl(215, 16%, 47%)' },
];

const recentOrders = [
  { id: 'ORD-384', customer: 'Alex Johnson', total: '$2,499', status: 'shipped' },
  { id: 'ORD-383', customer: 'Sarah Miller', total: '$349', status: 'processing' },
  { id: 'ORD-382', customer: 'Mike Chen', total: '$1,199', status: 'delivered' },
  { id: 'ORD-381', customer: 'Emily Davis', total: '$799', status: 'pending' },
  { id: 'ORD-380', customer: 'James Wilson', total: '$69', status: 'delivered' },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your store performance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border border-border p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-xl bg-secondary`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <span className="text-xs font-semibold text-success flex items-center gap-0.5">
                {s.change} <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6">
          <h3 className="font-semibold text-card-foreground mb-4">Revenue & Orders</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215, 16%, 47%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 16%, 47%)" />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214, 32%, 91%)', background: 'hsl(0, 0%, 100%)' }}
                />
                <Bar dataKey="revenue" fill="hsl(221, 83%, 53%)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6">
          <h3 className="font-semibold text-card-foreground mb-4">Sales by Category</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214, 32%, 91%)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {categoryData.map(c => (
              <div key={c.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: c.color }} />
                  <span className="text-muted-foreground">{c.name}</span>
                </div>
                <span className="font-medium text-foreground">{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Recent Orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Order</th>
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Total</th>
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id} className="border-b border-border last:border-0">
                  <td className="py-3 text-sm font-medium text-foreground">{o.id}</td>
                  <td className="py-3 text-sm text-foreground">{o.customer}</td>
                  <td className="py-3 text-sm font-semibold text-foreground">{o.total}</td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      o.status === 'delivered' ? 'bg-success/10 text-success' :
                      o.status === 'shipped' ? 'bg-primary/10 text-primary' :
                      o.status === 'pending' ? 'bg-warning/10 text-warning' :
                      'bg-secondary text-secondary-foreground'
                    }`}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

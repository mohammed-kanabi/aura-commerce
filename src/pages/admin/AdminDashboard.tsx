import { motion } from 'framer-motion';
import { DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const stats = [
  { title: 'Revenue', value: '$12,840', change: '+15.3%', icon: DollarSign, color: 'text-primary' },
  { title: 'Orders', value: '284', change: '+9.7%', icon: ShoppingBag, color: 'text-success' },
  { title: 'Customers', value: '892', change: '+21.5%', icon: Users, color: 'text-warning' },
  { title: 'Avg. Order', value: '$45.21', change: '+4.2%', icon: TrendingUp, color: 'text-primary' },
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
  { name: 'Fruits', value: 28, color: 'hsl(142, 60%, 38%)' },
  { name: 'Vegetables', value: 24, color: 'hsl(80, 60%, 42%)' },
  { name: 'Dairy & Eggs', value: 18, color: 'hsl(34, 90%, 55%)' },
  { name: 'Meat & Fish', value: 16, color: 'hsl(0, 70%, 55%)' },
  { name: 'Bakery', value: 8, color: 'hsl(30, 70%, 50%)' },
  { name: 'Pantry', value: 6, color: 'hsl(150, 10%, 45%)' },
];

const recentOrders = [
  { id: 'ORD-284', customer: 'Sarah Johnson', total: '$42.97', status: 'shipped' },
  { id: 'ORD-283', customer: 'Mike Chen', total: '$28.49', status: 'processing' },
  { id: 'ORD-282', customer: 'Emily Davis', total: '$67.46', status: 'delivered' },
  { id: 'ORD-281', customer: 'James Wilson', total: '$15.98', status: 'pending' },
  { id: 'ORD-280', customer: 'Lisa Brown', total: '$34.97', status: 'delivered' },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your market performance.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border border-border p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-secondary"><s.icon className={`w-5 h-5 ${s.color}`} /></div>
              <span className="text-xs font-semibold text-success flex items-center gap-0.5">{s.change} <ArrowUpRight className="w-3 h-3" /></span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.title}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6">
          <h3 className="font-semibold text-card-foreground mb-4">Revenue & Orders</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(80, 20%, 88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(80, 20%, 88%)' }} />
                <Bar dataKey="revenue" fill="hsl(142, 60%, 38%)" radius={[8, 8, 0, 0]} />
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
                  {categoryData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px' }} />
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

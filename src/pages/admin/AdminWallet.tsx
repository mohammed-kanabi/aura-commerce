import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { DollarSign, TrendingUp, Clock, XCircle, ArrowUpRight, ArrowDownRight, Wallet, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { motion } from 'framer-motion';

interface Order {
  id: string;
  total: number;
  status: string;
  created_at: string;
  phone: string;
}

export default function AdminWallet() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const { data } = await supabase.from('orders').select('id, total, status, created_at, phone');
      setOrders((data as Order[]) || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);
  const completed = orders.filter(o => o.status === 'delivered' || o.status === 'completed');
  const completedRevenue = completed.reduce((s, o) => s + Number(o.total), 0);
  const pending = orders.filter(o => o.status === 'pending' || o.status === 'processing');
  const pendingRevenue = pending.reduce((s, o) => s + Number(o.total), 0);
  const cancelled = orders.filter(o => o.status === 'cancelled');
  const cancelledRevenue = cancelled.reduce((s, o) => s + Number(o.total), 0);

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const month = subMonths(new Date(), 5 - i);
    const start = startOfMonth(month);
    const end = endOfMonth(month);
    const monthOrders = orders.filter(o => {
      const d = new Date(o.created_at);
      return d >= start && d <= end;
    });
    return {
      month: format(month, 'MMM'),
      revenue: monthOrders.reduce((s, o) => s + Number(o.total), 0),
      orders: monthOrders.length,
    };
  });

  const fmt = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const stats = [
    { label: 'Total Revenue', value: fmt(totalRevenue), icon: DollarSign, count: orders.length, gradient: 'gradient-primary' },
    { label: 'Completed', value: fmt(completedRevenue), icon: TrendingUp, count: completed.length, gradient: 'bg-primary/15' },
    { label: 'Pending', value: fmt(pendingRevenue), icon: Clock, count: pending.length, gradient: 'bg-accent/15' },
    { label: 'Cancelled', value: fmt(cancelledRevenue), icon: XCircle, count: cancelled.length, gradient: 'bg-destructive/15' },
  ];

  const getStatusStyle = (status: string) => {
    if (status === 'delivered' || status === 'completed') return { bg: 'bg-primary/10', text: 'text-primary', label: 'Completed' };
    if (status === 'cancelled') return { bg: 'bg-destructive/10', text: 'text-destructive', label: 'Cancelled' };
    return { bg: 'bg-accent/10', text: 'text-accent', label: 'Pending' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="relative overflow-hidden border-0 shadow-xl">
          <div className="absolute inset-0 gradient-primary opacity-90" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOCAxOC04LjA1OSAxOC0xOC04LjA1OS0xOC0xOC0xOHoiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA4KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9nPjwvc3ZnPg==')] opacity-30" />
          <CardContent className="relative z-10 p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Wallet className="w-5 h-5 text-primary-foreground/70" />
                  <span className="text-sm font-medium text-primary-foreground/70">Total Balance</span>
                </div>
                <p className="text-3xl md:text-4xl font-extrabold text-primary-foreground tracking-tight">
                  {fmt(totalRevenue)}
                </p>
                <p className="text-sm text-primary-foreground/60 mt-1">
                  From {orders.length} total orders
                </p>
              </div>
              <div className="hidden md:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-primary-foreground/50">This month</p>
                  <p className="text-lg font-bold text-primary-foreground">
                    {fmt(monthlyData[5]?.revenue || 0)}
                  </p>
                </div>
                <div className="w-px h-10 bg-primary-foreground/20" />
                <div className="text-right">
                  <p className="text-xs text-primary-foreground/50">Orders</p>
                  <p className="text-lg font-bold text-primary-foreground">
                    {monthlyData[5]?.orders || 0}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        {stats.slice(1).map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 + i * 0.05 }}
          >
            <Card className="border-border/50 hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-4">
                <div className={`inline-flex p-2 rounded-xl ${s.gradient} mb-3`}>
                  <s.icon className={`w-4 h-4 ${i === 0 ? 'text-primary' : i === 1 ? 'text-accent' : 'text-destructive'}`} />
                </div>
                <p className="text-xl font-bold text-foreground">{s.value}</p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-[11px] text-muted-foreground">{s.label}</p>
                  <span className="text-[10px] font-medium text-muted-foreground bg-secondary/80 px-1.5 py-0.5 rounded-full">
                    {s.count}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Chart */}
        <motion.div
          className="lg:col-span-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border-border/50 h-full">
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Revenue Overview</CardTitle>
                <p className="text-[11px] text-muted-foreground mt-0.5">Last 6 months</p>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Activity className="w-3.5 h-3.5 text-primary" />
                <span>Live</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 12,
                        fontSize: 12,
                        boxShadow: '0 8px 32px -8px hsl(var(--foreground) / 0.1)',
                      }}
                      formatter={(value: number) => [fmt(value), 'Revenue']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2.5}
                      fill="url(#revenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Card className="border-border/50 h-full">
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold">Recent Transactions</CardTitle>
              <span className="text-[10px] font-medium text-muted-foreground bg-secondary/80 px-2 py-0.5 rounded-full">
                {orders.length} total
              </span>
            </CardHeader>
            <CardContent className="space-y-0.5 max-h-[290px] overflow-y-auto scrollbar-none">
              {orders.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <Wallet className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-xs">No transactions yet</p>
                </div>
              )}
              {orders.slice(0, 20).map((o, i) => {
                const style = getStatusStyle(o.status);
                return (
                  <motion.div
                    key={o.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.02 }}
                    className="flex items-center justify-between py-2.5 px-2 rounded-xl hover:bg-secondary/50 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-1.5 rounded-lg ${style.bg}`}>
                        {o.status === 'delivered' || o.status === 'completed' ? (
                          <ArrowUpRight className={`w-3.5 h-3.5 ${style.text}`} />
                        ) : o.status === 'cancelled' ? (
                          <ArrowDownRight className={`w-3.5 h-3.5 ${style.text}`} />
                        ) : (
                          <Clock className={`w-3.5 h-3.5 ${style.text}`} />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-foreground">{o.phone || 'Order'}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {format(new Date(o.created_at), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-foreground">{fmt(Number(o.total))}</span>
                      <p className={`text-[9px] font-medium ${style.text}`}>{style.label}</p>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

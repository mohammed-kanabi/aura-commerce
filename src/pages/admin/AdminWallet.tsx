import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { DollarSign, TrendingUp, Clock, XCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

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

  // Monthly chart data (last 6 months)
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
    { label: 'Total Revenue', value: fmt(totalRevenue), icon: DollarSign, count: orders.length, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Completed', value: fmt(completedRevenue), icon: TrendingUp, count: completed.length, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Pending', value: fmt(pendingRevenue), icon: Clock, count: pending.length, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { label: 'Cancelled', value: fmt(cancelledRevenue), icon: XCircle, count: cancelled.length, color: 'text-destructive', bg: 'bg-destructive/10' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-xl ${s.bg}`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <span className="text-[11px] text-muted-foreground">{s.count} orders</span>
              </div>
              <p className="text-lg font-bold text-foreground">{s.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Chart */}
        <Card className="lg:col-span-3 border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/40" />
                  <XAxis dataKey="month" className="text-[11px]" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis className="text-[11px]" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
                    formatter={(value: number) => [fmt(value), 'Revenue']}
                  />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="lg:col-span-2 border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[280px] overflow-y-auto">
            {orders.slice(0, 15).map(o => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded-lg ${o.status === 'delivered' || o.status === 'completed' ? 'bg-green-500/10' : o.status === 'cancelled' ? 'bg-destructive/10' : 'bg-yellow-500/10'}`}>
                    {o.status === 'delivered' || o.status === 'completed' ? (
                      <ArrowUpRight className="w-3 h-3 text-green-500" />
                    ) : o.status === 'cancelled' ? (
                      <ArrowDownRight className="w-3 h-3 text-destructive" />
                    ) : (
                      <Clock className="w-3 h-3 text-yellow-500" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">{o.phone || 'Order'}</p>
                    <p className="text-[10px] text-muted-foreground">{format(new Date(o.created_at), 'MMM dd, yyyy')}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-foreground">{fmt(Number(o.total))}</span>
              </div>
            ))}
            {orders.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No transactions yet</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';

const dailyData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  revenue: Math.floor(Math.random() * 800) + 200,
  orders: Math.floor(Math.random() * 15) + 5,
  visitors: Math.floor(Math.random() * 300) + 50,
}));

const weeklyGrowth = [
  { week: 'W1', users: 80, returning: 30 },
  { week: 'W2', users: 120, returning: 48 },
  { week: 'W3', users: 150, returning: 65 },
  { week: 'W4', users: 200, returning: 90 },
  { week: 'W5', users: 240, returning: 112 },
  { week: 'W6', users: 280, returning: 140 },
];

const metrics = [
  { label: 'Conversion Rate', value: '5.2%', change: '+0.8%', up: true },
  { label: 'Avg Session', value: '3m 15s', change: '+18s', up: true },
  { label: 'Bounce Rate', value: '28%', change: '-3.1%', up: false },
  { label: 'Cart Abandon', value: '14%', change: '-2.8%', up: false },
];

export default function AdminAnalytics() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">Detailed market performance insights.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-card border border-border text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" /> Last 30 days
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border border-border p-5">
            <p className="text-sm text-muted-foreground mb-1">{m.label}</p>
            <p className="text-2xl font-bold text-foreground">{m.value}</p>
            <span className={`text-xs font-semibold flex items-center gap-0.5 mt-1 ${m.up ? 'text-success' : 'text-destructive'}`}>
              {m.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{m.change}
            </span>
          </motion.div>
        ))}
      </div>

      <div className="bg-card rounded-2xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Daily Revenue</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(80, 20%, 88%)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(80, 20%, 88%)' }} />
              <Area type="monotone" dataKey="revenue" fill="hsl(142, 60%, 38%, 0.1)" stroke="hsl(142, 60%, 38%)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Customer Growth</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(80, 20%, 88%)" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(80, 20%, 88%)' }} />
              <Line type="monotone" dataKey="users" stroke="hsl(142, 60%, 38%)" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="returning" stroke="hsl(34, 90%, 55%)" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

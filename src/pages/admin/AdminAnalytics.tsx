import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';

const dailyData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  revenue: Math.floor(Math.random() * 3000) + 500,
  orders: Math.floor(Math.random() * 20) + 5,
  visitors: Math.floor(Math.random() * 500) + 100,
}));

const weeklyGrowth = [
  { week: 'W1', users: 120, returning: 45 },
  { week: 'W2', users: 180, returning: 67 },
  { week: 'W3', users: 210, returning: 89 },
  { week: 'W4', users: 290, returning: 120 },
  { week: 'W5', users: 340, returning: 156 },
  { week: 'W6', users: 380, returning: 190 },
];

const metrics = [
  { label: 'Conversion Rate', value: '3.8%', change: '+0.5%', up: true },
  { label: 'Avg Session', value: '4m 32s', change: '+12s', up: true },
  { label: 'Bounce Rate', value: '32%', change: '-2.1%', up: false },
  { label: 'Cart Abandon', value: '18%', change: '-3.4%', up: false },
];

export default function AdminAnalytics() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">Detailed performance insights.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-card border border-border text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" /> Last 30 days
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border border-border p-5"
          >
            <p className="text-sm text-muted-foreground mb-1">{m.label}</p>
            <p className="text-2xl font-bold text-foreground">{m.value}</p>
            <span className={`text-xs font-semibold flex items-center gap-0.5 mt-1 ${m.up ? 'text-success' : 'text-destructive'}`}>
              {m.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {m.change}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Daily Revenue</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(215, 16%, 47%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 16%, 47%)" />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214, 32%, 91%)' }} />
              <Area type="monotone" dataKey="revenue" fill="hsl(221, 83%, 53%, 0.1)" stroke="hsl(221, 83%, 53%)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User Growth */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Customer Growth</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="hsl(215, 16%, 47%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 16%, 47%)" />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214, 32%, 91%)' }} />
              <Line type="monotone" dataKey="users" stroke="hsl(221, 83%, 53%)" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="returning" stroke="hsl(142, 76%, 36%)" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Calendar, ArrowUpRight, ArrowDownRight, Eye, MousePointer, ShoppingCart, RotateCcw } from 'lucide-react';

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
  { label: 'Conversion Rate', value: '5.2%', change: '+0.8%', up: true, icon: ShoppingCart, gradient: 'from-emerald-500 to-teal-600' },
  { label: 'Avg Session', value: '3m 15s', change: '+18s', up: true, icon: Eye, gradient: 'from-blue-500 to-indigo-600' },
  { label: 'Bounce Rate', value: '28%', change: '-3.1%', up: false, icon: RotateCcw, gradient: 'from-rose-500 to-pink-600' },
  { label: 'Cart Abandon', value: '14%', change: '-2.8%', up: false, icon: MousePointer, gradient: 'from-amber-500 to-orange-600' },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminAnalytics() {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Detailed market performance insights</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border/60 text-sm text-muted-foreground shadow-sm">
          <Calendar className="w-4 h-4" /> Last 30 days
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <motion.div key={m.label} variants={item}
            className="bg-card rounded-2xl border border-border/60 p-5 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${m.gradient} shadow-lg`}>
                <m.icon className="w-5 h-5 text-white" />
              </div>
              <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-lg ${
                m.up ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
              }`}>
                {m.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {m.change}
              </span>
            </div>
            <p className="text-2xl font-extrabold text-foreground tracking-tight">{m.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{m.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-foreground">Daily Revenue</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Revenue trend over the last 30 days</p>
          </div>
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="dailyRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="revenue" fill="url(#dailyRevGrad)" stroke="hsl(var(--primary))" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-foreground">Customer Growth</h3>
            <p className="text-xs text-muted-foreground mt-0.5">New vs returning customers</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-primary" />
              New Users
            </span>
            <span className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-accent" />
              Returning
            </span>
          </div>
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }} />
              <Line type="monotone" dataKey="users" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(var(--card))', strokeWidth: 2.5 }} />
              <Line type="monotone" dataKey="returning" stroke="hsl(var(--accent))" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(var(--card))', strokeWidth: 2.5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  );
}

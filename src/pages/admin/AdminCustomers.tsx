import { motion } from 'framer-motion';
import { Users, Mail, Phone, MapPin, Search, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

const customers = [
  { id: 1, name: 'Sarah Johnson', phone: '+1 555-0123', email: 'sarah@email.com', city: 'Portland', orders: 12, spent: '$342.50', lastOrder: '2 days ago' },
  { id: 2, name: 'Mike Chen', phone: '+1 555-0456', email: 'mike@email.com', city: 'Austin', orders: 8, spent: '$198.20', lastOrder: '1 week ago' },
  { id: 3, name: 'Emily Davis', phone: '+1 555-0789', email: 'emily@email.com', city: 'Seattle', orders: 15, spent: '$456.80', lastOrder: '3 days ago' },
  { id: 4, name: 'James Wilson', phone: '+1 555-0321', email: 'james@email.com', city: 'Denver', orders: 5, spent: '$89.90', lastOrder: '2 weeks ago' },
  { id: 5, name: 'Lisa Brown', phone: '+1 555-0654', email: 'lisa@email.com', city: 'Phoenix', orders: 20, spent: '$612.30', lastOrder: 'Yesterday' },
];

const gradients = [
  'from-emerald-500 to-teal-600',
  'from-blue-500 to-indigo-600',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Customers</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{customers.length} registered customers</p>
        </div>
      </motion.div>

      <motion.div variants={item} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..."
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-card border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm" />
      </motion.div>

      {/* Stats */}
      <motion.div variants={item} className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">{customers.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Customers</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">{customers.reduce((s, c) => s + c.orders, 0)}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Orders</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">$1,699</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Revenue</p>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/60 bg-secondary/30">
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">Phone</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden md:table-cell">City</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Orders</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Spent</th>
                <th className="text-left py-3 px-6 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hidden lg:table-cell">Last Order</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-border/40 last:border-0 hover:bg-secondary/20 transition-colors"
                >
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradients[i % gradients.length]} flex items-center justify-center text-white text-sm font-bold shadow-sm`}>
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{c.name}</p>
                        <p className="text-[11px] text-muted-foreground">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 text-sm text-muted-foreground hidden md:table-cell">{c.phone}</td>
                  <td className="py-3.5 px-6 hidden md:table-cell">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" /> {c.city}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-sm font-bold text-foreground">{c.orders}</td>
                  <td className="py-3.5 px-6 text-sm font-bold text-foreground">{c.spent}</td>
                  <td className="py-3.5 px-6 text-xs text-muted-foreground hidden lg:table-cell">{c.lastOrder}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}

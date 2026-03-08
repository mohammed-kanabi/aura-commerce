import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Clock, CheckCircle, Eye, X, Package } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const initialRequests = [
  { id: 1, customer: 'Sarah J.', phone: '+1 555-0123', items: 3, date: '2024-03-08', status: 'new', summary: 'Dragon Fruit, Truffle Oil, Saffron', details: 'Looking for imported Dragon Fruit (3 pcs), Italian Truffle Oil (250ml), and Iranian Saffron (5g). Need by next Friday for a dinner party.' },
  { id: 2, customer: 'Mike C.', phone: '+1 555-0456', items: 1, date: '2024-03-07', status: 'reviewed', summary: 'Wagyu Beef A5 (5 lbs)', details: 'Need authentic Japanese A5 Wagyu beef, preferably from Miyazaki prefecture. Budget up to $150/lb.' },
  { id: 3, customer: 'Emily D.', phone: '+1 555-0789', items: 2, date: '2024-03-06', status: 'sourcing', summary: 'Fresh Lychee, Jackfruit', details: 'Fresh lychee (2 lbs) and whole jackfruit. Prefer Thai varieties if available.' },
  { id: 4, customer: 'James W.', phone: '+1 555-0321', items: 1, date: '2024-03-05', status: 'completed', summary: 'Organic Matcha Powder (bulk 1kg)', details: 'Ceremonial grade organic matcha powder, 1kg bulk pack. Japanese origin preferred.' },
];

const statusConfig: Record<string, { label: string; color: string; gradient: string }> = {
  new: { label: 'New', color: 'bg-primary/10 text-primary', gradient: 'from-emerald-500 to-teal-600' },
  reviewed: { label: 'Reviewed', color: 'bg-warning/10 text-warning', gradient: 'from-amber-500 to-orange-600' },
  sourcing: { label: 'Sourcing', color: 'bg-accent/10 text-accent', gradient: 'from-blue-500 to-indigo-600' },
  completed: { label: 'Completed', color: 'bg-success/10 text-success', gradient: 'from-emerald-500 to-green-600' },
};

const statusOptions = ['new', 'reviewed', 'sourcing', 'completed'];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminCustomRequests() {
  const [requests, setRequests] = useState(initialRequests);
  const [viewingId, setViewingId] = useState<number | null>(null);
  const viewing = requests.find(r => r.id === viewingId);

  const updateStatus = (id: number, status: string) => {
    setRequests(requests.map(r => r.id === id ? { ...r, status } : r));
    toast.success(`Status updated to ${status}`);
  };

  const statCounts = {
    total: requests.length,
    new: requests.filter(r => r.status === 'new').length,
    sourcing: requests.filter(r => r.status === 'sourcing').length,
    completed: requests.filter(r => r.status === 'completed').length,
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Custom Requests</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Special order requests from customers</p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: statCounts.total, gradient: 'from-violet-500 to-purple-600', icon: Package },
          { label: 'New', value: statCounts.new, gradient: 'from-emerald-500 to-teal-600', icon: MessageSquare },
          { label: 'Sourcing', value: statCounts.sourcing, gradient: 'from-blue-500 to-indigo-600', icon: Clock },
          { label: 'Completed', value: statCounts.completed, gradient: 'from-amber-500 to-orange-600', icon: CheckCircle },
        ].map(s => (
          <div key={s.label} className="bg-card rounded-2xl border border-border/60 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg`}>
                <s.icon className="w-4 h-4 text-white" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </motion.div>

      <div className="space-y-3">
        {requests.map((r, i) => (
          <motion.div key={r.id} variants={item}
            className="bg-card rounded-2xl border border-border/60 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <div className={`p-2 rounded-xl bg-gradient-to-br ${statusConfig[r.status]?.gradient || 'from-gray-400 to-gray-500'} shadow-sm mt-0.5`}>
                  <MessageSquare className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1.5">
                    <h3 className="font-bold text-foreground text-sm">{r.customer}</h3>
                    <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold uppercase tracking-wide ${statusConfig[r.status]?.color}`}>
                      {statusConfig[r.status]?.label}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1.5">{r.summary}</p>
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Package className="w-3 h-3" /> {r.items} items</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {r.date}</span>
                    <span>{r.phone}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)}
                  className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-secondary border-none text-foreground cursor-pointer focus:outline-none">
                  {statusOptions.map(s => <option key={s} value={s}>{statusConfig[s]?.label}</option>)}
                </select>
                <button onClick={() => setViewingId(r.id)} className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground">
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {viewing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-md"
            onClick={() => setViewingId(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-2xl border border-border/60 p-6 w-full max-w-lg shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-foreground">Request Details</h2>
                <button onClick={() => setViewingId(null)} className="p-2 rounded-lg hover:bg-secondary"><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-foreground text-lg">{viewing.customer}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{viewing.phone} • {viewing.date}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide ${statusConfig[viewing.status]?.color}`}>
                    {statusConfig[viewing.status]?.label}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-secondary/30 border border-border/40">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Items Requested ({viewing.items})</p>
                  <p className="text-sm text-foreground font-medium">{viewing.summary}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Details</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{viewing.details}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Update Status</label>
                  <select value={viewing.status} onChange={e => updateStatus(viewing.id, e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                    {statusOptions.map(s => <option key={s} value={s}>{statusConfig[s]?.label}</option>)}
                  </select>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

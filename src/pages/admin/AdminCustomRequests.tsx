import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Clock, CheckCircle, Eye, X, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const initialRequests = [
  { id: 1, customer: 'Sarah J.', phone: '+1 555-0123', items: 3, date: '2024-03-08', status: 'new', summary: 'Dragon Fruit, Truffle Oil, Saffron', details: 'Looking for imported Dragon Fruit (3 pcs), Italian Truffle Oil (250ml), and Iranian Saffron (5g). Need by next Friday for a dinner party.' },
  { id: 2, customer: 'Mike C.', phone: '+1 555-0456', items: 1, date: '2024-03-07', status: 'reviewed', summary: 'Wagyu Beef A5 (5 lbs)', details: 'Need authentic Japanese A5 Wagyu beef, preferably from Miyazaki prefecture. Budget up to $150/lb.' },
  { id: 3, customer: 'Emily D.', phone: '+1 555-0789', items: 2, date: '2024-03-06', status: 'sourcing', summary: 'Fresh Lychee, Jackfruit', details: 'Fresh lychee (2 lbs) and whole jackfruit. Prefer Thai varieties if available.' },
  { id: 4, customer: 'James W.', phone: '+1 555-0321', items: 1, date: '2024-03-05', status: 'completed', summary: 'Organic Matcha Powder (bulk 1kg)', details: 'Ceremonial grade organic matcha powder, 1kg bulk pack. Japanese origin preferred.' },
];

const statusConfig: Record<string, { label: string; color: string }> = {
  new: { label: 'New', color: 'bg-primary/10 text-primary' },
  reviewed: { label: 'Reviewed', color: 'bg-warning/10 text-warning' },
  sourcing: { label: 'Sourcing', color: 'bg-accent/10 text-accent' },
  completed: { label: 'Completed', color: 'bg-success/10 text-success' },
};

const statusOptions = ['new', 'reviewed', 'sourcing', 'completed'];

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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Custom Requests</h1>
        <p className="text-muted-foreground">Special order requests from customers</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-primary">{statCounts.total}</p>
          <p className="text-sm text-muted-foreground">Total Requests</p>
        </div>
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-warning">{statCounts.new}</p>
          <p className="text-sm text-muted-foreground">New</p>
        </div>
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-accent">{statCounts.sourcing}</p>
          <p className="text-sm text-muted-foreground">Sourcing</p>
        </div>
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-success">{statCounts.completed}</p>
          <p className="text-sm text-muted-foreground">Completed</p>
        </div>
      </div>

      <div className="space-y-4">
        {requests.map((r, i) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border border-border p-5"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-foreground">{r.customer}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusConfig[r.status]?.color}`}>
                    {statusConfig[r.status]?.label}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-1">{r.summary}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {r.items} items</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {r.date}</span>
                  <span>{r.phone}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={r.status}
                  onChange={e => updateStatus(r.id, e.target.value)}
                  className="text-xs px-2 py-1.5 rounded-lg bg-secondary border-none text-foreground cursor-pointer focus:outline-none"
                >
                  {statusOptions.map(s => (
                    <option key={s} value={s}>{statusConfig[s]?.label}</option>
                  ))}
                </select>
                <button onClick={() => setViewingId(r.id)} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground" title="View details">
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {viewing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm"
            onClick={() => setViewingId(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-3xl border border-border p-6 w-full max-w-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-card-foreground">Request Details</h2>
                <button onClick={() => setViewingId(null)} className="p-2 rounded-xl hover:bg-secondary"><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground text-lg">{viewing.customer}</p>
                    <p className="text-sm text-muted-foreground">{viewing.phone} • {viewing.date}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[viewing.status]?.color}`}>
                    {statusConfig[viewing.status]?.label}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-secondary/50">
                  <p className="text-sm font-medium text-foreground mb-1">Items Requested ({viewing.items})</p>
                  <p className="text-sm text-muted-foreground">{viewing.summary}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">Details</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{viewing.details}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Update Status</label>
                  <select
                    value={viewing.status}
                    onChange={e => { updateStatus(viewing.id, e.target.value); }}
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {statusOptions.map(s => (
                      <option key={s} value={s}>{statusConfig[s]?.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

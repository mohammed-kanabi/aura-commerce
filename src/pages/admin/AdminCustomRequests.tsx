import { motion } from 'framer-motion';
import { MessageSquare, Clock, CheckCircle, Eye } from 'lucide-react';
import { useState } from 'react';

const requests = [
  { id: 1, customer: 'Sarah J.', items: 3, date: '2024-03-08', status: 'new', summary: 'Dragon Fruit, Truffle Oil, Saffron' },
  { id: 2, customer: 'Mike C.', items: 1, date: '2024-03-07', status: 'reviewed', summary: 'Wagyu Beef A5 (5 lbs)' },
  { id: 3, customer: 'Emily D.', items: 2, date: '2024-03-06', status: 'sourcing', summary: 'Fresh Lychee, Jackfruit' },
  { id: 4, customer: 'James W.', items: 1, date: '2024-03-05', status: 'completed', summary: 'Organic Matcha Powder (bulk 1kg)' },
];

const statusConfig: Record<string, { label: string; color: string }> = {
  new: { label: 'New', color: 'bg-primary/10 text-primary' },
  reviewed: { label: 'Reviewed', color: 'bg-warning/10 text-warning' },
  sourcing: { label: 'Sourcing', color: 'bg-accent/10 text-accent' },
  completed: { label: 'Completed', color: 'bg-success/10 text-success' },
};

export default function AdminCustomRequests() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Custom Requests</h1>
        <p className="text-muted-foreground">Special order requests from customers</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-primary">4</p>
          <p className="text-sm text-muted-foreground">Total Requests</p>
        </div>
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-warning">1</p>
          <p className="text-sm text-muted-foreground">New</p>
        </div>
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-accent">1</p>
          <p className="text-sm text-muted-foreground">Sourcing</p>
        </div>
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-success">1</p>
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
                </div>
              </div>
              <button className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground">
                <Eye className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

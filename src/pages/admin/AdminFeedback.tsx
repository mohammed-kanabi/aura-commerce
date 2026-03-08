import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, MessageCircle, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface FeedbackItem {
  id: string;
  name: string;
  phone: string;
  rating: number;
  message: string;
  status: string;
  created_at: string;
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminFeedback() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = async () => {
    const { data } = await supabase.from('feedback').select('*').order('created_at', { ascending: false });
    if (data) setItems(data as FeedbackItem[]);
    setLoading(false);
  };

  useEffect(() => { fetchFeedback(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('feedback').update({ status }).eq('id', id);
    setItems(prev => prev.map(f => f.id === id ? { ...f, status } : f));
    toast.success('Status updated');
  };

  const avgRating = items.length > 0 ? (items.reduce((s, f) => s + f.rating, 0) / items.length).toFixed(1) : '0';

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Customer Feedback</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{items.length} feedback entries</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={item} className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">{items.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <div className="flex items-center justify-center gap-1">
            <Star className="w-5 h-5 fill-warning text-warning" />
            <p className="text-2xl font-extrabold text-foreground">{avgRating}</p>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">Avg Rating</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-success">{items.filter(f => f.status === 'resolved').length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Resolved</p>
        </div>
      </motion.div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading feedback...
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <MessageCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <p className="text-muted-foreground">No feedback yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((f, i) => (
            <motion.div key={f.id} variants={item}
              className="bg-card rounded-2xl border border-border/60 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                    {(f.name || 'A').charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm">{f.name || 'Anonymous'}</p>
                    <p className="text-[11px] text-muted-foreground">{f.phone} • {new Date(f.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= f.rating ? 'fill-warning text-warning' : 'text-border'}`} />
                    ))}
                  </div>
                  <select value={f.status} onChange={e => updateStatus(f.id, e.target.value)}
                    className={`text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-lg border-0 cursor-pointer focus:outline-none ${
                      f.status === 'resolved' ? 'bg-success/10 text-success' :
                      f.status === 'reviewed' ? 'bg-primary/10 text-primary' :
                      'bg-warning/10 text-warning'
                    }`}>
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed pl-[52px]">{f.message}</p>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, MessageCircle, Trash2 } from 'lucide-react';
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

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customer Feedback</h1>
          <p className="text-sm text-muted-foreground">{items.length} feedback entries</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12">
          <MessageCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground">No feedback yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((f, i) => (
            <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-foreground">{f.name || 'Anonymous'}</p>
                  <p className="text-xs text-muted-foreground">{f.phone} • {new Date(f.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-4 h-4 ${s <= f.rating ? 'fill-warning text-warning' : 'text-border'}`} />
                    ))}
                  </div>
                  <select value={f.status} onChange={e => updateStatus(f.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded-lg bg-secondary border-none text-foreground">
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{f.message}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

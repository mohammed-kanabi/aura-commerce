import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LifeBuoy, Send, Clock, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Ticket {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
}

export default function AdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const fetchTickets = async () => {
    const { data } = await supabase.from('support_tickets').select('*').order('created_at', { ascending: false });
    if (data) setTickets(data as Ticket[]);
    setLoading(false);
  };

  useEffect(() => { fetchTickets(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('support_tickets').update({ status }).eq('id', id);
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    toast.success('Status updated');
  };

  const sendReply = async (id: string) => {
    if (!replyText.trim()) return;
    await supabase.from('support_tickets').update({ admin_reply: replyText.trim(), status: 'resolved' }).eq('id', id);
    setTickets(prev => prev.map(t => t.id === id ? { ...t, admin_reply: replyText.trim(), status: 'resolved' } : t));
    setReplyTo(null);
    setReplyText('');
    toast.success('Reply sent');
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      open: 'bg-warning/10 text-warning',
      'in-progress': 'bg-accent/10 text-accent',
      resolved: 'bg-primary/10 text-primary',
    };
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${colors[status] || 'bg-secondary text-muted-foreground'}`}>
        {status === 'resolved' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
        {status}
      </span>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-sm text-muted-foreground">{tickets.length} tickets</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-12">
          <LifeBuoy className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground">No tickets yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-foreground">{t.subject}</h3>
                  <p className="text-xs text-muted-foreground">{t.name || 'Anonymous'} • {t.phone} • {new Date(t.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  {statusBadge(t.status)}
                  <select value={t.status} onChange={e => updateStatus(t.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded-lg bg-secondary border-none text-foreground">
                    <option value="open">Open</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{t.message}</p>

              {t.admin_reply && (
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 mb-3">
                  <p className="text-xs font-semibold text-primary mb-1">Your Reply:</p>
                  <p className="text-sm text-foreground">{t.admin_reply}</p>
                </div>
              )}

              {replyTo === t.id ? (
                <div className="flex gap-2">
                  <input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Type your reply..."
                    className="flex-1 px-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  <button onClick={() => sendReply(t.id)}
                    className="px-4 py-2 rounded-xl gradient-primary text-primary-foreground text-sm font-medium">
                    <Send className="w-4 h-4" />
                  </button>
                  <button onClick={() => { setReplyTo(null); setReplyText(''); }}
                    className="px-3 py-2 rounded-xl bg-secondary text-sm text-muted-foreground">Cancel</button>
                </div>
              ) : (
                <button onClick={() => setReplyTo(t.id)}
                  className="text-xs font-medium text-primary hover:underline">Reply to ticket</button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

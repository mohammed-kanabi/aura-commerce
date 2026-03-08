import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LifeBuoy, Send, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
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

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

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

  const openCount = tickets.filter(t => t.status === 'open').length;
  const resolvedCount = tickets.filter(t => t.status === 'resolved').length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{tickets.length} tickets</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={item} className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-foreground">{tickets.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-warning">{openCount}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Open</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/60 p-5 text-center">
          <p className="text-2xl font-extrabold text-success">{resolvedCount}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Resolved</p>
        </div>
      </motion.div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-16">
          <LifeBuoy className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
          <p className="text-muted-foreground">No tickets yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t, i) => (
            <motion.div key={t.id} variants={item}
              className="bg-card rounded-2xl border border-border/60 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    t.status === 'resolved' ? 'bg-success/10' :
                    t.status === 'in-progress' ? 'bg-primary/10' :
                    'bg-warning/10'
                  }`}>
                    {t.status === 'resolved'
                      ? <CheckCircle2 className="w-4 h-4 text-success" />
                      : t.status === 'in-progress'
                        ? <Loader2 className="w-4 h-4 text-primary" />
                        : <AlertCircle className="w-4 h-4 text-warning" />
                    }
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-sm">{t.subject}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{t.name || 'Anonymous'} • {t.phone} • {new Date(t.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <select value={t.status} onChange={e => updateStatus(t.id, e.target.value)}
                  className={`text-[11px] font-bold uppercase tracking-wide px-2.5 py-1.5 rounded-lg border-0 cursor-pointer focus:outline-none ${
                    t.status === 'resolved' ? 'bg-success/10 text-success' :
                    t.status === 'in-progress' ? 'bg-primary/10 text-primary' :
                    'bg-warning/10 text-warning'
                  }`}>
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3 pl-11">{t.message}</p>

              {t.admin_reply && (
                <div className="ml-11 p-3 rounded-xl bg-primary/5 border border-primary/15 mb-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-primary mb-1">Admin Reply</p>
                  <p className="text-sm text-foreground">{t.admin_reply}</p>
                </div>
              )}

              {replyTo === t.id ? (
                <div className="ml-11 flex gap-2">
                  <input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Type your reply..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  <button onClick={() => sendReply(t.id)}
                    className="px-4 py-2.5 rounded-xl gradient-primary text-primary-foreground text-sm font-semibold shadow-sm">
                    <Send className="w-4 h-4" />
                  </button>
                  <button onClick={() => { setReplyTo(null); setReplyText(''); }}
                    className="px-3 py-2.5 rounded-xl bg-secondary text-sm text-muted-foreground font-medium">Cancel</button>
                </div>
              ) : (
                <button onClick={() => setReplyTo(t.id)}
                  className="ml-11 text-xs font-semibold text-primary hover:underline">Reply to ticket</button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

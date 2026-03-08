import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, LifeBuoy, Clock, CheckCircle2, MessageSquare } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
}

export default function SupportPage() {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [tab, setTab] = useState<'new' | 'history'>('new');

  useEffect(() => {
    if (user) {
      supabase.from('support_tickets').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
        .then(({ data }) => { if (data) setTickets(data as Ticket[]); });
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!subject.trim()) { toast.error('Please enter a subject'); return; }
    if (!message.trim()) { toast.error('Please describe your issue'); return; }
    if (!user && !name.trim()) { toast.error('Please enter your name'); return; }

    setLoading(true);
    const { error, data } = await supabase.from('support_tickets').insert({
      user_id: user?.id || null,
      name: user ? (user.user_metadata?.full_name || '') : name.trim(),
      phone: user?.phone || phone.trim(),
      subject: subject.trim(),
      message: message.trim(),
    }).select().single();
    setLoading(false);

    if (error) {
      toast.error('Failed to submit ticket');
    } else {
      toast.success('Ticket submitted! We\'ll get back to you soon.');
      setSubject('');
      setMessage('');
      if (data) setTickets(prev => [data as Ticket, ...prev]);
      if (user) setTab('history');
    }
  };

  const statusIcon = (status: string) => {
    if (status === 'resolved') return <CheckCircle2 className="w-4 h-4 text-primary" />;
    return <Clock className="w-4 h-4 text-warning" />;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <LifeBuoy className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Support</h1>
        </div>
        <p className="text-muted-foreground mb-8">Have an issue? Let us know and we'll help you out.</p>

        {/* Tabs */}
        {user && (
          <div className="flex bg-secondary rounded-2xl p-1 mb-6">
            <button onClick={() => setTab('new')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === 'new' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
              New Ticket
            </button>
            <button onClick={() => setTab('history')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === 'history' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
              My Tickets ({tickets.length})
            </button>
          </div>
        )}

        {tab === 'new' ? (
          <div className="bg-card rounded-3xl border border-border p-6 space-y-4">
            {!user && (
              <>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Your Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Phone</label>
                  <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+964 7XX XXX XXXX" type="tel"
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </>
            )}
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Subject</label>
              <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="What's the issue about?"
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Describe your issue</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)}
                placeholder="Please describe the issue in detail..."
                rows={5}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            </div>
            <button onClick={handleSubmit} disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
              {loading ? 'Submitting...' : 'Submit Ticket'} <Send className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p>No tickets yet</p>
              </div>
            ) : tickets.map(t => (
              <div key={t.id} className="bg-card rounded-2xl border border-border p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-foreground">{t.subject}</h3>
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    {statusIcon(t.status)}
                    <span className={t.status === 'resolved' ? 'text-primary' : 'text-warning'}>{t.status}</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{t.message}</p>
                <p className="text-xs text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</p>
                {t.admin_reply && (
                  <div className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                    <p className="text-xs font-semibold text-primary mb-1">Admin Reply:</p>
                    <p className="text-sm text-foreground">{t.admin_reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

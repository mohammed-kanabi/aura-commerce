import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, LifeBuoy, Clock, CheckCircle2, MessageSquare } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { supportLimiter } from '@/lib/rateLimit';

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
}

export default function SupportPage() {
  const { t } = useTranslation();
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
    if (!supportLimiter.canProceed('support')) {
      const sec = Math.ceil(supportLimiter.getRemainingTime('support') / 1000);
      toast.error(`Too many submissions. Try again in ${sec}s`);
      return;
    }
    if (!subject.trim()) { toast.error(t('support.subjectPlaceholder')); return; }
    if (!message.trim()) { toast.error(t('support.messagePlaceholder')); return; }
    if (!user && !name.trim()) { toast.error(t('support.name')); return; }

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
      toast.error('Failed to submit');
    } else {
      toast.success(t('support.sent'));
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
    <div className="px-5 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1.5">
          <LifeBuoy className="w-7 h-7 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">{t('support.title')}</h1>
        </div>
        <p className="text-sm text-muted-foreground mb-6">{t('support.subtitle')}</p>

        {/* Tabs */}
        {user && (
          <div className="flex bg-secondary rounded-2xl p-1 mb-5">
            <button onClick={() => setTab('new')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === 'new' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
              {t('support.submit')}
            </button>
            <button onClick={() => setTab('history')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === 'history' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
              {t('support.myTickets')} ({tickets.length})
            </button>
          </div>
        )}

        {tab === 'new' ? (
          <div className="bg-card rounded-3xl border border-border/50 p-5 space-y-4">
            {!user && (
              <>
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('support.name')}</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder={t('support.name')}
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('support.phone')}</label>
                  <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXXX" type="tel"
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </>
            )}
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('support.subject')}</label>
              <input value={subject} onChange={e => setSubject(e.target.value)} placeholder={t('support.subjectPlaceholder')}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('support.message')}</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)}
                placeholder={t('support.messagePlaceholder')}
                rows={5}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            </div>
            <button onClick={handleSubmit} disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all disabled:opacity-50 shadow-md shadow-primary/20">
              <Send className="w-4 h-4" /> {loading ? t('support.submitting') : t('support.submit')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">{t('common.noResults')}</p>
              </div>
            ) : tickets.map(ticket => (
              <div key={ticket.id} className="bg-card rounded-2xl border border-border/50 p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-sm font-bold text-foreground">{ticket.subject}</h3>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    {statusIcon(ticket.status)}
                    <span className={ticket.status === 'resolved' ? 'text-primary' : 'text-warning'}>{ticket.status}</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{ticket.message}</p>
                <p className="text-[10px] text-muted-foreground">{new Date(ticket.created_at).toLocaleDateString()}</p>
                {ticket.admin_reply && (
                  <div className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                    <p className="text-[10px] font-bold text-primary mb-1">↩ Admin</p>
                    <p className="text-xs text-foreground">{ticket.admin_reply}</p>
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

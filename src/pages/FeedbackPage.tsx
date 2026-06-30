import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Send, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { feedbackLimiter } from '@/lib/rateLimit';

export default function FeedbackPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!feedbackLimiter.canProceed('feedback')) {
      const sec = Math.ceil(feedbackLimiter.getRemainingTime('feedback') / 1000);
      toast.error(`Too many submissions. Try again in ${sec}s`);
      return;
    }
    if (!message.trim()) { toast.error(t('feedback.messagePlaceholder')); return; }
    if (!user && !name.trim()) { toast.error(t('feedback.name')); return; }

    setLoading(true);
    const { error } = await supabase.from('feedback').insert({
      user_id: user?.id || null,
      name: user ? (user.user_metadata?.full_name || '') : name.trim(),
      phone: user?.phone || phone.trim(),
      rating,
      message: message.trim(),
    });
    setLoading(false);

    if (error) {
      toast.error('Failed to send');
    } else {
      setSubmitted(true);
      toast.success(t('feedback.thanks'));
    }
  };

  if (submitted) {
    return (
      <div className="px-5 py-20 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center mx-auto mb-5">
            <MessageCircle className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold text-foreground mb-1.5">{t('feedback.thanks')}</h1>
          <p className="text-sm text-muted-foreground">{t('feedback.subtitle')}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="px-5 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-1">{t('feedback.title')}</h1>
        <p className="text-sm text-muted-foreground mb-6">{t('feedback.subtitle')}</p>

        <div className="bg-card rounded-3xl border border-border/50 p-5 space-y-4">
          {!user && (
            <>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('feedback.name')}</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder={t('feedback.name')}
                  className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('feedback.phone')}</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXXX" type="tel"
                  className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-foreground mb-2 block">{t('feedback.rating')}</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setRating(s)} className="p-1 transition-transform hover:scale-110 active:scale-90">
                  <Star className={`w-7 h-7 ${s <= rating ? 'fill-warning text-warning' : 'text-border'}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('feedback.message')}</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)}
              placeholder={t('feedback.messagePlaceholder')}
              rows={4}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
          </div>

          <button onClick={handleSubmit} disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all disabled:opacity-50 shadow-md shadow-primary/20">
            <Send className="w-4 h-4" /> {loading ? t('feedback.submitting') : t('feedback.submit')}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

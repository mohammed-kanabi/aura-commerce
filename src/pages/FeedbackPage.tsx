import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Send, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export default function FeedbackPage() {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim()) { toast.error('Please write your feedback'); return; }
    if (!user && !name.trim()) { toast.error('Please enter your name'); return; }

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
      toast.error('Failed to send feedback');
    } else {
      setSubmitted(true);
      toast.success('Thank you for your feedback! 🙏');
    }
  };

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Thank You!</h1>
          <p className="text-muted-foreground">Your feedback helps us improve Sami Market.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-foreground mb-2">Send Feedback</h1>
        <p className="text-muted-foreground mb-8">We'd love to hear from you!</p>

        <div className="bg-card rounded-3xl border border-border p-6 space-y-5">
          {!user && (
            <>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Your Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
                  className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Phone (optional)</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+964 7XX XXX XXXX" type="tel"
                  className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setRating(s)} className="p-1 transition-transform hover:scale-110">
                  <Star className={`w-8 h-8 ${s <= rating ? 'fill-warning text-warning' : 'text-border'}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Your Feedback</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)}
              placeholder="Tell us what you think about Sami Market..."
              rows={4}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
          </div>

          <button onClick={handleSubmit} disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
            {loading ? 'Sending...' : 'Send Feedback'} <Send className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

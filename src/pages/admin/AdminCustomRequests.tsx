import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Package, ChevronDown, Send, X, Search } from 'lucide-react';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CustomRequest {
  id: string;
  user_id: string | null;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
}

const statusStyle: Record<string, string> = {
  open: 'bg-primary/10 text-primary',
  reviewed: 'bg-warning/10 text-warning',
  sourcing: 'bg-blue-500/10 text-blue-500',
  resolved: 'bg-success/10 text-success',
};

const statusLabel: Record<string, string> = {
  open: 'New',
  reviewed: 'Reviewed',
  sourcing: 'Sourcing',
  resolved: 'Resolved',
};

export default function AdminCustomRequests() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['admin-custom-requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as CustomRequest[];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('support_tickets').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-custom-requests'] }); },
  });

  const sendReply = useMutation({
    mutationFn: async ({ id, reply }: { id: string; reply: string }) => {
      const { error } = await supabase.from('support_tickets').update({
        admin_reply: reply,
        status: 'resolved',
      }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-custom-requests'] });
      toast.success('Reply sent');
      setReplyText('');
      setReplyingTo(null);
    },
  });

  const filtered = requests.filter(r =>
    (r.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.subject || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.phone || '').includes(search)
  );

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Custom Requests</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{requests.length} total · {requests.filter(r => r.status === 'open').length} new</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search requests..."
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-card border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No requests yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(r => {
            const style = statusStyle[r.status] || statusStyle.open;
            const isExpanded = expandedId === r.id;

            return (
              <div key={r.id} className="bg-card rounded-2xl border border-border/40 overflow-hidden">
                {/* Header */}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary/20 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : r.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-bold text-foreground truncate">{r.subject || 'No subject'}</p>
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase flex-shrink-0 ${style}`}>
                        {statusLabel[r.status] || r.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{r.name} · {r.phone}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] text-muted-foreground hidden md:block">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="border-t border-border/40 bg-secondary/10"
                  >
                    <div className="p-4 space-y-4">
                      {/* Message */}
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Message</p>
                        <p className="text-sm text-foreground bg-card rounded-xl p-3">{r.message}</p>
                      </div>

                      {/* Admin reply if exists */}
                      {r.admin_reply && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-primary mb-1.5">Your Reply</p>
                          <p className="text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-3">{r.admin_reply}</p>
                        </div>
                      )}

                      {/* Status + Actions */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={r.status}
                          onChange={e => updateStatus.mutate({ id: r.id, status: e.target.value })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border-0 focus:outline-none cursor-pointer ${style}`}
                        >
                          <option value="open">New</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="sourcing">Sourcing</option>
                          <option value="resolved">Resolved</option>
                        </select>
                        <button
                          onClick={() => setReplyingTo(replyingTo === r.id ? null : r.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/15 transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" /> Reply
                        </button>
                      </div>

                      {/* Reply input */}
                      {replyingTo === r.id && (
                        <div className="space-y-2">
                          <textarea
                            value={replyText}
                            onChange={e => setReplyText(e.target.value)}
                            placeholder="Write your reply..."
                            rows={3}
                            className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => sendReply.mutate({ id: r.id, reply: replyText })}
                              disabled={!replyText.trim() || sendReply.isPending}
                              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all disabled:opacity-50"
                            >
                              <Send className="w-3.5 h-3.5" /> Send Reply
                            </button>
                            <button
                              onClick={() => { setReplyingTo(null); setReplyText(''); }}
                              className="px-3 py-2.5 rounded-xl bg-secondary text-muted-foreground text-xs font-bold hover:bg-secondary/80 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

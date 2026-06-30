import { motion } from 'framer-motion';
import { MessageSquare, Clock, CheckCircle, Package } from 'lucide-react';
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
  created_at: string;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  open: { label: 'New', color: 'bg-primary/10 text-primary' },
  reviewed: { label: 'Reviewed', color: 'bg-warning/10 text-warning' },
  sourcing: { label: 'Sourcing', color: 'bg-accent/10 text-accent' },
  resolved: { label: 'Completed', color: 'bg-success/10 text-success' },
};

export default function AdminCustomRequests() {
  const queryClient = useQueryClient();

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-custom-requests'] });
      toast.success('Status updated');
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Custom Requests</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{requests.length} requests</p>
      </div>

      {requests.length === 0 ? (
        <div className="py-16 text-center">
          <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No custom requests yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map(r => {
            const cfg = statusConfig[r.status] || statusConfig.open;
            return (
              <div key={r.id} className="bg-card rounded-2xl border border-border/40 p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">{r.subject || 'No subject'}</p>
                    <p className="text-[11px] text-muted-foreground">{r.name} • {r.phone}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${cfg.color}`}>{cfg.label}</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{r.message}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                  <select
                    value={r.status}
                    onChange={e => updateStatus.mutate({ id: r.id, status: e.target.value })}
                    className="px-2 py-1 rounded-lg bg-secondary/60 text-xs font-medium text-foreground border-0 focus:outline-none"
                  >
                    <option value="open">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="sourcing">Sourcing</option>
                    <option value="resolved">Completed</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const LAST_SEEN_KEY = 'admin-last-seen';

function getLastSeen(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(LAST_SEEN_KEY) || '{}'); }
  catch { return {}; }
}

function markSeen(section: string) {
  const seen = getLastSeen();
  seen[section] = new Date().toISOString();
  localStorage.setItem(LAST_SEEN_KEY, JSON.stringify(seen));
}

export function useAdminBadges() {
  const queryClient = useQueryClient();
  const [lastOrderCount, setLastOrderCount] = useState<number | null>(null);

  const { data: pendingOrders = 0 } = useQuery({
    queryKey: ['badge-orders'],
    queryFn: async () => {
      const { count } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');
      return count || 0;
    },
    refetchInterval: 30000,
  });

  const { data: openTickets = 0 } = useQuery({
    queryKey: ['badge-tickets'],
    queryFn: async () => {
      const { count } = await supabase
        .from('support_tickets')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'open');
      return count || 0;
    },
    refetchInterval: 30000,
  });

  const { data: newFeedback = 0 } = useQuery({
    queryKey: ['badge-feedback'],
    queryFn: async () => {
      const { count } = await supabase
        .from('feedback')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'new');
      return count || 0;
    },
    refetchInterval: 30000,
  });

  // Realtime — watch orders table and show toast on new order
  useEffect(() => {
    const channel = supabase
      .channel('admin-new-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        queryClient.invalidateQueries({ queryKey: ['badge-orders'] });
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
        queryClient.invalidateQueries({ queryKey: ['admin-orders-for-customers'] });
        const order = payload.new as any;
        toast.success(`🛒 New Order Received!`, {
          description: `Total: ${(order.total || 0).toLocaleString()} د.ع`,
          duration: 6000,
          action: {
            label: 'View',
            onClick: () => window.location.href = '/admin/orders',
          },
        });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'support_tickets' }, () => {
        queryClient.invalidateQueries({ queryKey: ['badge-tickets'] });
        toast.info(`🎫 New Support Ticket`);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'feedback' }, () => {
        queryClient.invalidateQueries({ queryKey: ['badge-feedback'] });
        toast.info(`⭐ New Feedback Received`);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return {
    pendingOrders,
    openTickets,
    newFeedback,
    markSeen,
  };
}

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Bundle } from '@/types';
import { useEffect } from 'react';

function mapBundle(row: any): Bundle {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    productIds: row.product_ids || [],
    bundlePrice: row.bundle_price,
    image: row.image || '',
  };
}

export function useBundles() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['bundles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bundles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(mapBundle);
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel('bundles-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bundles' }, () => {
        queryClient.invalidateQueries({ queryKey: ['bundles'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return query;
}

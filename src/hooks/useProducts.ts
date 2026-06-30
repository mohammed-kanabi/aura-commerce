import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Product } from '@/types';
import { useEffect } from 'react';

// Map DB row to Product type
function mapProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    price: row.price,
    originalPrice: row.original_price || undefined,
    discountEndsAt: row.discount_ends_at || undefined,
    buyXGetY: row.buy_x && row.get_y_free ? { buy: row.buy_x, getFree: row.get_y_free } : undefined,
    isFlashDeal: row.is_flash_deal || false,
    category: row.category || '',
    image: row.image || '',
    images: row.images || [],
    rating: Number(row.rating) || 0,
    reviewCount: row.review_count || 0,
    stock: row.stock || 0,
    status: row.status || 'active',
    featured: row.featured || false,
    specs: row.specs || {},
    createdAt: row.created_at,
  };
}

export function useProducts() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(mapProduct);
    },
  });

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('products-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        queryClient.invalidateQueries({ queryKey: ['products'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return query;
}

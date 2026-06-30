-- ═══════════════════════════════════════════════════
-- Bundles table
-- ═══════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.bundles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  product_ids UUID[] NOT NULL DEFAULT '{}',
  bundle_price INTEGER NOT NULL DEFAULT 0,
  image TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.bundles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Bundles are public" ON public.bundles FOR SELECT USING (true);
CREATE POLICY "Admin can insert bundles" ON public.bundles FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin can update bundles" ON public.bundles FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin can delete bundles" ON public.bundles FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- ═══════════════════════════════════════════════════
-- Enable Realtime on key tables
-- ═══════════════════════════════════════════════════
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER PUBLICATION supabase_realtime ADD TABLE public.categories;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bundles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

-- ═══════════════════════════════════════════════════
-- Updated_at trigger for products
-- ═══════════════════════════════════════════════════
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ═══════════════════════════════════════════════════
-- Storage bucket for product images
-- ═══════════════════════════════════════════════════
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Product images are public" ON storage.objects FOR SELECT USING (bucket_id = 'products');
CREATE POLICY "Admin can upload product images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin can update product images" ON storage.objects FOR UPDATE USING (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin can delete product images" ON storage.objects FOR DELETE USING (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'));

import { useEffect } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { applyTheme, ThemeColors } from '@/store/theme';

interface SiteSettings {
  id: string;
  theme_primary: string;
  theme_accent: string;
  theme_preset: string;
  site_name: string;
  logo_url: string;
}

export function useGlobalTheme() {
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'global')
        .single();
      if (error) return null;
      return data as SiteSettings;
    },
  });

  // Apply theme whenever settings change
  useEffect(() => {
    if (settings?.theme_primary && settings?.theme_accent) {
      const theme: ThemeColors = {
        primary: settings.theme_primary,
        accent: settings.theme_accent,
        background: '60 20% 97%',
        card: '60 20% 100%',
        foreground: '150 30% 10%',
      };
      applyTheme(theme);
    }
  }, [settings]);

  // Realtime subscription for instant updates across all users
  useEffect(() => {
    const channel = supabase
      .channel('site-settings-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
        queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return settings;
}

export function useUpdateGlobalTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ primary, accent, preset }: { primary: string; accent: string; preset: string }) => {
      const { error } = await supabase
        .from('site_settings')
        .update({
          theme_primary: primary,
          theme_accent: accent,
          theme_preset: preset,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 'global');
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
    },
  });
}

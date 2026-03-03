import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { SiteSettings } from '@/types';

// ❌ ANCIEN CODE SUPABASE (commenté pour référence)
/*
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
const { data, error } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
*/

export function useSiteSettings() {
  return useQuery({
    queryKey: ['site-settings'],
    queryFn: async (): Promise<SiteSettings | null> => {
      // ✅ TEMPORAIRE - TODO: Implémenter avec fetch vers http://127.0.0.1:8000/api/settings
      return null;
    },
    enabled: true,
  });
}

export function useUpdateSiteSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_updates: Partial<SiteSettings>) => {
      // ❌ ANCIEN CODE SUPABASE (commenté pour référence)
      /*
      const { data: existing } = await supabase.from('site_settings').select('id').limit(1).maybeSingle();
      if (existing) {
        const { data, error } = await supabase.from('site_settings').update(updates).eq('id', existing.id)...
      } else {
        const { data, error } = await supabase.from('site_settings').insert(updates)...
      }
      */
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      toast.success('Settings updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update settings: ' + (error as Error).message);
    },
  });
}

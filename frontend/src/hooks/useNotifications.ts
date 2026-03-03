import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AdminNotification } from '@/types';

// ❌ ANCIEN CODE SUPABASE (commenté pour référence)
/*
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
const { data, error } = await supabase.from('admin_notifications').select('*').order('created_at', { ascending: false }).limit(50);
*/

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async (): Promise<AdminNotification[]> => {
      // ✅ TEMPORAIRE - TODO: Remplacer par l'API Laravel
      return [];
    },
    enabled: true,
  });
}

export function useUnreadNotificationsCount() {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async (): Promise<number> => {
      // ❌ ANCIEN CODE SUPABASE (commenté pour référence)
      /*
      const { count, error } = await supabase
        .from('admin_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('read', false);
      if (error) throw error;
      return count || 0;
      */
      return 0;
    },
    enabled: true,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_id: string) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useClearNotifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

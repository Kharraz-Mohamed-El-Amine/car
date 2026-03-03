import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Payment } from '@/types';

// ❌ ANCIEN CODE SUPABASE (commenté pour référence)
// import { supabase } from '@/integrations/supabase/client';
// import type { Database } from '@/integrations/supabase/types';

export function usePayments() {
  return useQuery({
    queryKey: ['payments'],
    queryFn: async (): Promise<Payment[]> => {
      // TODO: Implémenter avec Laravel API
      return [];
    },
    enabled: true,
  });
}

export function usePaymentsByReservation(reservationId: string | undefined) {
  return useQuery({
    queryKey: ['payments', 'reservation', reservationId],
    queryFn: async (): Promise<Payment[]> => {
      if (!reservationId) return [];
      // TODO: Implémenter avec Laravel API
      return [];
    },
    enabled: !!reservationId,
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_payment: Record<string, unknown>) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment added successfully');
    },
    onError: (error) => {
      toast.error('Failed to add payment: ' + (error as Error).message);
    },
  });
}

export function useUpdatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id: _id, updates: _updates }: { id: string; updates: Record<string, unknown> }) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update payment: ' + (error as Error).message);
    },
  });
}

export function useMarkPaymentPaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_id: string) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment marked as paid');
    },
    onError: (error) => {
      toast.error('Failed to mark payment as paid: ' + (error as Error).message);
    },
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_id: string) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete payment: ' + (error as Error).message);
    },
  });
}

export function usePendingPayments() {
  return useQuery({
    queryKey: ['payments', 'pending'],
    queryFn: async (): Promise<Payment[]> => {
      // TODO: Implémenter avec Laravel API
      return [];
    },
    enabled: true,
  });
}

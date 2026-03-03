import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Contract } from '@/types';

// Type avec relation. TODO: Aligner avec l'API Laravel.
type ContractWithRelation = Contract & { reservation?: unknown };

// ❌ ANCIEN CODE SUPABASE (commenté pour référence)
// import { supabase } from '@/integrations/supabase/client';
// import type { Database } from '@/integrations/supabase/types';

export function useContracts() {
  return useQuery({
    queryKey: ['contracts'],
    queryFn: async (): Promise<ContractWithRelation[]> => {
      // TODO: Implémenter avec Laravel API
      return [];
    },
    enabled: true,
  });
}

export function useContractByReservation(reservationId: string | undefined) {
  return useQuery({
    queryKey: ['contracts', 'reservation', reservationId],
    queryFn: async (): Promise<ContractWithRelation | null> => {
      if (!reservationId) return null;
      // TODO: Implémenter avec Laravel API
      return null;
    },
    enabled: !!reservationId,
  });
}

function generateContractNumber() {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `CTR-${year}-${random}`;
}

export function useCreateContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (contract: Record<string, unknown>) => {
      // TODO: Implémenter avec Laravel API (contract_number: generateContractNumber())
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      toast.success('Contract created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create contract: ' + (error as Error).message);
    },
  });
}

export function useUpdateContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id: _id, updates: _updates }: { id: string; updates: Record<string, unknown> }) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      toast.success('Contract updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update contract: ' + (error as Error).message);
    },
  });
}

export function useSignContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id: _id, signatureUrl: _signatureUrl }: { id: string; signatureUrl?: string }) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      toast.success('Contract signed successfully');
    },
    onError: (error) => {
      toast.error('Failed to sign contract: ' + (error as Error).message);
    },
  });
}

export function useDeleteContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_id: string) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      toast.success('Contract deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete contract: ' + (error as Error).message);
    },
  });
}

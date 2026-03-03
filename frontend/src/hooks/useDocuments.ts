import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Document } from '@/types';

// ❌ ANCIEN CODE SUPABASE (commenté pour référence)
// import { supabase } from '@/integrations/supabase/client';
// import type { Database } from '@/integrations/supabase/types';

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: async (): Promise<Document[]> => {
      // TODO: Implémenter avec fetch vers http://127.0.0.1:8000/api/documents
      return [];
    },
    enabled: true,
  });
}

export function useDocumentsByCar(carId: string | undefined) {
  return useQuery({
    queryKey: ['documents', 'car', carId],
    queryFn: async (): Promise<Document[]> => {
      if (!carId) return [];
      // TODO: Implémenter avec Laravel API
      return [];
    },
    enabled: !!carId,
  });
}

export function useExpiringDocuments() {
  return useQuery({
    queryKey: ['documents', 'expiring'],
    queryFn: async (): Promise<Document[]> => {
      // TODO: Implémenter avec Laravel API
      return [];
    },
    enabled: true,
  });
}

export function useCreateDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_document: Record<string, unknown>) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document added successfully');
    },
    onError: (error) => {
      toast.error('Failed to add document: ' + (error as Error).message);
    },
  });
}

export function useUpdateDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id: _id, updates: _updates }: { id: string; updates: Record<string, unknown> }) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update document: ' + (error as Error).message);
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_id: string) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete document: ' + (error as Error).message);
    },
  });
}

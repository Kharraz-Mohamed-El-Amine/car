import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import reservationService from '@/services/reservationService';
import type { Reservation } from '@/types';

// Type pour les relations chargées (car). TODO: Aligner avec l'API Laravel.
type ReservationWithCar = Reservation & { car?: unknown };

// ❌ ANCIEN CODE SUPABASE (commenté pour référence)
/*
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
const { data, error } = await supabase.from('reservations').select(`*, car:cars(*)`).order('created_at', { ascending: false });
*/

export function useReservations(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['reservations', params],
    queryFn: () => reservationService.getAll(params),
  });
}

export function useReservation(id: string | undefined) {
  return useQuery({
    queryKey: ['reservations', id],
    queryFn: () => (id ? reservationService.getById(id) : null),
    enabled: !!id,
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_reservation: Record<string, unknown>) => {
      // ❌ ANCIEN CODE SUPABASE (commenté pour référence)
      /*
      const { data, error } = await supabase.from('reservations').insert(reservation).select().single();
      if (error) throw error;
      return data;
      */
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (error) => {
      toast.error('Failed to create reservation: ' + (error as Error).message);
    },
  });
}

export function useUpdateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id: _id, updates: _updates }: { id: string; updates: Record<string, unknown> }) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      toast.success('Reservation updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update reservation: ' + (error as Error).message);
    },
  });
}

export function useUpdateReservationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string | number; status: Reservation['status'] }) =>
      reservationService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Statut de la réservation mis à jour');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de la mise à jour : ' + (error.response?.data?.message || error.message));
    },
  });
}

export function useDeleteReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => reservationService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Réservation supprimée');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de la suppression : ' + (error.response?.data?.message || error.message));
    },
  });
}

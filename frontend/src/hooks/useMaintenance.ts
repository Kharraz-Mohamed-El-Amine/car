import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { MaintenanceRecord } from '@/types';

// Type avec relation car. TODO: Aligner avec l'API Laravel.
type MaintenanceWithCar = MaintenanceRecord & { car?: { name?: string } };

// ❌ ANCIEN CODE SUPABASE (commenté pour référence)
/*
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
const { data, error } = await supabase.from('maintenance_records').select(`*, car:cars(name)`).order('scheduled_date', { ascending: false });
*/

export function useMaintenance() {
  return useQuery({
    queryKey: ['maintenance'],
    queryFn: async (): Promise<MaintenanceWithCar[]> => {
      // ✅ TEMPORAIRE - TODO: Remplacer par l'API Laravel
      return [];
    },
    enabled: true,
  });
}

export function useMaintenanceByCar(carId: string | undefined) {
  return useQuery({
    queryKey: ['maintenance', 'car', carId],
    queryFn: async (): Promise<MaintenanceRecord[]> => {
      if (!carId) return [];
      // ✅ TEMPORAIRE - TODO: Remplacer par l'API Laravel
      return [];
    },
    enabled: !!carId,
  });
}

export function useUpcomingMaintenance() {
  return useQuery({
    queryKey: ['maintenance', 'upcoming'],
    queryFn: async (): Promise<MaintenanceWithCar[]> => {
      // ✅ TEMPORAIRE - TODO: Remplacer par l'API Laravel
      return [];
    },
    enabled: true,
  });
}

export function useCreateMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_record: Record<string, unknown>) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      toast.success('Maintenance record added successfully');
    },
    onError: (error) => {
      toast.error('Failed to add maintenance record: ' + (error as Error).message);
    },
  });
}

export function useUpdateMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id: _id, updates: _updates }: { id: string; updates: Record<string, unknown> }) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      toast.success('Maintenance record updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update maintenance record: ' + (error as Error).message);
    },
  });
}

export function useDeleteMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (_id: string) => {
      // TODO: Implémenter avec Laravel API
      throw new Error('Not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      toast.success('Maintenance record deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete maintenance record: ' + (error as Error).message);
    },
  });
}

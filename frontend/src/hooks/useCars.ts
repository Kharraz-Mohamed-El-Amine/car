import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import carService from '@/services/carService';
import { Car } from '@/types';

export function useCars(filters?: Record<string, any>) {
  return useQuery({
    queryKey: ['cars', filters],
    queryFn: () => carService.getAll(filters),
  });
}

export function useCar(id: string | undefined) {
  return useQuery({
    queryKey: ['cars', id],
    queryFn: () => (id ? carService.getById(id) : null),
    enabled: !!id,
  });
}

export function useCreateCar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => carService.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      toast.success('Voiture ajoutée avec succès');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de l\'ajout : ' + (error.response?.data?.message || error.message));
    },
  });
}

export function useUpdateCar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }: { id: string | number; formData: FormData }) =>
      carService.update(id, formData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      queryClient.invalidateQueries({ queryKey: ['cars', String(data.id)] });
      toast.success('Voiture mise à jour avec succès');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de la mise à jour : ' + (error.response?.data?.message || error.message));
    },
  });
}

export function useDeleteCar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => carService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      toast.success('Voiture supprimée avec succès');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de la suppression : ' + (error.response?.data?.message || error.message));
    },
  });
}


import { queryClient } from '@/lib/queryClient';
import { selectApplicantForWorkFn } from '@/services/aplications/aplicationsWorks';
import { getUserByIdFn } from '@/services/auth/auth.services';
import {
  checkWorksActiveFn,
  createWorkFn,
  deleteWorkByIdFn,
  getAllWorksFn,
  getWorkDetailsByIdFn,
  updateWorkByIdFn,
} from '@/services/auth/work.services';
import { useMutation, useQuery } from '@tanstack/react-query';

//hook para obtener todos los trabajos
export const useWork = () => {
  return useQuery({
    queryKey: ['works'],
    queryFn: getAllWorksFn,
  });
};

//hook para obtener los detalles de un trabajo por id
export const useWorkDetails = (workId: string) => {
  return useQuery({
    queryKey: ['workDetails', workId],
    queryFn: () => getWorkDetailsByIdFn(workId),
    enabled: !!workId,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

//hook para crear un trabajo
export const useCreateWork = () => {
  return useMutation({
    mutationFn: createWorkFn,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['works'] });
    },
    onError: (error) => {},
  });
};

//hook para saber si el usuario logueado tiene un trabajo activo
export const useCheckWorksActive = () => {
  return useQuery({
    queryKey: ['checkWorksActive'],
    queryFn: checkWorksActiveFn,
    enabled: false, // 🔥 MUY IMPORTANTE: No ejecutar automáticamente
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

//hook para obtener la informacion de un usuario por su id
export const useGetUserById = (id: string) => {
  return useQuery({
    queryKey: ['getUserById', id],
    queryFn: () => getUserByIdFn(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

//hook para seleccionar un trabajador para un trabajo
export const useSelectApplicantForWork = (options?: {
  onSelectSuccess?: (data: any) => void | Promise<void>;
  onSelectError?: (error: any) => void;
}) => {
  return useMutation({
    mutationFn: selectApplicantForWorkFn,
    onSuccess: async (data) => {
      // Invalidar queries relacionadas para refrescar datos
      await queryClient.invalidateQueries({ queryKey: ['works'] });
      await queryClient.invalidateQueries({ queryKey: ['applicationsByWork'] });
      await queryClient.invalidateQueries({ queryKey: ['checkWorksActive'] });

      // Llamar callback personalizado si existe
      if (options?.onSelectSuccess) {
        await options.onSelectSuccess(data);
      }
    },
    onError: (error: any) => {
      console.error('❌ Error al seleccionar trabajador:', error);

      // Llamar callback de error si existe
      if (options?.onSelectError) {
        options.onSelectError(error);
      }
    },
  });
};

//hook para actualizar un trabajo
export const useUpdateWork = (options?: {
  onUpdateSuccess?: (data: any) => void | Promise<void>;
}) => {
  return useMutation({
    mutationFn: ({ workId, workData }: { workId: string; workData: FormData }) =>
      updateWorkByIdFn(workId, workData),
    onSuccess: async (data) => {
      console.log('✅ Trabajo actualizado exitosamente:', data);
      // Invalidar queries relacionadas para refrescar datos
      await queryClient.invalidateQueries({ queryKey: ['works'] });
      await queryClient.invalidateQueries({ queryKey: ['profileData'] });
      await queryClient.invalidateQueries({ queryKey: ['workDetails'] });

      if (options?.onUpdateSuccess) {
        await options.onUpdateSuccess(data);
      }
    },
    onError: (error: any) => {
      console.error('❌ Error al actualizar trabajo:', error);
    },
  });
};

//hook para eliminar un trabajo
export const useDeleteWork = (options?: {
  onDeleteSuccess?: (data: any) => void | Promise<void>;
}) => {
  return useMutation({
    mutationFn: (workId: string) => deleteWorkByIdFn(workId),
    onSuccess: async (data) => {
      console.log('✅ Trabajo eliminado exitosamente:', data);
      // Invalidar queries relacionadas para refrescar datos
      await queryClient.invalidateQueries({ queryKey: ['works'] });
      await queryClient.invalidateQueries({ queryKey: ['profileData'] });

      if (options?.onDeleteSuccess) {
        await options.onDeleteSuccess(data);
      }
    },
    onError: (error: any) => {
      console.error('❌ Error al eliminar trabajo:', error);
    },
  });
};

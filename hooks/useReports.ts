import { ICreateReportDTO } from '@/app/types/IReportData.types';
import {
  canReportUserFn,
  createReportFn,
  getReportsByUserIdFn,
  getReportsByWorkIdFn,
  getReportsCreatedByUserFn,
  getUserReportStatsFn,
} from '@/services/reports/apiReports';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Hook para crear un reporte
export const useCreateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reportData: ICreateReportDTO) => createReportFn(reportData),
    onSuccess: (data) => {
      // Invalidar las queries relacionadas para refrescar datos
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['reportStats'] });
    },
    onError: (error) => {
      console.error('Error al crear reporte:', error);
    },
  });
};

// Hook para verificar si puede reportar a un usuario
export const useCanReportUser = (
  reportedUserId: string,
  workId?: string,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['canReport', reportedUserId, workId],
    queryFn: () => canReportUserFn(reportedUserId, workId),
    enabled: enabled && !!reportedUserId,
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
};

// Hook para obtener reportes recibidos por un usuario
export const useReportsByUserId = (userId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['reports', 'received', userId],
    queryFn: () => getReportsByUserIdFn(userId),
    enabled: enabled && !!userId,
  });
};

// Hook para obtener reportes creados por un usuario
export const useReportsCreatedByUser = (userId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['reports', 'created', userId],
    queryFn: () => getReportsCreatedByUserFn(userId),
    enabled: enabled && !!userId,
  });
};

// Hook para obtener estadísticas de reportes de un usuario
export const useUserReportStats = (userId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['reportStats', userId],
    queryFn: () => getUserReportStatsFn(userId),
    enabled: enabled && !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
};

// Hook para obtener reportes por trabajo
export const useReportsByWorkId = (workId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['reports', 'work', workId],
    queryFn: () => getReportsByWorkIdFn(workId),
    enabled: enabled && !!workId,
  });
};

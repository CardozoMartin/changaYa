import {
  ICanReportResponse,
  ICreateReportDTO,
  IReport,
  IReportStatsResponse,
} from '@/app/types/IReportData.types';
import api from '../api';

// Crear un nuevo reporte
export const createReportFn = async (
  reportData: ICreateReportDTO
): Promise<{ ok: boolean; message: string; data: IReport }> => {
  try {
    // El reporterId se tomará del token de autenticación en el backend
    // No es necesario enviarlo aquí por seguridad
    const payload = {
      reportedUserId: reportData.reportedUserId,
      workId: reportData.workId,
      category: reportData.category,
      reason: reportData.reason,
      evidence: reportData.evidence,
    };

    console.log('📤 Enviando reporte:', JSON.stringify(payload, null, 2));

    const res = await api.post(`/reports/`, payload);
    console.log('✅ Respuesta del servidor:', res.data);
    return res.data;
  } catch (error: any) {
    console.error('❌ Error al crear reporte:', error);
    console.error('❌ Error response:', error?.response?.data);
    console.error('❌ Error status:', error?.response?.status);
    throw error;
  }
};

// Verificar si puede reportar a un usuario
export const canReportUserFn = async (
  reportedUserId: string,
  workId?: string
): Promise<{ ok: boolean; data: ICanReportResponse }> => {
  try {
    const url = workId
      ? `/reports/can-report/${reportedUserId}?workId=${workId}`
      : `/reports/can-report/${reportedUserId}`;
    const res = await api.get(url);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// Obtener reportes recibidos por un usuario
export const getReportsByUserIdFn = async (
  userId: string
): Promise<{ ok: boolean; data: IReport[] }> => {
  try {
    const res = await api.get(`/reports/user/${userId}/received`);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// Obtener reportes creados por un usuario
export const getReportsCreatedByUserFn = async (
  userId: string
): Promise<{ ok: boolean; data: IReport[] }> => {
  try {
    const res = await api.get(`/reports/user/${userId}/created`);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// Obtener estadísticas de reportes de un usuario
export const getUserReportStatsFn = async (
  userId: string
): Promise<{ ok: boolean; data: IReportStatsResponse }> => {
  try {
    const res = await api.get(`/reports/user/${userId}/stats`);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// Obtener reportes por trabajo
export const getReportsByWorkIdFn = async (
  workId: string
): Promise<{ ok: boolean; data: IReport[] }> => {
  try {
    const res = await api.get(`/reports/work/${workId}`);
    return res.data;
  } catch (error) {
    throw error;
  }
};

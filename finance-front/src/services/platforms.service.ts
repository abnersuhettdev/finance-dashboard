/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';

interface UpdatePlatform {
  retentionActive: boolean;
  daysAmount: number;
  onlyBusinessDays: boolean;
}

export const getPlatforms = async () => {
  try {
    const response = await api.get('/platforms');
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao buscar plataformas'
    );
  }
};

export const updatePlatform = async (
  id: number,
  data: Partial<UpdatePlatform>
) => {
  const payload = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined)
  );

  try {
    const { data: res } = await api.patch(`/platforms/${id}`, payload);
    return res;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao atualizar plataforma'
    );
  }
};

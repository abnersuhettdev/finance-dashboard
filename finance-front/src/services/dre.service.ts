/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';

type GetDreListOpts = {
  limit?: number;
  fromMonth?: Date | null;
  toMonth?: Date | null;
};

const toYYYYMM = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const getDreList = async (
  page: number = 1,
  opts: GetDreListOpts = {}
) => {
  try {
    const params: Record<string, any> = {
      page,
      limit: opts.limit ?? 10,
    };

    if (opts.fromMonth && opts.toMonth) {
      const from = new Date(
        opts.fromMonth.getFullYear(),
        opts.fromMonth.getMonth(),
        1
      );
      const to = new Date(
        opts.toMonth.getFullYear(),
        opts.toMonth.getMonth(),
        1
      );

      params.fromMonth = toYYYYMM(from); // ex: "2025-03"
      params.toMonth = toYYYYMM(to); // ex: "2025-09"
    }

    const response = await api.get('/dre', { params });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getDreById = async (id: number) => {
  try {
    const response = await api.get(`/dre/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const updateDre = async (id: number, updates: Record<string, any>) => {
  try {
    const response = await api.put(`/dre/${id}`, updates);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao atualizar DRE');
  }
};

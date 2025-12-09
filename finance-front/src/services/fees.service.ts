/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';
import qs from 'qs';

interface GetFeesParams {
  page?: number;
  limit?: number;
  platforms?: string[];
}

interface CreateFeeParams {
  name: string;
  type: 'FIXED' | 'PERCENTAGE';
  value: number;
  offer: string;
  platforms: number[];
}

export const getFees = async ({ page, limit, platforms }: GetFeesParams) => {
  try {
    const response = await api.get('/fees', {
      params: { page, limit, platforms },
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: 'repeat' }),
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar taxas');
  }
};

export const getFeeById = async (id: number) => {
  try {
    const response = await api.get(`/fees/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar taxa');
  }
};

export const createFee = async ({
  name,
  offer,
  platforms,
  type,
  value,
}: CreateFeeParams) => {
  try {
    const response = await api.post('/fees', {
      name,
      offer,
      platforms,
      type,
      value,
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao criar taxa');
  }
};

export const updateFee = async (id: number, data: Partial<CreateFeeParams>) => {
  try {
    const response = await api.put(`/fees/${id}`, data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao atualizar taxa');
  }
};

export const deleteFeeById = async (id: number) => {
  try {
    const response = await api.delete(`/fees/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao deletar taxa');
  }
};

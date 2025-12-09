/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';

interface GetSectionsParams {
  page?: number;
  limit?: number;
}

export const getSections = async ({ page, limit }: GetSectionsParams) => {
  try {
    const response = await api.get('/sections', {
      params: { page, limit },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar setor');
  }
};

export const getSectionById = async (id: number) => {
  try {
    const response = await api.get(`/sections/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar setor');
  }
};

export const createSection = async (data: {
  name: string;
  categories?: number[];
}) => {
  try {
    const response = await api.post('/sections', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao criar setor');
  }
};

export const updateSection = async (
  id: number,
  data: {
    name?: string;
    categories?: number[];
  }
) => {
  try {
    const response = await api.put(`/sections/${id}`, data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao atualizar setor');
  }
};

export const deleteSectionById = async (id: number) => {
  try {
    const response = await api.delete(`/sections/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao deletar setor');
  }
};

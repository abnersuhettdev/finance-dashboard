/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';

interface GetCategoriesParams {
  page?: number;
  limit?: number;
}

export const getCategories = async ({ page, limit }: GetCategoriesParams) => {
  try {
    const response = await api.get('/categories', {
      params: { page, limit },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao buscar categorias'
    );
  }
};

export const getCategoryById = async (id: number) => {
  try {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao buscar categoria'
    );
  }
};

export const createCategory = async (data: {
  name: string;
  patterns?: string[];
  value?: number;
  type: string;
}) => {
  try {
    const response = await api.post('/categories', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao criar categoria');
  }
};

export const updateCategory = async (
  id: number,
  data: {
    name?: string;
    patterns?: string[];
    value?: number;
    type: string;
  }
) => {
  try {
    const response = await api.put(`/categories/${id}`, data);
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao atualizar categoria'
    );
  }
};

export const deleteCategoryById = async (id: number) => {
  try {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao deletar categoria'
    );
  }
};

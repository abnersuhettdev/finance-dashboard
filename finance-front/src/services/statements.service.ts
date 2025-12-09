/* eslint-disable @typescript-eslint/no-explicit-any */
import { IFilter } from '@/app/dashboard/statements/components/statements-filter-modal';
import { api } from '@/lib/api';
import qs from 'qs';

interface GetStatementsParams {
  page?: number;
  limit?: number;
  fromDate?: Date;
  toDate?: Date;
  showOnlyDuplicates?: boolean;
  showOnlyNonCategorized?: boolean;
}

type DeleteManyResp = {
  ok: boolean;
  message: string;
  deletedCount: number;
};

export const getStatements = async ({
  fromDate,
  page,
  limit,
  toDate,
  bankAccounts,
  categories,
  description,
  showOnlyDuplicates,
  showOnlyNonCategorized,
}: GetStatementsParams & IFilter) => {
  try {
    const response = await api.get('/statements', {
      params: {
        fromDate,
        limit,
        page,
        toDate,
        bankAccounts,
        categories,
        description,
        showOnlyDuplicates,
        showOnlyNonCategorized,
      },
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: 'repeat' }),
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao criar extratos');
  }
};

export const getStatementById = async (id: number) => {
  try {
    const response = await api.get(`/statements/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar extrato');
  }
};

export const deleteStatementById = async (id: number) => {
  try {
    const response = await api.delete(`/statements/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao deletar extrato');
  }
};

export const deleteManyStatements = async (ids: number[]) => {
  try {
    const res = await api.delete<DeleteManyResp>('/statements', {
      data: { ids },
    });
    return res.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao deletar extrato');
  }
};

export const updateManualStatement = async (
  id: number,
  data: {
    date?: Date;
    bankAccount?: string;
    value?: number;
    description?: string;
    categories?: { id: number; name: string }[];
  }
) => {
  try {
    const response = await api.put(`/statements/${id}`, data);
    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao atualizar extrato'
    );
  }
};

export const createManualStatement = async (data: {
  date: Date;
  bankAccount: string;
  value: number;
  description: string;
  categories: { id: number }[];
}) => {
  try {
    const response = await api.post('/statements/manual', data);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao criar extrato');
  }
};

export const importStatements = async ({
  files,
  type,
  allowDuplicates,
}: {
  files: File[];
  type: 'PORTAO3' | 'SIMPLE_ACCOUNT';
  allowDuplicates: boolean;
}) => {
  try {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await api.post(
      `/statements/import/${type}/${allowDuplicates}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Erro ao importar extratos'
    );
  }
};

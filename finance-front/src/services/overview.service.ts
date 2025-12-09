/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';

export const getOverview = async (month?: number, year?: number) => {
  try {
    const response = await api.get('/overview', {
      params: { month, year },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getByCategory = async (
  month?: Date,
  fromDate?: Date,
  toDate?: Date
) => {
  const formatted = month?.toISOString().slice(0, 7);

  try {
    const response = await api.get('/overview/by-category', {
      params: { fromDate, toDate, month: formatted },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getCashFlow = async (month?: number, year?: number) => {
  try {
    const response = await api.get('/overview/cash-flow', {
      params: { month, year },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getCashHistory = async (month?: number, year?: number) => {
  try {
    const response = await api.get('/overview/cash-history', {
      params: { month, year },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getRevenueByPlatform = async (month?: number, year?: number) => {
  try {
    const response = await api.get('/overview/revenue-by-platform', {
      params: { month, year },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getRefundByPlatform = async (month?: number, year?: number) => {
  try {
    const response = await api.get('/overview/refund-by-platform', {
      params: { month, year },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getChargebackByPlatform = async (
  month?: number,
  year?: number
) => {
  try {
    const response = await api.get('/overview/chargeback-by-platform', {
      params: { month, year },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const getExpectedByPlatform = async (month?: number, year?: number) => {
  try {
    const response = await api.get('/overview/expected-by-platform', {
      params: { month, year },
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar dados');
  }
};

export const updateOverview = async (data: {
  totalCash?: number;
  expenses?: number;
  retainedBalance?: number;
  availableBalance?: number;
  month: number;
  year: number;
}) => {
  try {
    const response = await api.put('/overview/update', data);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao atualizar dados');
  }
};

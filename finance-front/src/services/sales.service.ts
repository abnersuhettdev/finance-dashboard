/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';
import qs from 'qs';

interface GetSalesParams {
  page?: number;
  limit?: number;
  fromDate?: Date;
  toDate?: Date;
  platforms?: string[];
  status?: ('PAID' | 'REIMBURSED' | 'CHARGEBACK')[];
}

function extractFilename(contentDisposition?: string) {
  if (!contentDisposition) return null;
  // tenta filename*= e depois filename=
  const star = /filename\*\s*=\s*[^']*''([^;]+)/i.exec(contentDisposition);
  if (star?.[1]) return decodeURIComponent(star[1]);
  const simple = /filename\s*=\s*"?(.*?)"?(\s*;|$)/i.exec(contentDisposition);
  return simple?.[1] ?? null;
}

export const getSales = async ({
  fromDate,
  page,
  limit,
  toDate,
  platforms,
  status,
}: GetSalesParams) => {
  try {
    const response = await api.get('/sales', {
      params: {
        fromDate,
        limit,
        page,
        toDate,
        platforms,
        status,
      },
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: 'repeat' }),
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao criar extratos');
  }
};

export const exportSales = async (params: GetSalesParams) => {
  const res = await api.get('/sales/export', {
    params,
    paramsSerializer: (p) => qs.stringify(p, { arrayFormat: 'repeat' }),
    responseType: 'blob',
    withCredentials: true,
    validateStatus: (s) => s >= 200 && s < 400,
  });

  const contentDisposition = res.headers['content-disposition'];
  const match = /filename\*?=(?:UTF-8''|)"?([^";]+)/i.exec(
    contentDisposition || ''
  );
  const filename =
    (match && decodeURIComponent(match[1])) ||
    `vendas_${new Date().toISOString().slice(0, 10)}.xlsx`;

  return { blob: res.data as Blob, filename };
};

export const getSaleById = async (id: number) => {
  try {
    const response = await api.get(`/sales/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar venda');
  }
};

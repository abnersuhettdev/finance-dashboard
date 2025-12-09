/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';

export async function login(email: string, password: string) {
  try {
    const response = await api.post('/auth/login', { email, password });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao autenticar');
  }
}

export async function profile() {
  try {
    const response = await api.get('/user/me');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar perfil');
  }
}

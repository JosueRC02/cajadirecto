import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
});

export const apiService = {
  auth: {
    login: (email: string, password: string) =>
      api.post('/auth/login', { email, password }),
    register: (data: any) =>
      api.post('/auth/register', data),
    me: () =>
      api.get('/auth/me'),
  },

  productos: {
    getAll: () =>
      api.get('/productos'),
    getByCode: (codigo: string) =>
      api.get(`/productos/codigo/${codigo}`),
    create: (data: any) =>
      api.post('/productos', data),
    update: (id: string, data: any) =>
      api.put(`/productos/${id}`, data),
    delete: (id: string) =>
      api.delete(`/productos/${id}`),
  },

  facturas: {
    getAll: () =>
      api.get('/facturas'),
    getById: (id: string) =>
      api.get(`/facturas/${id}`),
    create: (data: any) =>
      api.post('/facturas', data),
    anular: (id: string) =>
      api.put(`/facturas/${id}/anular`),
  },
};

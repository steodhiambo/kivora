import axios from 'axios';

import type { RegistrationApplyRequest } from '../types';

const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export default api;

export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  register: (data: any) => api.post('/auth/register', data),
  listUsers: () => api.get('/auth/users'),
  updateUser: (id: string, data: any) => api.put(`/auth/users/${id}`, data),
};

export const propertiesApi = {
  list: () => api.get('/properties'),
  get: (id: string) => api.get(`/properties/${id}`),
  create: (data: any) => api.post('/properties', data),
  update: (id: string, data: any) => api.put(`/properties/${id}`, data),
  delete: (id: string) => api.delete(`/properties/${id}`),
};

export const unitsApi = {
  listByProperty: (propertyId: string) => api.get(`/properties/${propertyId}/units`),
  listAll: (status?: string) => api.get('/units', { params: { status } }),
  get: (id: string) => api.get(`/units/${id}`),
  create: (propertyId: string, data: any) => api.post(`/properties/${propertyId}/units`, data),
  update: (id: string, data: any) => api.put(`/units/${id}`, data),
  delete: (id: string) => api.delete(`/units/${id}`),
};

export const tenantsApi = {
  list: () => api.get('/tenants'),
  get: (id: string) => api.get(`/tenants/${id}`),
  profile: (id: string) => api.get(`/tenants/${id}/profile`),
  create: (data: any) => api.post('/tenants', data),
  createLogin: (id: string) => api.post(`/tenants/${id}/create-login`),
  update: (id: string, data: any) => api.put(`/tenants/${id}`, data),
  delete: (id: string) => api.delete(`/tenants/${id}`),
};

export const billsApi = {
  list: (params?: any) => api.get('/bills', { params }),
  get: (id: string) => api.get(`/bills/${id}`),
  generate: (data: any) => api.post('/bills/generate', data),
  update: (id: string, data: any) => api.put(`/bills/${id}`, data),
  tenantBills: (tenantId: string) => api.get(`/bills/tenant/${tenantId}/bills`),
};

export const paymentsApi = {
  list: (params?: any) => api.get('/payments', { params }),
  get: (id: string) => api.get(`/payments/${id}`),
  create: (data: any) => api.post('/payments', data),
  receipt: (id: string) => api.get(`/payments/${id}/receipt`),
};

export const maintenanceApi = {
  list: (params?: any) => api.get('/maintenance', { params }),
  get: (id: string) => api.get(`/maintenance/${id}`),
  create: (data: any) => api.post('/maintenance', data),
  update: (id: string, data: any) => api.put(`/maintenance/${id}`, data),
  delete: (id: string) => api.delete(`/maintenance/${id}`),
};

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats'),
  revenueChart: () => api.get('/dashboard/revenue-chart'),
  recentTransactions: () => api.get('/dashboard/recent-transactions'),
  tenantSummary: () => api.get('/dashboard/tenant-summary'),
};

export const reportsApi = {
  collection: (params: any) => api.get('/reports/collection', { params }),
  revenue: (params: any) => api.get('/reports/revenue', { params }),
  outstanding: (params?: any) => api.get('/reports/outstanding', { params }),
  occupancy: (params?: any) => api.get('/reports/occupancy', { params }),
  tenants: (params?: any) => api.get('/reports/tenants', { params }),
  maintenance: (params?: any) => api.get('/reports/maintenance', { params }),
};

export const searchApi = {
  search: (q: string) => api.get('/search', { params: { q } }),
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data: any) => api.put('/settings', data),
};

export const registrationApi = {
  vacantUnits: (propertyId: string) => api.get(`/register/properties/${propertyId}/units`),
  apply: (data: RegistrationApplyRequest) => api.post('/register/apply', data),
  confirm: (checkoutRequestId: string) => api.post('/register/confirm', { checkout_request_id: checkoutRequestId }),
};

export const mpesaApi = {
  initiate: (data: { bill_id: string; phone: string; amount: number }) =>
    api.post('/mpesa/initiate', data),
  status: (checkoutRequestId: string) =>
    api.get(`/mpesa/status/${checkoutRequestId}`),
  history: () => api.get('/mpesa/history'),
};

export const packagesApi = {
  list: (propertyId: string) => api.get(`/properties/${propertyId}/packages`),
  get: (packageId: string) => api.get(`/packages/${packageId}`),
  create: (propertyId: string, data: any) => api.post(`/properties/${propertyId}/packages`, data),
  update: (packageId: string, data: any) => api.put(`/packages/${packageId}`, data),
  delete: (packageId: string) => api.delete(`/packages/${packageId}`),
};

export const vouchersApi = {
  list: (propertyId: string) => api.get(`/properties/${propertyId}/vouchers`),
  get: (voucherId: string) => api.get(`/vouchers/${voucherId}`),
  create: (propertyId: string, data: any) => api.post(`/properties/${propertyId}/vouchers`, data),
  generateBatch: (propertyId: string, count: number) =>
    api.post(`/properties/${propertyId}/vouchers/batch?count=${count}`),
  update: (voucherId: string, data: any) => api.put(`/vouchers/${voucherId}`, data),
  delete: (voucherId: string) => api.delete(`/vouchers/${voucherId}`),
  validate: (code: string, propertyId?: string) =>
    api.post('/vouchers/validate', { code, property_id: propertyId }),
};

export const tenantPortalApi = {
  profile: () => api.get('/portal/profile'),
  bills: () => api.get('/portal/bills'),
  payments: () => api.get('/portal/payments'),
  documents: () => api.get('/portal/documents'),
  getAutoPay: () => api.get('/portal/auto-pay'),
  updateAutoPay: (data: any) => api.put('/portal/auto-pay', data),
};

export const notificationsApi = {
  list: () => api.get('/notifications'),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};

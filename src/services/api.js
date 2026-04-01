import axios from 'axios';
import BASE_URL from '../config';

const normalizedBaseUrl = BASE_URL.replace(/\/$/, '');
const API_BASE_URL = `${normalizedBaseUrl}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Employee Services
export const employeeAPI = {
  getAll: () => api.get('/employees'),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

// Auth Services
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

// Bench Services
export const benchAPI = {
  getAll: () => api.get('/bench'),
  create: (data) => api.post('/bench', data),
  update: (id, data) => api.put(`/bench/${id}`, data),
  delete: (id) => api.delete(`/bench/${id}`),
};

// Resource Services
export const resourceAPI = {
  getAll: () => api.get('/resources'),
  create: (data) => api.post('/resources', data),
  update: (id, data) => api.put(`/resources/${id}`, data),
  delete: (id) => api.delete(`/resources/${id}`),
};

// Invoice Services
export const invoiceAPI = {
  getAll: () => api.get('/invoices'),
  create: (data) => api.post('/invoices', data),
  delete: (id) => api.delete(`/invoices/${id}`),
};
// Revenue Forecast Services
export const revenueAPI = {
  getAll: () => api.get('/revenue'),
};

// Forecast API
export const forecastAPI = {
  getProjections: () => api.get('/forecast/projections'),
  getRevenue: () => api.get('/forecast/revenue'),
  getMarginTrends: () => api.get('/forecast/margin-trends'),
  getReports: () => api.get('/forecast/reports'),
};

// Risk Analysis Services
export const riskAPI = {
  getAll: () => api.get('/risks'),
  create: (data) => api.post('/risks', data),
  update: (id, data) => api.put(`/risks/${id}`, data),
  delete: (id) => api.delete(`/risks/${id}`),
};

// Margin Tracker Services
export const marginAPI = {
  getAll: () => api.get('/margins'),
  create: (data) => api.post('/margins', data),
  update: (id, data) => api.put(`/margins/${id}`, data),
  delete: (id) => api.delete(`/margins/${id}`),
};

// Contract Services
export const contractAPI = {
  getAll: () => api.get('/contracts'),
  create: (data) => api.post('/contracts', data),
  getById: (id) => api.get(`/contracts/${id}`),
  update: (id, data) => api.put(`/contracts/${id}`, data),
  delete: (id) => api.delete(`/contracts/${id}`),
};



// Company Services
export const companyAPI = {
  get: () => api.get('/company'),
  update: (data) => api.put('/company', data),
};

// Billing Model Services
export const billingAPI = {
  getAll: () => api.get('/billing-models'),
  create: (data) => api.post('/billing-models', data),
  update: (id, data) => api.put(`/billing-models/${id}`, data),
  delete: (id) => api.delete(`/billing-models/${id}`),
};

// Department Services
export const departmentAPI = {
  getAll: () => api.get('/departments'),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
};

// Dashboard Services
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export default {};

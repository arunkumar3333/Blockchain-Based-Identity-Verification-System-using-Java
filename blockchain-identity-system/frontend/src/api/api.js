import axios from 'axios';

// In development, Vite proxies /api → http://localhost:8080/api (see vite.config.js)
// In production, set VITE_API_BASE_URL in your .env file
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Create axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => axiosInstance.post('/auth/register', data),
  login: (data) => axiosInstance.post('/auth/login', data),
};

// User API
export const userAPI = {
  getProfile: () => axiosInstance.get('/users/me'),
  getMyAuditLogs: () => axiosInstance.get('/users/me/audit'),
  getUserById: (id) => axiosInstance.get(`/users/${id}`),
};

// Credential API
export const credentialAPI = {
  issue: (data) => axiosInstance.post('/credentials/issue', data),
  getUserCredentials: (userId) => axiosInstance.get(`/credentials/user/${userId}`),
  revoke: (credentialId) => axiosInstance.put(`/credentials/${credentialId}/revoke`),
  getByHash: (hash) => axiosInstance.get(`/credentials/hash/${hash}`),
};

// Blockchain API
export const blockchainAPI = {
  verify: (hash, requestedBy) =>
    axiosInstance.get('/blockchain/verify', { params: { hash, requestedBy } }),
  getChain: () => axiosInstance.get('/blockchain/chain'),
  validateChain: () => axiosInstance.get('/blockchain/validate'),
  getBlockByHash: (credentialHash) =>
    axiosInstance.get('/blockchain/block', { params: { credentialHash } }),
};

// Document API
export const documentAPI = {
  submit: (data) => axiosInstance.post('/documents/submit', data),
  getMySubmissions: () => axiosInstance.get('/documents/my'),
  getPending: () => axiosInstance.get('/documents/pending'),
  getAll: () => axiosInstance.get('/documents/all'),
  approve: (id, issuingAuthority) =>
    axiosInstance.put(`/documents/${id}/approve`, { issuingAuthority }),
  reject: (id, reason) =>
    axiosInstance.put(`/documents/${id}/reject`, { reason }),
};

// Admi
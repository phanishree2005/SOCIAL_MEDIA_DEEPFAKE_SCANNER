import axios from 'axios';

const API_BASE = '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

// Request interceptor - add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ds_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ds_token');
      localStorage.removeItem('ds_user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Auth
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, username, password) => api.post('/auth/register', { email, username, password }),
};

// Scan
export const scanAPI = {
  upload: (formData) => api.post('/scan/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  scanUrl: (url, platform, runSimulation) =>
    api.post('/scan/url', { url, platform, run_simulation: runSimulation }),
  getHistory: (limit = 20, offset = 0) =>
    api.get(`/scan/history?limit=${limit}&offset=${offset}`),
  getResult: (scanId) => api.get(`/scan/${scanId}`),
};

// Analytics
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getTimeSeries: (days = 30) => api.get(`/analytics/time-series?days=${days}`),
  getPlatformBreakdown: () => api.get('/analytics/platform-breakdown'),
  getModelPerformance: () => api.get('/analytics/model-performance'),
  getThreatMap: () => api.get('/analytics/threat-map'),
};

// Simulation
export const simulationAPI = {
  run: (params) => api.post('/simulation/run', params),
  getPresets: () => api.get('/simulation/presets'),
  getHistory: () => api.get('/simulation/history'),
  uploadAndSimulate: (formData) => api.post('/simulation/upload-and-simulate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Social
export const socialAPI = {
  getPropagationGraph: (scanId) => api.get(`/social/graph/${scanId}`),
  getTrendingFake: () => api.get('/social/trending-fake'),
};

// Alerts
export const alertsAPI = {
  getAlerts: (limit = 20, unreadOnly = false) =>
    api.get(`/alerts/?limit=${limit}&unread_only=${unreadOnly}`),
  markRead: (alertId) => api.patch(`/alerts/${alertId}/read`),
  delete: (alertId) => api.delete(`/alerts/${alertId}`),
};

export default api;

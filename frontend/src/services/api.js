import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Configuration d'axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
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

// Services d'authentification
export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/auth/change-password', passwordData);
    return response.data;
  },
};

// Services des événements
export const eventsService = {
  getEvents: async (params = {}) => {
    const response = await api.get('/events', { params });
    return response.data;
  },

  getEvent: async (id) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },

  createEvent: async (eventData) => {
    const response = await api.post('/events', eventData);
    return response.data;
  },

  updateEvent: async (id, eventData) => {
    const response = await api.put(`/events/${id}`, eventData);
    return response.data;
  },

  deleteEvent: async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },

  registerParticipant: async (eventId, participantData) => {
    const response = await api.post(`/events/${eventId}/participants`, participantData);
    return response.data;
  },

  updateParticipantStatus: async (eventId, participantId, statusData) => {
    const response = await api.put(`/events/${eventId}/participants/${participantId}`, statusData);
    return response.data;
  },
};

// Services des badges
export const badgesService = {
  getBadges: async (params = {}) => {
    const response = await api.get('/badges', { params });
    return response.data;
  },

  createBadge: async (badgeData) => {
    const response = await api.post('/badges', badgeData);
    return response.data;
  },

  updateBadge: async (id, badgeData) => {
    const response = await api.put(`/badges/${id}`, badgeData);
    return response.data;
  },

  deleteBadge: async (id) => {
    const response = await api.delete(`/badges/${id}`);
    return response.data;
  },

  getParticipantBadges: async (participantId) => {
    const response = await api.get(`/badges/participants/${participantId}/badges`);
    return response.data;
  },

  awardBadge: async (participantId, badgeId, notes) => {
    const response = await api.post(`/badges/participants/${participantId}/badges/${badgeId}/award`, { notes });
    return response.data;
  },

  revokeBadge: async (participantId, badgeId) => {
    const response = await api.delete(`/badges/participants/${participantId}/badges/${badgeId}/revoke`);
    return response.data;
  },

  getBadgeStats: async () => {
    const response = await api.get('/badges/stats');
    return response.data;
  },
};

// Service de health check
export const healthService = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  ping: async () => {
    const response = await api.get('/ping');
    return response.data;
  },
};

export default api;

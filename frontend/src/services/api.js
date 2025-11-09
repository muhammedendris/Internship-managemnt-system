import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if it exists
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me')
};

// Student APIs
export const studentAPI = {
  apply: () => api.post('/student/apply'),
  getStatus: () => api.get('/student/status'),
  getEvaluation: () => api.get('/student/evaluation')
};

// Dean APIs
export const deanAPI = {
  getPendingStudents: () => api.get('/dean/pending-students'),
  verifyStudent: (studentId) => api.put(`/dean/verify/${studentId}`),
  rejectStudent: (studentId) => api.put(`/dean/reject/${studentId}`),
  getEvaluations: () => api.get('/dean/evaluations'),
  getVerifiedStudents: () => api.get('/dean/verified-students')
};

// Admin APIs
export const adminAPI = {
  createDean: (data) => api.post('/admin/create-dean', data),
  createAdvisor: (data) => api.post('/admin/create-advisor', data),
  getApplications: () => api.get('/admin/applications'),
  getAllApplications: () => api.get('/admin/all-applications'),
  acceptApplication: (studentId) => api.put(`/admin/accept/${studentId}`),
  rejectApplication: (studentId) => api.put(`/admin/reject/${studentId}`),
  assignAdvisor: (studentId, advisorId) => api.put(`/admin/assign-advisor/${studentId}`, { advisorId }),
  getAdvisors: () => api.get('/admin/advisors'),
  getDeans: () => api.get('/admin/deans')
};

// Advisor APIs
export const advisorAPI = {
  getStudents: () => api.get('/advisor/students'),
  evaluateStudent: (studentId, data) => api.post(`/advisor/evaluate/${studentId}`, data),
  getEvaluation: (studentId) => api.get(`/advisor/evaluation/${studentId}`),
  getAllEvaluations: () => api.get('/advisor/evaluations')
};

// Chat APIs
export const chatAPI = {
  sendMessage: (data) => api.post('/chat/send', data),
  getConversation: (userId) => api.get(`/chat/conversation/${userId}`),
  getConversations: () => api.get('/chat/conversations'),
  getUnreadCount: () => api.get('/chat/unread-count')
};

// File APIs
export const fileAPI = {
  upload: (formData) => {
    return api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  getMyFiles: () => api.get('/files/my-files'),
  getStudentFiles: (studentId) => api.get(`/files/student/${studentId}`),
  getAllFiles: () => api.get('/files/all-files'),
  downloadFile: (fileId) => {
    return api.get(`/files/download/${fileId}`, {
      responseType: 'blob'
    });
  },
  deleteFile: (fileId) => api.delete(`/files/${fileId}`)
};

export default api;

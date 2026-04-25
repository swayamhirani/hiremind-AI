import axios from 'axios'

const BASE_URL = 'http://localhost:8000/api/v1'

export const apiClient = axios.create({ baseURL: BASE_URL, timeout: 30000 })

// Attach token
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('hm_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401
apiClient.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hm_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) => apiClient.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) => apiClient.post('/auth/register', { name, email, password }),
  me: () => apiClient.get('/auth/me'),
  updateProfile: (data: object) => apiClient.put('/auth/me', data),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, new_password: string) => apiClient.post('/auth/reset-password', { token, new_password }),
}

// ── Resume ──────────────────────────────────────────────────────────
export const resumeAPI = {
  upload: (file: File, role?: string) => {
    const fd = new FormData()
    fd.append('file', file)
    if (role) fd.append('role', role)
    return apiClient.post('/resume/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 })
  },
  history: (page = 1, limit = 10) => apiClient.get('/resume/history', { params: { page, limit } }),
  get: (id: string) => apiClient.get(`/resume/${id}`),
  exportPDF: (id: string) => apiClient.get(`/resume/${id}/export/pdf`, { responseType: 'blob' }),
  delete: (id: string) => apiClient.delete(`/resume/${id}`),
}

// ── Interview ───────────────────────────────────────────────────────
export const interviewAPI = {
  create: (data: object) => apiClient.post('/interview/create', data),
  submitAnswer: (data: object) => apiClient.post('/interview/submit-answer', data),
  complete: (id: string) => apiClient.post(`/interview/${id}/complete`),
  history: (page = 1, limit = 10, role?: string) => apiClient.get('/interview/history', { params: { page, limit, role } }),
  get: (id: string) => apiClient.get(`/interview/${id}`),
  exportCSV: () => apiClient.get('/interview/history/export/csv', { responseType: 'blob' }),
}

// ── Roadmap ─────────────────────────────────────────────────────────
export const roadmapAPI = {
  generate: (data: object) => apiClient.post('/roadmap/generate', data, { timeout: 60000 }),
  myRoadmaps: () => apiClient.get('/roadmap/my-roadmaps'),
  get: (id: string) => apiClient.get(`/roadmap/${id}`),
  skillGap: () => apiClient.get('/roadmap/skill-gap/detect'),
}

// ── Analytics ───────────────────────────────────────────────────────
export const analyticsAPI = {
  dashboard: () => apiClient.get('/analytics/dashboard'),
  leaderboard: () => apiClient.get('/analytics/leaderboard'),
  dailyChallenge: () => apiClient.get('/analytics/daily-challenge'),
  submitChallenge: (data: object) => apiClient.post('/analytics/daily-challenge/submit', data),
}

// ── Admin ───────────────────────────────────────────────────────────
export const adminAPI = {
  stats: () => apiClient.get('/admin/stats'),
  users: (page = 1, limit = 20, search?: string) => apiClient.get('/admin/users', { params: { page, limit, search } }),
  changeRole: (userId: string, role: string) => apiClient.put(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId: string) => apiClient.delete(`/admin/users/${userId}`),
  questions: (page = 1, role?: string, difficulty?: string) => apiClient.get('/admin/question-bank', { params: { page, role, difficulty } }),
  addQuestion: (data: object) => apiClient.post('/admin/question-bank', data),
  deleteQuestion: (id: string) => apiClient.delete(`/admin/question-bank/${id}`),
  auditLogs: (page = 1) => apiClient.get('/admin/audit-logs', { params: { page } }),
  exportUsers: () => apiClient.get('/admin/export/users/csv', { responseType: 'blob' }),
  seedQuestions: () => apiClient.post('/admin/question-bank/seed'),
}

// ── Coach ────────────────────────────────────────────────────────────
export const coachAPI = {
  chat: (message: string, history: object[], targetRole?: string) =>
    apiClient.post('/coach/chat', { message, history, targetRole }),
}

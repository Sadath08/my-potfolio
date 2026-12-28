const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

let csrfToken = ''

export function setCsrfToken(token) {
  csrfToken = token || ''
}

export function resolveAssetUrl(path) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${API_BASE}${path}`
}

async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const headers = { ...(options.headers || {}) }
  const isFormData = options.body instanceof FormData

  if (!isFormData && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && csrfToken) {
    headers['X-CSRF-Token'] = csrfToken
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
    body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
  })

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json() : null

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`)
    err.status = res.status
    err.fields = data?.fields || null
    throw err
  }
  return data
}

export const api = {
  // Public
  getPortfolio: () => request('/api/portfolio'),
  getProjects: (params = {}) => {
    const sp = new URLSearchParams()
    if (params.category) sp.set('category', params.category)
    if (params.q) sp.set('q', params.q)
    if (params.featured) sp.set('featured', 'true')
    const qs = sp.toString()
    return request(`/api/projects${qs ? `?${qs}` : ''}`)
  },
  getProjectDetail: (slug) => request(`/api/projects/${encodeURIComponent(slug)}`),
  submitContact: (payload) => request('/api/contact', { method: 'POST', body: payload }),
  resumeDownloadUrl: (inline = false) =>
    `${API_BASE}/api/resume/download${inline ? '?view=inline' : ''}`,

  // Auth
  getAuthMe: async () => {
    const res = await request('/api/auth/me')
    if (res.csrf_token) setCsrfToken(res.csrf_token)
    return res
  },
  getAuthStatus: () => request('/api/auth/status'),
  login: async (email, password, pin = '') => {
    const res = await request('/api/auth/login', {
      method: 'POST',
      body: { email, password, pin },
    })
    if (res.csrf_token) setCsrfToken(res.csrf_token)
    return res
  },
  logout: async () => {
    const res = await request('/api/auth/logout', { method: 'POST' })
    setCsrfToken('')
    return res
  },
  changePassword: (payload) =>
    request('/api/auth/change-password', { method: 'POST', body: payload }),
  setPin: (payload) => request('/api/auth/pin', { method: 'POST', body: payload }),
  removePin: (payload) => request('/api/auth/pin', { method: 'DELETE', body: payload }),

  // Admin
  getOverview: () => request('/api/admin/overview'),
  uploadAsset: (file, folder = 'images') => {
    const fd = new FormData()
    fd.append('folder', folder)
    fd.append('file', file)
    return request('/api/admin/upload', { method: 'POST', body: fd })
  },

  getProfile: () => request('/api/admin/profile'),
  updateProfile: (payload) => request('/api/admin/profile', { method: 'PUT', body: payload }),

  getSections: () => request('/api/admin/sections'),
  updateSections: (sections) =>
    request('/api/admin/sections', { method: 'PUT', body: { sections } }),

  getAdminProjects: () => request('/api/admin/projects'),
  createProject: (payload) => request('/api/admin/projects', { method: 'POST', body: payload }),
  updateProject: (id, payload) =>
    request(`/api/admin/projects/${id}`, { method: 'PUT', body: payload }),
  deleteProject: (id) => request(`/api/admin/projects/${id}`, { method: 'DELETE' }),
  reorderProjects: (order) =>
    request('/api/admin/projects/reorder', { method: 'PUT', body: { order } }),

  getAdminSkills: () => request('/api/admin/skills'),
  createSkill: (payload) => request('/api/admin/skills', { method: 'POST', body: payload }),
  updateSkill: (id, payload) => request(`/api/admin/skills/${id}`, { method: 'PUT', body: payload }),
  deleteSkill: (id) => request(`/api/admin/skills/${id}`, { method: 'DELETE' }),

  getAdminExperience: () => request('/api/admin/experience'),
  createExperience: (payload) => request('/api/admin/experience', { method: 'POST', body: payload }),
  updateExperience: (id, payload) =>
    request(`/api/admin/experience/${id}`, { method: 'PUT', body: payload }),
  deleteExperience: (id) => request(`/api/admin/experience/${id}`, { method: 'DELETE' }),

  getAdminEducation: () => request('/api/admin/education'),
  createEducation: (payload) => request('/api/admin/education', { method: 'POST', body: payload }),
  updateEducation: (id, payload) =>
    request(`/api/admin/education/${id}`, { method: 'PUT', body: payload }),
  deleteEducation: (id) => request(`/api/admin/education/${id}`, { method: 'DELETE' }),

  getAdminCertifications: () => request('/api/admin/certifications'),
  createCertification: (payload) =>
    request('/api/admin/certifications', { method: 'POST', body: payload }),
  updateCertification: (id, payload) =>
    request(`/api/admin/certifications/${id}`, { method: 'PUT', body: payload }),
  deleteCertification: (id) => request(`/api/admin/certifications/${id}`, { method: 'DELETE' }),

  getAdminPublications: () => request('/api/admin/publications'),
  createPublication: (payload) =>
    request('/api/admin/publications', { method: 'POST', body: payload }),
  updatePublication: (id, payload) =>
    request(`/api/admin/publications/${id}`, { method: 'PUT', body: payload }),
  deletePublication: (id) => request(`/api/admin/publications/${id}`, { method: 'DELETE' }),

  getAdminResumes: () => request('/api/admin/resumes'),
  uploadResume: (file, notes = '', isPublished = true) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('notes', notes)
    fd.append('is_published', String(isPublished))
    return request('/api/admin/resumes', { method: 'POST', body: fd })
  },
  publishResume: (id) => request(`/api/admin/resumes/${id}/publish`, { method: 'PUT' }),
  deleteResume: (id) => request(`/api/admin/resumes/${id}`, { method: 'DELETE' }),
  adminResumeDownloadUrl: (id, inline = false) =>
    `${API_BASE}/api/admin/resumes/${id}/download${inline ? '?view=inline' : ''}`,

  getAdminMessages: (status = '') =>
    request(`/api/admin/messages${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  updateMessageStatus: (id, status) =>
    request(`/api/admin/messages/${id}`, { method: 'PUT', body: { status } }),
  replyToMessage: (id, reply_text) =>
    request(`/api/admin/messages/${id}/reply`, { method: 'POST', body: { reply_text } }),
  deleteMessage: (id) => request(`/api/admin/messages/${id}`, { method: 'DELETE' }),
}

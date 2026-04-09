import apiClient from './api'

// 鹿隻相關 API
export const deerService = {
  getAll: (params) => apiClient.get('/deer/', { params }),
  getById: (id) => apiClient.get(`/deer/${id}/`),
  create: (data) => apiClient.post('/deer/', data),
  update: (id, data) => apiClient.put(`/deer/${id}/`, data),
  delete: (id) => apiClient.delete(`/deer/${id}/`),
  search: (q) => apiClient.get('/deer/search/', { params: { q } }),
  bloodlineQuery: (deerNo, maxDepth = 5) => apiClient.get('/deer/bloodline-query/', { params: { deer_no: deerNo, max_depth: maxDepth } }),
}

// 產品相關 API
export const productService = {
  getAll: (params) => apiClient.get('/products/', { params }),
  getById: (id) => apiClient.get(`/products/${id}/`),
  create: (data) => apiClient.post('/products/', data),
  update: (id, data) => apiClient.put(`/products/${id}/`, data),
  delete: (id) => apiClient.delete(`/products/${id}/`),
  byCategory: (category) => apiClient.get('/products/by_category/', { params: { category } }),
}

// 客戶相關 API
export const customerService = {
  getAll: (params) => apiClient.get('/customers/', { params }),
  getById: (id) => apiClient.get(`/customers/${id}/`),
  create: (data) => apiClient.post('/customers/', data),
  update: (id, data) => apiClient.put(`/customers/${id}/`, data),
  delete: (id) => apiClient.delete(`/customers/${id}/`),
  search: (q) => apiClient.get('/customers/search/', { params: { q } }),
}

// 銷售相關 API
export const saleService = {
  getAll: (params) => apiClient.get('/sales/', { params }),
  getById: (id) => apiClient.get(`/sales/${id}/`),
  create: (data) => apiClient.post('/sales/', data),
  update: (id, data) => apiClient.put(`/sales/${id}/`, data),
  delete: (id) => apiClient.delete(`/sales/${id}/`),
  getItems: (id) => apiClient.get(`/sales/${id}/items/`),
}

// 血統相關 API
export const bloodlineService = {
  getAll: (params) => apiClient.get('/bloodlines/', { params }),
  getById: (id) => apiClient.get(`/bloodlines/${id}/`),
  create: (data) => apiClient.post('/bloodlines/', data),
  update: (id, data) => apiClient.put(`/bloodlines/${id}/`, data),
  delete: (id) => apiClient.delete(`/bloodlines/${id}/`),
}

// 採收記錄相關 API
export const harvestService = {
  getAll: (params) => apiClient.get('/harvests/', { params }),
  getById: (id) => apiClient.get(`/harvests/${id}/`),
  create: (data) => apiClient.post('/harvests/', data),
  update: (id, data) => apiClient.put(`/harvests/${id}/`, data),
  delete: (id) => apiClient.delete(`/harvests/${id}/`),
}

// 國曆轉農曆與節氣 API
export const calendarService = {
  getByDate: (date) => apiClient.get('/calendar-info/', { params: { date } }),
}

export const authService = {
  login: (payload) => apiClient.post('/auth/login/', payload),
  logout: () => apiClient.post('/auth/logout/'),
  me: () => apiClient.get('/auth/me/'),
}

export const accountService = {
  getAll: () => apiClient.get('/auth/accounts/'),
  create: (payload) => apiClient.post('/auth/accounts/', payload),
  update: (id, payload) => apiClient.patch(`/auth/accounts/${id}/`, payload),
  delete: (id) => apiClient.delete(`/auth/accounts/${id}/`),
}

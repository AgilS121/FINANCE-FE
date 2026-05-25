import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
}

// ─── Chart of Accounts ───────────────────────────────────────────────────────
export const coaApi = {
  list: (company_id: number) =>
    api.get('/finance/accounts', { params: { company_id } }).then((r) => r.data.data),
  create: (d: object) =>
    api.post('/finance/accounts', d).then((r) => r.data.data),
  update: (id: number, d: object) =>
    api.put(`/finance/accounts/${id}`, d).then((r) => r.data.data),
  seed: (company_id: number) =>
    api.post('/finance/accounts/seed', { company_id }).then((r) => r.data.data),
}

// ─── Journals ────────────────────────────────────────────────────────────────
export const journalsApi = {
  list: (company_id: number, source?: string) =>
    api.get('/finance/journals', { params: { company_id, source } }).then((r) => r.data.data),
  get: (id: number) =>
    api.get(`/finance/journals/${id}`).then((r) => r.data.data),
  create: (d: object) =>
    api.post('/finance/journals', d).then((r) => r.data.data),
  void: (id: number) =>
    api.put(`/finance/journals/${id}/void`, {}).then((r) => r.data.data),
  ledger: (company_id: number, account_id: number, date_from: string, date_to: string) =>
    api.get('/finance/ledger', { params: { company_id, account_id, date_from, date_to } }).then((r) => r.data.data),
}

// ─── AP ──────────────────────────────────────────────────────────────────────
export const apApi = {
  list: (company_id: number, status?: string) =>
    api.get('/finance/ap', { params: { company_id, status } }).then((r) => r.data.data),
  get: (id: number) =>
    api.get(`/finance/ap/${id}`).then((r) => r.data.data),
  create: (d: object) =>
    api.post('/finance/ap', d).then((r) => r.data.data),
  payment: (id: number, d: object) =>
    api.post(`/finance/ap/${id}/payment`, d).then((r) => r.data.data),
  aging: (company_id: number) =>
    api.get('/finance/ap/aging', { params: { company_id } }).then((r) => r.data.data),
}

// ─── AR ──────────────────────────────────────────────────────────────────────
export const arApi = {
  list: (company_id: number, status?: string) =>
    api.get('/finance/ar', { params: { company_id, status } }).then((r) => r.data.data),
  get: (id: number) =>
    api.get(`/finance/ar/${id}`).then((r) => r.data.data),
  create: (d: object) =>
    api.post('/finance/ar', d).then((r) => r.data.data),
  payment: (id: number, d: object) =>
    api.post(`/finance/ar/${id}/payment`, d).then((r) => r.data.data),
  aging: (company_id: number) =>
    api.get('/finance/ar/aging', { params: { company_id } }).then((r) => r.data.data),
}

// ─── Reports ─────────────────────────────────────────────────────────────────
export const reportsApi = {
  dashboard: (company_id: number) =>
    api.get('/finance/dashboard', { params: { company_id } }).then((r) => r.data.data),
  trialBalance: (company_id: number, year?: number) =>
    api.get('/finance/reports/trial-balance', { params: { company_id, year } }).then((r) => r.data.data),
  incomeStatement: (company_id: number, year?: number, month?: number) =>
    api.get('/finance/reports/income-statement', { params: { company_id, year, month } }).then((r) => r.data.data),
  balanceSheet: (company_id: number, year?: number) =>
    api.get('/finance/reports/balance-sheet', { params: { company_id, year } }).then((r) => r.data.data),
}

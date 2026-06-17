import request from './request.js'

export function listExpenses(params) {
  return request.get('/expenses', { params })
}

export function createExpense(data) {
  return request.post('/expenses', data)
}

export function updateExpense(id, data) {
  return request.put(`/expenses/${id}`, data)
}

export function deleteExpense(id) {
  return request.delete(`/expenses/${id}`)
}

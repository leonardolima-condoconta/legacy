import { apiFetch } from './client'

export function listFinanciamentos(params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
  ).toString()
  return apiFetch(`/financiamentos${qs ? `?${qs}` : ''}`)
}

export function getFinanciamento(id) {
  return apiFetch(`/financiamentos/${id}`)
}

export function createFinanciamento(data) {
  return apiFetch('/financiamentos', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function deleteFinanciamento(id) {
  return apiFetch(`/financiamentos/${id}`, { method: 'DELETE' })
}

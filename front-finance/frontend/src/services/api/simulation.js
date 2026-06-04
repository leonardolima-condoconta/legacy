import { apiFetch } from './client'

export function runSimulation(input) {
  return apiFetch('/simulate', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

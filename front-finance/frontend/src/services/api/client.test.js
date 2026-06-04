import { describe, it, expect, vi } from 'vitest'
import { apiFetch } from './client'

describe('apiFetch', () => {
  it('retorna JSON em caso de sucesso', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ items: [] }),
    })
    const result = await apiFetch('/financiamentos')
    expect(result).toEqual({ items: [] })
  })

  it('lança erro em caso de status não-ok', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 })
    await expect(apiFetch('/financiamentos/999')).rejects.toThrow('API error 404')
  })
})

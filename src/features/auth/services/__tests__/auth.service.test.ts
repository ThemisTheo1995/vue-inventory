import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { authService } from '../auth.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

describe('auth service', () => {
  beforeEach(() => {
    vi.mocked(apiFetch).mockReset()
    localStorage.clear()
  })

  it('posts login credentials as URL-encoded form data', async () => {
    const response = { ok: true, json: vi.fn().mockResolvedValue({ workspace_id: 'ws-1' }) }
    vi.mocked(apiFetch).mockResolvedValue(response as unknown as Response)
    await expect(authService.login({ email: 'a@example.com', password: 'secret' })).resolves.toEqual({ workspace_id: 'ws-1' })
    expect(apiFetch).toHaveBeenCalledWith('/auth/login', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'username=a%40example.com&password=secret',
    }))
  })

  it('requires a selected workspace before fetching the current user', async () => {
    await expect(authService.getCurrentUser()).rejects.toThrow('No workspace selected')
    expect(apiFetch).not.toHaveBeenCalled()
  })

  it('uses the workspace id supplied by the route', async () => {
    const user = { id: 'user-1', workspace_id: 'ws-route' }
    vi.mocked(apiFetch).mockResolvedValue({ ok: true, json: vi.fn().mockResolvedValue(user) } as unknown as Response)
    await expect(authService.getCurrentUser('ws-route')).resolves.toEqual(user)
    expect(apiFetch).toHaveBeenCalledWith('/ws-route/me', { method: 'GET' })
  })
})

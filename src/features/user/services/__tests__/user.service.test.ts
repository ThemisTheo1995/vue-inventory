import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { userService } from '../user.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

describe('user service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('updates the authenticated user profile', async () => {
    const user = { id: 'user-1', email: 'new@example.com' }
    vi.mocked(apiFetch).mockResolvedValue({ ok: true, json: vi.fn().mockResolvedValue(user) } as Response)
    await expect(userService.updateUser('ws', { email: 'new@example.com' } as never)).resolves.toEqual(user)
    expect(apiFetch).toHaveBeenCalledWith('/ws/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'new@example.com' }),
    })
  })

  it('surfaces API details when a profile update fails', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({ detail: 'Email is already taken' }),
    } as unknown as Response)
    await expect(userService.updateUser('ws', { email: 'taken@example.com' } as never)).rejects.toThrow('Email is already taken')
  })
})

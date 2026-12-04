import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { dashboardService } from '../dashboard.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

describe('dashboard service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('loads dashboard data in the requested workspace', async () => {
    const data = { kpis: [], recent_orders: [] }
    vi.mocked(apiFetch).mockResolvedValue({ json: vi.fn().mockResolvedValue(data) } as Response)
    await expect(dashboardService.get('ws-1')).resolves.toEqual(data)
    expect(apiFetch).toHaveBeenCalledWith('/ws-1/dashboard', { method: 'GET' })
  })
})

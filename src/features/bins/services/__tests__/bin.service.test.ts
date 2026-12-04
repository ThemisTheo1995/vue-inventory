import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { binService } from '../bin.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('bin service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('supports repeated expand query parameters on bin details', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'bin-1' }) as Response)
    await binService.getBin('ws', 'bin-1', ['inventory_items', 'inventory_items.item'])
    const [url] = vi.mocked(apiFetch).mock.calls[0]
    const params = new URLSearchParams(url.split('?')[1])
    expect(params.getAll('expand')).toEqual(['inventory_items', 'inventory_items.item'])
  })

  it('sends create, update, and delete bin requests', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'bin-1' }) as Response)
    await binService.createBin('ws', { code: 'A-1' } as never)
    await binService.updateBin('ws', 'bin-1', { zone: 'A' } as never)
    await binService.deleteBin('ws', 'bin-1')
    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws/bins', 'POST'],
      ['/ws/bins/bin-1', 'PATCH'],
      ['/ws/bins/bin-1', 'DELETE'],
    ])
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { inventoryService } from '../inventory.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('inventory service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('combines pagination, search, repeated expansions, and filters', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ items: [] }) as Response)
    await inventoryService.getInventories('ws', 'bolt', 2, 10, ['item', 'bin'], { is_deleted: false })
    const [url] = vi.mocked(apiFetch).mock.calls[0]
    const params = new URLSearchParams(url.split('?')[1])
    expect(params.get('search')).toBe('bolt')
    expect(params.get('page')).toBe('2')
    expect(params.get('limit')).toBe('10')
    expect(params.getAll('expand')).toEqual(['item', 'bin'])
    expect(params.get('is_deleted')).toBe('false')
  })

  it('creates stock movements and transfers through their dedicated endpoints', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'movement-1' }) as Response)
    await inventoryService.createStockMovement('ws', { item_id: 'item-1' } as never)
    await inventoryService.transferStock('ws', { item_id: 'item-1' } as never)
    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws/inventory/movements', 'POST'],
      ['/ws/inventory/transfer-bin-to-bin', 'POST'],
    ])
  })
})

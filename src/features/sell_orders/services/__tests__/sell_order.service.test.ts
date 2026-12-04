import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { sellOrderService } from '../sell_order.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('sell order service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('requests order lines from the selected order', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'line-1' }) as Response)
    await sellOrderService.addLine('ws', 'so-1', { item_id: 'item-1' } as never)
    await sellOrderService.updateLine('ws', 'so-1', 'line-1', { quantity: 2 } as never)
    await sellOrderService.removeLine('ws', 'so-1', 'line-1')
    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws/sell-orders/so-1/lines', 'POST'],
      ['/ws/sell-orders/so-1/lines/line-1', 'PATCH'],
      ['/ws/sell-orders/so-1/lines/line-1', 'DELETE'],
    ])
  })

  it('serializes order status filters in list queries', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ items: [] }) as Response)
    await sellOrderService.getAll('ws', 1, 8, { status: 'SENT', is_deleted: false })
    const [url] = vi.mocked(apiFetch).mock.calls[0]
    const params = new URLSearchParams(url.split('?')[1])
    expect(params.get('status')).toBe('SENT')
    expect(params.get('is_deleted')).toBe('false')
  })
})

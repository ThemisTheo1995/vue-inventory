import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { purchaseOrderService } from '../purchase_order.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('purchase order service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('filters and paginates order list requests', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ items: [] }) as Response)
    await purchaseOrderService.getAll('ws', 2, 25, { status: 'DRAFT', empty: '', absent: null })
    const [url] = vi.mocked(apiFetch).mock.calls[0]
    const params = new URLSearchParams(url.split('?')[1])
    expect(params.get('page')).toBe('2')
    expect(params.get('limit')).toBe('25')
    expect(params.get('status')).toBe('DRAFT')
    expect(params.has('empty')).toBe(false)
    expect(params.has('absent')).toBe(false)
  })

  it('routes order line changes under the selected order', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'line-1' }) as Response)
    await purchaseOrderService.addLine('ws', 'po-1', { item_id: 'item-1' } as never)
    await purchaseOrderService.updateLine('ws', 'po-1', 'line-1', { quantity: 3 })
    await purchaseOrderService.removeLine('ws', 'po-1', 'line-1')
    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws/purchase-orders/po-1/lines', 'POST'],
      ['/ws/purchase-orders/po-1/lines/line-1', 'PATCH'],
      ['/ws/purchase-orders/po-1/lines/line-1', 'DELETE'],
    ])
  })
})

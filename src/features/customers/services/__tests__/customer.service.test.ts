import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { customerService } from '../customer.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('customer service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('builds paginated search requests', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ items: [], total: 0 }) as Response)
    await customerService.getAll('ws', 'Ada Lovelace', 3, 15)
    const [url, options] = vi.mocked(apiFetch).mock.calls[0]
    const params = new URLSearchParams(url.split('?')[1])
    expect(url.split('?')[0]).toBe('/ws/customers')
    expect(params.get('search')).toBe('Ada Lovelace')
    expect(params.get('page')).toBe('3')
    expect(params.get('limit')).toBe('15')
    expect(options?.method).toBe('GET')
  })

  it('uses POST, PATCH, and DELETE for customer mutations', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'customer-1' }) as Response)
    await customerService.create('ws', { first_name: 'Ada', email: 'ada@example.com' } as never)
    await customerService.update('ws', 'customer-1', { first_name: 'Augusta' })
    await customerService.delete('ws', 'customer-1')
    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws/customers', 'POST'],
      ['/ws/customers/customer-1', 'PATCH'],
      ['/ws/customers/customer-1', 'DELETE'],
    ])
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { supplierService } from '../supplier.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('supplier service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('loads a supplier by workspace and id', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'supplier-1' }) as Response)
    await expect(supplierService.getOne('ws', 'supplier-1')).resolves.toEqual({ id: 'supplier-1' })
    expect(apiFetch).toHaveBeenCalledWith('/ws/suppliers/supplier-1', { method: 'GET' })
  })

  it('sends supplier create, update, and delete requests', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'supplier-1' }) as Response)
    await supplierService.create('ws', { name: 'Acme' } as never)
    await supplierService.update('ws', 'supplier-1', { name: 'Acme Ltd' } as never)
    await supplierService.delete('ws', 'supplier-1')
    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws/suppliers', 'POST'],
      ['/ws/suppliers/supplier-1', 'PATCH'],
      ['/ws/suppliers/supplier-1', 'DELETE'],
    ])
  })
})

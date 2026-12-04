import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { searchService } from '../search.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

describe('search service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('skips empty or whitespace-only queries', async () => {
    await expect(searchService.search('ws', '   ')).resolves.toEqual([])
    expect(apiFetch).not.toHaveBeenCalled()
  })

  it('encodes the query and suppresses global error toasts', async () => {
    const results = [{ id: 'item-1', type: 'item' }]
    vi.mocked(apiFetch).mockResolvedValue({ json: vi.fn().mockResolvedValue(results) } as Response)
    await expect(searchService.search('ws', 'blue widget', 5)).resolves.toEqual(results)
    expect(apiFetch).toHaveBeenCalledWith('/ws/search?q=blue+widget&limit=5', { method: 'GET' }, false)
  })
})

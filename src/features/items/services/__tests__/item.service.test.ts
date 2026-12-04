import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { itemService } from '../item.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('item service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('builds list query parameters and returns the response data', async () => {
    const data = { items: [], total: 0 }
    vi.mocked(apiFetch).mockResolvedValue(response(data) as Response)

    await expect(itemService.getAll('ws-1', 'blue widget', 2, 10, { category: 'Parts' } as never)).resolves.toEqual(data)

    const [url, options] = vi.mocked(apiFetch).mock.calls[0]
    expect(url).toContain('/ws-1/items?')
    const query = new URLSearchParams(url.split('?')[1])
    expect(query.get('search')).toBe('blue widget')
    expect(query.get('page')).toBe('2')
    expect(query.get('limit')).toBe('10')
    expect(query.get('category')).toBe('Parts')
    expect(options?.method).toBe('GET')
  })

  it('sends create, update, and delete requests to the item resource', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'item-1' }) as Response)
    await itemService.create('ws-1', { name: 'Widget' } as never)
    await itemService.update('ws-1', 'item-1', { name: 'New Widget' } as never)
    await itemService.delete('ws-1', 'item-1')

    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws-1/items', 'POST'],
      ['/ws-1/items/item-1', 'PATCH'],
      ['/ws-1/items/item-1', 'DELETE'],
    ])
    expect(vi.mocked(apiFetch).mock.calls[0][1]?.body).toBe(JSON.stringify({ name: 'Widget' }))
    expect(vi.mocked(apiFetch).mock.calls[1][1]?.body).toBe(JSON.stringify({ name: 'New Widget' }))
  })

  it('streams newline-delimited bulk upload events, including a final unterminated line', async () => {
    const encoder = new TextEncoder()
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('{"type":"progress","count":1}\n{"type":"complete"}'))
        controller.close()
      },
    })
    vi.mocked(apiFetch).mockResolvedValue({ ok: true, body: stream } as Response)
    const file = new File(['name\nWidget'], 'items.csv', { type: 'text/csv' })

    const events = []
    for await (const event of itemService.bulkUpload('ws-1', file)) events.push(event)

    expect(events).toEqual([{ type: 'progress', count: 1 }, { type: 'complete' }])
    const [url, options] = vi.mocked(apiFetch).mock.calls[0]
    expect(url).toBe('/ws-1/items/bulk-upload')
    expect(options?.method).toBe('POST')
    expect(options?.body).toBeInstanceOf(FormData)
  })

  it('rejects malformed streaming responses', async () => {
    const encoder = new TextEncoder()
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('not-json\n'))
        controller.close()
      },
    })
    vi.mocked(apiFetch).mockResolvedValue({ ok: true, body: stream } as Response)

    await expect(async () => {
      for await (const _event of itemService.bulkUpload('ws-1', new File([], 'items.csv'))) { /* consume */ }
    }).rejects.toThrow('Invalid response received from the import service.')
  })
})

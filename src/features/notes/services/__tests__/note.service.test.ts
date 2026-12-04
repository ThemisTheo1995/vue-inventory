import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { noteService } from '../note.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown) => ({ json: vi.fn().mockResolvedValue(data) })

describe('note service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('requests a page of notes with pagination', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ items: [] }) as Response)
    await noteService.getAll('ws', 4, 12)
    expect(apiFetch).toHaveBeenCalledWith('/ws/notes?page=4&limit=12', { method: 'GET' })
  })

  it('sends note create, update, and delete requests', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'note-1' }) as Response)
    await noteService.create('ws', { title: 'Reminder' } as never)
    await noteService.update('ws', 'note-1', { title: 'Updated' } as never)
    await noteService.delete('ws', 'note-1')
    expect(vi.mocked(apiFetch).mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/ws/notes', 'POST'],
      ['/ws/notes/note-1', 'PATCH'],
      ['/ws/notes/note-1', 'DELETE'],
    ])
  })
})

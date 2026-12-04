// src/services/item.service.ts

import { apiFetch } from '@/utils/apiFetch'
import type {
  Item,
  ItemCreate,
  ItemUpdate,
  ItemFilterParams,
  PaginatedItems,
  BulkUploadEvent,
} from '../types/item.types'

class ItemService {

  async getAll(
    workspaceId: string, 
    search?: string, 
    page = 1, 
    limit = 20,
    filters?: ItemFilterParams
  ): Promise<PaginatedItems> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    })
    
    if (search) {
      params.append('search', search)
    }

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value))
        }
      })
    }
    
    const response = await apiFetch(`/${workspaceId}/items?${params}`, { 
      method: 'GET'
    })
    
    return await response.json()
  }

  async getOne(workspaceId: string, itemId: string): Promise<Item> {
    const response = await apiFetch(`/${workspaceId}/items/${itemId}`, { 
      method: 'GET'
    })
    
    return await response.json()
  }

  async create(workspaceId: string, payload: ItemCreate): Promise<Item> {
    const response = await apiFetch(`/${workspaceId}/items`, {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    
    return await response.json()
  }

  async *bulkUpload(
    workspaceId: string,
    file: File,
  ): AsyncGenerator<BulkUploadEvent> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await apiFetch(
      `/${workspaceId}/items/bulk-upload`,
      {
        method: 'POST',
        body: formData,
      },
    )

    if (!response.ok) {
      let message = 'Failed to upload CSV file.'

      try {
        const error = await response.json()
        message = error.detail || message
      } catch {
      }

      throw new Error(
        Array.isArray(message)
          ? message.map((item: any) => item.msg).join(', ')
          : message,
      )
    }

    if (!response.body) {
      throw new Error('Your browser does not support response streaming.')
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    const parseLine = (line: string): BulkUploadEvent | null => {
      const trimmed = line.trim()

      if (!trimmed) return null

      try {
        return JSON.parse(trimmed) as BulkUploadEvent
      } catch {
        throw new Error('Invalid response received from the import service.')
      }
    }

    try {
      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        buffer += decoder.decode(value, { stream: true })

        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          const event = parseLine(line)

          if (event) {
            yield event
          }
        }
      }

      buffer += decoder.decode()

      if (buffer.trim()) {
        const event = parseLine(buffer)

        if (event) {
          yield event
        }
      }
    } finally {
      reader.releaseLock()
    }
  }

  async update(workspaceId: string, itemId: string, payload: ItemUpdate): Promise<Item> {
    const response = await apiFetch(`/${workspaceId}/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    })
    
    return await response.json()
  }

  async delete(workspaceId: string, itemId: string): Promise<void> {
    await apiFetch(`/${workspaceId}/items/${itemId}`, {
      method: 'DELETE'
    })
  }
}

export const itemService = new ItemService()

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { workspaceContactService } from '../contact.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

describe('workspace contact service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('rejects invalid workspace identifiers before making a request', async () => {
    await expect(workspaceContactService.getWorkspaceContact('undefined')).rejects.toThrow('Invalid workspace ID')
    await expect(workspaceContactService.updateWorkspaceContact('', { name: 'Acme' })).rejects.toThrow('Invalid workspace ID')
    expect(apiFetch).not.toHaveBeenCalled()
  })

  it('converts contact update fields to snake case', async () => {
    const data = { id: 'ws', address_line1: '1 High Street' }
    vi.mocked(apiFetch).mockResolvedValue({ ok: true, json: vi.fn().mockResolvedValue(data) } as Response)
    await expect(workspaceContactService.updateWorkspaceContact('ws', { addressLine1: '1 High Street' } as never)).resolves.toEqual(data)
    expect(apiFetch).toHaveBeenCalledWith('/ws', {
      method: 'PATCH',
      body: JSON.stringify({ address_line1: '1 High Street' }),
    })
  })
})

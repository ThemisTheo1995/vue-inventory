import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/utils/apiFetch'
import { permissionService } from '../permissions.service'

vi.mock('@/utils/apiFetch', () => ({ apiFetch: vi.fn() }))

const response = (data: unknown = {}) => ({ ok: true, json: vi.fn().mockResolvedValue(data) })

describe('permission service', () => {
  beforeEach(() => vi.mocked(apiFetch).mockReset())

  it('loads the workspace member list', async () => {
    const members = [{ id: 'member-1', role: 'read_only' }]
    vi.mocked(apiFetch).mockResolvedValue(response(members) as Response)

    await expect(permissionService.getMembers('ws-1')).resolves.toEqual(members)
    expect(apiFetch).toHaveBeenCalledWith('/ws-1/workspace-users', { method: 'GET' })
  })

  it('serializes invite and update payload keys to snake case', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response({ id: 'member-1' }) as Response)

    await permissionService.inviteMember('ws-1', {
      email: 'person@example.com',
      role: 'mixed',
      permissions: [{ module: 'purchase_orders', permission: 'update' }],
    })
    await permissionService.updateMember('ws-1', 'member-1', {
      role: 'mixed',
      permissions: [{ module: 'sell_orders', permission: 'read' }],
    })

    expect(JSON.parse(vi.mocked(apiFetch).mock.calls[0][1]?.body as string)).toEqual({
      email: 'person@example.com',
      role: 'mixed',
      permissions: [{ module: 'purchase_orders', permission: 'update' }],
    })
    expect(vi.mocked(apiFetch).mock.calls[0][0]).toBe('/ws-1/workspace-users/invite')
    expect(vi.mocked(apiFetch).mock.calls[1][0]).toBe('/ws-1/workspace-users/member-1')
  })

  it('marks a member deleted when removing access', async () => {
    vi.mocked(apiFetch).mockResolvedValue(response() as Response)
    await permissionService.removeMember('ws-1', 'member-1')

    expect(apiFetch).toHaveBeenCalledWith('/ws-1/workspace-users/member-1', {
      method: 'PATCH',
      body: JSON.stringify({ is_deleted: true }),
    })
  })

  it('rejects failed member requests', async () => {
    vi.mocked(apiFetch).mockResolvedValue({ ok: false } as Response)
    await expect(permissionService.getMember('ws-1', 'member-1')).rejects.toThrow('Failed to fetch workspace member')
    await expect(permissionService.inviteMember('ws-1', { email: 'a@b.com', role: 'read_only' })).rejects.toThrow('Failed to send workspace invitation')
    await expect(permissionService.removeMember('ws-1', 'member-1')).rejects.toThrow('Failed to remove member from workspace')
  })
})

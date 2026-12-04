import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { authService, type AuthUser } from '@/features/auth/services/auth.service'
import router from '../index'

vi.mock('@/features/auth/services/auth.service', () => ({
  authService: { getCurrentUser: vi.fn() },
}))

const workspaceId = '123e4567-e89b-42d3-a456-426614174000'

const makeUser = (role: AuthUser['role'], permissions: AuthUser['permissions'] = []): AuthUser => ({
  id: 'user-1',
  workspace_user_id: 'member-1',
  email: 'member@example.com',
  first_name: 'Taylor',
  last_name: 'User',
  workspace_id: workspaceId,
  role,
  status: 'active',
  permissions,
})

describe('router permission guards', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.mocked(authService.getCurrentUser).mockReset()
  })

  it('allows a user with module read access to open the module route directly', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(makeUser('mixed', [
      { module: 'items', permission: 'read' },
    ]))

    await router.push({ name: 'items', params: { workspaceId } })

    expect(router.currentRoute.value.name).toBe('items')
  })

  it('redirects a user without module read access to an accessible module', async () => {
    const secondWorkspaceId = '123e4567-e89b-42d3-a456-426614174001'
    vi.mocked(authService.getCurrentUser).mockResolvedValue({
      ...makeUser('mixed', [{ module: 'inventory', permission: 'read' }]),
      workspace_id: secondWorkspaceId,
    })

    await router.push({ name: 'items', params: { workspaceId: secondWorkspaceId } })

    expect(router.currentRoute.value.name).toBe('inventory')
    expect(router.currentRoute.value.params.workspaceId).toBe(secondWorkspaceId)
  })

  it('restricts member management routes to eligible roles', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(makeUser('read_only', [
      { module: 'settings', permission: 'read' },
    ]))

    await router.push({ name: 'settings-permissions', params: { workspaceId } })

    expect(router.currentRoute.value.name).toBe('settings')
  })
})

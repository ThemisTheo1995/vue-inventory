import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { authService } from '../auth.service'
import { useAuthStore } from '../auth.store'
import type { AuthUser } from '../auth.service'

vi.mock('../auth.service', () => ({
  authService: { getCurrentUser: vi.fn() },
}))

const user: AuthUser = {
  id: 'user-1',
  workspace_user_id: 'member-1',
  email: 'member@example.com',
  first_name: 'Taylor',
  last_name: 'User',
  workspace_id: 'workspace-1',
  role: 'mixed',
  status: 'active',
  permissions: [
    { module: 'items', permission: 'update' },
    { module: 'customers', permission: 'read' },
  ],
}

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.mocked(authService.getCurrentUser).mockReset()
  })

  it('starts unauthenticated and denies module permissions', () => {
    const store = useAuthStore()
    expect(store.isAuthenticated).toBe(false)
    expect(store.canReadModule('items')).toBe(false)
    expect(store.canUpdateModule('items')).toBe(false)
    expect(store.canDeleteModule('items')).toBe(false)
  })

  it('sets user state and persists workspace context', () => {
    const store = useAuthStore()
    store.setUser(user)

    expect(store.isAuthenticated).toBe(true)
    expect(localStorage.getItem('workspace_id')).toBe('workspace-1')
    expect(localStorage.getItem('role')).toBe('mixed')
    expect(store.canUpdateModule('items')).toBe(true)
    expect(store.canReadModule('customers')).toBe(true)
    expect(store.canUpdateModule('customers')).toBe(false)
    expect(store.canReadModule('bins')).toBe(false)
  })

  it('initializes from the authenticated user response', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(user)
    const store = useAuthStore()

    await store.initialize('workspace-1')

    expect(authService.getCurrentUser).toHaveBeenCalledWith('workspace-1')
    expect(store.user).toEqual(user)
    expect(store.initialized).toBe(true)
  })

  it('clears state and marks initialization complete when loading fails', async () => {
    vi.mocked(authService.getCurrentUser).mockRejectedValue(new Error('Unauthenticated'))
    const store = useAuthStore()
    store.setUser(user)

    await expect(store.initialize('workspace-1')).rejects.toThrow('Unauthenticated')

    expect(store.user).toBeNull()
    expect(store.initialized).toBe(true)
    expect(localStorage.getItem('workspace_id')).toBeNull()
  })

  it('updates user data and clears persisted values on logout', () => {
    const store = useAuthStore()
    store.setUser(user)
    store.updateUserData({ role: 'read_only' })
    expect(store.user?.role).toBe('read_only')
    expect(localStorage.getItem('role')).toBe('read_only')

    store.clearUser()
    expect(store.isAuthenticated).toBe(false)
    expect(localStorage.getItem('role')).toBeNull()
  })
})

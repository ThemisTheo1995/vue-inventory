
import { defineStore } from 'pinia'
import type { AuthUser } from '../services/auth.service'
import { authService } from '../services/auth.service'
import {
  canReadModule as canReadWorkspaceModule,
  canUpdateModule as canUpdateWorkspaceModule,
  canDeleteModule as canDeleteWorkspaceModule,
} from '@/features/settings/permissions'
import type { WorkspaceModule } from '@/features/settings/types'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
    initialized: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,

    canReadModule: (state) => (module: WorkspaceModule): boolean => {
      if (!state.user) return false

      return canReadWorkspaceModule(
        {
          role: state.user.role,
          permissions: state.user.permissions,
        },
        module,
      )
    },

    canUpdateModule: (state) => (module: WorkspaceModule): boolean => {
      if (!state.user) return false

      return canUpdateWorkspaceModule(
        {
          role: state.user.role,
          permissions: state.user.permissions,
        },
        module,
      )
    },

    canDeleteModule: (state) => (module: WorkspaceModule): boolean => {
      if (!state.user) return false

      return canDeleteWorkspaceModule(
        {
          role: state.user.role,
          permissions: state.user.permissions,
        },
        module,
      )
    },
  },

  actions: {
    async initialize(workspaceIdFromUrl?: string) {
      try {
        const user = await authService.getCurrentUser(workspaceIdFromUrl)
        this.setUser(user)
      } catch (error) {
        this.clearUser()
        throw error
      } finally {
        this.initialized = true
      }
    },

    setUser(user: AuthUser) {
      this.user = user

      localStorage.setItem('workspace_id', user.workspace_id)
      localStorage.setItem('role', user.role)
      localStorage.setItem('status', user.status)
    },

    updateUserData(partialUser: Partial<AuthUser>) {
      if (!this.user) return

      this.user = { ...this.user, ...partialUser }

      if (partialUser.workspace_id) {
        localStorage.setItem('workspace_id', partialUser.workspace_id)
      }
      if (partialUser.role) {
        localStorage.setItem('role', partialUser.role)
      }
      if (partialUser.status) {
        localStorage.setItem('status', partialUser.status)
      }
    },

    clearUser() {
      this.user = null

      localStorage.removeItem('workspace_id')
      localStorage.removeItem('role')
      localStorage.removeItem('status')
    },
  },
})

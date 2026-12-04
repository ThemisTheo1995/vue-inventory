
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import type { WorkspaceModule } from '@/features/settings/types.ts'

import BaseLayout from '../components/layout/BaseLayout.vue'

import { authRoutes } from '../features/auth/routes'
import { binsRoutes } from '../features/bins/routes'
import { dashboardRoutes } from '../features/dashboard/routes'
import { settingsRoutes } from '../features/settings/routes'
import { RootRoute } from '../features/root/routes'
import { customersRoutes } from '../features/customers/routes'
import { suppliersRoutes } from '../features/suppliers/routes'
import { inventoryRoutes } from '../features/inventory/routes'
import { itemsRoutes } from '../features/items/routes'
import { purchaseOrdersRoutes } from '../features/purchase_orders/routes'
import { sellOrdersRoutes } from '../features/sell_orders/routes'
import { userRoutes } from '../features/user/routes'

import { useAuthStore } from '../features/auth/services/auth.store'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    module?: WorkspaceModule
    requiresMemberManagement?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    RootRoute,
    authRoutes,

    {
      path: '/:workspaceId',
      component: BaseLayout,
      children: [
        userRoutes,
        dashboardRoutes,
        settingsRoutes,
        customersRoutes,
        suppliersRoutes,
        inventoryRoutes,
        itemsRoutes,
        purchaseOrdersRoutes,
        sellOrdersRoutes,
        binsRoutes,
      ],
    },

    {
      path: '/:pathMatch(.*)*',
      redirect: '/auth',
    },
  ],
})

const workspaceUuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[4][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const fallbackModules: {
  module: WorkspaceModule
  routeName: string
}[] = [
  { module: 'dashboard', routeName: 'dashboard' },
  { module: 'items', routeName: 'items' },
  { module: 'inventory', routeName: 'inventory' },
  { module: 'bins', routeName: 'bins' },
  { module: 'purchase_orders', routeName: 'purchase-orders' },
  { module: 'sell_orders', routeName: 'sell-orders' },
  { module: 'customers', routeName: 'customers' },
  { module: 'suppliers', routeName: 'suppliers' },
  { module: 'settings', routeName: 'settings' },
]

router.beforeEach(async (to) => {
  // Public routes do not require authentication.
  if (to.meta.public) {
    return true
  }

  const workspaceId = to.params.workspaceId as string | undefined

  // Validate workspace URL.
  if (workspaceId && !workspaceUuidPattern.test(workspaceId)) {
    return { name: 'auth' }
  }

  const authStore = useAuthStore()

  // Initialize or reload authentication when the workspace changes.
  if (
    !authStore.initialized ||
    (workspaceId && authStore.user?.workspace_id !== workspaceId)
  ) {
    try {
      await authStore.initialize(workspaceId)
    } catch {
      return { name: 'auth' }
    }
  }

  // No valid authenticated user.
  if (!authStore.isAuthenticated || !authStore.user) {
    return { name: 'auth' }
  }

  // Ensure the authenticated workspace matches the requested workspace.
  if (
    workspaceId &&
    authStore.user.workspace_id !== workspaceId
  ) {
    return { name: 'auth' }
  }

  // Module-level read permission.
  const requiredModule = to.meta.module

  if (
    requiredModule &&
    !authStore.canReadModule(requiredModule)
  ) {
    const accessibleModule = fallbackModules.find(({ module }) =>
      authStore.canReadModule(module),
    )

    if (accessibleModule) {
      return {
        name: accessibleModule.routeName,
        params: { workspaceId: authStore.user.workspace_id },
      }
    }

    // A user may have no module permissions but still access
    // their own workspace-user profile.
    return {
      name: 'workspace-user',
      params: { workspaceId: authStore.user.workspace_id },
    }
  }

  // Member-management permission.
  if (to.meta.requiresMemberManagement) {
    const canManageMembers =
      authStore.user.role === 'full_admin' ||
      authStore.user.role === 'edit_only'

    if (!canManageMembers) {
      // Prefer the general Settings page if accessible.
      if (authStore.canReadModule('settings')) {
        return {
          name: 'settings',
          params: { workspaceId: authStore.user.workspace_id },
        }
      }

      // Otherwise find another accessible module.
      const accessibleModule = fallbackModules.find(({ module }) =>
        authStore.canReadModule(module),
      )

      if (accessibleModule) {
        return {
          name: accessibleModule.routeName,
          params: { workspaceId: authStore.user.workspace_id },
        }
      }

      return {
        name: 'workspace-user',
        params: { workspaceId: authStore.user.workspace_id },
      }
    }
  }

  return true
})

export default router

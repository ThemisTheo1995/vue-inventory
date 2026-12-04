
import type {
  ModulePermission,
  Role,
  WorkspaceModule,
} from './types'

export type PermissionAction = 'read' | 'update' | 'delete'

interface PermissionContext {
  role: Role
  permissions?: ModulePermission[] | null
}

/**
 * Determines whether a workspace member can perform an action
 * within a module.
 *
 * The backend remains the source of truth. This evaluator controls
 * frontend visibility and interaction only.
 */
export function canAccessModule(
  context: PermissionContext,
  module: WorkspaceModule,
  action: PermissionAction,
): boolean {
  const { role } = context
  const permissions = context.permissions ?? []

  if (action === 'delete') {
    return role === 'full_admin'
  }

  switch (role) {
    case 'full_admin':
      return true

    case 'edit_only':
      return action === 'read' || action === 'update'

    case 'read_only':
      return action === 'read'

    case 'mixed': {
      const modulePermission = permissions.find(
        (permission) => permission.module === module,
      )

      // Missing permissions and NO_ACCESS both fail closed.
      if (!modulePermission) {
        return false
      }

      switch (modulePermission.permission) {
        case 'no_access':
          return false

        case 'read':
          return action === 'read'

        case 'update':
          return action === 'read' || action === 'update'

        default:
          return false
      }
    }

    default:
      return false
  }
}

/**
 * Convenience helpers for common UI checks.
 */
export function canReadModule(
  context: PermissionContext,
  module: WorkspaceModule,
): boolean {
  return canAccessModule(context, module, 'read')
}

export function canUpdateModule(
  context: PermissionContext,
  module: WorkspaceModule,
): boolean {
  return canAccessModule(context, module, 'update')
}

export function canDeleteModule(
  context: PermissionContext,
  module: WorkspaceModule,
): boolean {
  return canAccessModule(context, module, 'delete')
}


import { keysToSnake } from '@/utils/caseTransformer'
import { apiFetch } from '@/utils/apiFetch'
import type {
  InvitePayload,
  ModulePermission,
  Role,
} from '../types'

export interface WorkspaceMember {
  id: string
  name: string | null
  email: string
  role: Role
  status: 'active' | 'pending'
  permissions?: ModulePermission[]
}

export interface UpdateMemberPayload {
  role: Role
  permissions?: ModulePermission[]
}

class PermissionService {
  async getMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    const response = await apiFetch(`/${workspaceId}/workspace-users`, {
      method: 'GET',
    })

    if (!response.ok) {
      throw new Error('Failed to fetch workspace members')
    }

    return response.json()
  }

  async getMember(
    workspaceId: string,
    workspaceUserId: string,
  ): Promise<WorkspaceMember> {
    const response = await apiFetch(
      `/${workspaceId}/workspace-users/${workspaceUserId}`,
      {
        method: 'GET',
      },
    )

    if (!response.ok) {
      throw new Error('Failed to fetch workspace member')
    }

    return response.json()
  }

  async inviteMember(
    workspaceId: string,
    payload: InvitePayload,
  ): Promise<WorkspaceMember> {
    const snakePayload = keysToSnake(payload)

    const response = await apiFetch(
      `/${workspaceId}/workspace-users/invite`,
      {
        method: 'POST',
        body: JSON.stringify(snakePayload),
      },
    )

    if (!response.ok) {
      throw new Error('Failed to send workspace invitation')
    }

    return response.json()
  }

  async updateMember(
    workspaceId: string,
    workspaceUserId: string,
    payload: UpdateMemberPayload,
  ): Promise<WorkspaceMember> {
    const snakePayload = keysToSnake(payload)

    const response = await apiFetch(
      `/${workspaceId}/workspace-users/${workspaceUserId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(snakePayload),
      },
    )

    if (!response.ok) {
      throw new Error('Failed to update workspace member')
    }

    return response.json()
  }

  async removeMember(
    workspaceId: string,
    workspaceUserId: string,
  ): Promise<void> {
    const response = await apiFetch(
      `/${workspaceId}/workspace-users/${workspaceUserId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ is_deleted: true }),
      },
    )

    if (!response.ok) {
      throw new Error('Failed to remove member from workspace')
    }
  }
}

export const permissionService = new PermissionService()

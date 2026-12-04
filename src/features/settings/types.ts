
/* Workspace permissions */

export type Role =
  | 'full_admin'
  | 'edit_only'
  | 'read_only'
  | 'mixed'

export type InvitationStatus = 'active' | 'pending'

export type WorkspaceModule =
  | 'dashboard'
  | 'bins'
  | 'items'
  | 'inventory'
  | 'purchase_orders'
  | 'sell_orders'
  | 'customers'
  | 'suppliers'
  | 'settings'

export type WorkspacePermission = 'no_access' | 'read' | 'update'

export interface ModulePermission {
  module: WorkspaceModule
  permission: WorkspacePermission
}

export interface RoleDefinition {
  name: string
  description: string
  scopes: string[]
}

export interface TeamMember {
  id: string
  name: string | null
  email: string
  role: Role
  status: InvitationStatus
  permissions?: ModulePermission[]
}

export interface InvitePayload {
  email: string
  role: Role
  permissions?: ModulePermission[]
}

/* Contact */

export interface WorkspaceContact {
  id: string
  name: string
  email: string | null
  phone_number: string | null
  address_line1: string | null
  address_line2: string | null
  city: string | null
  postal_code: string | null
  country: string | null
}

export interface WorkspaceContactUpdate extends Partial<WorkspaceContact> {}

/* Pricing */

type MetricUsage = {
  used: number
  total: number
}

type PlanUsage = {
  metrics: {
    api_request?: MetricUsage
    listings_request?: MetricUsage
  }
}

export type UsageResponse = {
  workspace_id: string
  plans: Record<string, PlanUsage>
}

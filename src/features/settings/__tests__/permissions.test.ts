import { describe, expect, it } from 'vitest'
import {
  canAccessModule,
  canDeleteModule,
  canReadModule,
  canUpdateModule,
} from '../permissions'
import type { ModulePermission, Role, WorkspaceModule } from '../types'

const modules: WorkspaceModule[] = [
  'dashboard', 'bins', 'items', 'inventory', 'purchase_orders',
  'sell_orders', 'customers', 'suppliers', 'settings',
]

describe('workspace module permissions', () => {
  it.each(modules)('full_admin has all access to %s', (module) => {
    expect(canReadModule({ role: 'full_admin' }, module)).toBe(true)
    expect(canUpdateModule({ role: 'full_admin' }, module)).toBe(true)
    expect(canDeleteModule({ role: 'full_admin' }, module)).toBe(true)
  })

  it.each(modules)('edit_only can read and update %s but cannot delete', (module) => {
    expect(canReadModule({ role: 'edit_only' }, module)).toBe(true)
    expect(canUpdateModule({ role: 'edit_only' }, module)).toBe(true)
    expect(canDeleteModule({ role: 'edit_only' }, module)).toBe(false)
  })

  it.each(modules)('read_only can only read %s', (module) => {
    expect(canReadModule({ role: 'read_only' }, module)).toBe(true)
    expect(canUpdateModule({ role: 'read_only' }, module)).toBe(false)
    expect(canDeleteModule({ role: 'read_only' }, module)).toBe(false)
  })

  it('applies mixed permissions per module and fails closed when absent', () => {
    const permissions: ModulePermission[] = [
      { module: 'items', permission: 'update' },
      { module: 'customers', permission: 'read' },
      { module: 'suppliers', permission: 'no_access' },
    ]
    const context = { role: 'mixed' as Role, permissions }

    expect(canAccessModule(context, 'items', 'read')).toBe(true)
    expect(canAccessModule(context, 'items', 'update')).toBe(true)
    expect(canAccessModule(context, 'items', 'delete')).toBe(false)
    expect(canAccessModule(context, 'customers', 'read')).toBe(true)
    expect(canAccessModule(context, 'customers', 'update')).toBe(false)
    expect(canReadModule(context, 'suppliers')).toBe(false)
    expect(canReadModule(context, 'bins')).toBe(false)
  })

  it('fails closed for null or missing mixed permissions', () => {
    expect(canReadModule({ role: 'mixed' }, 'items')).toBe(false)
    expect(canReadModule({ role: 'mixed', permissions: null }, 'items')).toBe(false)
  })
})

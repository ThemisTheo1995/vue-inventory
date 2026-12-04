import { describe, expect, it } from 'vitest'
import { camelToSnake, keysToSnake } from '../caseTransformer'

describe('case transformer', () => {
  it('converts camel case keys', () => {
    expect(camelToSnake('workspaceUserId')).toBe('workspace_user_id')
    expect(camelToSnake('URLValue')).toBe('_u_r_l_value')
  })

  it('recursively converts object and array keys without changing values', () => {
    expect(keysToSnake({ firstName: 'Ari', modulePermissions: [{ noAccess: true }] })).toEqual({
      first_name: 'Ari',
      module_permissions: [{ no_access: true }],
    })
  })

  it('preserves primitives and null', () => {
    expect(keysToSnake(null)).toBeNull()
    expect(keysToSnake(['unchanged', 2])).toEqual(['unchanged', 2])
  })
})

import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '@/features/auth/services/auth.store'
import ItemAddMenu from '../ItemAddMenu.vue'

const user = (role: 'full_admin' | 'edit_only' | 'read_only' | 'mixed', permission: 'no_access' | 'read' | 'update' = 'read') => ({
  id: 'user-1', workspace_user_id: 'member-1', email: 'a@example.com',
  first_name: 'A', last_name: 'User', workspace_id: 'ws-1', role,
  status: 'active' as const,
  permissions: [{ module: 'items' as const, permission }],
})

describe('ItemAddMenu', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('does not render create actions without item update access', () => {
    useAuthStore().setUser(user('mixed', 'read'))
    const wrapper = mount(ItemAddMenu)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('emits the selected create action for an authorized user', async () => {
    useAuthStore().setUser(user('edit_only'))
    const wrapper = mount(ItemAddMenu)

    await wrapper.get('button').trigger('click')
    await wrapper.get('[role="menuitem"]').trigger('click')

    expect(wrapper.emitted('single')).toHaveLength(1)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('closes an open menu when update permission is revoked', async () => {
    const authStore = useAuthStore()
    authStore.setUser(user('edit_only'))
    const wrapper = mount(ItemAddMenu)
    await wrapper.get('button').trigger('click')
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)

    authStore.updateUserData({ role: 'read_only' })
    await wrapper.vm.$nextTick()

    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })
})

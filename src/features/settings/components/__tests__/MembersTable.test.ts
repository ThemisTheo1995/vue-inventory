import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import MembersTable from '../MembersTable.vue'
import type { TeamMember } from '../../types'

const members: TeamMember[] = [{
  id: 'member-1', name: 'Taylor User', email: 'taylor@example.com',
  role: 'read_only', status: 'active',
}]

describe('MembersTable', () => {
  it('hides management and removal actions in read-only mode', () => {
    const wrapper = mount(MembersTable, {
      props: { filteredMembers: members, isReadOnly: true },
    })
    expect(wrapper.text()).toContain('Taylor User')
    expect(wrapper.text()).not.toContain('Manage')
    expect(wrapper.find('[title="Remove access"]').exists()).toBe(false)
  })

  it('emits the selected member for management', async () => {
    const wrapper = mount(MembersTable, {
      props: { filteredMembers: members, isReadOnly: false },
      global: {
        stubs: {
          AsyncButton: { template: '<button title="Remove access" />' },
        },
      },
    })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('manageMember')).toEqual([['member-1']])
    expect(wrapper.find('[title="Remove access"]').exists()).toBe(true)
  })

  it('emits removal from the row action', async () => {
    const wrapper = mount(MembersTable, {
      props: { filteredMembers: members, isReadOnly: false },
      global: {
        stubs: {
          AsyncButton: {
            props: ['action'],
            template: '<button title="Remove access" @click="action()" />',
          },
        },
      },
    })
    await wrapper.get('[title="Remove access"]').trigger('click')
    expect(wrapper.emitted('removeMember')).toEqual([['member-1']])
  })
})

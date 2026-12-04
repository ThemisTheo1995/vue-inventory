import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { binService } from '@/features/bins/services/bin.service'
import { useAuthStore } from '@/features/auth/services/auth.store'
import { itemService } from '@/features/items/services/item.service'
import StockAdjustModal from '../StockAdjustModal.vue'

vi.mock('@/features/bins/services/bin.service', () => ({
  binService: { getBins: vi.fn() },
}))
vi.mock('@/features/items/services/item.service', () => ({
  itemService: { getAll: vi.fn() },
}))
vi.mock('@/features/inventory/services/inventory.service', () => ({
  inventoryService: { createStockMovement: vi.fn() },
}))

const makeUser = (canReadBins: boolean) => ({
  id: 'user-1',
  workspace_user_id: 'member-1',
  email: 'member@example.com',
  first_name: 'Taylor',
  last_name: 'User',
  workspace_id: 'ws-1',
  role: 'mixed' as const,
  status: 'active' as const,
  permissions: [
    { module: 'inventory' as const, permission: 'update' as const },
    { module: 'items' as const, permission: 'read' as const },
    { module: 'bins' as const, permission: canReadBins ? 'read' as const : 'no_access' as const },
  ],
})

const mountModal = () => mount(StockAdjustModal, {
  props: { isOpen: true, workspaceId: 'ws-1' },
  global: {
    stubs: {
      BaseModal: { props: ['isOpen'], template: '<div v-if="isOpen"><slot name="icon" /><slot /></div>' },
      AsyncButton: { template: '<button><slot /></button>' },
    },
  },
})

describe('StockAdjustModal bin selection', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.mocked(binService.getBins).mockReset()
    vi.mocked(itemService.getAll).mockReset()
    vi.useRealTimers()
  })

  it('explains when bin read access is missing and avoids the bins request', () => {
    useAuthStore().setUser(makeUser(false))
    const wrapper = mountModal()

    expect(wrapper.text()).toContain('You need read access to bins to choose a bin location.')
    expect(wrapper.find('input[placeholder="Search by bin code or zone..."]').exists()).toBe(false)
    expect(binService.getBins).not.toHaveBeenCalled()
  })

  it('searches bins and renders results when bin read access is granted', async () => {
    vi.useFakeTimers()
    useAuthStore().setUser(makeUser(true))
    vi.mocked(binService.getBins).mockResolvedValue({
      items: [{ id: 'bin-1', code: 'A-01', zone: 'North' }],
      total: 1,
    } as never)
    const wrapper = mountModal()

    await wrapper.get('input[placeholder="Search by bin code or zone..."]').setValue('A-01')
    await vi.advanceTimersByTimeAsync(300)
    await flushPromises()

    expect(binService.getBins).toHaveBeenCalledWith('ws-1', 'A-01', 1, 10)
    expect(document.body.textContent).toContain('A-01')
    expect(document.body.textContent).toContain('Zone: North')
    vi.useRealTimers()
  })

  it('loads the first item and bin results on focus without typed characters', async () => {
    useAuthStore().setUser(makeUser(true))
    vi.mocked(itemService.getAll).mockResolvedValue({ items: [] } as never)
    vi.mocked(binService.getBins).mockResolvedValue({ items: [] } as never)
    const wrapper = mountModal()

    await wrapper.get('input[placeholder="Search by name or SKU..."]').trigger('focus')
    await flushPromises()
    await wrapper.get('input[placeholder="Search by bin code or zone..."]').trigger('focus')
    await flushPromises()

    expect(itemService.getAll).toHaveBeenCalledWith('ws-1', '', 1, 10)
    expect(binService.getBins).toHaveBeenCalledWith('ws-1', undefined, 1, 10)
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { billingService } from '../../services/billing.service'
import { usePlans } from '../usePlans'

vi.mock('../../services/billing.service', () => ({
  billingService: { getPlans: vi.fn() },
}))

describe('usePlans', () => {
  beforeEach(() => vi.mocked(billingService.getPlans).mockReset())

  it('loads plans and resets loading state', async () => {
    const plans = [{ id: 'growth', name: 'Growth' }]
    vi.mocked(billingService.getPlans).mockResolvedValue(plans as never)
    const state = usePlans()

    await state.fetchPlans()

    expect(state.plans.value).toEqual(plans)
    expect(state.error.value).toBeNull()
    expect(state.isLoading.value).toBe(false)
  })

})

import { effectScope, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSearch } from '../useSearch'

describe('useSearch', () => {
  afterEach(() => vi.useRealTimers())

  it('debounces a trimmed term and reports search progress', async () => {
    vi.useFakeTimers()
    const fetchResults = vi.fn().mockResolvedValue(undefined)
    const scope = effectScope()
    const search = scope.run(() => useSearch(fetchResults, 2, 250))!

    search.searchQuery.value = '  widget  '
    await nextTick()
    expect(fetchResults).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(249)
    expect(fetchResults).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)

    expect(fetchResults).toHaveBeenCalledWith('widget')
    expect(search.isSearching.value).toBe(false)
    scope.stop()
  })

  it('does not search short non-empty terms and cancels superseded input', async () => {
    vi.useFakeTimers()
    const fetchResults = vi.fn().mockResolvedValue(undefined)
    const scope = effectScope()
    const search = scope.run(() => useSearch(fetchResults, 3, 100))!

    search.searchQuery.value = 'ab'
    await nextTick()
    await vi.advanceTimersByTimeAsync(200)
    expect(fetchResults).not.toHaveBeenCalled()

    search.searchQuery.value = 'abc'
    await nextTick()
    search.searchQuery.value = 'abcd'
    await nextTick()
    await vi.advanceTimersByTimeAsync(100)
    expect(fetchResults).toHaveBeenCalledTimes(1)
    expect(fetchResults).toHaveBeenCalledWith('abcd')
    scope.stop()
  })
})

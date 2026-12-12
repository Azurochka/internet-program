import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useDebounce } from './useDebounce.js'

afterEach(() => vi.useRealTimers())

describe('useDebounce', () => {
  it('отдаёт новое значение только после паузы', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), { initialProps: { value: 'п' } })
    rerender({ value: 'пер' })
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('п')
    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toBe('пер')
  })
})

import { describe, expect, it } from 'vitest'
import { priceFormatter } from '../priceFormatter'

describe('priceFormatter', () => {
  it('shifts typed digits into a decimal price only on target inputs', () => {
    const input = document.createElement('input')
    input.value = '£1,234'
    expect(priceFormatter.formatElement(input)).toBe('£1,234')

    input.classList.add('js-price-input')
    expect(priceFormatter.formatElement(input)).toBe('12.34')
  })

  it('returns an empty value when target input contains no digits', () => {
    const input = document.createElement('input')
    input.classList.add('js-price-input')
    input.value = '£.'
    expect(priceFormatter.formatElement(input)).toBe('')
  })

  it.each([
    ['4.58', 458],
    ['£1,234.50', 123450],
    [null, null],
    ['', null],
    ['not a price', null],
  ] as const)('converts %s into cents', (value, cents) => {
    expect(priceFormatter.toCents(value)).toBe(cents)
  })
})

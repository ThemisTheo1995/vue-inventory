import { describe, expect, it } from 'vitest'
import { validateCustomerData, validateEmail, validateAndFormatName } from '../validation'

describe('input validation', () => {
  it('formats valid names and rejects names with numbers', () => {
    expect(validateAndFormatName('  mary-jane van der beek ').formatted).toBe('Mary-Jane Van Der Beek')
    expect(validateAndFormatName('Sam2').valid).toBe(false)
  })

  it('normalizes valid emails and rejects malformed addresses', () => {
    expect(validateEmail('  PERSON@EXAMPLE.COM ').formatted).toBe('person@example.com')
    expect(validateEmail('not-an-email').valid).toBe(false)
  })

  it('returns normalized customer data and explicit null for an empty last name', () => {
    expect(validateCustomerData({ first_name: 'jane', last_name: '', email: 'JANE@EXAMPLE.COM' })).toEqual({
      isValid: true,
      errors: [],
      sanitizedData: { first_name: 'Jane', last_name: null, email: 'jane@example.com' },
    })
  })

  it('collects validation errors without marking invalid customer data valid', () => {
    const result = validateCustomerData({ first_name: 'A', last_name: 'Lee3', email: 'bad' })
    expect(result.isValid).toBe(false)
    expect(result.errors).toHaveLength(3)
  })
})

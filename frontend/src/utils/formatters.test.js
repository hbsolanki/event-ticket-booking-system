import { categoryLabel, formatDateTime, formatPrice } from './formatters.js'

describe('formatters', () => {
  it('formatPrice formats decimal strings in en-IN INR', () => {
    expect(formatPrice('1500.00')).toBe('₹1,500.00')
    expect(formatPrice('0.00')).toBe('₹0.00')
  })

  it('formatDateTime formats an ISO timestamp into a readable date and time', () => {
    const formatted = formatDateTime('2026-12-20T18:30:00Z')
    expect(formatted).toMatch(/2026/)
    expect(formatted.length).toBeGreaterThan(8)
  })

  it('categoryLabel returns human-readable category labels', () => {
    expect(categoryLabel('concert')).toBe('Concert')
    expect(categoryLabel('conference')).toBe('Conference')
    expect(categoryLabel('sports')).toBe('Sports')
    expect(categoryLabel('theatre')).toBe('Theatre')
  })

  it('formatDateTime returns empty string for missing or invalid dates', () => {
    expect(formatDateTime('')).toBe('')
    expect(formatDateTime(null)).toBe('')
    expect(formatDateTime('not-a-date')).toBe('')
  })
})

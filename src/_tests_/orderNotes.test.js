import { describe, it, expect } from 'vitest'
import { normalizeOrderNote, attachNoteToCartLine } from '../features.js'

describe('Order notes per item (feature 7)', () => {
  it('saves and trims a normal note on the cart line', () => {
    const line = { item: { id: '1', name: 'Teh Tarik', price: 3 }, qty: 1 }
    const updated = attachNoteToCartLine(line, '  kurang manis  ')
    expect(updated.note).toBe('kurang manis')
  })

  it('returns empty string for spaces-only notes', () => {
    expect(normalizeOrderNote('     ')).toBe('')
  })

  it('truncates overly long notes cleanly', () => {
    const longNote = 'x'.repeat(200)
    expect(normalizeOrderNote(longNote).length).toBe(120)
  })
})
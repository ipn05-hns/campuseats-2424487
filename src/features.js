const MAX_NOTE_LENGTH = 120

export function normalizeOrderNote(rawNote) {
  if (typeof rawNote !== 'string') return ''
  const collapsed = rawNote.trim().replace(/\s+/g, ' ')
  if (!collapsed) return ''
  return collapsed.slice(0, MAX_NOTE_LENGTH)
}

export function attachNoteToCartLine(line, rawNote) {
  return {
    ...line,
    note: normalizeOrderNote(rawNote),
  }
}
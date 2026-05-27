import { describe, it, expect } from 'vitest'
import { ObservationPuzzle } from '../puzzles/ObservationPuzzle'

describe('ObservationPuzzle', () => {
  const puzzle = new ObservationPuzzle()

  it('accepts the correct code', () => {
    expect(puzzle.verify('5374').ok).toBe(true)
  })

  it('rejects an incorrect code', () => {
    expect(puzzle.verify('2891').ok).toBe(false)
    expect(puzzle.verify('0000').ok).toBe(false)
    expect(puzzle.verify('').ok).toBe(false)
  })

  it('trims whitespace before verifying', () => {
    const r1 = puzzle.verify(' 5374 ')
    expect(r1.ok).toBe(true)
    if (r1.ok) expect(r1.normalized).toBe('5374')
    const r2 = puzzle.verify('5374\n')
    expect(r2.ok).toBe(true)
    if (r2.ok) expect(r2.normalized).toBe('5374')
  })

  it('is case-insensitive — numeric only, so no case concern', () => {
    expect(puzzle.verify('5374').ok).toBe(true)
  })

  it('returns a non-empty hint string', () => {
    const hint = puzzle.getHint()
    expect(typeof hint).toBe('string')
    expect(hint.length).toBeGreaterThan(10)
  })
})

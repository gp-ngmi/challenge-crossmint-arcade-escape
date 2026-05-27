import { describe, it, expect } from 'vitest'
import { ObservationPuzzle } from '../puzzles/ObservationPuzzle'

describe('ObservationPuzzle', () => {
  const puzzle = new ObservationPuzzle()

  it('accepts the correct code', () => {
    expect(puzzle.verify('5374')).toBe(true)
  })

  it('rejects an incorrect code', () => {
    expect(puzzle.verify('2891')).toBe(false)
    expect(puzzle.verify('0000')).toBe(false)
    expect(puzzle.verify('')).toBe(false)
  })

  it('trims whitespace before verifying', () => {
    expect(puzzle.verify(' 5374 ')).toBe(true)
    expect(puzzle.verify('5374\n')).toBe(true)
  })

  it('is case-insensitive — numeric only, so no case concern', () => {
    expect(puzzle.verify('5374')).toBe(true)
  })

  it('returns a non-empty hint string', () => {
    const hint = puzzle.getHint()
    expect(typeof hint).toBe('string')
    expect(hint.length).toBeGreaterThan(10)
  })
})

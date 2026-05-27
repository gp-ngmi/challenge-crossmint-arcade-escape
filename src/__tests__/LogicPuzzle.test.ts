import { describe, it, expect } from 'vitest'
import { LogicPuzzle } from '../puzzles/LogicPuzzle'

describe('LogicPuzzle', () => {
  const puzzle = new LogicPuzzle()

  it('accepts the correct key', () => {
    expect(puzzle.verify('63').ok).toBe(true)
  })

  it('rejects incorrect keys', () => {
    expect(puzzle.verify('47').ok).toBe(false)
    expect(puzzle.verify('00').ok).toBe(false)
    expect(puzzle.verify('').ok).toBe(false)
  })

  it('trims whitespace', () => {
    expect(puzzle.verify(' 63 ').ok).toBe(true)
  })

  it('getTrackDisplay() returns an array with header and track rows', () => {
    const lines = puzzle.getTrackDisplay()
    expect(Array.isArray(lines)).toBe(true)
    expect(lines.length).toBeGreaterThan(3)
    expect(lines.some(l => l.includes('FEATURED'))).toBe(true)
  })

  it('getHint() returns a non-empty string', () => {
    expect(puzzle.getHint().length).toBeGreaterThan(10)
  })
})

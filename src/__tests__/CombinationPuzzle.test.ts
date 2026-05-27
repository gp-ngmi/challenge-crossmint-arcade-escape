import { describe, it, expect } from 'vitest'
import { CombinationPuzzle } from '../puzzles/CombinationPuzzle'

describe('CombinationPuzzle', () => {
  const puzzle = new CombinationPuzzle()

  it('accepts the correct 6-digit master code', () => {
    expect(puzzle.verify('537463').ok).toBe(true)
  })

  it('rejects the previous project\'s code', () => {
    expect(puzzle.verify('289147').ok).toBe(false)
  })

  it('rejects partial or wrong codes', () => {
    expect(puzzle.verify('5374').ok).toBe(false)
    expect(puzzle.verify('000000').ok).toBe(false)
    expect(puzzle.verify('').ok).toBe(false)
  })

  it('trims whitespace', () => {
    const r = puzzle.verify(' 537463 ')
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.normalized).toBe('537463')
  })

  it('getHint() returns a non-empty string', () => {
    expect(puzzle.getHint().length).toBeGreaterThan(10)
  })

  it('the master code is cabinet code + jukebox key concatenated', () => {
    const cabinetCode = '5374'
    const jukeboxKey  = '63'
    expect(puzzle.verify(cabinetCode + jukeboxKey).ok).toBe(true)
  })
})

import { describe, it, expect } from 'vitest'
import { CombinationPuzzle } from '../puzzles/CombinationPuzzle'

describe('CombinationPuzzle', () => {
  const puzzle = new CombinationPuzzle()

  it('accepts the correct 6-digit master code', () => {
    expect(puzzle.verify('537463')).toBe(true)
  })

  it('rejects the previous project\'s code', () => {
    expect(puzzle.verify('289147')).toBe(false)
  })

  it('rejects partial or wrong codes', () => {
    expect(puzzle.verify('5374')).toBe(false)
    expect(puzzle.verify('000000')).toBe(false)
    expect(puzzle.verify('')).toBe(false)
  })

  it('trims whitespace', () => {
    expect(puzzle.verify(' 537463 ')).toBe(true)
  })

  it('getHint() returns a non-empty string', () => {
    expect(puzzle.getHint().length).toBeGreaterThan(10)
  })

  it('the master code is cabinet code + jukebox key concatenated', () => {
    const cabinetCode = '5374'
    const jukeboxKey  = '63'
    expect(puzzle.verify(cabinetCode + jukeboxKey)).toBe(true)
  })
})

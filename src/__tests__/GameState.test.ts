import { describe, it, expect, beforeEach } from 'vitest'
import { GameState } from '../state/GameState'

beforeEach(() => {
  localStorage.clear()
})

describe('GameState', () => {
  it('starts with observation active and others locked', () => {
    const gs = new GameState()
    expect(gs.isPuzzleActive('observation')).toBe(true)
    expect(gs.getPuzzle('logic').status).toBe('locked')
    expect(gs.getPuzzle('interaction').status).toBe('locked')
    expect(gs.getPuzzle('combination').status).toBe('locked')
  })

  it('returns not_active when trying to solve a locked puzzle', () => {
    const gs = new GameState()
    expect(gs.solvePuzzle('logic', '63')).toEqual({ ok: false, reason: 'not_active' })
  })

  it('solves observation and unlocks logic', () => {
    const gs = new GameState()
    expect(gs.solvePuzzle('observation', '5374').ok).toBe(true)
    expect(gs.isPuzzleSolved('observation')).toBe(true)
    expect(gs.isPuzzleActive('logic')).toBe(true)
  })

  it('solvePuzzle is idempotent — second call returns already_solved', () => {
    const gs = new GameState()
    gs.solvePuzzle('observation', '5374')
    expect(gs.solvePuzzle('observation', '5374')).toEqual({ ok: false, reason: 'already_solved' })
  })

  it('solvePuzzle returns already_solved reason on duplicate call', () => {
    const gs = new GameState()
    gs.solvePuzzle('observation', '5374')
    const result = gs.solvePuzzle('observation', '5374')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.reason).toBe('already_solved')
  })

  it('solvePuzzle returns not_active reason for locked puzzle', () => {
    const gs = new GameState()
    const result = gs.solvePuzzle('combination', '537463')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.reason).toBe('not_active')
  })

  it('game phase transitions to won when all puzzles solved', () => {
    const gs = new GameState()
    gs.solvePuzzle('observation', '5374')
    gs.solvePuzzle('logic', '63')
    gs.solvePuzzle('interaction', 'EQ_CORRECT')
    expect(gs.getPhase()).toBe('playing')
    gs.solvePuzzle('combination', '537463')
    expect(gs.getPhase()).toBe('won')
  })

  it('stores the code when puzzle is solved', () => {
    const gs = new GameState()
    gs.solvePuzzle('observation', '5374')
    expect(gs.getPuzzleCode('observation')).toBe('5374')
  })

  it('persists state to localStorage and restores it', () => {
    const gs1 = new GameState()
    gs1.solvePuzzle('observation', '5374')

    const gs2 = new GameState()
    expect(gs2.isPuzzleSolved('observation')).toBe(true)
    expect(gs2.isPuzzleActive('logic')).toBe(true)
  })

  it('reset() clears persisted state', () => {
    const gs1 = new GameState()
    gs1.solvePuzzle('observation', '5374')
    gs1.reset()

    const gs2 = new GameState()
    expect(gs2.isPuzzleActive('observation')).toBe(true)
    expect(gs2.isPuzzleSolved('observation')).toBe(false)
  })
})

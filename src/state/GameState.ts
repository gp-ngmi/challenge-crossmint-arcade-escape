import { PUZZLE_ORDER, type PuzzleId, type PuzzleState, type GameStateData, type GamePhase } from '../types'

const STORAGE_KEY = 'arcade-escape-state'
const VALID_STATUSES = new Set(['locked', 'active', 'solved'])

function isValidState(x: unknown): x is GameStateData {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  if (o.phase !== 'playing' && o.phase !== 'won') return false
  if (typeof o.startTime !== 'number') return false
  if (!o.puzzles || typeof o.puzzles !== 'object') return false
  if (!Array.isArray(o.log)) return false
  for (const id of PUZZLE_ORDER) {
    const p = (o.puzzles as Record<string, unknown>)[id]
    if (!p || typeof p !== 'object') return false
    const ps = p as Record<string, unknown>
    if (!VALID_STATUSES.has(ps.status as string)) return false
  }
  return true
}

function makeInitialData(): GameStateData {
  return {
    phase: 'playing',
    puzzles: {
      observation: { id: 'observation', status: 'active', code: null },
      logic: { id: 'logic', status: 'locked', code: null },
      interaction: { id: 'interaction', status: 'locked', code: null },
      combination: { id: 'combination', status: 'locked', code: null },
    },
    startTime: Date.now(),
    endTime: null,
    log: [],
  }
}

export class GameState {
  private data: GameStateData

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed: unknown = JSON.parse(saved)
        this.data = isValidState(parsed) ? parsed : makeInitialData()
      } catch {
        this.data = makeInitialData()
      }
    } else {
      this.data = makeInitialData()
    }
  }

  getPhase(): GamePhase {
    return this.data.phase
  }

  getStartTime(): number {
    return this.data.startTime
  }

  getPuzzle(id: PuzzleId): PuzzleState {
    return this.data.puzzles[id]
  }

  isPuzzleActive(id: PuzzleId): boolean {
    return this.data.puzzles[id].status === 'active'
  }

  isPuzzleSolved(id: PuzzleId): boolean {
    return this.data.puzzles[id].status === 'solved'
  }

  getPuzzleCode(id: PuzzleId): string | null {
    return this.data.puzzles[id].code
  }

  /** Returns true if the puzzle was successfully solved (was active). */
  solvePuzzle(id: PuzzleId, code: string): boolean {
    const puzzle = this.data.puzzles[id]
    if (puzzle.status !== 'active') return false

    puzzle.status = 'solved'
    puzzle.code = code

    this.data.log.push({ ts: Date.now(), event: 'puzzle:solved', data: { id, code } })

    const idx = PUZZLE_ORDER.indexOf(id)
    if (idx !== -1 && idx + 1 < PUZZLE_ORDER.length) {
      const nextId = PUZZLE_ORDER[idx + 1]
      this.data.puzzles[nextId].status = 'active'
    }

    const allSolved = PUZZLE_ORDER.every(pid => this.data.puzzles[pid].status === 'solved')
    if (allSolved) {
      this.data.phase = 'won'
      this.data.endTime = Date.now()
      this.data.log.push({ ts: Date.now(), event: 'game:won' })
    }

    this.save()
    return true
  }

  reset(): void {
    localStorage.removeItem(STORAGE_KEY)
    this.data = makeInitialData()
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
  }
}

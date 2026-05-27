import { PUZZLE_ORDER, type PuzzleId, type PuzzleState, type GameStateData, type GamePhase, type SolveResult } from '../types'

const STORAGE_KEY = 'arcade-escape-state'
const VALID_STATUSES = new Set(['locked', 'active', 'solved'])

function isValidState(x: unknown): x is GameStateData {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  if (o['schemaVersion'] !== 1) return false
  if (o.phase !== 'playing' && o.phase !== 'won') return false
  if (typeof o.startTime !== 'number') return false
  if (!o.puzzles || typeof o.puzzles !== 'object') return false
  if (!Array.isArray(o.log)) return false
  for (const entry of o.log as unknown[]) {
    if (!entry || typeof entry !== 'object') return false
    const e = entry as Record<string, unknown>
    if (!Number.isFinite(e['seq']) || !Number.isFinite(e['ts'])) return false
    if (typeof e['event'] !== 'string') return false
  }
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
    schemaVersion: 1,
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
        if (isValidState(parsed)) {
          this.data = parsed
        } else {
          console.warn('[GameState] persisted state failed validation; starting fresh')
          this.data = makeInitialData()
        }
      } catch {
        console.warn('[GameState] persisted state failed validation; starting fresh')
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

  solvePuzzle(id: PuzzleId, code: string): SolveResult {
    const puzzle = this.data.puzzles[id]
    if (puzzle.status === 'solved')  return { ok: false, reason: 'already_solved' }
    if (puzzle.status !== 'active')  return { ok: false, reason: 'not_active' }

    puzzle.status = 'solved'
    puzzle.code = code
    this.data.log.push({ seq: this.nextSeq(), ts: Date.now(), event: 'puzzle:solved', data: { id, code } })

    const order = PUZZLE_ORDER
    const nextIdx = order.indexOf(id) + 1
    const unlockedNext = nextIdx < order.length ? order[nextIdx] : null
    if (unlockedNext) this.data.puzzles[unlockedNext].status = 'active'

    const wonGame = order.every(p => this.data.puzzles[p].status === 'solved')
    if (wonGame) {
      this.data.phase = 'won'
      this.data.endTime = Date.now()
      this.data.log.push({ seq: this.nextSeq(), ts: Date.now(), event: 'game:won' })
    }

    this.save()
    return { ok: true, unlockedNext, wonGame }
  }

  private nextSeq(): number {
    const last = this.data.log[this.data.log.length - 1]
    const prev = Number.isFinite(last?.seq) ? last!.seq : 0
    return prev + 1
  }

  reset(): void {
    localStorage.removeItem(STORAGE_KEY)
    this.data = makeInitialData()
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
  }
}

export type PuzzleId = 'observation' | 'logic' | 'interaction' | 'combination'
export type PuzzleStatus = 'locked' | 'active' | 'solved'
export type GamePhase = 'playing' | 'won'

export const PUZZLE_ORDER: readonly PuzzleId[] = ['observation', 'logic', 'interaction', 'combination']

export const INTERACTABLE_NAMES = {
  observation:  'cabinet_keypad',
  logic:        'jukebox_logic',
  interaction:  'eq_panel_interaction',
  combination:  'exit_door_combination',
} as const satisfies Record<PuzzleId, string>

export type VerifyResult =
  | { ok: true;  normalized: string }
  | { ok: false; reason: 'wrong_value' | 'malformed' | 'empty' }

export type SolveResult =
  | { ok: true;  unlockedNext: PuzzleId | null; wonGame: boolean }
  | { ok: false; reason: 'already_solved' | 'not_active' }

export interface PuzzleState {
  id: PuzzleId
  status: PuzzleStatus
  code: string | null
}

export interface GameStateData {
  schemaVersion: 1
  phase: GamePhase
  puzzles: Record<PuzzleId, PuzzleState>
  startTime: number
  endTime: number | null
  log: LogEntry[]
}

export interface LogEntry {
  seq: number
  ts: number
  event: 'puzzle:solved' | 'puzzle:rejected' | 'game:won'
  data?: unknown
}

export type EventMap = {
  'puzzle:solved': { puzzleId: PuzzleId; code: string }
  'puzzle:failed': { puzzleId: PuzzleId; attempt: string; reason: Extract<VerifyResult, { ok: false }>['reason'] }
  'game:won': { elapsedMs: number }
  'interaction:hover': { label: string }
  'hint:show': { message: string }
  'ui:lockControls': Record<string, never>
  'ui:unlockControls': Record<string, never>
}

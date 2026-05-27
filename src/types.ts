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

export interface PuzzleState {
  id: PuzzleId
  status: PuzzleStatus
  code: string | null
}

export interface GameStateData {
  phase: GamePhase
  puzzles: Record<PuzzleId, PuzzleState>
  startTime: number
  endTime: number | null
  log: LogEntry[]
}

export interface LogEntry {
  ts: number
  event: string
  data?: unknown
}

export type EventMap = {
  'puzzle:solved': { puzzleId: PuzzleId; code: string }
  'puzzle:failed': { puzzleId: PuzzleId; attempt: string }
  'game:won': { elapsedMs: number }
  'interaction:hover': { label: string }
  'hint:show': { message: string }
  'ui:lockControls': Record<string, never>
  'ui:unlockControls': Record<string, never>
}
